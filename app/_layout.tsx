import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { Platform, View, StyleSheet } from 'react-native';
import { useAuthStore } from '@/store/authStore';
import { isFirebaseConfigured, auth, db } from '@/lib/firebase';

const theme = {
  colors: {
    primary: '#003876',
    secondary: '#0057B7',
    background: '#f5f5f5',
    surface: '#ffffff',
  },
};

const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 844; // 6:9 비율 (390 × 844 ≈ iPhone 14)

function MobileFrame({ children }: { children: React.ReactNode }) {
  if (Platform.OS !== 'web') return <>{children}</>;

  return (
    <View style={styles.webBackground}>
      {/* 노치 — phoneShell 테두리 위에 오버레이 (앱 화면 밖) */}
      <View style={styles.notchOuter} />
      <View style={styles.phoneShell}>
        <View style={styles.screen}>{children}</View>
        <View style={styles.homeBar} />
      </View>
    </View>
  );
}

export default function RootLayout() {
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setLoading(false);
      return;
    }

    const { onAuthStateChanged } = require('firebase/auth');
    const { doc, getDoc } = require('firebase/firestore');

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: any) => {
      if (firebaseUser) {
        const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (snap.exists()) {
          setUser({ uid: firebaseUser.uid, ...snap.data() });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return (
    <PaperProvider theme={theme as any}>
      <MobileFrame>
        <Stack screenOptions={{ headerShown: false }} />
      </MobileFrame>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  webBackground: {
    flex: 1,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh' as any,
    position: 'relative' as any,
  },
  phoneShell: {
    width: MOBILE_WIDTH,
    height: MOBILE_HEIGHT,
    backgroundColor: '#ffffff',
    borderRadius: 52,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    borderWidth: 10,
    borderColor: '#ffffff',
    position: 'relative',
  },
  /* 노치 — phoneShell 테두리 위 (앱 화면 영역 밖) */
  notchOuter: {
    position: 'absolute',
    top: 2,           // 테두리(10px) 안에서 약 3mm 위로
    alignSelf: 'center',
    width: 110,
    height: 26,
    backgroundColor: '#ffffff',
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    zIndex: 20,
  },
  screen: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    borderRadius: 40,
  },
  homeBar: {
    position: 'absolute',
    bottom: 6,
    alignSelf: 'center',
    width: 120,
    height: 5,
    backgroundColor: '#444',
    borderRadius: 3,
  },
});
