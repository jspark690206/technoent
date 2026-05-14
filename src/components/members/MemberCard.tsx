import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking, Alert } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { User } from '@/types';

interface Props {
  member: User;
  onPress: () => void;
  onChat: () => void;
  onMemo: () => void;
}

export default function MemberCard({ member, onPress, onChat, onMemo }: Props) {
  const initial = member.displayName.charAt(0);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {/* 프로필 아바타 */}
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initial}</Text>
      </View>

      {/* 정보 영역 */}
      <View style={styles.info}>
        {/* 이름 + 액션 버튼 */}
        <View style={styles.nameRow}>
          <Text style={styles.name}>{member.displayName}</Text>
          <View style={styles.actions}>
            <TouchableOpacity style={styles.chatBtn} onPress={onChat}>
              <MaterialCommunityIcons name="chat-processing-outline" size={16} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.memoBtn} onPress={onMemo}>
              <Text style={styles.memoBtnText}>메모</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 근무처 */}
        {!!member.workplace && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>• 근무처</Text>
            <Text style={styles.detailValue} numberOfLines={1}>{member.workplace}</Text>
          </View>
        )}

        {/* 휴대폰 */}
        {!!member.phone && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>• 휴대폰</Text>
            <TouchableOpacity onPress={() => Linking.openURL(`tel:${member.phone}`)}>
              <Text style={styles.detailLink}>{member.phone}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 이메일 */}
        {!!member.email && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>• 이메일</Text>
            <TouchableOpacity onPress={() => Linking.openURL(`mailto:${member.email}`)}>
              <Text style={styles.detailLink} numberOfLines={1}>{member.email}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    gap: 12,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: '#003876',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  avatarText: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '700',
  },
  info: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  chatBtn: {
    backgroundColor: '#003876',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  memoBtn: {
    backgroundColor: '#0057B7',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  memoBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
    gap: 6,
  },
  detailLabel: {
    fontSize: 12,
    color: '#666',
    width: 44,
  },
  detailValue: {
    fontSize: 12,
    color: '#333',
    flex: 1,
  },
  detailLink: {
    fontSize: 12,
    color: '#0057B7',
  },
});
