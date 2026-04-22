import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Dimensions, Animated, TouchableWithoutFeedback,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../constants/colors';
import PixelSprite from '../components/PixelSprite';
import { ORANGE_RUN1, ORANGE_JUMP } from '../constants/sprites';

const { width: SW, height: SH } = Dimensions.get('window');

type Phase = 'running' | 'whiteout' | 'real_world' | 'complete';

export default function EndingScreen() {
  const navigation = useNavigation();
  const [phase, setPhase] = useState<Phase>('running');
  const [catFrame, setCatFrame] = useState(0);
  const whiteAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const catX = useRef(new Animated.Value(-80)).current;
  const logoutOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 1단계: 고양이 달리기 → 포털 돌진
    const frameInterval = setInterval(() => setCatFrame(f => f === 0 ? 1 : 0), 150);

    Animated.timing(catX, {
      toValue: SW + 80,
      duration: 2000,
      useNativeDriver: true,
    }).start(() => {
      clearInterval(frameInterval);
      // 2단계: 화이트아웃
      setPhase('whiteout');
      Animated.timing(whiteAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: false,
      }).start(() => {
        // 3단계: 진짜 세상
        setTimeout(() => {
          setPhase('real_world');
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }).start(() => {
            // 4단계: LOGOUT COMPLETE
            setTimeout(() => {
              setPhase('complete');
              Animated.timing(logoutOpacity, {
                toValue: 1,
                duration: 1000,
                useNativeDriver: true,
              }).start();
            }, 2000);
          });
        }, 500);
      });
    });

    return () => clearInterval(frameInterval);
  }, []);

  const bgColor = whiteAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [COLORS.bgDark, '#ffffff'],
  });

  return (
    <TouchableWithoutFeedback
      onPress={() => {
        if (phase === 'complete') navigation.navigate('Home' as never);
      }}
    >
      <View style={styles.container}>
        <StatusBar hidden />

        {/* ── 달리기 & 화이트아웃 단계 ── */}
        {(phase === 'running' || phase === 'whiteout') && (
          <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: bgColor }]}>
            {/* 포털 */}
            <View style={styles.portal}>
              <Text style={styles.portalText}>LOGOUT PORTAL</Text>
              <View style={styles.portalGlow} />
            </View>

            {/* 달리는 고양이 */}
            <Animated.View
              style={[
                styles.runningCat,
                { transform: [{ translateX: catX }] },
              ]}
            >
              <PixelSprite
                pixels={catFrame === 0 ? ORANGE_RUN1 : ORANGE_JUMP}
                pixelSize={6}
              />
            </Animated.View>

            {/* 지면 */}
            <View style={styles.ground} />
          </Animated.View>
        )}

        {/* ── 진짜 세상 단계 ── */}
        {(phase === 'real_world' || phase === 'complete') && (
          <Animated.View style={[StyleSheet.absoluteFill, styles.realWorld, { opacity: fadeAnim }]}>
            {/* 햇살 효과 */}
            <View style={styles.sunlight} />

            {/* 창가 방석 위 고양이 */}
            <View style={styles.windowScene}>
              {/* 창문 */}
              <View style={styles.window}>
                <View style={styles.windowPane} />
                <View style={styles.windowPaneH} />
                {/* 햇살 빛줄기 */}
                <View style={styles.sunRay1} />
                <View style={styles.sunRay2} />
              </View>

              {/* 방석 */}
              <View style={styles.cushion}>
                {/* 자고 있는 고양이 (옆으로 누운 형태 - 점프 스프라이트 재활용) */}
                <View style={{ transform: [{ rotate: '90deg' }] }}>
                  <PixelSprite pixels={ORANGE_JUMP} pixelSize={6} />
                </View>
              </View>
            </View>

            {/* 자연 소리 텍스트 */}
            <Text style={styles.soundText}>♪ 새소리  ♪ 바람소리</Text>

            {/* LOGOUT COMPLETE */}
            <Animated.View style={[styles.logoutWrap, { opacity: logoutOpacity }]}>
              <Text style={styles.logoutText}>[ LOGOUT COMPLETE ]</Text>
              <Text style={styles.logoutSub}>진짜 세상에 오신 걸 환영합니다.</Text>
              {phase === 'complete' && (
                <Text style={styles.tapToHome}>탭하여 홈으로</Text>
              )}
            </Animated.View>
          </Animated.View>
        )}
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgDark },
  // 달리기 씬
  portal: {
    position: 'absolute',
    right: 60,
    top: SH * 0.35,
    alignItems: 'center',
    gap: 8,
  },
  portalText: {
    color: COLORS.neonCyan,
    fontSize: 7,
    fontFamily: 'PressStart2P_400Regular',
  },
  portalGlow: {
    width: 60,
    height: 100,
    borderWidth: 3,
    borderColor: COLORS.neonCyan,
    backgroundColor: 'rgba(0,229,255,0.2)',
  },
  runningCat: {
    position: 'absolute',
    bottom: SH * 0.28,
  },
  ground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SH * 0.28,
    backgroundColor: COLORS.ground,
    borderTopWidth: 2,
    borderTopColor: COLORS.neonCyan,
  },
  // 진짜 세상 씬
  realWorld: {
    backgroundColor: '#fdf6e3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sunlight: {
    position: 'absolute',
    top: 0,
    left: SW * 0.3,
    width: SW * 0.4,
    height: SH * 0.4,
    backgroundColor: 'rgba(255,220,100,0.15)',
  },
  windowScene: {
    alignItems: 'center',
    marginBottom: 40,
  },
  window: {
    width: 160,
    height: 200,
    borderWidth: 6,
    borderColor: '#8b6914',
    backgroundColor: '#87ceeb',
    overflow: 'hidden',
  },
  windowPane: {
    position: 'absolute',
    top: 0, bottom: 0,
    left: '50%',
    width: 6,
    backgroundColor: '#8b6914',
    marginLeft: -3,
  },
  windowPaneH: {
    position: 'absolute',
    left: 0, right: 0,
    top: '50%',
    height: 6,
    backgroundColor: '#8b6914',
    marginTop: -3,
  },
  sunRay1: {
    position: 'absolute',
    top: 0, left: 10, right: 80,
    height: '100%',
    backgroundColor: 'rgba(255,255,200,0.3)',
    transform: [{ skewX: '10deg' }],
  },
  sunRay2: {
    position: 'absolute',
    top: 0, left: 80, right: 20,
    height: '60%',
    backgroundColor: 'rgba(255,255,200,0.15)',
  },
  cushion: {
    marginTop: -10,
    width: 140,
    height: 60,
    backgroundColor: '#e8a0a0',
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#c07070',
  },
  soundText: {
    color: '#888',
    fontSize: 9,
    fontFamily: 'PressStart2P_400Regular',
    marginBottom: 30,
  },
  logoutWrap: {
    alignItems: 'center',
    gap: 12,
  },
  logoutText: {
    color: '#333',
    fontSize: 10,
    fontFamily: 'PressStart2P_400Regular',
    letterSpacing: 1,
  },
  logoutSub: {
    color: '#666',
    fontSize: 8,
    fontFamily: 'PressStart2P_400Regular',
  },
  tapToHome: {
    color: '#999',
    fontSize: 7,
    fontFamily: 'PressStart2P_400Regular',
    marginTop: 20,
  },
});
