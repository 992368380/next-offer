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

  test("shows the upgraded team section on the workspace", () => {
    render(
      <AppShellProvider>
        <WorkspaceClient providers={providers} />
      </AppShellProvider>
    );

    expect(screen.getByText("简历分析官")).toBeInTheDocument();
    expect(screen.getByText("总指挥")).toBeInTheDocument();
    expect(screen.getByText("用户提交简历与 JD")).toBeInTheDocument();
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
    await switchToEnglish(user);
    await user.click(screen.getByRole("button", { name: "Start Team Analysis" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "I do not have enough material to analyze yet."
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("starts analysis as soon as a JD is provided", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          requestId: "test-id",
          prompt: "prompt",
          answers: [
            {
              provider: "openai",
              status: "success",
              text: "# Agent Team Assignment\n- ok"
            },
            {
              provider: "doubao",
              status: "success",
              text: "# Resume Analyst Output\n- ok"
            },
            {
              provider: "deepseek",
              status: "success",
              text: "# Risk And Gap Analyst\n- ok"
            }
          ]
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" }
        }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    render(
      <AppShellProvider>
        <WorkspaceClient providers={providers} />
      </AppShellProvider>
    );

    const user = userEvent.setup();
    await switchToEnglish(user);
    await user.type(
      screen.getByLabelText("Priority JD"),
      "Own growth strategy, retention optimization, cross-functional execution, and analytics."
    );
    await user.click(screen.getByRole("button", { name: "Start Team Analysis" }));

    expect(fetchMock).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(screen.getAllByText(/Resume Analyst Output/).length).toBeGreaterThan(0);
    });
  });
});

async function switchToEnglish(user: ReturnType<typeof userEvent.setup>) {
  const button = screen.queryByRole("button", { name: "EN" });

  if (button) {
    await user.click(button);
  }
}
