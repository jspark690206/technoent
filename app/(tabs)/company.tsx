import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, TextInput, Alert, FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { isFirebaseConfigured, db } from '@/lib/firebase';
import { CONSULTING_CATEGORIES } from '@/constants/consulting';
import AppNavBar from '@/components/ui/AppNavBar';
import MemberSearchModal from '@/components/members/MemberSearchModal';

type Category = (typeof CONSULTING_CATEGORIES)[number];

export default function CompanyScreen() {
  const user = useAuthStore((s) => s.user);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [memoMap, setMemoMap] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [showList, setShowList] = useState(false);
  const [memberSearchOpen, setMemberSearchOpen] = useState(false);

  const selected = CONSULTING_CATEGORIES.find((c) => c.key === selectedKey) ?? null;
  const memoContent = selectedKey ? (memoMap[selectedKey] ?? '') : '';

  /* ── 기존 경력 데이터 로드 ── */
  useEffect(() => {
    if (!user || !isFirebaseConfigured || !db) return;
    const { collection, query, where, getDocs } = require('firebase/firestore');
    const q = query(collection(db, 'careers'), where('uid', '==', user.uid));
    getDocs(q).then((snap: any) => {
      const map: Record<string, string> = {};
      snap.docs.forEach((d: any) => {
        const data = d.data();
        if (data.category) map[data.category] = data.detail ?? '';
      });
      setMemoMap(map);
    });
  }, [user]);

  /* ── 저장 ── */
  const handleSave = async () => {
    if (!selectedKey || !user) return;
    setSaving(true);
    try {
      if (isFirebaseConfigured && db) {
        const { collection, query, where, getDocs, addDoc, setDoc, doc } =
          await import('firebase/firestore');
        const q = query(
          collection(db, 'careers'),
          where('uid', '==', user.uid),
          where('category', '==', selectedKey)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          await setDoc(doc(db, 'careers', snap.docs[0].id), {
            uid: user.uid,
            category: selectedKey,
            detail: memoContent,
            createdAt: new Date(),
          });
        } else {
          await addDoc(collection(db, 'careers'), {
            uid: user.uid,
            category: selectedKey,
            detail: memoContent,
            createdAt: new Date(),
          });
        }
      }
      setMemoMap((prev) => ({ ...prev, [selectedKey]: memoContent }));
      Alert.alert('저장 완료', '경력 내용이 저장되었습니다.');
    } catch {
      Alert.alert('오류', '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppNavBar onSearchPress={() => setMemberSearchOpen(true)} />
      {memberSearchOpen && <MemberSearchModal onClose={() => setMemberSearchOpen(false)} />}

      {/* 페이지 타이틀 */}
      <View style={styles.pageTitle}>
        <Text style={styles.pageTitleText}>경력관리</Text>
      </View>

      <View style={styles.body}>
        {/* ── 좌측: 분류 선택 패널 ── */}
        <View style={[styles.leftPanel, showList && styles.leftPanelExpanded]}>

          {/* 분류선택 드롭다운 버튼 — 항상 표시 */}
          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setShowList((v) => !v)}
            activeOpacity={0.8}
          >
            <Text style={styles.dropdownPlaceholder}>분류선택</Text>
            <Ionicons name={showList ? 'chevron-up' : 'chevron-down'} size={16} color="#555" />
          </TouchableOpacity>

          {/* 선택된 분야명 — 항상 표시 (선택 후 파란색) */}
          {selectedKey && !showList && (
            <View style={styles.selectedBadge}>
              <Text style={styles.selectedBadgeText}>{selected?.label}</Text>
            </View>
          )}

          {/* 서브 메뉴 — 드롭다운 클릭 시만 펼침 */}
          {showList && (
            <ScrollView style={styles.categoryList} showsVerticalScrollIndicator={false}>
              {CONSULTING_CATEGORIES.map((cat) => {
                const isSelected = selectedKey === cat.key;
                const hasMemo = !!memoMap[cat.key];
                return (
                  <TouchableOpacity
                    key={cat.key}
                    style={[styles.categoryItem, isSelected && styles.categoryItemSelected]}
                    onPress={() => {
                      setSelectedKey(cat.key);
                      setShowList(false);   // 선택 후 드롭다운 닫힘
                    }}
                    activeOpacity={0.75}
                  >
                    <Text style={[styles.categoryItemText, isSelected && styles.categoryItemTextSelected]}>
                      {cat.label}
                    </Text>
                    {hasMemo && <View style={styles.dot} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>

        {/* ── 우측: 메모 입력 패널 ── */}
        <View style={styles.rightPanel}>
          {selected ? (
            <>
              <View style={styles.memoHeader}>
                <Text style={styles.memoHeaderText}>[{selected.label}]</Text>
              </View>
              <TextInput
                style={styles.memoInput}
                value={memoContent}
                onChangeText={(v) =>
                  setMemoMap((prev) => ({ ...prev, [selectedKey!]: v }))
                }
                placeholder={`${selected.label} 관련 경력 및 주요업무를 입력하세요...`}
                placeholderTextColor="#bbb"
                multiline
                textAlignVertical="top"
              />
              <TouchableOpacity
                style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
                onPress={handleSave}
                disabled={saving}
              >
                <Text style={styles.saveBtnText}>{saving ? '저장 중...' : '저장'}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.emptyRight}>
              <Ionicons name="create-outline" size={40} color="#ccc" />
              <Text style={styles.emptyRightText}>좌측에서 분야를 선택하세요</Text>
            </View>
          )}
        </View>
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
    flexDirection: 'row',
  },

  /* ── 좌측 패널 ── */
  leftPanel: {
    width: 150,
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
    backgroundColor: '#fff',
    flexDirection: 'column',
  },
  leftPanelExpanded: {
    // 서브 메뉴 펼칠 때 좌측 패널이 flex로 늘어남
  },
  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#f9f9f9',
  },
  dropdownPlaceholder: { fontSize: 13, color: '#555', flex: 1, fontWeight: '500' },
  selectedBadge: {
    backgroundColor: '#e8eef7',
    marginHorizontal: 8,
    marginTop: 8,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#003876',
  },
  selectedBadgeText: { fontSize: 11, color: '#003876', fontWeight: '700' },
  dropdownText: { fontSize: 13, color: '#999', flex: 1 },
  dropdownTextSelected: { color: '#003876', fontWeight: '600' },
  categoryListHeader: {
    backgroundColor: '#003876',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  categoryListHeaderText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  categoryList: { flex: 1 },
  categoryItem: {
    paddingHorizontal: 10,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryItemSelected: { backgroundColor: '#e8eef7' },
  categoryItemText: { fontSize: 12, color: '#333', flex: 1 },
  categoryItemTextSelected: { color: '#003876', fontWeight: '700' },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#003876',
    marginLeft: 4,
  },

  /* ── 우측 패널 ── */
  rightPanel: {
    flex: 1,
    flexDirection: 'column',
    padding: 10,
    backgroundColor: '#f5f5f5',
  },
  memoHeader: {
    backgroundColor: '#e8eef7',
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 6,
  },
  memoHeaderText: { fontSize: 13, fontWeight: '700', color: '#003876' },
  memoInput: {
    flex: 1,
    backgroundColor: '#FFFDE7',
    borderWidth: 1,
    borderColor: '#F9A825',
    borderRadius: 4,
    padding: 10,
    fontSize: 13,
    color: '#333',
    lineHeight: 20,
    marginBottom: 8,
  },
  saveBtn: {
    backgroundColor: '#0057B7',
    borderRadius: 4,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },

  emptyRight: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  emptyRightText: { color: '#bbb', fontSize: 13 },
});
