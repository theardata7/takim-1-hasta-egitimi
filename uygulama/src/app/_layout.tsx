import React from "react";
import { View } from "react-native";
import {StatusBar} from "../components/indigo-primitives";
import {IndigoProvider,useIndigo} from "../components/indigo-theme";
import { Stack } from "expo-router";
import { AccessibilityProvider } from "../components/accessibility";
import { StudioNav } from "../components/studio-nav";

export default function RootLayout(){return <IndigoProvider><AccessibilityProvider><LayoutContent/></AccessibilityProvider></IndigoProvider>;}
function LayoutContent(){
 const {palette}=useIndigo();
 return <View style={{flex:1,backgroundColor:palette.page}}>
   <StatusBar barStyle="light-content"/>
   <Stack screenOptions={{headerShown:false,animation:"fade",contentStyle:{backgroundColor:palette.page}}}>
    <Stack.Screen name="index"/><Stack.Screen name="aktivite"/><Stack.Screen name="istatistik"/><Stack.Screen name="profil"/><Stack.Screen name="egitim"/><Stack.Screen name="egitim-detay"/><Stack.Screen name="ilaclarim"/><Stack.Screen name="sor"/><Stack.Screen name="su-takibi"/><Stack.Screen name="tansiyon"/><Stack.Screen name="auth"/><Stack.Screen name="account"/><Stack.Screen name="admin"/><Stack.Screen name="beslenme"/><Stack.Screen name="kalori"/><Stack.Screen name="tarifler"/><Stack.Screen name="yemek-hazirlama"/><Stack.Screen name="admin-content"/><Stack.Screen name="eczaneler"/><Stack.Screen name="saglik-kuruluslari"/><Stack.Screen name="saglik-merkezi"/><Stack.Screen name="vucut-haritasi"/><Stack.Screen name="tahlil"/><Stack.Screen name="sesli-asistan"/>
   </Stack>
   <StudioNav/>
 </View>;
}
