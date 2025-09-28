
import React, { useEffect } from "react";
import { Stack, router } from "expo-router";
import { View, Text, StyleSheet, Pressable, ScrollView, Alert } from "react-native";
import { Button } from "@/components/button";

export default function HomeScreen() {
  useEffect(() => {
    console.log("HomeScreen mounted successfully!");
    // Automatically navigate to the finance app
    const timer = setTimeout(() => {
      console.log("Auto-navigating to Finance App");
      try {
        router.replace("/(tabs)/" as any);
        console.log("Auto-navigation to finance app successful!");
      } catch (error) {
        console.error("Auto-navigation error:", error);
        Alert.alert("Navigation Error", `Could not navigate to Finance App: ${error}`);
      }
    }, 100); // Small delay to ensure proper mounting

    return () => clearTimeout(timer);
  }, []);

  const handleTestAlert = () => {
    console.log("Test button pressed");
    Alert.alert("Success!", "The app is working correctly! 🎉");
  };

  console.log("Rendering HomeScreen");

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: "Finance Tracker",
          headerShown: true,
        }}
      />
      
      <ScrollView contentContainerStyle={styles.content}>
        {/* Status Card */}
        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>✅ App Status</Text>
          <Text style={styles.statusText}>React Native app is running</Text>
          <Text style={styles.statusText}>Expo Router is working</Text>
          <Text style={styles.statusText}>Components are rendering</Text>
          <Text style={styles.statusText}>Loading Finance Tracker...</Text>
        </View>

        {/* Main App Card */}
        <View style={styles.mainCard}>
          <Text style={styles.appIcon}>💰</Text>
          <View style={styles.appInfo}>
            <Text style={styles.appTitle}>Finance Tracker</Text>
            <Text style={styles.appDescription}>
              Track your mutton and beef business transactions
            </Text>
          </View>
        </View>

        {/* Test Button Only */}
        <View style={styles.buttonContainer}>
          <Button 
            variant="outline" 
            onPress={handleTestAlert}
            style={styles.testButton}
          >
            Test App
          </Button>
        </View>

        {/* Modal Demos */}
        <Text style={styles.sectionTitle}>Demo Features</Text>
        
        <Pressable 
          style={styles.demoItem}
          onPress={() => router.push("/modal")}
        >
          <Text style={styles.demoText}>📱 Standard Modal</Text>
        </Pressable>
        
        <Pressable 
          style={styles.demoItem}
          onPress={() => router.push("/formsheet")}
        >
          <Text style={styles.demoText}>📋 Form Sheet</Text>
        </Pressable>
        
        <Pressable 
          style={styles.demoItem}
          onPress={() => router.push("/transparent-modal")}
        >
          <Text style={styles.demoText}>🔍 Transparent Modal</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
    flexGrow: 1,
  },
  statusCard: {
    backgroundColor: '#e8f5e8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#388E3C',
    marginBottom: 4,
  },
  mainCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  appIcon: {
    fontSize: 40,
    marginRight: 16,
  },
  appInfo: {
    flex: 1,
  },
  appTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  appDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
  buttonContainer: {
    gap: 12,
    marginBottom: 24,
  },
  testButton: {
    borderColor: '#007AFF',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  demoItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  demoText: {
    fontSize: 16,
    color: '#333',
  },
});
