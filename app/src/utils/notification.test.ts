import {
  getNotificationPermission,
  requestNotificationPermission,
  sendNotification,
} from "./notification";
import { afterEach, describe, expect, test, vi } from "vitest";

describe("notification", () => {
  const originalNotification = window.Notification;

  afterEach(() => {
    Object.defineProperty(window, "Notification", {
      configurable: true,
      writable: true,
      value: originalNotification,
    });
    vi.restoreAllMocks();
  });

  test("returns denied when Notification API is unavailable", () => {
    Object.defineProperty(window, "Notification", {
      configurable: true,
      value: undefined,
    });

    expect(getNotificationPermission()).toBe("denied");
  });

  test("requests notification permission", async () => {
    const requestPermission = vi.fn().mockResolvedValue("granted");

    Object.defineProperty(window, "Notification", {
      configurable: true,
      value: {
        permission: "default",
        requestPermission,
      },
    });

    await expect(requestNotificationPermission()).resolves.toBe("granted");
    expect(requestPermission).toHaveBeenCalledTimes(1);
  });

  test("sends notification only when permission is granted", () => {
    const notificationSpy = vi.fn();

    Object.defineProperty(window, "Notification", {
      configurable: true,
      value: Object.assign(notificationSpy, {
        permission: "granted",
        requestPermission: vi.fn(),
      }),
    });

    sendNotification("Ready", { body: "Done" });

    expect(notificationSpy).toHaveBeenCalledWith("Ready", { body: "Done" });
  });
});
