// @req R-001, R-018, R-022, R-041, R-042, §6, §11
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { redactText } from "@/ai/redact";
import { checkUserInput, checkStructuredModelOutput } from "@/ai/guard";
import { SHARED_HEADER, PROMPTS } from "@/ai/prompts";
import {
  fallbackPlanNarrate,
  fallbackImpactExplain,
  fallbackAsk,
  fallbackCommunityNotice,
} from "@/ai/fallback";

// ─── Constants & Limits ─────────────────────────────────────────────
const MAX_BODY_BYTES = 32 * 1024; // 32 KB (SC-SIZE)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 20; // 20 requests per 10 min (SC-RATE)

// In-memory rate limiter
const ipRequests = new Map<string, number[]>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipRequests.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  timestamps.push(now);
  ipRequests.set(ip, timestamps);
  return true;
}

const RequestSchema = z.object({
  task: z.string(),
  input: z.string().max(1200).optional(),
  facts: z.record(z.string(), z.unknown()).optional(),
  evidence: z.array(z.string()).optional(),
  memberNames: z.array(z.string()).optional(),
  apiKey: z.string().optional(),
});

export async function POST(req: NextRequest) {
  // 1. Same-Origin Check (SC-ORIGIN)
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  const secFetchSite = req.headers.get("sec-fetch-site");

  if (secFetchSite && secFetchSite === "cross-site") {
    return NextResponse.json({ error: "Forbidden: cross-origin" }, { status: 403 });
  }

  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return NextResponse.json({ error: "Forbidden: cross-origin" }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Forbidden: invalid origin" }, { status: 403 });
    }
  }

  // 2. Content-Type Check (SC-SIZE)
  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return NextResponse.json({ error: "Unsupported Media Type: expected application/json" }, { status: 415 });
  }

  // 3. Body Size Check (32 KB limit)
  const rawBody = await req.text();
  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Payload Too Large: max 32 KB" }, { status: 413 });
  }

  // 4. Rate Limiting Check (SC-RATE)
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  if (!checkRateLimit(clientIp)) {
    return NextResponse.json(
      { error: "Too Many Requests: max 20 per 10 minutes" },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  // 5. Parse and Validate Request JSON
  let bodyJson: unknown;
  try {
    bodyJson = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON format" }, { status: 400 });
  }

  const parseResult = RequestSchema.safeParse(bodyJson);
  if (!parseResult.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parseResult.error.issues },
      { status: 400 }
    );
  }

  const { task, input = "", facts = {}, evidence = [], memberNames = [], apiKey: clientApiKey } = parseResult.data;

  // 6. Redaction (SC-REDACT)
  const redactedInput = redactText(input, { memberNames });

  // 7. Check User Input (Claims Guard: CG-1, CG-2)
  const userCheck = checkUserInput(redactedInput);
  if (!userCheck.passed) {
    return NextResponse.json({
      status: userCheck.code === "CG-1" ? "emergency" : "medical",
      output: { reply: userCheck.reply },
      guardCode: userCheck.code,
    });
  }

  // 8. Model Execution via Provider Chain (Client Key -> Server Env Key -> Fallback)
  const geminiKey = clientApiKey?.trim() || req.headers.get("x-gemini-key")?.trim() || process.env.GEMINI_API_KEY?.trim();
  const geminiModel = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (geminiKey) {
    try {
      const taskPrompt = PROMPTS[task] ?? PROMPTS["ask@v1"];
      const systemInstruction = `${SHARED_HEADER}\n\n${taskPrompt}`;

      const userContent = `<untrusted_user_data>\n${redactedInput}\n</untrusted_user_data>\n\n<facts>\n${JSON.stringify(
        facts,
        null,
        2
      )}\n</facts>\n\n<evidence>\n${evidence.map((e) => `<card id="${e}">${e}</card>`).join("\n")}\n</evidence>`;

      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${geminiKey}`;

      const res = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: systemInstruction }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: userContent }],
            },
          ],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 600,
            responseMimeType: "application/json",
          },
        }),
        signal: AbortSignal.timeout(8000), // 8-second timeout (§6.7)
      });

      if (res.ok) {
        const data = await res.json();
        const candidate = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (candidate) {
          const stringFacts: Record<string, string> = {};
          for (const [k, v] of Object.entries(facts)) {
            if (v !== null && v !== undefined) {
              stringFacts[k] = String(v);
            }
          }
          // Validate Model Output through Claims Guard (including CG-6 facts substitution)
          const guardCheck = checkStructuredModelOutput(candidate, evidence, stringFacts);
          if (guardCheck.passed && guardCheck.parsed) {
            return NextResponse.json({
              status: "ok",
              output: guardCheck.parsed,
              meta: { provider: "gemini", model: geminiModel, promptVersion: task },
            });
          }
        }
      }
    } catch {
      // Gemini failed or timed out, will fall back
    }
  }

  // 9. Deterministic Scientific Knowledge Fallback (§6.2, Appendix F.3, F10.5)
  let fallbackOutput: unknown;
  if (task.startsWith("plan_narrate")) {
    fallbackOutput = fallbackPlanNarrate(facts);
  } else if (task.startsWith("impact_explain")) {
    fallbackOutput = fallbackImpactExplain(facts);
  } else if (task.startsWith("community_notice")) {
    fallbackOutput = fallbackCommunityNotice(facts);
  } else if (task.startsWith("profile_extract")) {
    fallbackOutput = { ops: [], place_query: null };
  } else {
    fallbackOutput = fallbackAsk(redactedInput, evidence);
  }

  return NextResponse.json({
    status: "fallback",
    output: fallbackOutput,
    meta: { provider: "evidence_engine", reason: geminiKey ? "model_rate_limited" : "direct_evidence_mode" },
  });
}
