
import React from "react";
import { Redirect, router, Stack } from "expo-router";
import { Alert } from "react-native";
import { Button } from "@/components/button";
import { WidgetProvider } from "@/contexts/WidgetContext";

export const unstable_settings = {
  initialRouteName: "index",
};

export default function AppIndexLayout() {
  return (
    <WidgetProvider>
      <Stack
        screenOptions={{
          ...(process.env.EXPO_OS !== "ios"
            ? {}
            : {
                headerLargeTitle: true,
                headerTransparent: true,
                headerBlurEffect: "systemChromeMaterial",
                headerLargeTitleShadowVisible: false,
                headerShadowVisible: true,
                headerLargeStyle: {
                  // NEW: Make the large title transparent to match the background.
                  backgroundColor: "transparent",
                },
              }),
        }}
      >
        {/* Modal Demo Screens - These are configured in their individual screen files */}
      </Stack>
    </WidgetProvider>
  );
}
