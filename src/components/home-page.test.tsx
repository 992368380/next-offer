import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { AppShellProvider } from "@/components/app-shell-provider";
import { HomePage } from "@/components/home-page";
import type { ProviderCatalogItem } from "@/lib/ai/types";

vi.mock("next/navigation", () => ({
  usePathname: () => "/"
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

describe("HomePage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  test("renders the team-based Chinese landing page", () => {
    render(
      <AppShellProvider>
        <HomePage providers={providers} />
      </AppShellProvider>
    );

    expect(
      screen.getByText("把简历、JD 和真实经历交给一个 AI 面试辅导团队。")
    ).toBeInTheDocument();
    expect(screen.getByText("总教练 / 指挥官")).toBeInTheDocument();
  });

  test("switches the homepage copy to English", () => {
    render(
      <AppShellProvider>
        <HomePage providers={providers} />
      </AppShellProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "EN" }));

    expect(
      screen.getByText(
        "Turn your resume, JD, and real experience into a coordinated AI coaching workflow."
      )
    ).toBeInTheDocument();
    expect(screen.getByText("Head Coach / Orchestrator")).toBeInTheDocument();
  });
});
