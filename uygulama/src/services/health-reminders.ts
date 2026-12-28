import {Platform} from "react-native";

export async function healthReminder(date:Date):Promise<string|null>{
 if(Platform.OS==="web"||date.getTime()<=Date.now())return null;
 try{
  const Notifications=await import("expo-notifications");
  if(Platform.OS==="android")await Notifications.setNotificationChannelAsync("health-calendar",{name:"Sağlık takvimi",importance:Notifications.AndroidImportance.DEFAULT});
  const current=await Notifications.getPermissionsAsync();
  const p=current.granted?current:await Notifications.requestPermissionsAsync();
  if(!p.granted)return null;
  return await Notifications.scheduleNotificationAsync({content:{title:"İyi Yaşam",body:"Sağlık takvimindeki hatırlatmanı kontrol et."},trigger:{type:Notifications.SchedulableTriggerInputTypes.DATE,date,...(Platform.OS==="android"?{channelId:"health-calendar"}:{})}});
 }catch{return null;}
}
export async function cancelHealthReminder(id?:string){if(id&&Platform.OS!=="web"){try{const Notifications=await import("expo-notifications");await Notifications.cancelScheduledNotificationAsync(id);}catch{/* no longer scheduled */}}}
