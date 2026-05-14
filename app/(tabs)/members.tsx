import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TextInput,
  StyleSheet, TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useMemberStore } from '@/store/memberStore';
import { User } from '@/types';
import MemberCard from '@/components/members/MemberCard';
import AppNavBar from '@/components/ui/AppNavBar';
import MemberSearchModal from '@/components/members/MemberSearchModal';
import { isFirebaseConfigured, db } from '@/lib/firebase';
import { DEMO_MEMBERS } from '@/lib/mockData';

export default function MembersScreen() {
  const router = useRouter();
  const { members, searchQuery, setMembers, setSearchQuery, filteredMembers } = useMemberStore();

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      if (members.length === 0) setMembers(DEMO_MEMBERS);
      return;
    }
    const { collection, query, orderBy, onSnapshot } = require('firebase/firestore');
    const q = query(collection(db, 'users'), orderBy('displayName'));
    const unsub = onSnapshot(q, (snap: any) => {
      setMembers(snap.docs.map((d: any) => ({ uid: d.id, ...d.data() } as User)));
    });
    return unsub;
  }, []);

  const [searchOpen, setSearchOpen] = useState(false);
  const results = filteredMembers();

  return (
    <View style={styles.container}>
      {/* 공통 네비게이션 바 (드로어 포함) */}
      <AppNavBar onSearchPress={() => setSearchOpen(true)} />

      {/* 회원 검색 모달 */}
      {searchOpen && <MemberSearchModal onClose={() => setSearchOpen(false)} />}

      {/* 페이지 타이틀 */}
      <View style={styles.pageTitle}>
        <Text style={styles.pageTitleText}>회원수첩</Text>
      </View>

      {/* 검색창 */}
      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          placeholder="이름, 근무지, 업종으로 검색"
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#aaa"
        />
        <Ionicons name="search" size={18} color="#888" />
      </View>

      {/* 목록 서브헤더 */}
      <View style={styles.listHeader}>
        <Text style={styles.listHeaderText}>회원목록</Text>
        <Text style={styles.listHeaderCount}>현재: {results.length} / {members.length}건</Text>
      </View>

      {/* 회원 목록 */}
      <FlatList
        data={results}
        keyExtractor={(item) => item.uid}
        renderItem={({ item }) => (
          <MemberCard
            member={item}
            onPress={() => router.push(`/(tabs)/members/${item.uid}` as any)}
            onChat={() => router.push(`/(tabs)/chat?targetUid=${item.uid}` as any)}
            onMemo={() => router.push(`/(tabs)/members/memo/${item.uid}` as any)}
          />
        )}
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

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    paddingHorizontal: 12,
  },
  searchInput: { flex: 1, paddingVertical: 9, fontSize: 13, color: '#1a1a1a' },

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: '#f5f5f5',
  },
  listHeaderText: { fontSize: 13, fontWeight: '600', color: '#555' },
  listHeaderCount: { fontSize: 12, color: '#888' },

  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: '#999', fontSize: 15 },
});
