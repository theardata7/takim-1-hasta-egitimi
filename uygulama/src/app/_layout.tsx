
import React from "react";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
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
  );
}
