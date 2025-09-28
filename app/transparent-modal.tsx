
import React from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { router, Stack } from "expo-router";
import { Button } from "@/components/button";

export default function TransparentModalDemo() {
  console.log("TransparentModalDemo rendering...");

  return (
    <>
      <Stack.Screen
        options={{
          title: "Transparent Modal",
          presentation: "transparentModal",
          headerShown: false,
        }}
      />
      <Pressable 
        style={styles.backdrop} 
        onPress={() => {
          console.log("Backdrop pressed, closing transparent modal...");
          router.back();
        }}
      >
        <Pressable 
          style={styles.modal} 
          onPress={(e) => {
            e.stopPropagation();
            console.log("Modal content pressed (not closing)");
          }}
        >
          <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.header}>
              <Text style={styles.title}>Transparent Modal</Text>
              <Button 
                variant="ghost" 
                onPress={() => {
                  console.log("Close button pressed");
                  router.back();
                }}
                style={styles.closeButton}
              >
                ✕
              </Button>
            </View>
            
            <Text style={styles.description}>
              Peekaboo 👻 This is a transparent modal overlay.
            </Text>
            
            <View style={styles.content}>
              <Text style={styles.property}>Transparent Modal Properties</Text>
              <Text style={styles.detail}>• Semi-transparent backdrop</Text>
              <Text style={styles.detail}>• Centered presentation</Text>
              <Text style={styles.detail}>• Background remains visible</Text>
              <Text style={styles.detail}>• Tap outside to dismiss</Text>
            </View>
            
            <View style={styles.feature}>
              <Text style={styles.featureTitle}>Interactive Elements</Text>
              <Text style={styles.featureText}>• Backdrop tap dismisses modal</Text>
              <Text style={styles.featureText}>• Content tap is handled separately</Text>
              <Text style={styles.featureText}>• Close button in header</Text>
            </View>
            
            <Button 
              onPress={() => {
                console.log("Transparent modal button pressed");
                router.back();
              }}
              style={styles.button}
            >
              Got It!
            </Button>
          </ScrollView>
        </Pressable>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: 20,
    maxWidth: 400,
    width: '100%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  container: {
    padding: 20,
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24,
    color: '#666',
    textAlign: 'center',
  },
  content: {
    backgroundColor: '#f8f9fa',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  property: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#FF9500',
  },
  detail: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333',
    marginBottom: 4,
  },
  feature: {
    backgroundColor: '#fff3e0',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9500',
    marginBottom: 20,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#FF9500',
  },
  featureText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  button: {
    marginTop: 'auto',
  },
});
