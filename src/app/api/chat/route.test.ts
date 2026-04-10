import { describe, expect, test, vi } from "vitest";

const runChatProviders = vi.fn();

vi.mock("@/lib/ai/catalog", () => ({
  getDefaultProviders: () => ["openai"]
}));

vi.mock("@/lib/ai/service", () => ({
  runChatProviders
}));

describe("POST /api/chat", () => {
  test("rejects an empty prompt", async () => {
    const { POST } = await import("@/app/api/chat/route");
    const response = await POST(
      new Request("http://localhost/api/chat", {
        method: "POST",
        body: JSON.stringify({
          prompt: "   ",
          locale: "zh-CN",
          providers: ["openai"]
        })
      })
    );

    expect(response.status).toBe(400);
  });

  test("returns unified provider answers", async () => {
    runChatProviders.mockResolvedValueOnce([
      {
        provider: "openai",
        status: "success",
        text: "Mocked answer",
        latencyMs: 120
      }
    ]);

    const { POST } = await import("@/app/api/chat/route");
    const response = await POST(
      new Request("http://localhost/api/chat", {
        method: "POST",
        body: JSON.stringify({
          prompt: "Tell me about yourself",
          locale: "en",
          providers: ["openai"]
        })
      })
    );
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.prompt).toBe("Tell me about yourself");
    expect(payload.answers).toHaveLength(1);
    expect(payload.answers[0].provider).toBe("openai");
  });
});
