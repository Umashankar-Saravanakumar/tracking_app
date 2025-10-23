import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CategoriesScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text variant="headlineMedium" style={styles.title}>
          Categories
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          Organize your activities with categories
        </Text>
        <Text variant="bodyMedium" style={styles.comingSoon}>
          Coming soon...
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  title: {
    marginBottom: 8,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#666',
    marginBottom: 32,
  },
  comingSoon: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
  },
});
