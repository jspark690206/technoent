import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppNavBar from '@/components/ui/AppNavBar';

export default function ChatScreen() {
  return (
    <View style={styles.container}>
      <AppNavBar />

      <View style={styles.pageTitle}>
        <Text style={styles.pageTitleText}>대화</Text>
      </View>

      <View style={styles.body}>
        <Ionicons name="chatbubbles-outline" size={72} color="#c8d6e8" />
        <Text style={styles.mainText}>서비스 개설 준비중...</Text>
        <Text style={styles.subText}>더 나은 서비스로 곧 찾아오겠습니다.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', position: 'relative' },
  pageTitle: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e8e8e8',
  },
  pageTitleText: { fontSize: 18, fontWeight: '700', color: '#1a1a1a' },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingBottom: 60,
  },
  mainText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#003876',
  },
  subText: {
    fontSize: 14,
    color: '#999',
  },
});
