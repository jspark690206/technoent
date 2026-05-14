import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { useNoticeStore } from '@/store/noticeStore';

function TabIcon({
  focused, label, iconName, lib,
}: {
  focused: boolean; label: string; iconName: string; lib: 'ion' | 'mci' | 'fa5';
}) {
  const color = focused ? '#003876' : '#555';
  const size = 22;
  const icon =
    lib === 'ion' ? <Ionicons name={iconName as any} size={size} color={color} /> :
    lib === 'fa5' ? <FontAwesome5 name={iconName as any} size={size} color={color} /> :
    <MaterialCommunityIcons name={iconName as any} size={size} color={color} />;

  return (
    <View style={styles.tabItem}>
      {icon}
      <Text style={[styles.label, focused && styles.labelFocused]}>{label}</Text>
    </View>
  );
}

export default function TabLayout() {
  const unreadCount = useNoticeStore((s) => s.unreadCount);

  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarStyle: styles.tabBar,
      tabBarShowLabel: false,
      tabBarScrollEnabled: true,
      tabBarItemStyle: styles.tabBarItem,
    }}>
      <Tabs.Screen name="index"      options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="홈"       iconName="home"                lib="ion" /> }} />
      <Tabs.Screen name="members"    options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="회원수.."  iconName="address-book"          lib="fa5" /> }} />
      <Tabs.Screen name="company"    options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="경력관.."  iconName="office-building"       lib="mci" /> }} />
      <Tabs.Screen name="notices"    options={{ tabBarBadge: unreadCount > 0 ? unreadCount : undefined, tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="공지"    iconName="bullhorn"              lib="fa5" /> }} />
      <Tabs.Screen name="schedule"   options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="일정"    iconName="calendar-month"        lib="mci" /> }} />
      <Tabs.Screen name="chat"       options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="대화"    iconName="chat-processing"       lib="mci" /> }} />
      <Tabs.Screen name="mail"       options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="메일"    iconName="email-outline"         lib="mci" /> }} />
      <Tabs.Screen name="sms"        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="문자"    iconName="message-text-outline"  lib="mci" /> }} />
      <Tabs.Screen name="accounting" options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="회계"    iconName="currency-krw"          lib="mci" /> }} />
      <Tabs.Screen name="mypage"     options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="My Pg"   iconName="account-circle"      lib="mci" /> }} />
      <Tabs.Screen name="admin"      options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="Admin"   iconName="shield-account"        lib="mci" /> }} />
      {/* 탭 바에서 숨길 하위 경로들 */}
      <Tabs.Screen name="members/[id]"          options={{ tabBarButton: () => null }} />
      <Tabs.Screen name="members/memo/[id]"     options={{ tabBarButton: () => null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 60,
    backgroundColor: '#fff',
    borderTopColor: '#ccc',
    borderTopWidth: 1,
  },
  tabBarItem: {
    width: 52,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabItem: { alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 9, color: '#555', marginTop: 2, textAlign: 'center', fontWeight: '500' },
  labelFocused: { color: '#003876', fontWeight: '700' },
});
