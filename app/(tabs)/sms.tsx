import React, { useState, useMemo } from 'react';
import {
  View, Text, TouchableOpacity,
  StyleSheet, Alert, Linking, SectionList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMemberStore } from '@/store/memberStore';
import { User } from '@/types';
import AppNavBar from '@/components/ui/AppNavBar';
import MemberSearchModal from '@/components/members/MemberSearchModal';

const MAX_SELECT = 20;

function getInitial(name: string): string {
  const code = name.charCodeAt(0) - 0xAC00;
  if (code < 0) return name.charAt(0).toUpperCase();
  const initials = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  return initials[Math.floor(code / 588)] ?? name.charAt(0);
}

export default function SmsScreen() {
  const members = useMemberStore((s) => s.members).filter((m) => !!m.phone);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [memberSearchOpen, setMemberSearchOpen] = useState(false);

  const sections = useMemo(() => {
    const sorted = [...members].sort((a, b) => a.displayName.localeCompare(b.displayName, 'ko'));
    const map = new Map<string, User[]>();
    sorted.forEach((m) => {
      const key = getInitial(m.displayName);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(m);
    });
    return Array.from(map.entries()).map(([title, data]) => ({ title, data }));
  }, [members]);

  const toggle = (uid: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(uid)) {
        next.delete(uid);
      } else {
        if (next.size >= MAX_SELECT) {
          Alert.alert('알림', `최대 ${MAX_SELECT}명까지 선택할 수 있습니다.`);
          return prev;
        }
        next.add(uid);
      }
      return next;
    });
  };

  const handleSend = () => {
    const targets = members.filter((m) => selected.has(m.uid));
    const phones = targets.map((m) => m.phone).join(';');
    if (!phones) {
      Alert.alert('알림', '수신자를 선택해주세요.');
      return;
    }
    const url = `sms:${phones}`;
    Linking.openURL(url).catch(() =>
      Alert.alert('오류', '문자 앱을 열 수 없습니다.')
    );
  };

  return (
    <View style={styles.container}>
      <AppNavBar onSearchPress={() => setMemberSearchOpen(true)} />
      {memberSearchOpen && <MemberSearchModal onClose={() => setMemberSearchOpen(false)} />}

      {/* 페이지 타이틀 */}
      <View style={styles.pageTitle}>
        <Text style={styles.pageTitleText}>문자보내기</Text>
      </View>

      {/* 서브 헤더 */}
      <View style={styles.subHeader}>
        <Text style={styles.subHeaderLeft}>회원목록</Text>
        <Text style={styles.subHeaderRight}>전체 {members.length}건</Text>
      </View>

      {/* 선택 정보 + 발송 버튼 */}
      <View style={styles.selectionBar}>
        <Text style={styles.selectionText}>
          최대 {MAX_SELECT}명중{' '}
          <Text style={styles.selectionCount}>{selected.size}</Text>
          {' '}/ {MAX_SELECT} 선택
        </Text>
        <TouchableOpacity
          style={[styles.sendBtn, selected.size === 0 && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={selected.size === 0}
        >
          <Text style={styles.sendBtnText}>선택문자보내기</Text>
        </TouchableOpacity>
      </View>

      {/* 회원 목록 (초성 그룹) */}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.uid}
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderText}>{title}</Text>
          </View>
        )}
        renderItem={({ item }) => {
          const isSelected = selected.has(item.uid);
          return (
            <TouchableOpacity
              style={[styles.row, isSelected && styles.rowSelected]}
              onPress={() => toggle(item.uid)}
              activeOpacity={0.75}
            >
              <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
                {isSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
              </View>
              <Text style={styles.rowName}>{item.displayName}</Text>
              <TouchableOpacity onPress={() => Linking.openURL(`tel:${item.phone}`)}>
                <Text style={styles.rowPhone}>{item.phone}</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          );
        }}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>연락처가 등록된 회원이 없습니다.</Text>
          </View>
        }
        stickySectionHeadersEnabled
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

  subHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f5f5f5',
  },
  subHeaderLeft: { fontSize: 13, fontWeight: '600', color: '#555' },
  subHeaderRight: { fontSize: 13, color: '#888' },

  selectionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e8e8e8',
  },
  selectionText: { fontSize: 13, color: '#555' },
  selectionCount: { fontWeight: '700', color: '#003876' },
  sendBtn: {
    backgroundColor: '#003876',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  sendBtnDisabled: { backgroundColor: '#aaa' },
  sendBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },

  sectionHeader: {
    backgroundColor: '#f0f2f5',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  sectionHeaderText: { fontSize: 13, fontWeight: '700', color: '#555' },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  rowSelected: { backgroundColor: '#e8eef7' },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: '#888',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  checkboxChecked: { backgroundColor: '#003876', borderColor: '#003876' },
  rowName: { fontSize: 14, color: '#1a1a1a', width: 70, flexShrink: 0 },
  rowPhone: { fontSize: 13, color: '#0057B7' },

  separator: { height: 1, backgroundColor: '#f5f5f5' },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: '#999', fontSize: 14 },
});
