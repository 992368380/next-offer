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

  test("renders the new Chinese agent architecture blocks", () => {
    render(
      <AppShellProvider>
        <HomePage providers={providers} />
      </AppShellProvider>
    );

    expect(screen.getByText("Agent 团队架构")).toBeInTheDocument();
    expect(screen.getByText("简历分析官")).toBeInTheDocument();
    expect(screen.getByText("每次投递的标准 SOP")).toBeInTheDocument();
    expect(screen.getByText("技术实现要点")).toBeInTheDocument();
  });

  test("switches the architecture copy to English", () => {
    render(
      <AppShellProvider>
        <HomePage providers={providers} />
      </AppShellProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "EN" }));

    expect(screen.getByText("Agent architecture")).toBeInTheDocument();
    expect(screen.getByText("Resume Analyst Agent")).toBeInTheDocument();
    expect(screen.getByText("Standard SOP")).toBeInTheDocument();
  });
});
