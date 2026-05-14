import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { isFirebaseConfigured, auth, db } from '@/lib/firebase';
import { DEMO_USER, DEMO_MEMBERS } from '@/lib/mockData';
import { useMemberStore } from '@/store/memberStore';

export default function LoginScreen() {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setUser } = useAuthStore();
  const { setMembers } = useMemberStore();

  const handleLogin = async () => {
    if (!isFirebaseConfigured) {
      setUser(DEMO_USER);
      setMembers(DEMO_MEMBERS);
      router.replace('/(tabs)');
      return;
    }
    if (!id || !password) {
      Alert.alert('알림', '아이디와 비밀번호를 입력해주세요.');
      return;
    }
    setLoading(true);
    try {
      const { signInWithEmailAndPassword } = await import('firebase/auth');
      const { doc, getDoc, setDoc } = await import('firebase/firestore');
      const { user: firebaseUser } = await signInWithEmailAndPassword(auth!, id, password);
      const snap = await getDoc(doc(db!, 'users', firebaseUser.uid));
      if (snap.exists()) {
        setUser({ uid: firebaseUser.uid, ...snap.data() } as any);
      } else {
        await setDoc(doc(db!, 'users', firebaseUser.uid), {
          displayName: firebaseUser.displayName ?? '회원',
          email: firebaseUser.email ?? '',
          phone: '', workplace: '', industry: '',
          profileImageUrl: '', consultingAreas: [],
          createdAt: new Date(), lastLoginAt: new Date(),
        });
      }
      router.replace('/(tabs)');
    } catch {
      Alert.alert('로그인 실패', '아이디 또는 비밀번호를 확인해주세요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        {/* ── 상단 흰 영역 ── */}
        <View style={styles.topSection}>

          {/* PNU 엠블럼 */}
          <View style={styles.emblemWrap}>
            <Image
              source={require('../../assets/pnu-emblem.png')}
              style={styles.emblem}
              resizeMode="contain"
            />
          </View>

          {/* 타이틀 */}
          <Text style={styles.titleSub}>기술창업대학원</Text>
          <Text style={styles.titleMain}>원우회수첩</Text>

          {/* 입력 폼 */}
          <TextInput
            style={styles.input}
            placeholder="회원아이디를 입력하세요"
            value={id}
            onChangeText={setId}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholderTextColor="#bbb"
          />
          <TextInput
            style={styles.input}
            placeholder="비밀번호를 입력하세요"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholderTextColor="#bbb"
          />
        </View>

        {/* ── 하단 캠퍼스 사진 + 로그인 버튼 오버레이 ── */}
        <View style={styles.campusSection}>
          <Image
            source={require('../../assets/campus.png')}
            style={styles.campusImage}
            resizeMode="cover"
          />
          {/* 로그인 버튼 — 캠퍼스 사진 위에 오버레이 */}
          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Text style={styles.loginBtnText}>
              {loading ? '로그인 중...' : '로그인'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scroll: {
    flexGrow: 1,
  },

  /* 상단 흰 영역 */
  topSection: {
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingTop: 36,
    paddingHorizontal: 28,
    paddingBottom: 20,
  },
  emblemWrap: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: '#ffffff',
    padding: 3,
    marginBottom: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblem: {
    width: 110,
    height: 110,
    backgroundColor: '#ffffff',
  },
  titleSub: {
    fontSize: 17,
    color: '#444',
    fontWeight: '400',
    marginBottom: 4,
  },
  titleMain: {
    fontSize: 30,
    color: '#1a1a1a',
    fontWeight: '800',
    marginBottom: 22,
    letterSpacing: -0.5,
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
    color: '#1a1a1a',
    backgroundColor: '#fff',
    marginBottom: 10,
  },

  /* 하단 캠퍼스 + 버튼 */
  campusSection: {
    flex: 1,
    minHeight: 220,
    position: 'relative',
  },
  campusImage: {
    width: '100%',
    height: '100%',
    minHeight: 220,
  },
  loginBtn: {
    position: 'absolute',
    top: 0,
    left: 28,
    right: 28,
    backgroundColor: 'rgba(0, 56, 118, 0.85)',
    paddingVertical: 15,
    alignItems: 'center',
  },
  loginBtnDisabled: {
    opacity: 0.6,
  },
  loginBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 4,
  },
});
