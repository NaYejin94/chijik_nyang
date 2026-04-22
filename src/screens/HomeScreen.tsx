import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Dimensions, StatusBar,
  Animated, Pressable,
} from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../constants/colors';
import { useGameStore } from '../store/useGameStore';

const { width: SW, height: SH } = Dimensions.get('window');
const BG_VIDEO = require('../../assets/bg_home.mp4');

export default function HomeScreen() {
  const navigation = useNavigation();
  const { totalScore, unlockedStages } = useGameStore();
  const bracketGlow = useRef(new Animated.Value(0)).current;

  const lastStageId = Math.max(...unlockedStages);
  const clearedCount = Math.max(0, unlockedStages.length - 1);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bracketGlow, { toValue: 1, duration: 1400, useNativeDriver: false }),
        Animated.timing(bracketGlow, { toValue: 0, duration: 1400, useNativeDriver: false }),
      ])
    ).start();
  }, []);

  const bracketColor = bracketGlow.interpolate({
    inputRange: [0, 1],
    outputRange: ['#f5c842', '#ffe88a'],
  });
  const bracketShadow = bracketGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [8, 22],
  });

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      {/* 비디오 배경 전체화면 */}
      <Video
        source={BG_VIDEO}
        style={StyleSheet.absoluteFill}
        resizeMode={ResizeMode.COVER}
        isLooping
        isMuted
        shouldPlay
      />

      {/* 우상단: 스토리 버튼 */}
      <Pressable
        onPress={() => navigation.navigate('Intro' as never)}
        style={({ pressed }) => [styles.topRightBtn, pressed && { opacity: 0.6 }]}
      >
        <Text style={styles.topRightIcon}>▶</Text>
        <Text style={styles.topRightLabel}>STORY</Text>
      </Pressable>

      {/* 오른쪽 UI 영역 */}
      <View style={styles.rightPanel}>

        {/* 타이틀: [치직냥] */}
        <View style={styles.titleBox}>
          <Animated.Text style={[styles.bracket, {
            color: bracketColor,
            textShadowColor: bracketColor,
            textShadowRadius: bracketShadow,
            textShadowOffset: { width: 0, height: 0 },
          }]}>[</Animated.Text>

          <View style={styles.titleInner}>
            <Text style={styles.titleMain}>치직냥</Text>
            <Text style={styles.titleSub}>CHIJIK NYANG</Text>
          </View>

          <Animated.Text style={[styles.bracket, {
            color: bracketColor,
            textShadowColor: bracketColor,
            textShadowRadius: bracketShadow,
            textShadowOffset: { width: 0, height: 0 },
          }]}>]</Animated.Text>
        </View>

        {/* START 버튼 */}
        <Pressable
          onPress={() => navigation.navigate('Game' as never, { stageId: lastStageId } as never)}
          style={({ pressed }) => [styles.btnStart, pressed && styles.pressed]}
        >
          <Text style={styles.btnStartMain}>START</Text>
          <Text style={styles.btnStartSub}>(구역 {lastStageId}부터)</Text>
        </Pressable>

        {/* 서브 버튼 2개 */}
        <View style={styles.subRow}>
          <Pressable
            onPress={() => navigation.navigate('CharacterSelect' as never)}
            style={({ pressed }) => [styles.btnSub, pressed && styles.pressed]}
          >
            <Text style={styles.btnSubText}>냥이 선택</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('StageSelect' as never)}
            style={({ pressed }) => [styles.btnSub, pressed && styles.pressed]}
          >
            <Text style={styles.btnSubText}>구역 선택</Text>
          </Pressable>
        </View>

        {/* 하단 스탯 */}
        <Text style={styles.statText}>{totalScore}m · {clearedCount}/8 클리어</Text>

      </View>
    </View>
  );
}

const PANEL_W = SW * 0.48;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },

  /* ── 우상단 스토리 버튼 ── */
  topRightBtn: {
    position: 'absolute',
    top: 12, right: 12,
    borderWidth: 1,
    borderColor: '#f5c842',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingVertical: 5,
    paddingHorizontal: 9,
    alignItems: 'center',
    gap: 2,
  },
  topRightIcon: {
    color: '#f5c842',
    fontSize: 9,
    fontFamily: 'PressStart2P_400Regular',
  },
  topRightLabel: {
    color: '#f5c842',
    fontSize: 5,
    fontFamily: 'PressStart2P_400Regular',
  },

  /* ── 오른쪽 패널 ── */
  rightPanel: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: PANEL_W,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
    gap: 12,
  },

  /* ── 타이틀 ── */
  titleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bracket: {
    fontSize: 30,
    fontFamily: 'PressStart2P_400Regular',
    lineHeight: 38,
  },
  titleInner: {
    alignItems: 'center',
    gap: 4,
  },
  titleMain: {
    color: '#fff',
    fontSize: 22,
    fontFamily: 'PressStart2P_400Regular',
    textShadowColor: '#fff',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
    letterSpacing: 2,
  },
  titleSub: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 6,
    fontFamily: 'PressStart2P_400Regular',
    letterSpacing: 3,
  },

  /* ── START 버튼 ── */
  btnStart: {
    width: PANEL_W - 36,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingVertical: 13,
    alignItems: 'center',
    gap: 4,
  },
  btnStartMain: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'PressStart2P_400Regular',
    textShadowColor: '#fff',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  btnStartSub: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 7,
    fontFamily: 'PressStart2P_400Regular',
  },

  /* ── 서브 버튼 2개 ── */
  subRow: {
    flexDirection: 'row',
    gap: 8,
    width: PANEL_W - 36,
  },
  btnSub: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingVertical: 10,
    alignItems: 'center',
  },
  btnSubText: {
    color: '#fff',
    fontSize: 8,
    fontFamily: 'PressStart2P_400Regular',
  },

  /* ── 눌림 효과 ── */
  pressed: { opacity: 0.55 },

  /* ── 스탯 ── */
  statText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 6,
    fontFamily: 'PressStart2P_400Regular',
  },
});
