import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  Modal, ScrollView, TouchableOpacity, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNoticeStore } from '@/store/noticeStore';
import { useAuthStore } from '@/store/authStore';
import { Notice } from '@/types';
import AppNavBar from '@/components/ui/AppNavBar';
import MemberSearchModal from '@/components/members/MemberSearchModal';
import { isFirebaseConfigured, db } from '@/lib/firebase';
import { DEMO_NOTICES } from '@/lib/mockData';

const PAGE_SIZE = 20;

export default function NoticesScreen() {
  const { notices, setNotices, setUnreadCount, markAsRead } = useNoticeStore();
  const user = useAuthStore((s) => s.user);

  const [selected, setSelected] = useState<Notice | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [memberSearchOpen, setMemberSearchOpen] = useState(false);

  /* ── 데이터 로드 ── */
  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setNotices(DEMO_NOTICES);
      if (user) {
        setUnreadCount(DEMO_NOTICES.filter((n) => !n.readBy.includes(user.uid)).length);
      }
      return;
    }
    const { collection, query, orderBy, onSnapshot } = require('firebase/firestore');
    const q = query(collection(db, 'notices'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap: any) => {
      const data = snap.docs.map((d: any) => ({ id: d.id, ...d.data() } as Notice));
      setNotices(data);
      if (user) setUnreadCount(data.filter((n: Notice) => !n.readBy.includes(user.uid)).length);
    });
    return unsub;
  }, [user]);

  /* ── 검색 필터 ── */
  const filtered = notices.filter((n) =>
    !searchQuery.trim() ||
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  /* ── 공지 열람 ── */
  const openNotice = async (notice: Notice) => {
    setSelected(notice);
    if (!user || notice.readBy.includes(user.uid)) return;
    markAsRead(notice.id, user.uid);
    if (isFirebaseConfigured && db) {
      const { doc, updateDoc, arrayUnion } = await import('firebase/firestore');
      await updateDoc(doc(db, 'notices', notice.id), { readBy: arrayUnion(user.uid) });
    }
  };

  const isPinned = (notice: Notice) => notice.title.startsWith('[중요]') || notice.title.startsWith('[공지]');

  return (
    <View style={styles.container}>
      <AppNavBar onSearchPress={() => setMemberSearchOpen(true)} />
      {memberSearchOpen && <MemberSearchModal onClose={() => setMemberSearchOpen(false)} />}

      {/* 페이지 타이틀 */}
      <View style={styles.pageTitle}>
        <Text style={styles.pageTitleText}>공지사항 {page}페이지</Text>
      </View>

      {/* 검색창 */}
      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          placeholder="검색어를 입력하세요."
          value={searchQuery}
          onChangeText={(v) => { setSearchQuery(v); setPage(1); }}
          placeholderTextColor="#aaa"
        />
        <Ionicons name="search" size={20} color="#0057B7" />
      </View>

      {/* 공지 목록 */}
      <FlatList
        data={paged}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => {
          const isUnread = user && !item.readBy.includes(user.uid);
          const pinned = isPinned(item);
          const num = filtered.length - ((page - 1) * PAGE_SIZE) - index;
          return (
            <TouchableOpacity style={styles.item} onPress={() => openNotice(item)} activeOpacity={0.75}>
              {/* 번호/핀 */}
              <View style={styles.itemNum}>
                {pinned
                  ? <Ionicons name="notifications" size={16} color="#e53935" />
                  : <Text style={styles.itemNumText}>{num}</Text>
                }
              </View>
              {/* 내용 */}
              <View style={styles.itemBody}>
                <Text
                  style={[styles.itemTitle, isUnread && styles.itemTitleUnread]}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
                <Text style={styles.itemMeta}>
                  {item.authorName}
                  {'  '}
                  {new Date(item.createdAt).toLocaleDateString('ko-KR', { month: '2-digit', day: '2-digit' })}
                  {'  '}
                  {new Date(item.createdAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>공지사항이 없습니다.</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 16 }}
      />

      {/* 페이지 네이션 */}
      {totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity
            style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
            onPress={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            <Text style={styles.pageBtnText}>‹ 이전</Text>
          </TouchableOpacity>
          <Text style={styles.pageInfo}>{page} / {totalPages}</Text>
          <TouchableOpacity
            style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
            onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            <Text style={styles.pageBtnText}>다음 ›</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 상세 모달 */}
      <Modal visible={selected !== null} animationType="slide" onRequestClose={() => setSelected(null)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalNavbar}>
            <TouchableOpacity onPress={() => setSelected(null)}>
              <Text style={styles.modalBack}>← 목록으로</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalBody}>
            <Text style={styles.noticeTitle}>{selected?.title}</Text>
            <Text style={styles.noticeMeta}>
              {selected?.authorName}{'  '}
              {selected ? new Date(selected.createdAt).toLocaleDateString('ko-KR') : ''}
            </Text>
            <View style={styles.divider} />
            <Text style={styles.noticeContent}>{selected?.content}</Text>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', position: 'relative' },

  pageTitle: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e8e8e8',
  },
  pageTitleText: { fontSize: 15, fontWeight: '700', color: '#1a1a1a' },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginVertical: 8,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#0057B7',
    paddingHorizontal: 12,
  },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 14, color: '#1a1a1a' },

  item: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 10,
  },
  itemNum: {
    width: 28,
    alignItems: 'center',
    flexShrink: 0,
  },
  itemNumText: { fontSize: 13, color: '#888' },
  itemBody: { flex: 1 },
  itemTitle: { fontSize: 14, color: '#333', marginBottom: 3 },
  itemTitleUnread: { fontWeight: '700', color: '#1a1a1a' },
  itemMeta: { fontSize: 11, color: '#999' },
  separator: { height: 1, backgroundColor: '#f0f0f0' },

  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: '#999', fontSize: 14 },

  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  pageBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: '#003876',
    borderRadius: 4,
  },
  pageBtnDisabled: { backgroundColor: '#ccc' },
  pageBtnText: { color: '#fff', fontSize: 13 },
  pageInfo: { fontSize: 13, color: '#555' },

  modalContainer: { flex: 1, backgroundColor: '#fff' },
  modalNavbar: {
    backgroundColor: '#003876',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  modalBack: { color: '#fff', fontSize: 14 },
  modalBody: { padding: 20 },
  noticeTitle: { fontSize: 18, fontWeight: '700', color: '#1a1a1a', marginBottom: 8 },
  noticeMeta: { fontSize: 12, color: '#888', marginBottom: 12 },
  divider: { height: 1, backgroundColor: '#eee', marginBottom: 16 },
  noticeContent: { fontSize: 15, color: '#333', lineHeight: 24 },
});
