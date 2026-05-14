import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Image, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { useAuthStore } from '@/store/authStore';
import { useNoticeStore } from '@/store/noticeStore';
import { isFirebaseConfigured, auth } from '@/lib/firebase';

const MENUS = [
  { key: 'members',    label: '회원수첩',   href: '/(tabs)/members'    },
  { key: 'company',    label: '경력관리',   href: '/(tabs)/company'    },
  { key: 'notices',    label: '공지사항',   href: '/(tabs)/notices'    },
  { key: 'schedule',   label: '일정',       href: '/(tabs)/schedule'   },
  { key: 'chat',       label: '대화',       href: '/(tabs)/chat'       },
  { key: 'mail',       label: '메일보내기', href: '/(tabs)/mail'       },
  { key: 'sms',        label: '문자보내기', href: '/(tabs)/sms'        },
  { key: 'accounting', label: '회계',       href: '/(tabs)/accounting' },
  { key: 'mypage',     label: '마이페이지', href: '/(tabs)/mypage'     },
] as const;

interface Props {
  containerStyle?: object;
  onSearchPress?: () => void;
}

export default function AppNavBar({ containerStyle, onSearchPress }: Props) {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const unreadCount = useNoticeStore((s) => s.unreadCount);
  const [drawerOpen, setDrawerOpen] = useState(false);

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

  const navigate = (href: string) => {
    setDrawerOpen(false);
    router.push(href as any);
  };

  return (
    <>
      {/* ── 네비게이션 바 ── */}
      <View style={styles.navbar}>
        <TouchableOpacity style={styles.navBtn} onPress={() => setDrawerOpen(true)}>
          <Ionicons name="menu" size={26} color="#fff" />
        </TouchableOpacity>

        <View style={styles.navCenter}>
          <Image
            source={require('../../../assets/pnu-emblem.png')}
            style={styles.navLogo}
            resizeMode="contain"
          />
          <Text style={styles.navTitle} numberOfLines={1} adjustsFontSizeToFit>
            기술창업대학원
          </Text>
        </View>

        <View style={styles.navRight}>
          <TouchableOpacity style={styles.navBtn} onPress={() => router.push('/(tabs)/notices' as any)}>
            <Ionicons name="notifications-outline" size={24} color="#fff" />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.navBtn} onPress={onSearchPress}>
            <Ionicons name="search-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── 사이드 드로어 (position:absolute — 부모가 relative여야 함) ── */}
      {drawerOpen && (
        <View style={styles.drawerOverlay}>
          <TouchableOpacity style={styles.drawerBackdrop} onPress={() => setDrawerOpen(false)} activeOpacity={1} />
          <View style={styles.drawerPanel}>
            {/* 드로어 헤더 */}
            <View style={styles.drawerHeader}>
              <TouchableOpacity onPress={() => setDrawerOpen(false)}>
                <Ionicons name="close" size={22} color="#fff" />
              </TouchableOpacity>
              <View style={styles.drawerHeaderCenter}>
                <Image source={require('../../../assets/pnu-emblem.png')} style={styles.drawerLogo} resizeMode="contain" />
                <View>
                  <Text style={styles.drawerHeaderSub}>부산대학교</Text>
                  <Text style={styles.drawerHeaderMain}>기술창업대학원</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row' }}>
                <Ionicons name="notifications-outline" size={20} color="#fff" />
                <Ionicons name="search-outline" size={20} color="#fff" style={{ marginLeft: 10 }} />
              </View>
            </View>

            {/* 메뉴 목록 */}
            <ScrollView showsVerticalScrollIndicator={false}>
              {MENUS.map((m, i) => (
                <TouchableOpacity
                  key={m.key}
                  style={[styles.drawerItem, i < MENUS.length - 1 && styles.drawerItemBorder]}
                  onPress={() => navigate(m.href)}
                  activeOpacity={0.75}
                >
                  <Text style={styles.drawerItemText}>{m.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* 하단 버튼 */}
            <View style={styles.drawerFooter}>
              <TouchableOpacity style={styles.btnLogout} onPress={() => { setDrawerOpen(false); handleLogout(); }}>
                <Ionicons name="log-out-outline" size={14} color="#fff" />
                <Text style={styles.btnText}> 로그아웃</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnMypage} onPress={() => navigate('/(tabs)/mypage')}>
                <Ionicons name="person-outline" size={14} color="#fff" />
                <Text style={styles.btnText}> 마이페이지</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  navbar: {
    backgroundColor: '#003876',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  navBtn: { padding: 6, position: 'relative' },
  navCenter: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, justifyContent: 'center', overflow: 'hidden' },
  navLogo: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#fff', flexShrink: 0 },
  navTitle: { color: '#fff', fontSize: 13, fontWeight: '700', flexShrink: 1 },
  navRight: { flexDirection: 'row', alignItems: 'center' },
  badge: {
    position: 'absolute', top: 2, right: 2,
    backgroundColor: '#e53935', borderRadius: 8,
    minWidth: 16, height: 16, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 3,
  },
  badgeText: { color: '#fff', fontSize: 9, fontWeight: '700' },

  /* 드로어 */
  drawerOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, flexDirection: 'row', zIndex: 999 },
  drawerBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
  drawerPanel: { width: '100%', backgroundColor: '#003876', flexDirection: 'column', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  drawerHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'space-between',
  },
  drawerHeaderCenter: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, marginLeft: 6 },
  drawerLogo: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#fff' },
  drawerHeaderSub: { color: 'rgba(255,255,255,0.7)', fontSize: 9 },
  drawerHeaderMain: { color: '#fff', fontSize: 12, fontWeight: '700' },
  drawerItem: { paddingHorizontal: 22, paddingVertical: 15 },
  drawerItemBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.12)' },
  drawerItemText: { color: '#fff', fontSize: 15 },
  drawerFooter: {
    flexDirection: 'row', justifyContent: 'center', gap: 8, padding: 16,
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.15)',
  },
  btnLogout: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#e53935', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 7 },
  btnMypage: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#4caf50', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 7 },
  btnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
});
