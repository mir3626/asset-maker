import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import App from "./App";

const { presetSelectorMock, usePresetsMock } = vi.hoisted(() => ({
  presetSelectorMock: vi.fn(),
  usePresetsMock: vi.fn(),
}));

vi.mock("./contexts/AuthContext", () => ({
  AuthProvider: ({ children }: { children: ReactNode }) => children,
  useAuth: () => ({
    user: null,
    loading: false,
    signIn: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
  }),
}));

vi.mock("./hooks/usePresets", () => ({
  default: usePresetsMock,
}));

vi.mock("./components/PresetSelector", () => ({
  PresetSelector: (props: unknown) => {
    presetSelectorMock(props);
    return <div data-testid="preset-selector">preset selector</div>;
  },
}));

vi.mock("./utils/notification", () => ({
  getNotificationPermission: () => "default",
  requestNotificationPermission: vi.fn().mockResolvedValue("granted"),
  sendNotification: vi.fn(),
}));

describe("App", () => {
  test("renders heading and auth button", () => {
    usePresetsMock.mockReturnValue({
      presets: [],
      userPresets: [],
      selectedPreset: null,
      loading: false,
      selectPreset: vi.fn(),
      clearPreset: vi.fn(),
      addPreset: vi.fn(),
      editPreset: vi.fn(),
      removePreset: vi.fn(),
      copyPreset: vi.fn(),
    });

    render(<App />);

    expect(screen.getByRole("heading", { name: /Asset Maker/ })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /로그인/ }),
    ).toBeInTheDocument();
  });

  test("renders preset selector", () => {
    usePresetsMock.mockReturnValue({
      presets: [],
      userPresets: [],
      selectedPreset: null,
      loading: false,
      selectPreset: vi.fn(),
      clearPreset: vi.fn(),
      addPreset: vi.fn(),
      editPreset: vi.fn(),
      removePreset: vi.fn(),
      copyPreset: vi.fn(),
    });

    render(<App />);

    expect(screen.getByTestId("preset-selector")).toBeInTheDocument();
    expect(usePresetsMock).toHaveBeenCalledWith(null);
    expect(presetSelectorMock).toHaveBeenCalled();
  });

  test("renders variation selector and notification button", () => {
    usePresetsMock.mockReturnValue({
      presets: [],
      userPresets: [],
      selectedPreset: null,
      loading: false,
      selectPreset: vi.fn(),
      clearPreset: vi.fn(),
      addPreset: vi.fn(),
      editPreset: vi.fn(),
      removePreset: vi.fn(),
      copyPreset: vi.fn(),
    });

    render(<App />);

    expect(screen.getByTestId("variation-selector")).toBeInTheDocument();
    expect(screen.getByTestId("notification-button")).toBeInTheDocument();
  });
});
