import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Modal, TextInput, Alert, Linking, Image,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { useNoticeStore } from '@/store/noticeStore';
import { useRouter } from 'expo-router';
import { isFirebaseConfigured, db } from '@/lib/firebase';
import { Schedule } from '@/types';
import AppNavBar from '@/components/ui/AppNavBar';
import { DEMO_SCHEDULES } from '@/lib/mockData';

export default function ScheduleScreen() {
  const user = useAuthStore((s) => s.user);
  const router = useRouter();

  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  /* ── 데이터 로드 ── */
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !user) {
      setSchedules(DEMO_SCHEDULES);
      return;
    }
    const { collection, query, where, onSnapshot } = require('firebase/firestore');
    const q = query(collection(db, 'schedules'), where('uid', '==', user.uid));
    const unsub = onSnapshot(q, (snap: any) => {
      setSchedules(snap.docs.map((d: any) => ({ id: d.id, ...d.data() } as Schedule)));
    });
    return unsub;
  }, [user]);

  /* ── 마킹 날짜 ── */
  const markedDates = schedules.reduce<Record<string, any>>((acc, s) => {
    acc[s.date] = { marked: true, dotColor: '#003876' };
    return acc;
  }, {});

  if (selectedDate) {
    markedDates[selectedDate] = {
      ...markedDates[selectedDate],
      selected: true,
      selectedColor: '#003876',
    };
  }

  const daySchedules = schedules.filter((s) => s.date === selectedDate);

  /* ── 일정 저장 ── */
  const handleSave = async () => {
    if (!newTitle.trim() || !selectedDate) return;
    const newItem: Schedule = {
      id: `sched-${Date.now()}`,
      uid: user?.uid ?? '',
      title: newTitle.trim(),
      date: selectedDate,
      description: newDesc.trim(),
      createdAt: new Date(),
    };
    if (isFirebaseConfigured && db) {
      const { addDoc, collection } = await import('firebase/firestore');
      await addDoc(collection(db, 'schedules'), {
        uid: user?.uid,
        title: newTitle.trim(),
        date: selectedDate,
        description: newDesc.trim(),
        createdAt: new Date(),
      });
    } else {
      setSchedules((prev) => [...prev, newItem]);
    }
    setNewTitle('');
    setNewDesc('');
    setShowAdd(false);
  };

  /* ── Google Calendar 연동 ── */
  const openGoogleCalendar = () => {
    Linking.openURL('https://calendar.google.com').catch(() =>
      Alert.alert('오류', 'Google 캘린더를 열 수 없습니다.')
    );
  };

  const addToGoogleCalendar = (schedule: Schedule) => {
    const dateStr = schedule.date.replace(/-/g, '');
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(schedule.title)}&dates=${dateStr}/${dateStr}&details=${encodeURIComponent(schedule.description ?? '')}`;
    Linking.openURL(url).catch(() =>
      Alert.alert('오류', 'Google 캘린더를 열 수 없습니다.')
    );
  };

  const addNewToGoogleCalendar = () => {
    if (!newTitle.trim() || !selectedDate) return;
    const dateStr = selectedDate.replace(/-/g, '');
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(newTitle)}&dates=${dateStr}/${dateStr}&details=${encodeURIComponent(newDesc)}`;
    Linking.openURL(url).catch(() =>
      Alert.alert('오류', 'Google 캘린더를 열 수 없습니다.')
    );
  };

  return (
    <View style={styles.container}>
      {/* 공통 네비게이션 바 */}
      <AppNavBar />

      {/* 페이지 타이틀 + Google Calendar 버튼 */}
      <View style={styles.pageTitle}>
        <Text style={styles.pageTitleText}>일정</Text>
        <TouchableOpacity style={styles.googleBtn} onPress={openGoogleCalendar}>
          <Text style={styles.googleBtnText}>📅 Google 캘린더</Text>
        </TouchableOpacity>
      </View>

      {/* 캘린더 */}
      <Calendar
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={markedDates}
        theme={{
          selectedDayBackgroundColor: '#003876',
          todayTextColor: '#003876',
          arrowColor: '#003876',
          dotColor: '#003876',
        }}
      />

      {/* 선택된 날짜 일정 목록 */}
      {selectedDate ? (
        <View style={styles.daySection}>
          <View style={styles.daySectionHeader}>
            <Text style={styles.daySectionTitle}>{selectedDate}</Text>
            <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
              <Text style={styles.addBtnText}>+ 추가</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={daySchedules}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.scheduleItem}>
                <View style={styles.scheduleItemLeft}>
                  <Text style={styles.scheduleTitle}>{item.title}</Text>
                  {!!item.description && (
                    <Text style={styles.scheduleDesc}>{item.description}</Text>
                  )}
                </View>
                <TouchableOpacity
                  style={styles.gcalBtn}
                  onPress={() => addToGoogleCalendar(item)}
                >
                  <Text style={styles.gcalBtnText}>G-Cal</Text>
                </TouchableOpacity>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.noSchedule}>이 날 일정이 없습니다.</Text>
            }
          />
        </View>
      ) : (
        <View style={styles.noDateSelected}>
          <Ionicons name="calendar-outline" size={40} color="#ccc" />
          <Text style={styles.noDateText}>날짜를 선택하세요</Text>
        </View>
      )}

      {/* 일정 추가 모달 */}
      <Modal visible={showAdd} transparent animationType="slide" onRequestClose={() => setShowAdd(false)}>
        <View style={styles.overlay}>
          <View style={styles.addModal}>
            <Text style={styles.addModalTitle}>{selectedDate} 일정 추가</Text>

            <TextInput
              style={styles.input}
              placeholder="일정 제목"
              value={newTitle}
              onChangeText={setNewTitle}
              placeholderTextColor="#999"
            />
            <TextInput
              style={[styles.input, styles.inputMulti]}
              placeholder="설명 (선택)"
              value={newDesc}
              onChangeText={setNewDesc}
              multiline
              placeholderTextColor="#999"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAdd(false)}>
                <Text style={styles.cancelText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.gcalSaveBtn} onPress={addNewToGoogleCalendar}>
                <Text style={styles.gcalSaveText}>📅 G-Cal 등록</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveText}>저장</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', position: 'relative' },

  /* 페이지 타이틀 */
  pageTitle: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e8e8e8',
  },
  pageTitleText: { fontSize: 18, fontWeight: '700', color: '#1a1a1a' },
  googleBtn: {
    backgroundColor: '#4285F4',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  googleBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },

  /* 일정 섹션 */
  daySection: { flex: 1, backgroundColor: '#fff', marginTop: 8 },
  daySectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  daySectionTitle: { fontSize: 15, fontWeight: '600', color: '#333' },
  addBtn: {
    backgroundColor: '#003876',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  addBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },

  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
    justifyContent: 'space-between',
  },
  scheduleItemLeft: { flex: 1 },
  scheduleTitle: { fontSize: 15, color: '#1a1a1a', fontWeight: '500' },
  scheduleDesc: { fontSize: 13, color: '#888', marginTop: 2 },
  gcalBtn: {
    backgroundColor: '#4285F4',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 8,
  },
  gcalBtnText: { color: '#fff', fontSize: 11, fontWeight: '700' },

  noSchedule: { textAlign: 'center', color: '#999', marginTop: 24, fontSize: 14 },
  noDateSelected: { alignItems: 'center', paddingTop: 40, gap: 10 },
  noDateText: { color: '#ccc', fontSize: 14 },

  /* 모달 */
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  addModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
  },
  addModalTitle: { fontSize: 17, fontWeight: '700', color: '#1a1a1a', marginBottom: 16 },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#1a1a1a',
    marginBottom: 10,
  },
  inputMulti: { height: 80, textAlignVertical: 'top' },
  modalActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelText: { color: '#666', fontSize: 14 },
  gcalSaveBtn: {
    flex: 1.4,
    backgroundColor: '#4285F4',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  gcalSaveText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  saveBtn: {
    flex: 1,
    backgroundColor: '#003876',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
