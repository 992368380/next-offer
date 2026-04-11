import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { AppShellProvider } from "@/components/app-shell-provider";
import { WorkspaceClient } from "@/components/workspace-client";
import type { ProviderCatalogItem } from "@/lib/ai/types";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/workspace"
}));

const providers: ProviderCatalogItem[] = [
  {
    id: "openai",
    label: "ChatGPT",
    website: "https://example.com",
    mode: "mock",
    missing: [],
    model: "demo"
  },
  {
    id: "doubao",
    label: "Doubao",
    website: "https://example.com",
    mode: "mock",
    missing: [],
    model: "demo"
  },
  {
    id: "deepseek",
    label: "DeepSeek",
    website: "https://example.com",
    mode: "mock",
    missing: [],
    model: "demo"
  }
];

describe("WorkspaceClient", () => {
  beforeEach(() => {
    window.localStorage.clear();
    push.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  test("shows a clear validation banner when no primary material is provided", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    render(
      <AppShellProvider>
        <WorkspaceClient providers={providers} />
      </AppShellProvider>
    );

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "让团队开始分析" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "我还没收到可分析的材料。至少先填写一项核心材料：目标岗位、当前简历、优先 JD、重点经历、薄弱点或最怕被问的问题。"
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("starts analysis as soon as a JD is provided", async () => {
    let resolveFetch: ((value: Response) => void) | undefined;
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        })
    );
    vi.stubGlobal("fetch", fetchMock);

    render(
      <AppShellProvider>
        <WorkspaceClient providers={providers} />
      </AppShellProvider>
    );

    const user = userEvent.setup();
    await user.type(
      screen.getByLabelText("第一优先 JD"),
      "负责增长策略、留存优化、跨团队协同和数据分析。"
    );
    await user.click(screen.getByRole("button", { name: "让团队开始分析" }));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "团队分析中..." })).toBeDisabled();
    expect(screen.getAllByText("分析中").length).toBeGreaterThan(0);

    resolveFetch?.(
      new Response(
        JSON.stringify({
          requestId: "test-id",
          prompt: "prompt",
          answers: [
            {
              provider: "openai",
              status: "success",
              text: "# Team Assignment\n- ok"
            },
            {
              provider: "doubao",
              status: "success",
              text: "# 团队分工\n- 好"
            },
            {
              provider: "deepseek",
              status: "success",
              text: "# Risk Review\n- ok"
            }
          ]
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" }
        }
      )
    );

    await waitFor(() => {
      expect(screen.getByText(/团队分工/)).toBeInTheDocument();
    });
  });
});
