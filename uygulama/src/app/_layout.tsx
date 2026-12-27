import React from "react";
import { View, StatusBar } from "react-native";
import { Stack } from "expo-router";
import { StudioNav } from "../components/studio-nav";

export default function RootLayout(){
 return <View style={{flex:1,backgroundColor:"#12383D"}}>
   <StatusBar barStyle="light-content"/>
   <Stack screenOptions={{headerShown:false,animation:"fade",contentStyle:{backgroundColor:"#12383D"}}}>
    <Stack.Screen name="index"/><Stack.Screen name="aktivite"/><Stack.Screen name="istatistik"/><Stack.Screen name="profil"/><Stack.Screen name="egitim"/><Stack.Screen name="egitim-detay"/><Stack.Screen name="ilaclarim"/><Stack.Screen name="sor"/><Stack.Screen name="su-takibi"/><Stack.Screen name="tansiyon"/><Stack.Screen name="auth"/><Stack.Screen name="account"/><Stack.Screen name="admin"/><Stack.Screen name="beslenme"/><Stack.Screen name="kalori"/><Stack.Screen name="tarifler"/><Stack.Screen name="yemek-hazirlama"/><Stack.Screen name="admin-content"/>
   </Stack>
   <StudioNav/>
 </View>;
}
