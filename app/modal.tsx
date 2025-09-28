
import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { router, Stack } from "expo-router";
import { Button } from "@/components/button";

export default function ModalDemo() {
  console.log("ModalDemo rendering...");

  return (
    <>
      <Stack.Screen
        options={{
          title: "Standard Modal",
          headerLeft: () => (
            <Button 
              variant="ghost" 
              onPress={() => {
                console.log("Closing modal...");
                router.back();
              }}
            >
              Close
            </Button>
          ),
        }}
      />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>Standard Modal</Text>
          <Text style={styles.description}>
            Fancy seeing you here! This is a full-screen modal presentation.
          </Text>
          
          <View style={styles.feature}>
            <Text style={styles.featureTitle}>Modal Properties</Text>
            <Text style={styles.featureText}>• Full screen presentation</Text>
            <Text style={styles.featureText}>• Slides up from bottom</Text>
            <Text style={styles.featureText}>• Has navigation header</Text>
            <Text style={styles.featureText}>• Can be dismissed with close button</Text>
          </View>
          
          <Button 
            onPress={() => {
              console.log("Modal button pressed");
              router.back();
            }}
            style={styles.button}
          >
            Done
          </Button>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
    color: '#333',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 32,
    textAlign: 'center',
    color: '#666',
  },
  feature: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#007AFF',
  },
  featureText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333',
    marginBottom: 4,
  },
  button: {
    marginTop: 'auto',
  },
});
