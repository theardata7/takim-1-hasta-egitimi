import AsyncStorage from "@react-native-async-storage/async-storage";
import { getStoredUser } from "./auth-client";
import { parseMedicineStorage } from "../data/medicines.cjs";
import { cancelHealthReminder } from "./health-reminders";
import { restore } from "../data/health-records.cjs";
import { cancelMedicineReminders } from "../features/medicine-notifications";

export async function accountStorageKey(namespace: string) {
  const user = await getStoredUser();
  return `${namespace}/account-${user ? encodeURIComponent(user.id) : "guest"}`;
}

export async function migrateLegacyGuestValue(
  namespacedKey: string,
  legacyKey: string
) {
  if (!namespacedKey.endsWith("/account-guest")) return;
  const existing = await AsyncStorage.getItem(namespacedKey);
  if (existing !== null) return;
  const legacy = await AsyncStorage.getItem(legacyKey);
  if (legacy !== null) {
    await AsyncStorage.setItem(namespacedKey, legacy);
    await AsyncStorage.removeItem(legacyKey);
  }
}

export async function clearAccountLocalData(userId: string) {
  const marker = `/account-${encodeURIComponent(userId)}`;
  const keys = await AsyncStorage.getAllKeys();
  const userKeys = keys.filter((key) => key.includes(marker));
  if (userKeys.length) await AsyncStorage.multiRemove(userKeys);
}

export async function cancelAccountMedicineReminders(userId: string) {
  const key = `@iyi-yasam/ilaclarim-v1/account-${encodeURIComponent(userId)}`;
  const serialized = await AsyncStorage.getItem(key);
  const healthKey = `@iyi-yasam/health-center-v1/account-${encodeURIComponent(userId)}`;
  const healthRaw=await AsyncStorage.getItem(healthKey);
  if(healthRaw){
    const health=restore(healthRaw);
    for(const record of Object.values(health.records)){
      const reminders=[...(record.appointments||[]),...(record.vaccines||[])];
      await Promise.all(reminders.map(item=>cancelHealthReminder(item.notificationId)));
      record.appointments=(record.appointments||[]).map(item=>({...item,notificationId:undefined}));
      record.vaccines=(record.vaccines||[]).map(item=>({...item,notificationId:undefined}));
    }
    await AsyncStorage.setItem(healthKey,JSON.stringify(health));
  }
  if (serialized === null) return;
  const medicines = parseMedicineStorage(serialized);
  await cancelMedicineReminders(
    medicines.flatMap((medicine) => medicine.notificationIds)
  );
  await AsyncStorage.setItem(
    key,
    JSON.stringify(medicines.map((medicine) => ({ ...medicine, notificationIds: [] })))
  );
}

