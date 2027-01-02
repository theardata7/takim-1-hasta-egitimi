import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getStoredUser, type AuthUser } from "../services/auth-client";
import { dashboardSummary, dateKey, type DashboardSummary } from "../data/dashboard.cjs";

// Read the existing account-scoped storage; no personal data is sent to the server.
export function useHealthSummary() {
 const [summary,setSummary]=useState<DashboardSummary|null>(null);
 const [user,setUser]=useState<AuthUser|null>(null);
 const [error,setError]=useState(false);
 const [loading,setLoading]=useState(true);
 const [attempt,setAttempt]=useState(0);
 useFocusEffect(useCallback(()=>{
  let alive=true;
  setLoading(true);setSummary(null);setUser(null);setError(false);
  async function load(){
   const account=await getStoredUser();
   const suffix="/account-"+(account?encodeURIComponent(account.id):"guest");
   async function read(base:string,tail=""){
    const stored=await AsyncStorage.getItem(base+suffix+tail);
    return stored??(!account?await AsyncStorage.getItem(base+tail):null);
   }
   const today=dateKey(new Date());
   const [water,pressure,activity,medicines,meals]=await Promise.all([
    read("@saglik/su-takibi-v1"),read("@saglik/tansiyon-v1"),
    read("@iyi-yasam/activity-progress-v1"),read("@iyi-yasam/ilaclarim-v1"),
    read("@iyi-yasam/beslenme-v1","/"+today)
   ]);
   if(alive){setUser(account);setSummary(dashboardSummary({water,pressure,activity,medicines,meals}));}
  }
  void load().catch(()=>{if(alive)setError(true);}).finally(()=>{if(alive)setLoading(false);});
  return ()=>{alive=false;};
  // The retry counter intentionally refreshes the same storage keys.
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[attempt]));
 return {summary,user,error,loading,retry:()=>setAttempt(v=>v+1)};
}
