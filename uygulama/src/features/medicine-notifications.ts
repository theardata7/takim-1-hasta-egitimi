import { Platform } from "react-native";

type NotificationsApi = typeof import("expo-notifications");

const CHANNEL_ID = "medicine-reminders";

let handlerConfigured = false;

async function loadNotifications(): Promise<NotificationsApi> {
  return import("expo-notifications");
}

function configureForegroundHandler(notifications: NotificationsApi) {
  if (handlerConfigured) return;

  notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  handlerConfigured = true;
}

export async function notificationPermissionStatus() {
  if (Platform.OS === "web") {
    return { supported: false, granted: false };
  }

  const notifications = await loadNotifications();
  const permission = await notifications.getPermissionsAsync();
  return {
    supported: true,
    granted:
      permission.granted ||
      permission.ios?.status ===
        notifications.IosAuthorizationStatus.PROVISIONAL,
  };
}

export async function scheduleMedicineReminders(times: string[]) {
  if (Platform.OS === "web") {
    return { supported: false, granted: false, ids: [] as string[] };
  }
  if (times.length === 0) {
    return { supported: true, granted: true, ids: [] as string[] };
  }

  const notifications = await loadNotifications();
  if (Platform.OS === "android") {
    await notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "İlaç hatırlatmaları",
      importance: notifications.AndroidImportance.DEFAULT,
      description: "Kullanıcının kendi eklediği ilaç saatleri için yerel hatırlatmalar",
    });
  }

  let permission = await notifications.getPermissionsAsync();
  if (!permission.granted) {
    permission = await notifications.requestPermissionsAsync();
  }
  const granted =
    permission.granted ||
    permission.ios?.status ===
    notifications.IosAuthorizationStatus.PROVISIONAL;

  if (!granted) {
    return { supported: true, granted: false, ids: [] as string[] };
  }

  configureForegroundHandler(notifications);

  const ids: string[] = [];
  try {
    for (const time of times) {
      const [hour, minute] = time.split(":").map(Number);
      const id = await notifications.scheduleNotificationAsync({
        content: {
          title: "İlaç saati hatırlatması",
          body: "Kendi sağlık uzmanınızdan aldığınız kullanım planını kontrol edin.",
          data: { type: "medicine-reminder" },
          sound: true,
        },
        trigger: {
          type: notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
          ...(Platform.OS === "android" ? { channelId: CHANNEL_ID } : {}),
        },
      });
      ids.push(id);
    }
  } catch (error) {
    await Promise.all(
      ids.map((id) => notifications.cancelScheduledNotificationAsync(id))
    );
    throw error;
  }

  return { supported: true, granted: true, ids };
}

export async function cancelMedicineReminders(ids: string[]) {
  if (Platform.OS === "web" || ids.length === 0) return;

  const notifications = await loadNotifications();
  await Promise.all(
    ids.map((id) => notifications.cancelScheduledNotificationAsync(id))
  );
}
