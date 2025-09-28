
import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { router, Stack } from "expo-router";
import { Button } from "@/components/button";

export default function FormSheetDemo() {
  console.log("FormSheetDemo rendering...");

  return (
    <>
      <Stack.Screen
        options={{
          title: "Form Sheet Modal",
          headerLeft: () => (
            <Button 
              variant="ghost" 
              onPress={() => {
                console.log("Closing form sheet...");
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
          <Text style={styles.title}>Form Sheet Modal</Text>
          <Text style={styles.description}>
            Up and down! This is a form sheet with detents and a grabber.
          </Text>
          
          <View style={styles.feature}>
            <Text style={styles.featureTitle}>Form Sheet Properties</Text>
            <Text style={styles.featureText}>• Partial screen presentation</Text>
            <Text style={styles.featureText}>• Multiple detent sizes (50%, 80%, 100%)</Text>
            <Text style={styles.featureText}>• Grabber handle visible</Text>
            <Text style={styles.featureText}>• Rounded corners</Text>
            <Text style={styles.featureText}>• Can be dragged to resize</Text>
          </View>
          
          <View style={styles.feature}>
            <Text style={styles.featureTitle}>Interactive Features</Text>
            <Text style={styles.featureText}>• Drag the grabber to resize</Text>
            <Text style={styles.featureText}>• Tap outside to dismiss</Text>
            <Text style={styles.featureText}>• Swipe down to close</Text>
          </View>
          
          <Button 
            onPress={() => {
              console.log("Form sheet button pressed");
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
    marginBottom: 20,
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
    color: '#34C759',
  },
  featureText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333',
    marginBottom: 4,
  },
  button: {
    marginTop: 20,
  },
});
