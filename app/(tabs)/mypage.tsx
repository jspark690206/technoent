import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { signOut, updateEmail } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { useRouter } from 'expo-router';
import { auth, db } from '@/lib/firebase';
import { useAuthStore } from '@/store/authStore';
import { CONSULTING_CATEGORIES } from '@/constants/consulting';

export default function MyPageScreen() {
  const router = useRouter();
  const { user, setUser } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    displayName: user?.displayName ?? '',
    phone: user?.phone ?? '',
    workplace: user?.workplace ?? '',
    industry: user?.industry ?? '',
  });

  const handleSave = async () => {
    if (!user) return;
    await updateDoc(doc(db, 'users', user.uid), form);
    setUser({ ...user, ...form });
    setEditing(false);
    Alert.alert('저장 완료', '프로필이 업데이트되었습니다.');
  };

  const handleLogout = async () => {
    Alert.alert('로그아웃', '로그아웃 하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '로그아웃',
        style: 'destructive',
        onPress: async () => {
          await signOut(auth);
          setUser(null);
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>마이페이지</Text>
        <TouchableOpacity onPress={() => (editing ? handleSave() : setEditing(true))}>
          <Text style={styles.editBtn}>{editing ? '저장' : '수정'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView>
        <View style={styles.profileTop}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.displayName?.charAt(0) ?? '?'}</Text>
          </View>
          <Text style={styles.nameText}>{user?.displayName}</Text>
          <Text style={styles.emailText}>{user?.email}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>기본 정보</Text>
          {editing ? (
            <>
              <FormField label="이름" value={form.displayName} onChangeText={(v) => setForm((f) => ({ ...f, displayName: v }))} />
              <FormField label="연락처" value={form.phone} onChangeText={(v) => setForm((f) => ({ ...f, phone: v }))} keyboardType="phone-pad" />
              <FormField label="근무지" value={form.workplace} onChangeText={(v) => setForm((f) => ({ ...f, workplace: v }))} />
              <FormField label="업종" value={form.industry} onChangeText={(v) => setForm((f) => ({ ...f, industry: v }))} />
            </>
          ) : (
            <>
              <InfoRow label="이름" value={user?.displayName ?? '-'} />
              <InfoRow label="연락처" value={user?.phone ?? '-'} />
              <InfoRow label="근무지" value={user?.workplace ?? '-'} />
              <InfoRow label="업종" value={user?.industry ?? '-'} />
            </>
          )}
        </View>

        {(user?.consultingAreas?.length ?? 0) > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>전문 분야</Text>
            <View style={styles.tags}>
              {user?.consultingAreas?.map((area) => (
                <View key={area} style={styles.tag}>
                  <Text style={styles.tagText}>{area}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <TouchableOpacity style={styles.menuBtn} onPress={handleLogout}>
            <Text style={styles.menuBtnTextDanger}>로그아웃</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function FormField({
  label,
  value,
  onChangeText,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  keyboardType?: 'default' | 'phone-pad' | 'email-address';
}) {
  return (
    <View style={styles.formRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <TextInput
        style={styles.formInput}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType ?? 'default'}
        placeholderTextColor="#999"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    backgroundColor: '#003876',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: { color: '#fff', fontSize: 18, fontWeight: '700' },
  editBtn: { color: '#FFD700', fontSize: 15, fontWeight: '600' },
  profileTop: {
    backgroundColor: '#003876',
    alignItems: 'center',
    paddingVertical: 28,
    paddingBottom: 36,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: { fontSize: 32, fontWeight: '700', color: '#003876' },
  nameText: { fontSize: 20, fontWeight: '700', color: '#fff', marginBottom: 4 },
  emailText: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 4,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#003876',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  infoLabel: { width: 70, fontSize: 14, color: '#888' },
  infoValue: { flex: 1, fontSize: 14, color: '#1a1a1a' },
  formRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  formInput: {
    flex: 1,
    fontSize: 14,
    color: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#003876',
    paddingVertical: 4,
  },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 12 },
  tag: { backgroundColor: '#e8eef7', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { fontSize: 12, color: '#003876' },
  menuBtn: { paddingVertical: 16, alignItems: 'center' },
  menuBtnTextDanger: { fontSize: 15, color: '#e53935', fontWeight: '600' },
});
