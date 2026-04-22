import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Dimensions, TouchableWithoutFeedback,
  StatusBar, Image, Animated, Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { COLORS } from '../constants/colors';
import { STAGES } from '../constants/stages';
import { CHARACTERS } from '../constants/characters';
import { useGameStore } from '../store/useGameStore';
import CatSprite from '../components/CatSprite';
import { RootStackParamList } from '../navigation/AppNavigator';

const { width: SW, height: SH } = Dimensions.get('window');

const BG_IMAGE = require('../../assets/bg_city.png');
// 배경 이미지 원본 비율에 맞게 높이 계산 (이미지 비율 약 16:9 → 9/16 * SW * 2)
const BG_W = SW * 2;
const BG_H = SH;

const CAT_SIZE = 64;
const CAT_W = CAT_SIZE;
const CAT_H = CAT_SIZE;
const CAT_X = SW * 0.15;
const GROUND_Y = SH * 0.78;
const GRAVITY = 0.6;
const JUMP_FORCE = -14;
const INITIAL_SPEED = 7;
const FRAME_MS = 16;

type ObstacleType = 'small' | 'medium' | 'tall' | 'drone';
type Obstacle = { id: number; x: number; y: number; w: number; h: number; type: ObstacleType };
type GameState = 'countdown' | 'playing' | 'gameover' | 'clear_anim' | 'clear';

// 파티클 타입
type Particle = { id: number; x: Animated.Value; y: Animated.Value; opacity: Animated.Value; color: string; size: number };

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'Game'>>();
  const { stageId } = route.params;

  const stage = STAGES.find(s => s.id === stageId) ?? STAGES[0];
  const { currentCharacterId, completeStage, addTotalScore } = useGameStore();
  const character = CHARACTERS.find(c => c.id === currentCharacterId) ?? CHARACTERS[0];

  // ── 게임 상태 refs ──
  const catY = useRef(GROUND_Y - CAT_H);
  const catVY = useRef(0);
  const onGround = useRef(true);
  const obstacles = useRef<Obstacle[]>([]);
  const obstacleTimer = useRef(0);
  const speed = useRef(INITIAL_SPEED * stage.speedMultiplier);
  const distanceRef = useRef(0);
  const scoreRef = useRef(0);
  const nextObsId = useRef(0);
  const bgOffset = useRef(0);
  const groundOffset = useRef(0);
  const animFrame = useRef(0);
  const animTimer = useRef(0);
  const preJumpFrames = useRef(0);   // 0이면 비활성, >0이면 웅크림 카운트다운
  const finishLineX = useRef(-1);    // -1 = 미등장, >=0 = 화면상 x좌표
  const intervalRef = useRef<ReturnType<typeof setInterval>>();
  const countdownRef = useRef<ReturnType<typeof setInterval>>();
  // ── 치직 타임 / 니어 미스 refs ──
  const glitchGauge = useRef(0);           // 0~100
  const glitchActiveRef = useRef(false);
  const glitchTimerRef = useRef(0);        // 남은 프레임 (180 = 3초)
  const nearMissedIds = useRef<Set<number>>(new Set());
  const passiveGaugeTimer = useRef(0);
  const bonusScore = useRef(0);
  const lastTapTime = useRef(0);
  const gaugePulseLoop = useRef<Animated.CompositeAnimation | null>(null);

  // ── Animated values ──
  const clearOverlayAnim = useRef(new Animated.Value(0)).current;   // 0→1: 클리어 오버레이
  const sunriseAnim = useRef(new Animated.Value(0)).current;         // 0→1: 배경 밝아짐
  const clearTextScale = useRef(new Animated.Value(0)).current;
  const clearTextOpacity = useRef(new Animated.Value(0)).current;
  const gameoverFlash = useRef(new Animated.Value(0)).current;
  const scoreCountAnim = useRef(new Animated.Value(0)).current;
  const glitchOverlayOpacity = useRef(new Animated.Value(0)).current;
  const nearMissOpacity = useRef(new Animated.Value(0)).current;
  const nearMissYAnim = useRef(new Animated.Value(0)).current;
  const gaugePulse = useRef(new Animated.Value(1)).current;

  const [renderTick, setRenderTick] = useState(0);
  const [gameState, setGameState] = useState<GameState>('countdown');
  const [countdown, setCountdown] = useState(3);
  const [finalScore, setFinalScore] = useState(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [showClearUI, setShowClearUI] = useState(false);
  const [displayScore, setDisplayScore] = useState(0);
  const [glitchMode, setGlitchMode] = useState(false);
  const [nearMissMsg, setNearMissMsg] = useState('');
  const [catSleeping, setCatSleeping] = useState(false);

  // ── 파티클 폭발 생성 ──
  const spawnParticles = useCallback(() => {
    const colors = [COLORS.neonCyan, COLORS.neonPink, COLORS.neonYellow, COLORS.neonGreen, '#ffffff'];
    const newParticles: Particle[] = Array.from({ length: 20 }, (_, i) => {
      const angle = (i / 20) * Math.PI * 2;
      const dist = 80 + Math.random() * 120;
      const startX = SW * 0.5;
      const startY = SH * 0.4;
      const xAnim = new Animated.Value(startX);
      const yAnim = new Animated.Value(startY);
      const opacityAnim = new Animated.Value(1);

      Animated.parallel([
        Animated.timing(xAnim, { toValue: startX + Math.cos(angle) * dist, duration: 800, useNativeDriver: false }),
        Animated.timing(yAnim, { toValue: startY + Math.sin(angle) * dist - 60, duration: 800, useNativeDriver: false }),
        Animated.timing(opacityAnim, { toValue: 0, duration: 800, useNativeDriver: false }),
      ]).start();

      return {
        id: i,
        x: xAnim, y: yAnim, opacity: opacityAnim,
        color: colors[i % colors.length],
        size: 4 + Math.floor(Math.random() * 6),
      };
    });
    setParticles(newParticles);
  }, []);

  // ── 클리어 연출 시퀀스 ──
  const playClearAnimation = useCallback((score: number) => {
    setFinalScore(score);
    setGameState('clear_anim');

    // 고양이 지면 착지 스냅 후 수면 전환
    catY.current = GROUND_Y - CAT_H;
    catVY.current = 0;
    onGround.current = true;
    setTimeout(() => setCatSleeping(true), 400);

    spawnParticles();

    // 1) 따뜻한 배경으로 전환 (사이버 → 노을/새벽)
    Animated.timing(sunriseAnim, { toValue: 1, duration: 2500, useNativeDriver: false }).start();

    // 2) 화면 플래시
    Animated.sequence([
      Animated.timing(clearOverlayAnim, { toValue: 0.85, duration: 250, useNativeDriver: false }),
      Animated.timing(clearOverlayAnim, { toValue: 0, duration: 500, useNativeDriver: false }),
    ]).start();

    // 3) CLEAR 텍스트 팝업
    setTimeout(() => {
      Animated.parallel([
        Animated.spring(clearTextScale, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }),
        Animated.timing(clearTextOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();
    }, 700);

    // 4) 점수 카운팅
    setTimeout(() => {
      Animated.timing(scoreCountAnim, { toValue: score, duration: 1200, useNativeDriver: false }).start();
      scoreCountAnim.addListener(({ value }) => setDisplayScore(Math.floor(value)));
    }, 1000);

    // 5) 버튼 등장
    setTimeout(() => setShowClearUI(true), 2200);
    setTimeout(() => setGameState('clear'), 2200);
  }, [spawnParticles, clearOverlayAnim, sunriseAnim, clearTextScale, clearTextOpacity, scoreCountAnim]);

  // ── 게임오버 연출 ──
  const playGameoverAnimation = useCallback(() => {
    Animated.sequence([
      Animated.timing(gameoverFlash, { toValue: 1, duration: 80, useNativeDriver: false }),
      Animated.timing(gameoverFlash, { toValue: 0, duration: 80, useNativeDriver: false }),
      Animated.timing(gameoverFlash, { toValue: 0.8, duration: 80, useNativeDriver: false }),
      Animated.timing(gameoverFlash, { toValue: 0, duration: 200, useNativeDriver: false }),
    ]).start();
  }, [gameoverFlash]);

  // ── 치직 타임 발동 ──
  const activateGlitchTime = useCallback(() => {
    if (glitchGauge.current < 100 || glitchActiveRef.current) return;
    if (gaugePulseLoop.current) { gaugePulseLoop.current.stop(); gaugePulseLoop.current = null; }
    gaugePulse.setValue(1);
    glitchActiveRef.current = true;
    glitchTimerRef.current = 180;
    glitchGauge.current = 0;
    setGlitchMode(true);
    Animated.sequence([
      Animated.timing(glitchOverlayOpacity, { toValue: 0.75, duration: 80, useNativeDriver: false }),
      Animated.timing(glitchOverlayOpacity, { toValue: 0.18, duration: 200, useNativeDriver: false }),
    ]).start();
  }, [glitchOverlayOpacity, gaugePulse]);

  // ── 장애물 스폰 ──
  const spawnObstacle = useCallback(() => {
    const types: ObstacleType[] = ['small', 'medium', 'tall'];
    if (stage.difficulty >= 3) types.push('drone');
    const type = types[Math.floor(Math.random() * types.length)];
    let w = 30, h = 30, y = GROUND_Y - 30;
    if (type === 'medium') { w = 35; h = 50; y = GROUND_Y - 50; }
    if (type === 'tall')   { w = 28; h = 70; y = GROUND_Y - 70; }
    if (type === 'drone')  { w = 50; h = 20; y = GROUND_Y - CAT_H - 35; }
    obstacles.current.push({ id: nextObsId.current++, x: SW + 20, y, w, h, type });
  }, [stage.difficulty]);

  // ── 충돌 감지 ──
  const checkCollision = useCallback(() => {
    const M = 8;
    const cx = CAT_X + M, cy = catY.current + M;
    const cw = CAT_W - M * 2, ch = CAT_H - M * 2;
    for (const obs of obstacles.current) {
      if (cx < obs.x + obs.w && cx + cw > obs.x && cy < obs.y + obs.h && cy + ch > obs.y) return true;
    }
    return false;
  }, []);

  // ── 게임 틱 ──
  const gameTick = useCallback(() => {
    // 1. 물리 (pre-jump 웅크림 처리 포함)
    if (preJumpFrames.current > 0) {
      preJumpFrames.current--;
      if (preJumpFrames.current === 0 && onGround.current) {
        catVY.current = JUMP_FORCE;
        onGround.current = false;
      }
    }
    catVY.current += GRAVITY;
    catY.current += catVY.current;
    if (catY.current >= GROUND_Y - CAT_H) {
      catY.current = GROUND_Y - CAT_H;
      catVY.current = 0;
      onGround.current = true;
    }

    // 2. 장애물 이동
    obstacles.current = obstacles.current
      .map(o => ({ ...o, x: o.x - speed.current }))
      .filter(o => o.x > -100);

    // 3. 니어 미스 체크 (치직 타임 중엔 스킵)
    if (!glitchActiveRef.current) {
      const M = 8;
      const catTop = catY.current + M;
      const catBottom = catY.current + CAT_H - M;
      const catLeft = CAT_X + M;
      for (const obs of obstacles.current) {
        const obsRight = obs.x + obs.w;
        // 이번 틱에 장애물이 막 고양이를 지나쳤는지
        if (obsRight < catLeft && obsRight > catLeft - speed.current * 4 && !nearMissedIds.current.has(obs.id)) {
          // 수직 간격 계산 (0 = 닿을 뻔)
          const vertGap = Math.max(0, Math.max(catTop - (obs.y + obs.h), obs.y - catBottom));
          if (vertGap <= 22) {
            nearMissedIds.current.add(obs.id);
            bonusScore.current += 50;
            glitchGauge.current = Math.min(100, glitchGauge.current + 25);
            setNearMissMsg('치직! +50');
            nearMissYAnim.setValue(catY.current - 10);
            nearMissOpacity.setValue(1);
            Animated.parallel([
              Animated.timing(nearMissOpacity, { toValue: 0, duration: 900, useNativeDriver: false }),
              Animated.timing(nearMissYAnim, { toValue: catY.current - 70, duration: 900, useNativeDriver: false }),
            ]).start();
            // 게이지 가득 차면 펄스 시작
            if (glitchGauge.current >= 100 && !gaugePulseLoop.current) {
              gaugePulseLoop.current = Animated.loop(
                Animated.sequence([
                  Animated.timing(gaugePulse, { toValue: 1.14, duration: 250, useNativeDriver: true }),
                  Animated.timing(gaugePulse, { toValue: 1, duration: 250, useNativeDriver: true }),
                ]),
                { iterations: -1 }
              );
              gaugePulseLoop.current.start();
            }
          }
        }
      }
    }

    // 4. 장애물 스폰
    obstacleTimer.current++;
    const spawnInterval = Math.max(55, 90 - stage.difficulty * 5);
    if (obstacleTimer.current > spawnInterval + Math.random() * 40) {
      obstacleTimer.current = 0;
      spawnObstacle();
    }

    // 4-1. 골인 포털 등장 및 스크롤
    const remaining = stage.goalValue - distanceRef.current;
    if (finishLineX.current < 0 && remaining <= 300) {
      finishLineX.current = SW + 80;
    }
    if (finishLineX.current >= 0) {
      finishLineX.current -= speed.current;
    }

    // 5. 배경 스크롤
    bgOffset.current = (bgOffset.current + speed.current * 0.4) % BG_W;
    groundOffset.current = (groundOffset.current + speed.current) % 40;

    // 6. 거리 + 점수 + 속도
    distanceRef.current += speed.current * 0.05;
    scoreRef.current = Math.floor(distanceRef.current) + bonusScore.current;
    speed.current = Math.min(
      INITIAL_SPEED * stage.speedMultiplier * 2,
      INITIAL_SPEED * stage.speedMultiplier + Math.floor(distanceRef.current) * 0.003
    );

    // 7. 패시브 게이지 충전 (0.5초마다 +2)
    passiveGaugeTimer.current++;
    if (passiveGaugeTimer.current >= 30 && !glitchActiveRef.current) {
      passiveGaugeTimer.current = 0;
      glitchGauge.current = Math.min(100, glitchGauge.current + 2);
    }

    // 8. 애니메이션 프레임 전환
    animTimer.current++;
    if (animTimer.current > 8) {
      animTimer.current = 0;
      animFrame.current = animFrame.current === 0 ? 1 : 0;
    }

    // 9. 치직 타임 카운트다운
    if (glitchActiveRef.current) {
      glitchTimerRef.current--;
      if (glitchTimerRef.current <= 0) {
        glitchActiveRef.current = false;
        setGlitchMode(false);
        Animated.timing(glitchOverlayOpacity, { toValue: 0, duration: 400, useNativeDriver: false }).start();
      }
    }

    // 10. 충돌 감지 (치직 타임 중 무적)
    if (!glitchActiveRef.current && checkCollision()) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      const s = scoreRef.current;
      addTotalScore(s);
      setFinalScore(s);
      playGameoverAnimation();
      setTimeout(() => setGameState('gameover'), 400);
      return;
    }

    // 11. 클리어 판정
    if (distanceRef.current >= stage.goalValue) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      const s = scoreRef.current;
      completeStage(stageId, s);
      addTotalScore(s);
      if (stageId === 8) {
        playClearAnimation(s);
        setTimeout(() => navigation.navigate('Ending' as never), 4000);
      } else {
        playClearAnimation(s);
      }
      return;
    }

    setRenderTick(t => t + 1);
  }, [stage, stageId, spawnObstacle, checkCollision, completeStage, addTotalScore, navigation, playClearAnimation, playGameoverAnimation]);

  const handleJump = useCallback(() => {
    if (gameState !== 'playing') return;
    const now = Date.now();
    const timeSince = now - lastTapTime.current;
    lastTapTime.current = now;
    // 더블탭 + 게이지 가득 → 치직 타임 발동
    if (timeSince < 300 && glitchGauge.current >= 100 && !glitchActiveRef.current) {
      activateGlitchTime();
      return;
    }
    if (onGround.current && preJumpFrames.current === 0) {
      preJumpFrames.current = 5;   // ~80ms 웅크림 → 그 후 실제 점프
    }
  }, [gameState, activateGlitchTime]);

  useEffect(() => {
    let cnt = 3;
    setCountdown(cnt);
    countdownRef.current = setInterval(() => {
      cnt--;
      setCountdown(cnt);
      if (cnt <= 0) {
        if (countdownRef.current) clearInterval(countdownRef.current);
        setGameState('playing');
      }
    }, 1000);
    return () => { if (countdownRef.current) clearInterval(countdownRef.current); };
  }, []);

  useEffect(() => {
    if (gameState === 'playing') {
      intervalRef.current = setInterval(gameTick, FRAME_MS);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [gameState, gameTick]);

  const progress = Math.min(1, distanceRef.current / stage.goalValue);
  // 웅크림 예비동작 중이거나 공중에 있을 때 점프 GIF 표시
  const isJumping = !onGround.current || preJumpFrames.current > 0;

  // 배경 밝기 오버레이 색상 (사이버 어둠 → 새벽 하늘빛)
  const sunriseColor = sunriseAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['rgba(10,5,30,0)', 'rgba(80,40,120,0.3)', 'rgba(255,200,100,0.45)'],
  });

  return (
    <View style={styles.container}>
        <StatusBar hidden />

        {/* ── 배경 이미지 패럴랙스 ── */}
        <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
          {/* 이미지 2장을 이어붙여 끊김 없는 스크롤 */}
          <Image
            source={BG_IMAGE}
            style={[styles.bgImage, { left: -bgOffset.current }]}
            resizeMode="cover"
          />
          <Image
            source={BG_IMAGE}
            style={[styles.bgImage, { left: BG_W - bgOffset.current }]}
            resizeMode="cover"
          />
          {/* 새벽/일출 오버레이 */}
          <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: sunriseColor }]} />
        </View>

        {/* ── 지면 ── */}
        <View style={[styles.ground, { top: GROUND_Y, pointerEvents: 'none' }]} />
        {Array.from({ length: Math.ceil(SW / 40) + 1 }).map((_, i) => (
          <View
            key={i}
            style={[styles.groundTile, { left: i * 40 - (groundOffset.current % 40), top: GROUND_Y }]}
          />
        ))}

        {/* ── 골인 포털 ── */}
        {finishLineX.current >= -80 && finishLineX.current < SW + 120 && (
          <View style={[styles.finishGate, { left: finishLineX.current }]} pointerEvents="none">
            {/* 왼쪽 기둥 */}
            <View style={[styles.finishPillar, { left: 0 }]} />
            {/* 오른쪽 기둥 */}
            <View style={[styles.finishPillar, { right: 0 }]} />
            {/* 상단 빔 */}
            <View style={styles.finishBeam} />
            {/* 내부 글로우 */}
            <View style={styles.finishInner} />
          </View>
        )}

        {/* ── 장애물 ── */}
        {obstacles.current.map(obs => (
          <View
            key={obs.id}
            style={[
              styles.obstacle,
              {
                left: obs.x, top: obs.y, width: obs.w, height: obs.h,
                borderColor: obs.type === 'drone' ? COLORS.neonCyan : COLORS.neonPink,
              },
            ]}
          >
            <View style={styles.obstacleInner} />
          </View>
        ))}

        {/* ── 고양이 ── */}
        <View style={[
          styles.cat,
          catSleeping
            ? { left: CAT_X - 16, top: GROUND_Y - CAT_H - 8 }
            : { left: CAT_X, top: catY.current },
          { pointerEvents: 'none' },
        ]}>
          {catSleeping ? (
            <Image
              source={require('../../assets/cat_sleep.png')}
              style={{ width: CAT_SIZE + 32, height: CAT_SIZE + 32 }}
              resizeMode="contain"
              fadeDuration={0}
            />
          ) : (
            <CatSprite
              characterId={currentCharacterId}
              size={CAT_SIZE}
              isJumping={isJumping}
              glowColor={character.glowColor}
            />
          )}
        </View>

        {/* ── HUD ── */}
        <View style={[styles.hud, { top: insets.top + 10, pointerEvents: 'none' }]}>
          <Text style={styles.hudStage}>{stage.subtitle}</Text>
          <Text style={styles.hudScore}>{scoreRef.current}m</Text>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` as any }]} />
          </View>
        </View>

        {/* ── 게임오버 플래시 ── */}
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: 'red', opacity: gameoverFlash, pointerEvents: 'none' }]}
        />

        {/* ── 클리어 파티클 ── */}
        {particles.map(p => (
          <Animated.View
            key={p.id}
            style={[
              styles.particle,
              {
                left: p.x, top: p.y,
                width: p.size, height: p.size,
                backgroundColor: p.color,
                opacity: p.opacity,
              },
            ]}
          />
        ))}

        {/* ── 클리어 오버레이 플래시 ── */}
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.neonCyan, opacity: clearOverlayAnim, pointerEvents: 'none' }]}
        />

        {/* ── 클리어 텍스트 ── */}
        {(gameState === 'clear_anim' || gameState === 'clear') && (
          <Animated.View
            style={[
              styles.clearTextWrap,
              { opacity: clearTextOpacity, transform: [{ scale: clearTextScale }], pointerEvents: 'none' },
            ]}
          >
            <Text style={styles.clearBigText}>SECTOR</Text>
            <Text style={styles.clearBigText}>CLEAR</Text>
            <Text style={styles.clearScoreText}>{displayScore}m</Text>
          </Animated.View>
        )}

        {/* ── 카운트다운 ── */}
        {gameState === 'countdown' && (
          <View style={[styles.overlay, { pointerEvents: 'none' }]}>
            <Text style={styles.countdownText}>{countdown > 0 ? countdown : 'GO!'}</Text>
            <Text style={styles.storyText}>{stage.story}</Text>
          </View>
        )}

        {/* ── 치직 타임 글리치 오버레이 ── */}
        {glitchMode && (
          <Animated.View
            style={[StyleSheet.absoluteFill, { opacity: glitchOverlayOpacity, backgroundColor: COLORS.neonCyan, pointerEvents: 'none' }]}
          >
            {Array.from({ length: 18 }).map((_, i) => (
              <View key={i} style={[styles.scanline, { top: i * (SH / 18) }]} />
            ))}
          </Animated.View>
        )}

        {/* ── 치직 타임 타이머 바 ── */}
        {glitchMode && (
          <View style={[styles.glitchTimerWrap, { pointerEvents: 'none' }]}>
            <View style={[styles.glitchTimerFill, { width: `${(glitchTimerRef.current / 180) * 100}%` as any }]} />
            <Text style={styles.glitchTimerText}>GLITCH TIME!</Text>
          </View>
        )}

        {/* ── 치직 게이지 (왼쪽) ── */}
        {(gameState === 'playing' || gameState === 'clear_anim' || gameState === 'clear') && (
          <View style={[styles.gaugeWrap, { left: insets.left + 12, pointerEvents: 'none' }]}>
            <Text style={styles.gaugeLabel}>치직</Text>
            <View style={styles.gaugeBg}>
              <View
                style={[
                  styles.gaugeFill,
                  {
                    height: `${glitchGauge.current}%` as any,
                    backgroundColor: glitchGauge.current >= 100 ? COLORS.neonYellow : COLORS.neonCyan,
                  },
                ]}
              />
            </View>
            {glitchGauge.current >= 100 && (
              <Animated.Text style={[styles.gaugeReady, { transform: [{ scale: gaugePulse }] }]}>
                {'DBL\nTAP'}
              </Animated.Text>
            )}
          </View>
        )}

        {/* ── 니어 미스 팝업 (pointerEvents none 래퍼로 터치 차단 방지) ── */}
        <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
          <Animated.Text
            style={[
              styles.nearMissPopup,
              { opacity: nearMissOpacity, top: nearMissYAnim, left: CAT_X + CAT_W - 4 },
            ]}
          >
            {nearMissMsg}
          </Animated.Text>
        </View>

        {/* ── 점프 터치 레이어 (게임 중에만 활성) ── */}
        {gameState === 'playing' && (
          <TouchableWithoutFeedback onPress={handleJump}>
            <View style={StyleSheet.absoluteFill} />
          </TouchableWithoutFeedback>
        )}

        {/* ── 클리어 버튼 (점프 레이어 위에 렌더링 → 최상위 z-order) ── */}
        {gameState === 'clear' && showClearUI && (
          <View style={styles.clearButtons}>
            <Pressable
              style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
              onPress={() => {
                const next = STAGES.find(s => s.id === stageId + 1);
                (navigation as any).replace('Game', { stageId: next ? next.id : stageId });
              }}
            >
              <Text style={styles.btnText}>다음 구역 ▶</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.btn, styles.btnSecondary, pressed && styles.pressed]}
              onPress={() => navigation.navigate('StageSelect' as never)}
            >
              <Text style={styles.btnText}>구역 선택</Text>
            </Pressable>
          </View>
        )}

        {/* ── 게임 오버 (최상위 z-order) ── */}
        {gameState === 'gameover' && (
          <View style={styles.overlay}>
            <Text style={styles.gameoverTitle}>DELETED</Text>
            <Text style={styles.gameoverSub}>삭제 명령 실행됨</Text>
            <Text style={styles.gameoverScore}>{finalScore}m</Text>
            <Pressable
              style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
              onPress={() => (navigation as any).replace('Game', { stageId })}
            >
              <Text style={styles.btnText}>재도전</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.btn, styles.btnSecondary, pressed && styles.pressed]}
              onPress={() => navigation.navigate('Home' as never)}
            >
              <Text style={styles.btnText}>홈으로</Text>
            </Pressable>
          </View>
        )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050515', overflow: 'hidden' },
  bgImage: {
    position: 'absolute',
    width: BG_W,
    height: BG_H,
    top: 0,
  },
  ground: {
    position: 'absolute', left: 0, right: 0, height: SH,
    backgroundColor: 'rgba(15,10,40,0.7)',
    borderTopWidth: 2, borderTopColor: COLORS.neonCyan,
  },
  groundTile: {
    position: 'absolute', width: 1, height: 6,
    backgroundColor: COLORS.neonCyan, opacity: 0.4,
  },
  cat: { position: 'absolute' },
  obstacle: {
    position: 'absolute',
    backgroundColor: 'rgba(30,10,50,0.85)',
    borderWidth: 2,
  },
  obstacleInner: { flex: 1, margin: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  hud: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  hudStage: { color: COLORS.neonCyan, fontSize: 7, fontFamily: 'PressStart2P_400Regular', letterSpacing: 1, marginBottom: 4 },
  hudScore: { color: COLORS.white, fontSize: 14, fontFamily: 'PressStart2P_400Regular', marginBottom: 6 },
  progressBg: { width: SW * 0.6, height: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.neonCyan, borderRadius: 3 },
  particle: { position: 'absolute' },
  clearTextWrap: {
    position: 'absolute', top: SH * 0.22, left: 0, right: 0,
    alignItems: 'center', gap: 8,
  },
  clearBigText: {
    color: COLORS.neonYellow,
    fontSize: 28,
    fontFamily: 'PressStart2P_400Regular',
    textShadowColor: COLORS.neonYellow,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  clearScoreText: {
    color: COLORS.white,
    fontSize: 20,
    fontFamily: 'PressStart2P_400Regular',
    marginTop: 8,
  },
  clearButtons: {
    position: 'absolute', bottom: SH * 0.15, left: 0, right: 0,
    alignItems: 'center', gap: 12,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5,5,15,0.88)',
    justifyContent: 'center', alignItems: 'center', gap: 16,
  },
  countdownText: { color: COLORS.neonCyan, fontSize: 40, fontFamily: 'PressStart2P_400Regular' },
  storyText: {
    color: COLORS.textSecondary, fontSize: 9, fontFamily: 'PressStart2P_400Regular',
    textAlign: 'center', paddingHorizontal: 32, lineHeight: 18,
  },
  gameoverTitle: { color: COLORS.neonPink, fontSize: 28, fontFamily: 'PressStart2P_400Regular' },
  gameoverSub: { color: COLORS.textSecondary, fontSize: 9, fontFamily: 'PressStart2P_400Regular' },
  gameoverScore: { color: COLORS.white, fontSize: 24, fontFamily: 'PressStart2P_400Regular' },
  btn: { borderWidth: 2, borderColor: COLORS.neonCyan, paddingHorizontal: 24, paddingVertical: 12 },
  btnSecondary: { borderColor: COLORS.textSecondary },
  pressed: { opacity: 0.55 },

  // 골인 포털 게이트
  finishGate: {
    position: 'absolute',
    top: GROUND_Y - 110,
    width: 72,
    height: 110,
  },
  finishLabel: {
    position: 'absolute',
    top: -18,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: COLORS.neonYellow,
    fontSize: 5,
    fontFamily: 'PressStart2P_400Regular',
    textShadowColor: COLORS.neonYellow,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  finishPillar: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 7,
    backgroundColor: COLORS.neonCyan,
    shadowColor: COLORS.neonCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
  },
  finishBeam: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 5,
    backgroundColor: COLORS.neonCyan,
    shadowColor: COLORS.neonCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  finishInner: {
    position: 'absolute',
    top: 5,
    left: 7,
    right: 7,
    bottom: 0,
    backgroundColor: 'rgba(0, 229, 255, 0.07)',
  },
  btnText: { color: COLORS.white, fontSize: 11, fontFamily: 'PressStart2P_400Regular' },
  // 치직 게이지
  gaugeWrap: {
    position: 'absolute', left: 12, top: SH * 0.38,
    alignItems: 'center', gap: 4,
  },
  gaugeLabel: {
    color: COLORS.neonCyan, fontSize: 6, fontFamily: 'PressStart2P_400Regular',
  },
  gaugeBg: {
    width: 14, height: 80,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1, borderColor: COLORS.neonCyan, borderRadius: 2,
    overflow: 'hidden', justifyContent: 'flex-end',
  },
  gaugeFill: { width: '100%', borderRadius: 2 },
  gaugeReady: {
    color: COLORS.neonYellow, fontSize: 5, fontFamily: 'PressStart2P_400Regular',
    textAlign: 'center', lineHeight: 9,
    textShadowColor: COLORS.neonYellow, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 6,
  },
  // 니어 미스 팝업
  nearMissPopup: {
    position: 'absolute',
    color: COLORS.neonYellow, fontSize: 8, fontFamily: 'PressStart2P_400Regular',
    textShadowColor: COLORS.neonYellow, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 8,
  },
  // 치직 타임 오버레이
  scanline: {
    position: 'absolute', left: 0, right: 0, height: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  // 치직 타임 타이머 바
  glitchTimerWrap: {
    position: 'absolute', top: GROUND_Y - 18,
    left: SW * 0.2, right: SW * 0.2, height: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1, borderColor: COLORS.neonYellow, borderRadius: 5,
    overflow: 'hidden', alignItems: 'center', justifyContent: 'center',
  },
  glitchTimerFill: {
    position: 'absolute', left: 0, top: 0, bottom: 0,
    backgroundColor: COLORS.neonYellow, opacity: 0.75,
  },
  glitchTimerText: {
    color: '#050515', fontSize: 5, fontFamily: 'PressStart2P_400Regular',
  },
});
