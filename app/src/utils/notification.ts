const FALLBACK_PERMISSION: NotificationPermission = "denied";

export function getNotificationPermission(): NotificationPermission {
  if (typeof window === "undefined" || typeof window.Notification === "undefined") {
    return FALLBACK_PERMISSION;
  }

  return window.Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window === "undefined" || typeof window.Notification === "undefined") {
    return FALLBACK_PERMISSION;
  }

  return window.Notification.requestPermission();
}

export function sendNotification(
  title: string,
  options?: NotificationOptions,
): void {
  if (
    typeof window === "undefined" ||
    typeof window.Notification === "undefined" ||
    window.Notification.permission !== "granted"
  ) {
    return;
  }

  new window.Notification(title, options);
}
