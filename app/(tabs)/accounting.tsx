import React, { useEffect, useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, TextInput, FlatList,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { isFirebaseConfigured, db } from '@/lib/firebase';
import AppNavBar from '@/components/ui/AppNavBar';

/* ── 타입 ── */
interface IncomeItem {
  id: string; name: string; type: string;
  amount: number; date: string; note: string;
}
interface ExpenseItem {
  id: string; name: string; type: string;
  amount: number; date: string; note: string;
}

/* ── 데모 데이터 ── */
const DEMO_INCOME: IncomeItem[] = [
  { id:'i1', name:'9월 이자1',    type:'기타', amount:149,     date:'2025-09-27', note:'' },
  { id:'i2', name:'9월 이자2',    type:'기타', amount:1720,    date:'2025-09-27', note:'' },
  { id:'i3', name:'윤근수',       type:'회비', amount:100000,  date:'2025-09-22', note:'' },
  { id:'i4', name:'노광진',       type:'회비', amount:200000,  date:'2025-09-09', note:'' },
  { id:'i5', name:'신동엽',       type:'회비', amount:100000,  date:'2025-09-03', note:'' },
  { id:'i6', name:'추광평',       type:'회비', amount:200000,  date:'2025-06-02', note:'' },
  { id:'i7', name:'박제선',       type:'회비', amount:200000,  date:'2025-05-01', note:'' },
];
const DEMO_EXPENSE: ExpenseItem[] = [
  { id:'e1', name:'2025년 추석 선물 구입',     type:'기타',  amount:1715000, date:'2025-09-23', note:'원우 & 교수님' },
  { id:'e2', name:'경조금-박제선자녀결혼',     type:'경조사', amount:100000, date:'2025-09-20', note:'' },
  { id:'e3', name:'워크샵 음료회 구입(워크샵)', type:'기타',  amount:175000, date:'2025-08-29', note:'' },
  { id:'e4', name:'워크샵플랜카드제작',        type:'기타',  amount:40000,  date:'2025-08-25', note:'' },
  { id:'e5', name:'경조금-성남주자녀결혼',     type:'경조사', amount:100000, date:'2025-07-14', note:'화환' },
  { id:'e6', name:'경조금-이도훈 결혼',        type:'경조사', amount:100000, date:'2025-06-23', note:'화환' },
];

const YEARS = ['2026', '2025', '2024', '2023'];
const FILTER_TYPES = ['전체', '회비', '경조사', '기타'];

export default function AccountingScreen() {
  const [year, setYear] = useState('2025');
  const [filterType, setFilterType] = useState('전체');
  const [filterTarget, setFilterTarget] = useState('전체');
  const [searchText, setSearchText] = useState('');
  const [income, setIncome] = useState<IncomeItem[]>(DEMO_INCOME);
  const [expense, setExpense] = useState<ExpenseItem[]>(DEMO_EXPENSE);
  const [activeTab, setActiveTab] = useState<'income' | 'expense'>('income');

  /* ── Firestore 로드 (설정 시) ── */
  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    // TODO: Firebase 연동 시 여기서 데이터 로드
  }, [year]);

  /* ── 필터 적용 ── */
  const filteredIncome = useMemo(() => income.filter((r) => {
    if (filterType !== '전체' && r.type !== filterType) return false;
    if (searchText && !r.name.includes(searchText) && !r.note.includes(searchText)) return false;
    return true;
  }), [income, filterType, searchText]);

  const filteredExpense = useMemo(() => expense.filter((r) => {
    if (filterType !== '전체' && r.type !== filterType) return false;
    if (searchText && !r.name.includes(searchText) && !r.note.includes(searchText)) return false;
    return true;
  }), [expense, filterType, searchText]);

  const totalIncome  = filteredIncome.reduce((s, r) => s + r.amount, 0);
  const totalExpense = filteredExpense.reduce((s, r) => s + r.amount, 0);
  const balance      = totalIncome - totalExpense;
  const fmt = (n: number) => n.toLocaleString('ko-KR');

  const resetFilter = () => {
    setFilterType('전체');
    setFilterTarget('전체');
    setSearchText('');
  };

  return (
    <View style={styles.container}>
      <AppNavBar />

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* 페이지 타이틀 */}
        <View style={styles.pageTitle}>
          <Text style={styles.pageTitleText}>원우회 회계</Text>
        </View>

        {/* 연도 선택 */}
        <View style={styles.yearRow}>
          {YEARS.map((y) => (
            <TouchableOpacity
              key={y}
              style={[styles.yearBtn, year === y && styles.yearBtnActive]}
              onPress={() => setYear(y)}
            >
              <Text style={[styles.yearBtnText, year === y && styles.yearBtnTextActive]}>
                {y}년
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 회계자료 헤더 */}
        <View style={styles.sectionHeader}>
          <Text style={styles.starIcon}>★</Text>
          <Text style={styles.sectionHeaderText}>{year}년 회계자료</Text>
        </View>

        {/* 검색 결과 요약 */}
        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>
            검색결과 — 수입 {filteredIncome.length}개 / 지출 {filteredExpense.length}개
          </Text>
        </View>

        {/* 검색 필터 */}
        <View style={styles.filterRow}>
          <View style={styles.filterPickerWrap}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterChips}>
              {FILTER_TYPES.map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.chip, filterType === t && styles.chipActive]}
                  onPress={() => setFilterType(t)}
                >
                  <Text style={[styles.chipText, filterType === t && styles.chipTextActive]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          <View style={styles.searchBox}>
            <TextInput
              style={styles.searchInput}
              placeholder="검색어 입력"
              value={searchText}
              onChangeText={setSearchText}
              placeholderTextColor="#aaa"
            />
            <Ionicons name="search" size={18} color="#0057B7" />
            <TouchableOpacity onPress={resetFilter} style={styles.resetBtn}>
              <Ionicons name="menu" size={18} color="#666" />
            </TouchableOpacity>
          </View>
        </View>

        {/* 총괄표 */}
        <View style={styles.summarySection}>
          <Text style={styles.summarySectionTitle}>총괄표 (검색 반영)</Text>
          <View style={styles.summaryCards}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryCardLabel}>총수입(A)</Text>
              <Text style={[styles.summaryCardValue, { color: '#e53935' }]}>{fmt(totalIncome)}원</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryCardLabel}>총지출(B)</Text>
              <Text style={[styles.summaryCardValue, { color: '#0057B7' }]}>{fmt(totalExpense)}원</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryCardLabel}>잔액(C)</Text>
              <Text style={[styles.summaryCardValue, { color: '#1a1a1a' }]}>{fmt(balance)}원</Text>
            </View>
          </View>
        </View>

        {/* 세부현황 탭 */}
        <View style={styles.sectionHeader}>
          <Text style={styles.starIcon}>★</Text>
          <Text style={styles.sectionHeaderText}>세부현황</Text>
        </View>

        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'income' && styles.tabBtnActive]}
            onPress={() => setActiveTab('income')}
          >
            <MaterialCommunityIcons name="chart-bar" size={14} color={activeTab === 'income' ? '#e53935' : '#888'} />
            <Text style={[styles.tabBtnText, activeTab === 'income' && styles.tabBtnTextActive]}>
              수입(회비)
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'expense' && styles.tabBtnActive]}
            onPress={() => setActiveTab('expense')}
          >
            <MaterialCommunityIcons name="chart-bar" size={14} color={activeTab === 'expense' ? '#0057B7' : '#888'} />
            <Text style={[styles.tabBtnText, activeTab === 'expense' && { color: '#0057B7', fontWeight: '700' }]}>
              지출
            </Text>
          </TouchableOpacity>
        </View>

        {/* 테이블 */}
        {activeTab === 'income' ? (
          <View style={styles.table}>
            <View style={[styles.tableRow, styles.tableHeader]}>
              <Text style={[styles.th, { flex: 2 }]}>수입명</Text>
              <Text style={[styles.th, { flex: 1 }]}>구분</Text>
              <Text style={[styles.th, { flex: 1.5 }]}>금액</Text>
              <Text style={[styles.th, { flex: 1.5 }]}>등록일</Text>
              <Text style={[styles.th, { flex: 1.5 }]}>내용</Text>
            </View>
            {filteredIncome.map((item, i) => (
              <View key={item.id} style={[styles.tableRow, i % 2 === 1 && styles.tableRowAlt]}>
                <Text style={[styles.td, { flex: 2 }]} numberOfLines={1}>{item.name}</Text>
                <Text style={[styles.td, { flex: 1 }]}>{item.type}</Text>
                <Text style={[styles.td, { flex: 1.5, color: '#e53935' }]}>{fmt(item.amount)}</Text>
                <Text style={[styles.td, { flex: 1.5 }]}>{item.date.slice(5)}</Text>
                <Text style={[styles.td, { flex: 1.5 }]} numberOfLines={1}>{item.note}</Text>
              </View>
            ))}
            {filteredIncome.length === 0 && (
              <Text style={styles.emptyText}>수입 내역이 없습니다.</Text>
            )}
          </View>
        ) : (
          <View style={styles.table}>
            <View style={[styles.tableRow, styles.tableHeader]}>
              <Text style={[styles.th, { flex: 2 }]}>지출명</Text>
              <Text style={[styles.th, { flex: 1 }]}>구분</Text>
              <Text style={[styles.th, { flex: 1.5 }]}>금액</Text>
              <Text style={[styles.th, { flex: 1.5 }]}>등록일</Text>
              <Text style={[styles.th, { flex: 1.5 }]}>내용</Text>
            </View>
            {filteredExpense.map((item, i) => (
              <View key={item.id} style={[styles.tableRow, i % 2 === 1 && styles.tableRowAlt]}>
                <Text style={[styles.td, { flex: 2 }]} numberOfLines={1}>{item.name}</Text>
                <Text style={[styles.td, { flex: 1 }]}>{item.type}</Text>
                <Text style={[styles.td, { flex: 1.5, color: '#0057B7' }]}>{fmt(item.amount)}</Text>
                <Text style={[styles.td, { flex: 1.5 }]}>{item.date.slice(5)}</Text>
                <Text style={[styles.td, { flex: 1.5 }]} numberOfLines={1}>{item.note}</Text>
              </View>
            ))}
            {filteredExpense.length === 0 && (
              <Text style={styles.emptyText}>지출 내역이 없습니다.</Text>
            )}
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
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

  /* 연도 선택 */
  yearRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  yearBtn: {
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  yearBtnActive: { backgroundColor: '#003876', borderColor: '#003876' },
  yearBtnText: { fontSize: 13, color: '#555' },
  yearBtnTextActive: { color: '#fff', fontWeight: '700' },

  /* 섹션 헤더 */
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 6,
    backgroundColor: '#f5f5f5',
  },
  starIcon: { fontSize: 14, color: '#003876' },
  sectionHeaderText: { fontSize: 15, fontWeight: '700', color: '#1a1a1a' },

  /* 검색 요약 */
  summaryRow: {
    backgroundColor: '#e8eef7',
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  summaryText: { fontSize: 12, color: '#555' },

  /* 필터 */
  filterRow: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterPickerWrap: {},
  filterChips: { flexDirection: 'row' },
  chip: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 14,
    paddingHorizontal: 12, paddingVertical: 4, marginRight: 6,
  },
  chipActive: { backgroundColor: '#003876', borderColor: '#003876' },
  chipText: { fontSize: 12, color: '#555' },
  chipTextActive: { color: '#fff', fontWeight: '700' },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: '#0057B7', borderRadius: 4,
    paddingHorizontal: 10, gap: 6,
  },
  searchInput: { flex: 1, paddingVertical: 7, fontSize: 13, color: '#1a1a1a' },
  resetBtn: { padding: 4 },

  /* 총괄표 */
  summarySection: { backgroundColor: '#fff', padding: 14, marginBottom: 2 },
  summarySectionTitle: { fontSize: 14, fontWeight: '700', color: '#1a1a1a', marginBottom: 10 },
  summaryCards: { flexDirection: 'row', gap: 8 },
  summaryCard: {
    flex: 1, backgroundColor: '#f8f9fa', borderRadius: 6,
    padding: 10, alignItems: 'center',
    borderWidth: 1, borderColor: '#e0e0e0',
  },
  summaryCardLabel: { fontSize: 11, color: '#888', marginBottom: 4 },
  summaryCardValue: { fontSize: 13, fontWeight: '700' },

  /* 탭 */
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tabBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 10, gap: 4,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabBtnActive: { borderBottomColor: '#003876' },
  tabBtnText: { fontSize: 13, color: '#888' },
  tabBtnTextActive: { color: '#e53935', fontWeight: '700' },

  /* 테이블 */
  table: { backgroundColor: '#fff', marginBottom: 2 },
  tableRow: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  tableRowAlt: { backgroundColor: '#fafafa' },
  tableHeader: {
    backgroundColor: '#e8eef7',
    borderBottomWidth: 1,
    borderBottomColor: '#d0d8e8',
  },
  th: { fontSize: 11, fontWeight: '700', color: '#555', textAlign: 'center' },
  td: { fontSize: 11, color: '#333', textAlign: 'center' },
  emptyText: { textAlign: 'center', color: '#999', padding: 20, fontSize: 13 },
});
