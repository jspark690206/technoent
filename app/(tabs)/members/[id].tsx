import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { User } from '@/types';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function MemberDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [member, setMember] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDoc(doc(db, 'users', id)).then((snap) => {
      if (snap.exists()) setMember({ uid: snap.id, ...snap.data() } as User);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!member) return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.errorText}>회원 정보를 찾을 수 없습니다.</Text>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>회원 정보</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView>
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{member.displayName.charAt(0)}</Text>
          </View>
          <Text style={styles.name}>{member.displayName}</Text>
          <Text style={styles.workplace}>{member.workplace}</Text>
          <Text style={styles.industry}>{member.industry}</Text>
        </View>

        <View style={styles.infoSection}>
          <InfoRow label="이메일" value={member.email} />
          <InfoRow label="연락처" value={member.phone} />
          {member.consultingAreas.length > 0 && (
            <View style={styles.row}>
              <Text style={styles.rowLabel}>전문 분야</Text>
              <View style={styles.tags}>
                {member.consultingAreas.map((area) => (
                  <View key={area} style={styles.tag}>
                    <Text style={styles.tagText}>{area}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        <View style={styles.actionSection}>
          <ActionButton
            emoji="💬"
            label="대화 시작"
            onPress={() => router.push(`/(tabs)/chat?targetUid=${member.uid}` as any)}
          />
          <ActionButton
            emoji="📝"
            label="메모 작성"
            onPress={() => Alert.alert('메모', '메모 기능은 준비 중입니다.')}
          />
          {member.phone ? (
            <ActionButton
              emoji="📱"
              label="문자 보내기"
              onPress={() => Linking.openURL(`sms:${member.phone}`)}
            />
          ) : null}
          {member.email ? (
            <ActionButton
              emoji="📧"
              label="메일 보내기"
              onPress={() => Linking.openURL(`mailto:${member.email}`)}
            />
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

function ActionButton({ emoji, label, onPress }: { emoji: string; label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.actionBtn} onPress={onPress} activeOpacity={0.7}>
      <Text style={styles.actionEmoji}>{emoji}</Text>
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  errorText: { textAlign: 'center', marginTop: 40, color: '#999' },
  header: {
    backgroundColor: '#003876',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    justifyContent: 'space-between',
  },
  backBtn: { width: 60 },
  backText: { color: '#fff', fontSize: 14 },
  headerTitle: { color: '#fff', fontSize: 17, fontWeight: '700' },
  profileSection: {
    backgroundColor: '#003876',
    alignItems: 'center',
    paddingVertical: 32,
    paddingBottom: 40,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: { fontSize: 36, fontWeight: '700', color: '#003876' },
  name: { fontSize: 22, fontWeight: '700', color: '#fff', marginBottom: 4 },
  workplace: { fontSize: 15, color: 'rgba(255,255,255,0.85)', marginBottom: 2 },
  industry: { fontSize: 13, color: 'rgba(255,255,255,0.65)' },
  infoSection: {
    backgroundColor: '#fff',
    marginTop: 12,
    paddingHorizontal: 20,
  },
  row: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  rowLabel: { fontSize: 12, color: '#888', marginBottom: 4 },
  rowValue: { fontSize: 15, color: '#1a1a1a' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  tag: {
    backgroundColor: '#e8eef7',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: { fontSize: 12, color: '#003876' },
  actionSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    padding: 16,
    backgroundColor: '#fff',
    marginTop: 12,
  },
  actionBtn: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#f0f4fa',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
  },
  actionEmoji: { fontSize: 24, marginBottom: 4 },
  actionLabel: { fontSize: 13, color: '#003876', fontWeight: '600' },
});
