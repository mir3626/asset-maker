import { afterEach, describe, expect, test, vi } from "vitest";

vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn(() => ({ mocked: true })),
}));

async function loadSupabaseModule(env: {
  url?: string;
  anonKey?: string;
} = {}) {
  vi.resetModules();

  const metaEnv = import.meta.env as Record<string, string | undefined>;

  if (env.url === undefined) {
    delete metaEnv.VITE_SUPABASE_URL;
  } else {
    metaEnv.VITE_SUPABASE_URL = env.url;
  }

  if (env.anonKey === undefined) {
    delete metaEnv.VITE_SUPABASE_ANON_KEY;
  } else {
    metaEnv.VITE_SUPABASE_ANON_KEY = env.anonKey;
  }

  return import("./supabase");
}

afterEach(() => {
  vi.clearAllMocks();

  const metaEnv = import.meta.env as Record<string, string | undefined>;
  delete metaEnv.VITE_SUPABASE_URL;
  delete metaEnv.VITE_SUPABASE_ANON_KEY;
});

describe("supabase", () => {
  test("env가 없을 때 supabase는 null이다", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const { supabase } = await loadSupabaseModule();

    expect(supabase).toBeNull();
    expect(warnSpy).toHaveBeenCalled();
  });

  test("모듈이 supabase export를 제공한다", async () => {
    const { createClient } = await import("@supabase/supabase-js");
    const module = await loadSupabaseModule({
      url: "https://example.supabase.co",
      anonKey: "anon-key",
    });

    expect(module).toHaveProperty("supabase");
    expect(module.supabase).toEqual({ mocked: true });
    expect(createClient).toHaveBeenCalledWith(
      "https://example.supabase.co",
      "anon-key",
    );
  });
});
