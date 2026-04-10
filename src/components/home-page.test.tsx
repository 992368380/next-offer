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

  test("switches the homepage copy to English", () => {
    render(
      <AppShellProvider>
        <HomePage providers={providers} />
      </AppShellProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "EN" }));

    expect(
      screen.getByText(
        "Send the same interview question to ChatGPT, Doubao, and DeepSeek."
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Start Comparing Answers" })
    ).toHaveAttribute("href", "/workspace");
  });
});
