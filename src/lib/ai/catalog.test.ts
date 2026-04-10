import { afterEach, describe, expect, test, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("getProviderCatalog", () => {
  test("marks providers as unavailable when credentials are missing", async () => {
    vi.stubEnv("ENABLE_DEV_PROVIDER_MOCKS", "false");

    const { getProviderCatalog } = await import("@/lib/ai/catalog");
    const catalog = getProviderCatalog();

    expect(catalog.every((provider) => provider.mode === "unavailable")).toBe(true);
  });

  test("switches providers to mock mode in local demo mode", async () => {
    vi.stubEnv("ENABLE_DEV_PROVIDER_MOCKS", "true");

    const { getProviderCatalog } = await import("@/lib/ai/catalog");
    const catalog = getProviderCatalog();

    expect(catalog.every((provider) => provider.mode === "mock")).toBe(true);
  });
});
