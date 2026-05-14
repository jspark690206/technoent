import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Notice } from '@/types';

interface Props {
  notice: Notice;
  currentUid: string;
  onPress: () => void;
}

export default function NoticeItem({ notice, currentUid, onPress }: Props) {
  const isUnread = !notice.readBy.includes(currentUid);

  return (
    <TouchableOpacity style={styles.item} onPress={onPress} activeOpacity={0.7}>
      {isUnread && <View style={styles.dot} />}
      <View style={styles.content}>
        <Text style={[styles.title, isUnread && styles.unreadTitle]} numberOfLines={1}>
          {notice.title}
        </Text>
        <Text style={styles.meta}>
          {notice.authorName} · {new Date(notice.createdAt).toLocaleDateString('ko-KR')}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#003876',
    marginRight: 10,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    color: '#333',
    marginBottom: 4,
  },
  unreadTitle: {
    fontWeight: '700',
    color: '#1a1a1a',
  },
  meta: {
    fontSize: 12,
    color: '#888',
  },
});
