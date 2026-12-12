import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { isApiConfigured, API_BASE_URL } from "../api/config";
import LoadingView from "../components/LoadingView";
import ConfigErrorScreen from "../screens/ConfigErrorScreen";
import AuthStack from "./AuthStack";
import MainTabs from "./MainTabs";

// Chooses the flow: configuration error -> loading -> auth screens -> main tabs.
export default function RootNavigator() {
  const { status } = useAuth();

  // Fail visibly (not crash) when the API URL is missing in development.
  if (!isApiConfigured) {
    return <ConfigErrorScreen apiUrl={API_BASE_URL} />;
  }

  if (status === "loading") {
    return <LoadingView label="Starting DzStore..." />;
  }

  return (
    <NavigationContainer>
      {status === "authenticated" ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}
