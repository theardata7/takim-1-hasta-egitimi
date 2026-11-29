import { Platform } from "react-native";

type NotificationsApi = typeof import("expo-notifications");

const REMINDER_STORAGE_KEY = "@iyi-yasam/activity-reminder-v1";

async function loadNotifications(): Promise<NotificationsApi> {
  return import("expo-notifications");
}

export async function scheduleActivityReminder(time: string) {
  if (Platform.OS === "web") {
    return {
      supported: false,
      granted: false,
      id: null as string | null,
    };
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new Error("Hatırlatma saatini SS:DD biçiminde gir.");
  }

  const notifications = await loadNotifications();
  const [hour, minute] = time.split(":").map(Number);
  let permission = await notifications.getPermissionsAsync();
  if (!permission.granted) {
    permission = await notifications.requestPermissionsAsync();
  }
  const granted =
    permission.granted ||
    permission.ios?.status ===
      notifications.IosAuthorizationStatus.PROVISIONAL;
  if (!granted) return { supported: true, granted: false, id: null };

  const scheduled = await notifications.getAllScheduledNotificationsAsync();
  const oldReminder = scheduled.find(
    (notification) => notification.content.data?.type === "activity-reminder"
  );
  if (oldReminder) {
    await notifications.cancelScheduledNotificationAsync(
      oldReminder.identifier
    );
  }

  const id = await notifications.scheduleNotificationAsync({
    content: {
      title: "Hareket molan",
      body: "Bugünkü hareket planını kendine uygun biçimde gözden geçir.",
      data: { type: "activity-reminder" },
    },
    trigger: {
      type: notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
  return { supported: true, granted: true, id };
}

export async function cancelActivityReminder(id: string | null) {
  if (Platform.OS === "web" || !id) return;
  const notifications = await loadNotifications();
  await notifications.cancelScheduledNotificationAsync(id);
}

export { REMINDER_STORAGE_KEY };
