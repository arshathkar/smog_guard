// @req R-001, R-018, R-022, R-041, R-042, §6, §11
import { NextRequest, NextResponse } from "next/server";
import { redactText } from "@/ai/redact";
import { checkUserInput } from "@/ai/guard";
import {
  buildFallbackResponse,
  resolveGeminiKey,
  tryGeminiCall,
  validateAiRequest,
} from "@/ai/routeHelpers";

/** Execute AI task request through privacy redaction, Claims Guard, Gemini provider, and deterministic fallback. */
export async function POST(req: NextRequest) {
  const validated = await validateAiRequest(req);
  if ("error" in validated) return validated.error;

  const { task, input, facts, evidence, memberNames, apiKey } = validated.data;
  const safeFacts = facts ?? {};
  const safeEvidence = evidence ?? [];
  const redactedInput = redactText(input ?? "", { memberNames: memberNames ?? [] });

  const userCheck = checkUserInput(redactedInput);
  if (!userCheck.passed) {
    return NextResponse.json({
      status: userCheck.code === "CG-1" ? "emergency" : "medical",
      output: { reply: userCheck.reply },
      guardCode: userCheck.code,
    });
  }

  const geminiKey = resolveGeminiKey(req, apiKey);
  if (geminiKey) {
    const modelRes = await tryGeminiCall({
      geminiKey,
      task,
      redactedInput,
      facts: safeFacts,
      evidence: safeEvidence,
    });
    if (modelRes) return modelRes;
  }

  return buildFallbackResponse({
    task,
    redactedInput,
    facts: safeFacts,
    evidence: safeEvidence,
    hasKey: Boolean(geminiKey),
  });
}
