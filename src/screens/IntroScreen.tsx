import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, Dimensions, TouchableWithoutFeedback,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../constants/colors';
import PixelSprite from '../components/PixelSprite';
import { ORANGE_RUN1, ORANGE_JUMP } from '../constants/sprites';

const { width: SW, height: SH } = Dimensions.get('window');

// 컷씬 데이터
const SCENES = [
  {
    id: 0,
    bg: COLORS.bgDark,
    title: '치직시티',
    text: '모든 것이 완벽한 코드로\n이루어진 가상 도시.',
    showCat: false,
    highlight: '...',
  },
  {
    id: 1,
    bg: '#0a0520',
    title: '치직—',
    text: '어느 날 밤,\n시스템에 균열이 생겼다.',
    showCat: false,
    highlight: 'ERROR',
  },
  {
    id: 2,
    bg: '#050518',
    title: '오류 감지',
    text: '그 틈새에서 눈을 뜬 고양이.\n코드로 태어났지만,\n진짜 세상의 냄새를 느꼈다.',
    showCat: true,
    useJump: false,
    highlight: '???',
  },
  {
    id: 3,
    bg: '#0a0a0a',
    title: 'SENTINEL',
    text: '시스템 관리자 센티넬이\n오류 삭제 명령을 내렸다.',
    showCat: false,
    highlight: '삭제 명령',
  },
  {
    id: 4,
    bg: COLORS.bgDark,
    title: '달려라',
    text: '"이건 가짜야.\n난 진짜 세상으로 갈 거야!"\n\n로그아웃 포털을 향해\n멈추지 말고 달려라.',
    showCat: true,
    useJump: true,
    highlight: 'RUN',
  },
];

export default function IntroScreen() {
  const navigation = useNavigation();
  const [sceneIdx, setSceneIdx] = useState(0);
  const [textVisible, setTextVisible] = useState(false);
  const [glitch, setGlitch] = useState(false);

  const scene = SCENES[sceneIdx];

  useEffect(() => {
    const t = setTimeout(() => setTextVisible(true), 300);
    return () => clearTimeout(t);
  }, [sceneIdx]);

  useEffect(() => {
    if (scene.id === 1) {
      // 글리치 효과
      const interval = setInterval(() => setGlitch(g => !g), 150);
      return () => clearInterval(interval);
    }
  }, [scene.id]);

  const handleNext = () => {
    if (sceneIdx < SCENES.length - 1) {
      setTextVisible(false);
      setTimeout(() => setSceneIdx(i => i + 1), 200);
    } else {
      navigation.navigate('StageSelect' as never);
    }
  };

  const handleSkip = () => {
    navigation.navigate('StageSelect' as never);
  };

  return (
    <TouchableWithoutFeedback onPress={handleNext}>
      <View style={[styles.container, { backgroundColor: scene.bg }]}>
        <StatusBar hidden />

        {/* 스킵 버튼 */}
        <TouchableWithoutFeedback onPress={handleSkip}>
          <View style={styles.skipBtn}>
            <Text style={styles.skipText}>SKIP ▶</Text>
          </View>
        </TouchableWithoutFeedback>

        {/* 씬 번호 */}
        <View style={styles.dotsRow}>
          {SCENES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === sceneIdx && styles.dotActive]}
            />
          ))}
        </View>

        {/* 하이라이트 텍스트 (배경) */}
        <Text style={[styles.bgHighlight, glitch && { color: COLORS.neonPink }]}>
          {scene.highlight}
        </Text>

        {/* 고양이 스프라이트 */}
        {scene.showCat && (
          <View style={styles.catWrap}>
            <PixelSprite
              pixels={(scene as any).useJump ? ORANGE_JUMP : ORANGE_RUN1}
              pixelSize={8}
            />
          </View>
        )}

        {/* 씬 텍스트 */}
        {textVisible && (
          <View style={styles.textBox}>
            <Text style={styles.sceneTitle}>{scene.title}</Text>
            <Text style={styles.sceneText}>{scene.text}</Text>
          </View>
        )}

        {/* 다음 힌트 */}
        <Text style={styles.tapHint}>
          {sceneIdx < SCENES.length - 1 ? '화면을 탭하여 계속' : '화면을 탭하여 시작'}
        </Text>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  skipBtn: {
    position: 'absolute',
    top: 50,
    right: 20,
    padding: 8,
  },
  skipText: {
    color: COLORS.textSecondary,
    fontSize: 8,
    fontFamily: 'PressStart2P_400Regular',
  },
  dotsRow: {
    position: 'absolute',
    top: 55,
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    backgroundColor: COLORS.textSecondary,
  },
  dotActive: {
    backgroundColor: COLORS.neonCyan,
  },
  bgHighlight: {
    position: 'absolute',
    fontSize: 60,
    fontFamily: 'PressStart2P_400Regular',
    color: 'rgba(0,229,255,0.07)',
    textAlign: 'center',
  },
  catWrap: {
    marginBottom: 40,
  },
  textBox: {
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  sceneTitle: {
    color: COLORS.neonCyan,
    fontSize: 14,
    fontFamily: 'PressStart2P_400Regular',
    letterSpacing: 2,
  },
  sceneText: {
    color: COLORS.textPrimary,
    fontSize: 10,
    fontFamily: 'PressStart2P_400Regular',
    textAlign: 'center',
    lineHeight: 22,
  },
  tapHint: {
    position: 'absolute',
    bottom: 50,
    color: COLORS.textSecondary,
    fontSize: 7,
    fontFamily: 'PressStart2P_400Regular',
  },
});
