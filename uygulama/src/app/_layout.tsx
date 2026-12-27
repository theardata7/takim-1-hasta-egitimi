
import React from "react";
import { View } from "react-native";
import { StudioNav } from "../components/studio-nav";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <View style={{flex:1,backgroundColor:"#F5F1E8"}}>
    <StudioNav/>
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="aktivite" />
      <Stack.Screen name="egitim" />
      <Stack.Screen name="egitim-detay" />
      <Stack.Screen name="ilaclarim" />
      <Stack.Screen name="sor" />
      <Stack.Screen name="su-takibi" />
      <Stack.Screen name="tansiyon" />
      <Stack.Screen name="auth" />
      <Stack.Screen name="account" />
      <Stack.Screen name="admin" />
      <Stack.Screen name="yemek-hazirlama" />
      <Stack.Screen name="admin-content" />
    </Stack>
    </View>
  );
}
