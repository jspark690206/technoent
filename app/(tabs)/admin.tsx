import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { useAuthStore } from '@/store/authStore';
import { isFirebaseConfigured, auth } from '@/lib/firebase';
import AppNavBar from '@/components/ui/AppNavBar';

const ADMIN_MENUS = [
  { key: 'members',    label: '회원 관리',    icon: 'people',              lib: 'ion',  desc: '회원 등록·수정·삭제' },
  { key: 'notices',    label: '공지 관리',    icon: 'megaphone',           lib: 'ion',  desc: '공지사항 등록·수정' },
  { key: 'accounting', label: '회계 관리',    icon: 'cash',                lib: 'ion',  desc: '수입·지출 내역 등록' },
  { key: 'schedule',   label: '일정 관리',    icon: 'calendar',            lib: 'ion',  desc: '전체 일정 등록·수정' },
  { key: 'settings',   label: '시스템 설정',  icon: 'settings',            lib: 'ion',  desc: '앱 설정 및 권한 관리' },
] as const;

export default function AdminScreen() {
  const router = useRouter();
  const { user, setUser } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('로그아웃', '로그아웃 하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '로그아웃', style: 'destructive',
        onPress: async () => {
          if (isFirebaseConfigured && auth) await signOut(auth);
          setUser(null);
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <AppNavBar />

      <View style={styles.pageTitle}>
        <MaterialCommunityIcons name="shield-account" size={20} color="#003876" />
        <Text style={styles.pageTitleText}>Admin</Text>
      </View>

      <ScrollView>
        {/* 관리자 정보 */}
        <View style={styles.adminInfo}>
          <View style={styles.adminAvatar}>
            <Text style={styles.adminAvatarText}>
              {user?.displayName?.charAt(0) ?? 'A'}
            </Text>
          </View>
          <View>
            <Text style={styles.adminName}>{user?.displayName ?? '관리자'}</Text>
            <Text style={styles.adminEmail}>{user?.email ?? ''}</Text>
            <View style={styles.adminBadge}>
              <Text style={styles.adminBadgeText}>관리자</Text>
            </View>
          </View>
        </View>

        {/* 관리 메뉴 */}
        <Text style={styles.sectionLabel}>관리 메뉴</Text>
        <View style={styles.menuList}>
          {ADMIN_MENUS.map((menu, i) => (
            <TouchableOpacity
              key={menu.key}
              style={[styles.menuItem, i < ADMIN_MENUS.length - 1 && styles.menuItemBorder]}
              activeOpacity={0.75}
              onPress={() => Alert.alert('준비중', `${menu.label} 기능은 준비 중입니다.`)}
            >
              <View style={styles.menuIcon}>
                <Ionicons name={menu.icon as any} size={22} color="#003876" />
              </View>
              <View style={styles.menuInfo}>
                <Text style={styles.menuLabel}>{menu.label}</Text>
                <Text style={styles.menuDesc}>{menu.desc}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#ccc" />
            </TouchableOpacity>
          ))}
        </View>

        {/* 로그아웃 */}
        <View style={styles.logoutSection}>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={18} color="#e53935" />
            <Text style={styles.logoutText}>로그아웃</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pageTitleText: { fontSize: 18, fontWeight: '700', color: '#1a1a1a' },

  adminInfo: {
    backgroundColor: '#003876',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  adminAvatar: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#fff',
    justifyContent: 'center', alignItems: 'center',
  },
  adminAvatarText: { fontSize: 24, fontWeight: '700', color: '#003876' },
  adminName: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 2 },
  adminEmail: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginBottom: 6 },
  adminBadge: {
    backgroundColor: '#FFD700',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  adminBadgeText: { fontSize: 11, fontWeight: '700', color: '#003876' },

  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },

  menuList: {
    backgroundColor: '#fff',
    marginHorizontal: 0,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e8e8e8',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuIcon: {
    width: 40, height: 40, borderRadius: 8,
    backgroundColor: '#e8eef7',
    justifyContent: 'center', alignItems: 'center',
  },
  menuInfo: { flex: 1 },
  menuLabel: { fontSize: 15, fontWeight: '600', color: '#1a1a1a', marginBottom: 2 },
  menuDesc: { fontSize: 12, color: '#888' },

  logoutSection: {
    padding: 16,
    marginTop: 8,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e53935',
    borderRadius: 8,
    paddingVertical: 14,
  },
  logoutText: { fontSize: 15, color: '#e53935', fontWeight: '600' },
});
