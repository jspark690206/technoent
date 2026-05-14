import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, Linking, Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useMemberStore } from '@/store/memberStore';
import { useAuthStore } from '@/store/authStore';
import { isFirebaseConfigured, db } from '@/lib/firebase';
import AppNavBar from '@/components/ui/AppNavBar';

export default function MemoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const members = useMemberStore((s) => s.members);
  const member = members.find((m) => m.uid === id);

  const [content, setContent] = useState('');
  const [memoId, setMemoId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  /* ── 기존 메모 로드 ── */
  useEffect(() => {
    if (!member || !user) return;
    if (!isFirebaseConfigured || !db) return;

    const { collection, query, where, getDocs } = require('firebase/firestore');
    const q = query(
      collection(db, 'memos'),
      where('authorUid', '==', user.uid),
      where('targetUid', '==', member.uid)
    );
    getDocs(q).then((snap: any) => {
      if (!snap.empty) {
        const doc = snap.docs[0];
        setMemoId(doc.id);
        setContent(doc.data().content ?? '');
      }
    });
  }, [member, user]);

  /* ── 저장 ── */
  const handleSave = async () => {
    if (!content.trim()) {
      Alert.alert('알림', '메모 내용을 입력해주세요.');
      return;
    }
    setLoading(true);
    try {
      if (isFirebaseConfigured && db) {
        const { collection, doc, setDoc, addDoc } = await import('firebase/firestore');
        if (memoId) {
          await setDoc(doc(db, 'memos', memoId), {
            authorUid: user?.uid,
            targetUid: member?.uid,
            targetName: member?.displayName,
            content: content.trim(),
            createdAt: new Date(),
          });
        } else {
          const ref = await addDoc(collection(db, 'memos'), {
            authorUid: user?.uid,
            targetUid: member?.uid,
            targetName: member?.displayName,
            content: content.trim(),
            createdAt: new Date(),
          });
          setMemoId(ref.id);
        }
      }
      Alert.alert('저장 완료', '메모가 저장되었습니다.', [
        { text: '확인', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('오류', '저장에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (!member) {
    return (
      <View style={styles.container}>
        <AppNavBar />
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>회원 정보를 찾을 수 없습니다.</Text>
        </View>
      </View>
    );
  }

  const initial = member.displayName.charAt(0);

  return (
    <View style={styles.container}>
      <AppNavBar />

      {/* 페이지 타이틀 */}
      <View style={styles.pageTitle}>
        <Text style={styles.pageTitleMain}>회원수첩</Text>
        <Text style={styles.pageTitleSub}>메모</Text>
      </View>

      <ScrollView style={styles.body} keyboardShouldPersistTaps="handled">

        {/* 회원 정보 카드 */}
        <View style={styles.memberCard}>
          <View style={styles.memberAvatar}>
            <Text style={styles.memberAvatarText}>{initial}</Text>
          </View>
          <View style={styles.memberInfo}>
            <Text style={styles.memberName}>{member.displayName}</Text>
            {!!member.workplace && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>회원사명</Text>
                <Text style={styles.infoValue}>{member.workplace}</Text>
              </View>
            )}
            {!!member.phone && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>휴대폰</Text>
                <TouchableOpacity onPress={() => Linking.openURL(`tel:${member.phone}`)}>
                  <Text style={styles.infoLink}>{member.phone}</Text>
                </TouchableOpacity>
              </View>
            )}
            {!!member.email && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>이메일</Text>
                <TouchableOpacity onPress={() => Linking.openURL(`mailto:${member.email}`)}>
                  <Text style={styles.infoLink} numberOfLines={1}>{member.email}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* 메모 입력 */}
        <View style={styles.memoBox}>
          <TextInput
            style={styles.memoInput}
            value={content}
            onChangeText={setContent}
            placeholder="메모를 입력하세요..."
            placeholderTextColor="#bbb"
            multiline
            textAlignVertical="top"
          />
        </View>

      </ScrollView>

      {/* 하단 버튼 */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.btnList} onPress={() => router.back()}>
          <Text style={styles.btnListText}>목록</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btnSave, loading && styles.btnSaveDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.btnSaveText}>{loading ? '저장 중...' : '저장'}</Text>
        </TouchableOpacity>
      </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pageTitleMain: { fontSize: 16, fontWeight: '700', color: '#1a1a1a' },
  pageTitleSub: { fontSize: 13, color: '#888' },

  body: { flex: 1 },

  /* 회원 카드 */
  memberCard: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    padding: 16,
    margin: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    gap: 14,
  },
  memberAvatar: {
    width: 64,
    height: 64,
    borderRadius: 6,
    backgroundColor: '#003876',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  memberAvatarText: { color: '#fff', fontSize: 26, fontWeight: '700' },
  memberInfo: { flex: 1 },
  memberName: { fontSize: 17, fontWeight: '700', color: '#1a1a1a', marginBottom: 6 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 3, gap: 8 },
  infoLabel: { fontSize: 12, color: '#888', width: 46 },
  infoValue: { fontSize: 13, color: '#333' },
  infoLink: { fontSize: 13, color: '#0057B7' },

  /* 메모 입력 */
  memoBox: {
    backgroundColor: '#FFFDE7',
    marginHorizontal: 12,
    marginBottom: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F9A825',
    padding: 4,
  },
  memoInput: {
    minHeight: 280,
    padding: 12,
    fontSize: 14,
    color: '#333',
    lineHeight: 22,
  },

  /* 하단 버튼 */
  footer: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  btnList: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    paddingVertical: 16,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  btnListText: { fontSize: 16, color: '#555', fontWeight: '600' },
  btnSave: {
    flex: 1,
    backgroundColor: '#0057B7',
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnSaveDisabled: { opacity: 0.6 },
  btnSaveText: { fontSize: 16, color: '#fff', fontWeight: '700' },

  errorBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: '#999', fontSize: 15 },
});
