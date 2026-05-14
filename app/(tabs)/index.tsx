import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TextInput,
  Image,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { useAuthStore } from '@/store/authStore';
import { useNoticeStore } from '@/store/noticeStore';
import { isFirebaseConfigured, auth } from '@/lib/firebase';

/* ── 메뉴 정의 ── */
const MENUS = [
  { key: 'members',    label: '회원수첩',  icon: 'address-book',       lib: 'fa5',  href: '/(tabs)/members'    },
  { key: 'company',    label: '경력관리',  icon: 'office-building',     lib: 'mci',  href: '/(tabs)/company'    },
  { key: 'notices',    label: '공지사항',  icon: 'bullhorn',            lib: 'fa5',  href: '/(tabs)/notices'    },
  { key: 'schedule',   label: '일정',      icon: 'calendar-month',      lib: 'mci',  href: '/(tabs)/schedule'   },
  { key: 'chat',       label: '대화',      icon: 'chat-processing',     lib: 'mci',  href: '/(tabs)/chat'       },
  { key: 'mail',       label: '메일보내기', icon: 'email-outline',      lib: 'mci',  href: '/(tabs)/mail'       },
  { key: 'sms',        label: '문자보내기', icon: 'message-text-outline',lib: 'mci',  href: '/(tabs)/sms'        },
  { key: 'accounting', label: '회계',      icon: 'currency-krw',        lib: 'mci',  href: '/(tabs)/accounting' },
  { key: 'mypage',     label: '마이페이지', icon: 'account-circle',     lib: 'mci',  href: '/(tabs)/mypage'     },
] as const;

/* ── 아이콘 렌더러 ── */
function MenuIcon({ icon, lib }: { icon: string; lib: string }) {
  const color = '#0057B7';
  const size = 36;
  if (lib === 'fa5') return <FontAwesome5 name={icon as any} size={size} color={color} />;
  return <MaterialCommunityIcons name={icon as any} size={size} color={color} />;
}

/* ── 사이드 드로어 (폰 프레임 안에 절대 위치) ── */
function SideDrawer({
  visible, onClose, onNavigate, onLogout,
}: {
  visible: boolean;
  onClose: () => void;
  onNavigate: (href: string) => void;
  onLogout: () => void;
}) {
  if (!visible) return null;
  return (
    <View style={drawer.overlay}>
      {/* 어두운 배경 탭 → 닫기 */}
      <TouchableOpacity style={drawer.backdrop} onPress={onClose} activeOpacity={1} />

      {/* 드로어 패널 */}
      <View style={drawer.panel}>
        {/* 헤더 */}
        <View style={drawer.header}>
          <TouchableOpacity onPress={onClose} style={drawer.closeBtn}>
            <Ionicons name="close" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={drawer.headerCenter}>
            <Image
              source={require('../../assets/pnu-emblem.png')}
              style={drawer.headerLogo}
              resizeMode="contain"
            />
            <View>
              <Text style={drawer.headerSub}>부산대학교</Text>
              <Text style={drawer.headerMain}>기술창업대학원</Text>
            </View>
          </View>
          <View style={drawer.headerIcons}>
            <Ionicons name="notifications-outline" size={20} color="#fff" />
            <Ionicons name="search-outline" size={20} color="#fff" style={{ marginLeft: 10 }} />
          </View>
        </View>

        {/* 메뉴 목록 */}
        <ScrollView style={drawer.list} showsVerticalScrollIndicator={false}>
          {MENUS.map((menu, idx) => (
            <TouchableOpacity
              key={menu.key}
              style={[drawer.item, idx < MENUS.length - 1 && drawer.itemBorder]}
              onPress={() => onNavigate(menu.href)}
              activeOpacity={0.75}
            >
              <Text style={drawer.itemText}>{menu.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* 하단 버튼 */}
        <View style={drawer.footer}>
          <TouchableOpacity style={drawer.footerBtnLogout} onPress={onLogout}>
            <Ionicons name="log-out-outline" size={14} color="#fff" />
            <Text style={drawer.footerBtnText}> 로그아웃</Text>
          </TouchableOpacity>
          <TouchableOpacity style={drawer.footerBtnMypage} onPress={() => onNavigate('/(tabs)/mypage')}>
            <Ionicons name="person-outline" size={14} color="#fff" />
            <Text style={drawer.footerBtnText}> 마이페이지</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const drawer = StyleSheet.create({
  /* 폰 프레임 전체를 덮는 절대 위치 오버레이 */
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
  backdrop: {
    display: 'none' as any,
  },
  panel: {
    flex: 1,
    backgroundColor: '#003876',
    flexDirection: 'column',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'space-between',
  },
  closeBtn: { padding: 4 },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    marginLeft: 6,
  },
  headerLogo: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  headerSub: { color: 'rgba(255,255,255,0.7)', fontSize: 9 },
  headerMain: { color: '#fff', fontSize: 12, fontWeight: '700' },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  list: { flex: 1 },
  item: { paddingHorizontal: 22, paddingVertical: 15 },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.12)',
  },
  itemText: { color: '#fff', fontSize: 15, fontWeight: '400' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
  },
  footerBtnLogout: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e53935',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  footerBtnMypage: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4caf50',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  footerBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
});

export default function HomeScreen() {
  const router = useRouter();
  const { user, setUser } = useAuthStore();
  const { notices, unreadCount } = useNoticeStore();
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const recentNotices = notices.slice(0, 3);

  const handleLogout = async () => {
    if (isFirebaseConfigured && auth) await signOut(auth);
    setUser(null);
    router.replace('/(auth)/login');
  };

  const handleSearch = () => {
    if (!search.trim()) return;
    router.push('/(tabs)/members' as any);
  };

  const handleDrawerNavigate = (href: string) => {
    setMenuOpen(false);
    router.push(href as any);
  };

  return (
    <View style={styles.container}>

      {/* ── 사이드 드로어 (폰 프레임 안 절대 위치) ── */}
      <SideDrawer
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={handleDrawerNavigate}
        onLogout={() => { setMenuOpen(false); handleLogout(); }}
      />

      {/* ── 헤더 ── */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBtn} onPress={() => setMenuOpen(true)}>
          <Ionicons name="menu" size={26} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Image
            source={require('../../assets/pnu-emblem.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />
          <Text style={styles.headerTitle} numberOfLines={1} adjustsFontSizeToFit>기술창업대학원</Text>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => router.push('/(tabs)/notices' as any)}
          >
            <Ionicons name="notifications-outline" size={24} color="#fff" />
            {unreadCount > 0 && (
              <View style={styles.notiBadge}>
                <Text style={styles.notiBadgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── 사용자 정보 바 ── */}
      <View style={styles.userBar}>
        <Text style={styles.userBarText}>
          <Text style={styles.userBarName}>{user?.displayName ?? '회원'}</Text>
          {user?.workplace ? `  /  ${user.workplace}` : ''}
        </Text>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>

        {/* ── 검색창 ── */}
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="검색어를 입력하세요"
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={handleSearch}
            placeholderTextColor="#aaa"
            returnKeyType="search"
          />
          <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
            <Ionicons name="search" size={20} color="#0057B7" />
          </TouchableOpacity>
        </View>

        {/* ── 공지사항 미리보기 ── */}
        <View style={styles.noticeBox}>
          <View style={styles.noticeBoxHeader}>
            <Text style={styles.noticeBoxTitle}>공지사항</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/notices' as any)}>
              <Text style={styles.noticeBoxMore}>전체보기 ›</Text>
            </TouchableOpacity>
          </View>
          {recentNotices.length > 0 ? (
            recentNotices.map((n) => {
              const isUnread = user && !n.readBy.includes(user.uid);
              return (
                <TouchableOpacity
                  key={n.id}
                  style={styles.noticeItem}
                  onPress={() => router.push('/(tabs)/notices' as any)}
                >
                  <Text style={styles.notiDot}>•</Text>
                  <Text
                    style={[styles.noticeItemText, isUnread && styles.noticeItemUnread]}
                    numberOfLines={1}
                  >
                    {n.title}
                  </Text>
                </TouchableOpacity>
              );
            })
          ) : (
            <Text style={styles.noticeEmpty}>공지사항이 없습니다.</Text>
          )}
        </View>

        {/* ── 메뉴 그리드 ── */}
        <View style={styles.grid}>
          {MENUS.map((menu) => (
            <TouchableOpacity
              key={menu.key}
              style={styles.menuCard}
              onPress={() => router.push(menu.href as any)}
              activeOpacity={0.75}
            >
              <View style={styles.menuIconWrap}>
                <MenuIcon icon={menu.icon} lib={menu.lib} />
                {menu.key === 'notices' && unreadCount > 0 && (
                  <View style={styles.menuBadge}>
                    <Text style={styles.menuBadgeText}>{unreadCount}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.menuLabel}>{menu.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5', position: 'relative' },

  /* 헤더 */
  header: {
    backgroundColor: '#003876',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  headerBtn: {
    padding: 6,
    position: 'relative',
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  headerLogo: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#fff',
    flexShrink: 0,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  notiBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#e53935',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  notiBadgeText: { color: '#fff', fontSize: 9, fontWeight: '700' },

  /* 사용자 바 */
  userBar: {
    backgroundColor: '#e8eef7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#d0d8e8',
  },
  userBarText: { fontSize: 13, color: '#555' },
  userBarName: { fontWeight: '700', color: '#003876' },

  /* 바디 */
  body: { flex: 1 },

  /* 검색창 */
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#0057B7',
    overflow: 'hidden',
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1a1a1a',
  },
  searchBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },

  /* 공지사항 박스 */
  noticeBox: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginBottom: 12,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  noticeBoxHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  noticeBoxTitle: { fontSize: 14, fontWeight: '700', color: '#003876' },
  noticeBoxMore: { fontSize: 12, color: '#0057B7' },
  noticeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
    gap: 6,
  },
  notiDot: { color: '#0057B7', fontSize: 14 },
  noticeItemText: { flex: 1, fontSize: 13, color: '#444' },
  noticeItemUnread: { fontWeight: '700', color: '#1a1a1a' },
  noticeEmpty: { padding: 14, fontSize: 13, color: '#999', textAlign: 'center' },

  /* 메뉴 그리드 */
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
    paddingBottom: 20,
    gap: 8,
  },
  menuCard: {
    width: '30.5%',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingVertical: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
  },
  menuIconWrap: {
    position: 'relative',
    marginBottom: 8,
  },
  menuLabel: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
    textAlign: 'center',
  },
  menuBadge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: '#e53935',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  menuBadgeText: { color: '#fff', fontSize: 9, fontWeight: '700' },
});
