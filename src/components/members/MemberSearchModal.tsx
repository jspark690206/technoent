import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, FlatList, Image, Linking, ScrollView, Alert,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { useMemberStore } from '@/store/memberStore';
import { User } from '@/types';
import { isFirebaseConfigured, auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';

const FILTER_OPTIONS = ['전체', '이름', '근무처', '업종', '이메일'];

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
  onClose: () => void;
}

export default function MemberSearchModal({ onClose }: Props) {
  const router = useRouter();
  const members = useMemberStore((s) => s.members);
  const { setUser } = useAuthStore();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [filter, setFilter] = useState('전체');
  const [nameQuery, setNameQuery] = useState('');
  const [companyQuery, setCompanyQuery] = useState('');
  const [results, setResults] = useState<User[]>(members);
  const [searched, setSearched] = useState(false);

  const handleSearch = () => {
    let filtered = members;

    if (nameQuery.trim()) {
      const q = nameQuery.toLowerCase();
      filtered = filtered.filter((m) => {
        if (filter === '전체' || filter === '이름') {
          if (m.displayName.toLowerCase().includes(q)) return true;
        }
        if (filter === '전체' || filter === '이메일') {
          if (m.email.toLowerCase().includes(q)) return true;
        }
        if (filter === '전체' || filter === '업종') {
          if (m.industry.toLowerCase().includes(q)) return true;
        }
        return false;
      });
    }

    if (companyQuery.trim()) {
      const q = companyQuery.toLowerCase();
      filtered = filtered.filter((m) =>
        m.workplace.toLowerCase().includes(q)
      );
    }

    setResults(filtered);
    setSearched(true);
  };

  const handleReset = () => {
    setNameQuery('');
    setCompanyQuery('');
    setFilter('전체');
    setResults(members);
    setSearched(false);
  };

  const handleMemberPress = (member: User) => {
    onClose();
    router.push(`/(tabs)/members/${member.uid}` as any);
  };

  const handleDrawerNavigate = (href: string) => {
    setDrawerOpen(false);
    onClose();
    router.push(href as any);
  };

  const handleLogout = () => {
    Alert.alert('로그아웃', '로그아웃 하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '로그아웃', style: 'destructive',
        onPress: async () => {
          if (isFirebaseConfigured && auth) await signOut(auth);
          setUser(null);
          onClose();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* ── 전체목록 드로어 ── */}
      {drawerOpen && (
        <View style={styles.drawerOverlay}>
          <View style={styles.drawerPanel}>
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
            <ScrollView showsVerticalScrollIndicator={false}>
              {MENUS.map((m, i) => (
                <TouchableOpacity
                  key={m.key}
                  style={[styles.drawerItem, i < MENUS.length - 1 && styles.drawerItemBorder]}
                  onPress={() => handleDrawerNavigate(m.href)}
                  activeOpacity={0.75}
                >
                  <Text style={styles.drawerItemText}>{m.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.drawerFooter}>
              <TouchableOpacity style={styles.btnLogout} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={14} color="#fff" />
                <Text style={styles.btnText}> 로그아웃</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnMypage} onPress={() => handleDrawerNavigate('/(tabs)/mypage')}>
                <Ionicons name="person-outline" size={14} color="#fff" />
                <Text style={styles.btnText}> 마이페이지</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* ── 상단 네비게이션 바 ── */}
      <View style={styles.navbar}>
        <TouchableOpacity style={styles.navBtn} onPress={() => setDrawerOpen(true)}>
          <Ionicons name="menu" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.navCenter}>
          <Image
            source={require('../../../assets/pnu-emblem.png')}
            style={styles.navLogo}
            resizeMode="contain"
          />
          <Text style={styles.navTitleSub}>부산대학교</Text>
          <Text style={styles.navSeparator}> | </Text>
          <Text style={styles.navTitleMain}>기술창업대학원</Text>
        </View>
        <TouchableOpacity style={styles.navBtn} onPress={onClose}>
          <Ionicons name="close" size={26} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* ── 검색 필터 영역 ── */}
      <View style={styles.searchArea}>
        {/* 필터 선택 */}
        <View style={styles.filterRow}>
          {FILTER_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt}
              style={[styles.filterChip, filter === opt && styles.filterChipActive]}
              onPress={() => setFilter(opt)}
            >
              <Text style={[styles.filterChipText, filter === opt && styles.filterChipTextActive]}>
                {opt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 입력 + 검색 버튼 */}
        <View style={styles.inputRow}>
          <View style={styles.inputGroup}>
            <TextInput
              style={styles.searchInput}
              placeholder="회원명"
              value={nameQuery}
              onChangeText={setNameQuery}
              placeholderTextColor="#aaa"
              onSubmitEditing={handleSearch}
            />
            <TextInput
              style={[styles.searchInput, { marginTop: 6 }]}
              placeholder="업체명"
              value={companyQuery}
              onChangeText={setCompanyQuery}
              placeholderTextColor="#aaa"
              onSubmitEditing={handleSearch}
            />
          </View>
          <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
            <Text style={styles.searchBtnText}>검색</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── 결과 카운트 ── */}
      {searched && (
        <View style={styles.resultHeader}>
          <Text style={styles.resultCount}>
            검색결과: <Text style={styles.resultCountBold}>{results.length}건</Text>
          </Text>
          <TouchableOpacity onPress={handleReset}>
            <Text style={styles.resetText}>초기화</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── 결과 목록 ── */}
      <FlatList
        data={results}
        keyExtractor={(item) => item.uid}
        renderItem={({ item }) => <SearchResultCard member={item} onPress={() => handleMemberPress(item)} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>검색 결과가 없습니다.</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

/* ── 검색 결과 카드 ── */
function SearchResultCard({ member, onPress }: { member: User; onPress: () => void }) {
  const initial = member.displayName.charAt(0);
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initial}</Text>
      </View>
      <View style={styles.cardInfo}>
        <View style={styles.cardNameRow}>
          <Text style={styles.cardName}>{member.displayName}</Text>
          <View style={styles.cardActions}>
            <TouchableOpacity style={styles.chatBtn}>
              <MaterialCommunityIcons name="chat-processing-outline" size={15} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.memoBtn}>
              <Text style={styles.memoBtnText}>메모</Text>
            </TouchableOpacity>
          </View>
        </View>
        {!!member.workplace && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>• 근무처</Text>
            <Text style={styles.detailValue} numberOfLines={1}>{member.workplace}</Text>
          </View>
        )}
        {!!member.phone && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>• 휴대폰</Text>
            <TouchableOpacity onPress={() => Linking.openURL(`tel:${member.phone}`)}>
              <Text style={styles.detailLink}>{member.phone}</Text>
            </TouchableOpacity>
          </View>
        )}
        {!!member.email && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>• 이메일</Text>
            <Text style={styles.detailValue} numberOfLines={1}>{member.email}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 998 },

  /* 네비게이션 바 */
  navbar: {
    backgroundColor: '#003876',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
    justifyContent: 'space-between',
  },
  navBtn: { padding: 6 },
  navCenter: { flexDirection: 'row', alignItems: 'center', flex: 1, justifyContent: 'center' },
  navLogo: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', marginRight: 6 },
  navTitleSub: { color: 'rgba(255,255,255,0.75)', fontSize: 11 },
  navSeparator: { color: '#fff', fontSize: 13, fontWeight: '300', marginHorizontal: 2 },
  navTitleMain: { color: '#fff', fontSize: 13, fontWeight: '700' },

  /* 검색 영역 */
  searchArea: {
    backgroundColor: '#003876',
    paddingHorizontal: 12,
    paddingBottom: 14,
    paddingTop: 4,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  filterChip: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  filterChipActive: { backgroundColor: '#fff', borderColor: '#fff' },
  filterChipText: { color: 'rgba(255,255,255,0.75)', fontSize: 12 },
  filterChipTextActive: { color: '#003876', fontWeight: '700' },
  inputRow: { flexDirection: 'row', gap: 8 },
  inputGroup: { flex: 1 },
  searchInput: {
    backgroundColor: '#fff',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#1a1a1a',
  },
  searchBtn: {
    backgroundColor: '#FFD700',
    borderRadius: 4,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBtnText: { color: '#003876', fontSize: 14, fontWeight: '700' },

  /* 결과 헤더 */
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#f5f5f5',
  },
  resultCount: { fontSize: 13, color: '#555' },
  resultCountBold: { fontWeight: '700', color: '#003876' },
  resetText: { fontSize: 12, color: '#0057B7' },

  /* 카드 */
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    gap: 10,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 6,
    backgroundColor: '#003876',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  avatarText: { color: '#fff', fontSize: 22, fontWeight: '700' },
  cardInfo: { flex: 1 },
  cardNameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  cardName: { fontSize: 15, fontWeight: '700', color: '#1a1a1a' },
  cardActions: { flexDirection: 'row', gap: 5 },
  chatBtn: { backgroundColor: '#003876', borderRadius: 4, paddingHorizontal: 7, paddingVertical: 4 },
  memoBtn: { backgroundColor: '#0057B7', borderRadius: 4, paddingHorizontal: 7, paddingVertical: 4 },
  memoBtnText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 2, gap: 6 },
  detailLabel: { fontSize: 11, color: '#666', width: 42 },
  detailValue: { fontSize: 11, color: '#333', flex: 1 },
  detailLink: { fontSize: 11, color: '#0057B7' },

  /* 빈 결과 */
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: '#999', fontSize: 14 },

  /* 드로어 */
  drawerOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 },
  drawerPanel: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#003876', flexDirection: 'column' },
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
