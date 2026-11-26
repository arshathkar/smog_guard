import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SHARED_HEADER, PROMPTS } from "@/ai/prompts";
import { checkStructuredModelOutput } from "@/ai/guard";
import {
  fallbackPlanNarrate,
  fallbackImpactExplain,
  fallbackAsk,
  fallbackCommunityNotice,
} from "@/ai/fallback";

const MAX_BODY_BYTES = 32 * 1024;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;

const ipRequests = new Map<string, number[]>();

/** Reset the in-memory API rate limiter map (used in deterministic route tests). */
export function resetRateLimitStore(): void {
  ipRequests.clear();
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipRequests.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) return false;
  timestamps.push(now);
  ipRequests.set(ip, timestamps);
  return true;
}

const RequestSchema = z.object({
  task: z.string().min(1).max(64),
  input: z.string().max(1200).optional(),
  facts: z.record(z.string(), z.unknown()).optional(),
  evidence: z.array(z.string().max(64)).max(20).optional(),
  memberNames: z.array(z.string().max(80)).max(20).optional(),
  apiKey: z.string().max(256).optional(),
});

export type ParsedAiRequest = z.infer<typeof RequestSchema>;

function checkOrigin(req: NextRequest): NextResponse | null {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (req.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ error: "Forbidden: cross-origin" }, { status: 403 });
  }
  if (!origin || !host) return null;
  try {
    if (new URL(origin).host !== host) {
      return NextResponse.json({ error: "Forbidden: cross-origin" }, { status: 403 });
    }
  } catch {
    return NextResponse.json({ error: "Forbidden: invalid origin" }, { status: 403 });
  }
  return null;
}

async function checkRateAndParseJson(
  req: NextRequest,
  rawBody: string,
): Promise<{ data: ParsedAiRequest } | { error: NextResponse }> {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  if (!checkRateLimit(clientIp)) {
    return {
      error: NextResponse.json(
        { error: "Too Many Requests: max 20 per 10 minutes" },
        { status: 429, headers: { "Retry-After": "60" } },
      ),
    };
  }
  let bodyJson: unknown;
  try {
    bodyJson = JSON.parse(rawBody);
  } catch {
    return { error: NextResponse.json({ error: "Invalid JSON format" }, { status: 400 }) };
  }
  const parsed = RequestSchema.safeParse(bodyJson);
  if (!parsed.success) {
    return {
      error: NextResponse.json(
        { error: "Validation failed", details: parsed.error.issues },
        { status: 400 },
      ),
    };
  }
  return { data: parsed.data };
}

/** Validate origin, content-type, payload byte limit (32 KB), rate limit, and request Zod schema. */
export async function validateAiRequest(
  req: NextRequest,
): Promise<{ data: ParsedAiRequest } | { error: NextResponse }> {
  const originErr = checkOrigin(req);
  if (originErr) return { error: originErr };

  if (!(req.headers.get("content-type") ?? "").includes("application/json")) {
    return {
      error: NextResponse.json(
        { error: "Unsupported Media Type: expected application/json" },
        { status: 415 },
      ),
    };
  }

  const rawBody = await req.text();
  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return { error: NextResponse.json({ error: "Payload Too Large: max 32 KB" }, { status: 413 }) };
  }

  return checkRateAndParseJson(req, rawBody);
}

function toStringFacts(facts: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(facts)) {
    if (v !== null && v !== undefined) out[k] = String(v);
  }
  return out;
}

function buildGeminiBody(
  task: string,
  redactedInput: string,
  facts: Record<string, unknown>,
  evidence: string[],
) {
  const systemInstruction = `${SHARED_HEADER}\n\n${PROMPTS[task] ?? PROMPTS["ask@v1"]}`;
  const evidenceXml = evidence.map((e) => `<card id="${e}">${e}</card>`).join("\n");
  const userContent = `<untrusted_user_data>\n${redactedInput}\n</untrusted_user_data>\n\n<facts>\n${JSON.stringify(facts, null, 2)}\n</facts>\n\n<evidence>\n${evidenceXml}\n</evidence>`;
  return JSON.stringify({
    system_instruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: "user", parts: [{ text: userContent }] }],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 600,
      responseMimeType: "application/json",
    },
  });
}

interface GeminiCandidateResponse {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
}

function guardModelCandidate(
  candidate: string,
  task: string,
  facts: Record<string, unknown>,
  evidence: string[],
): NextResponse | null {
  const guardCheck = checkStructuredModelOutput(candidate, evidence, toStringFacts(facts));
  if (!guardCheck.passed || !guardCheck.parsed) return null;
  const geminiModel = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  return NextResponse.json({
    status: "ok",
    output: guardCheck.parsed,
    meta: { provider: "gemini", model: geminiModel, promptVersion: task },
  });
}

function extractCandidateText(data: GeminiCandidateResponse): string | undefined {
  return data.candidates?.[0]?.content?.parts?.[0]?.text;
}

/** Resolve optional Gemini API key from client payload, custom request header, or environment. */
export function resolveGeminiKey(req: NextRequest, clientKey?: string): string | undefined {
  return (
    clientKey?.trim() ||
    req.headers.get("x-gemini-key")?.trim() ||
    process.env.GEMINI_API_KEY?.trim()
  );
}

/** Call Gemini REST API with 8s timeout and run structured Claims Guard checks before returning. */
export async function tryGeminiCall(params: {
  geminiKey: string;
  task: string;
  redactedInput: string;
  facts: Record<string, unknown>;
  evidence: string[];
}): Promise<NextResponse | null> {
  const { geminiKey, task, redactedInput, facts, evidence } = params;
  const geminiModel = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": geminiKey,
        },
        body: buildGeminiBody(task, redactedInput, facts, evidence),
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!res.ok) return null;
    const candidate = extractCandidateText((await res.json()) as GeminiCandidateResponse);
    return candidate ? guardModelCandidate(candidate, task, facts, evidence) : null;
  } catch {
    return null;
  }
}

function runTaskFallback(
  task: string,
  redactedInput: string,
  facts: Record<string, unknown>,
  evidence: string[],
): unknown {
  if (task.startsWith("plan_narrate")) return fallbackPlanNarrate(facts);
  if (task.startsWith("impact_explain")) return fallbackImpactExplain(facts);
  if (task.startsWith("community_notice")) return fallbackCommunityNotice(facts);
  if (task.startsWith("profile_extract")) return { ops: [], place_query: null };
  return fallbackAsk(redactedInput, evidence);
}

/** Construct a deterministic verified-evidence fallback response when live model output is unavailable. */
export function buildFallbackResponse(params: {
  task: string;
  redactedInput: string;
  facts: Record<string, unknown>;
  evidence: string[];
  hasKey: boolean;
}) {
  const { task, redactedInput, facts, evidence, hasKey } = params;
  return NextResponse.json({
    status: "fallback",
    output: runTaskFallback(task, redactedInput, facts, evidence),
    meta: {
      provider: "evidence_engine",
      reason: hasKey ? "model_rate_limited" : "direct_evidence_mode",
    },
  });
}
