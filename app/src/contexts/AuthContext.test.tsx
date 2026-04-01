import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { AuthProvider, useAuth } from "./AuthContext";

vi.mock("../lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn(() => ({
        data: {
          subscription: {
            unsubscribe: vi.fn(),
          },
        },
      })),
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
    },
  },
}));

function AuthConsumer() {
  const { user, loading } = useAuth();

  return (
    <div>
      <span data-testid="auth-loading">{String(loading)}</span>
      <span data-testid="auth-user">{user ? user.id : "null"}</span>
    </div>
  );
}

describe("AuthContext", () => {
  test("AuthProvider가 children을 렌더링한다", () => {
    render(
      <AuthProvider>
        <div>인증 영역</div>
      </AuthProvider>,
    );

    expect(screen.getByText("인증 영역")).toBeInTheDocument();
  });

  test("useAuth가 초기 상태에서 user null을 반환한다", async () => {
    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("auth-loading")).toHaveTextContent("false");
    });
    expect(screen.getByTestId("auth-user")).toHaveTextContent("null");
  });
});
