import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimitStore } from "@/ai/routeHelpers";
import { POST } from "@/app/api/ai/route";

function makeReq(
  body: string,
  headers: Record<string, string> = { "content-type": "application/json" },
): NextRequest {
  return new NextRequest("http://127.0.0.1:3000/api/ai", { method: "POST", headers, body });
}

function resetRouteEnv() {
  resetRateLimitStore();
  delete process.env.GEMINI_API_KEY;
}

describe("/api/ai POST HTTP security and payload validation", () => {
  const originalEnvKey = process.env.GEMINI_API_KEY;

  beforeEach(resetRouteEnv);
  afterEach(() => {
    vi.unstubAllGlobals();
    if (originalEnvKey !== undefined) process.env.GEMINI_API_KEY = originalEnvKey;
    else delete process.env.GEMINI_API_KEY;
  });

  it("rejects cross-origin requests, bad content-type, oversized body, and invalid JSON/Zod", async () => {
    expect(
      (
        await POST(
          makeReq("{}", { "content-type": "application/json", "sec-fetch-site": "cross-site" }),
        )
      ).status,
    ).toBe(403);
    expect(
      (
        await POST(
          makeReq("{}", {
            "content-type": "application/json",
            origin: "https://evil.test",
            host: "127.0.0.1:3000",
          }),
        )
      ).status,
    ).toBe(403);
    expect((await POST(makeReq("{}", { "content-type": "text/plain" }))).status).toBe(415);
    expect((await POST(makeReq("x".repeat(33 * 1024)))).status).toBe(413);
    expect((await POST(makeReq("{bad-json"))).status).toBe(400);
    expect((await POST(makeReq(JSON.stringify({ input: "missing task" })))).status).toBe(400);
  });

  it("enforces 20 requests per 10-minute window rate limit per IP", async () => {
    const headers = { "content-type": "application/json", "x-forwarded-for": "10.0.0.5" };
    for (let i = 0; i < 20; i++) {
      expect(
        (await POST(makeReq(JSON.stringify({ task: "profile_extract@v1", input: "hi" }), headers)))
          .status,
      ).toBe(200);
    }
    const blocked = await POST(makeReq(JSON.stringify({ task: "ask@v1", input: "hi" }), headers));
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("Retry-After")).toBe("60");
  });
});

describe("/api/ai POST local guard routing and direct fallback", () => {
  beforeEach(resetRouteEnv);

  it("routes CG-1/CG-2 locally and serves fallback tasks cleanly without a key", async () => {
    const em = await (
      await POST(makeReq(JSON.stringify({ task: "ask@v1", input: "chest pain" })))
    ).json();
    expect(em.guardCode).toBe("CG-1");
    const med = await (
      await POST(makeReq(JSON.stringify({ task: "ask@v1", input: "which medicine" })))
    ).json();
    expect(med.guardCode).toBe("CG-2");
    const plan = await (
      await POST(makeReq(JSON.stringify({ task: "plan_narrate@v1", facts: { aqi: 417 } })))
    ).json();
    expect(plan.status).toBe("fallback");
    expect(plan.output.summary).toContain("417");
  });
});

describe("/api/ai POST upstream Gemini handling", () => {
  beforeEach(resetRouteEnv);
  afterEach(() => vi.unstubAllGlobals());

  it("returns guarded Gemini output on success and falls back when upstream model fails", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    answer: "Run HEPA [B-01].",
                    citations: ["B-01"],
                    ops: [],
                  }),
                },
              ],
            },
          },
        ],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    const okRes = await (
      await POST(
        makeReq(
          JSON.stringify({ task: "ask@v1", input: "What now?", evidence: ["B-01"], apiKey: "k" }),
        ),
      )
    ).json();
    expect(okRes.status).toBe("ok");
    expect(okRes.output.answer).toBe("Run HEPA [B-01].");
    const [fetchUrl, fetchInit] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(fetchUrl).not.toContain("key=");
    expect((fetchInit.headers as Record<string, string>)["x-goog-api-key"]).toBe("k");

    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("upstream failure")));
    const fbRes = await (
      await POST(
        makeReq(JSON.stringify({ task: "ask@v1", input: "Do paper masks work?", apiKey: "k" })),
      )
    ).json();
    expect(fbRes.status).toBe("fallback");
    expect(fbRes.meta.reason).toBe("model_rate_limited");
  });
});
