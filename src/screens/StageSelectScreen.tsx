import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableWithoutFeedback,
  Dimensions, StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../constants/colors';
import { STAGES } from '../constants/stages';
import { useGameStore } from '../store/useGameStore';

const { width: SW } = Dimensions.get('window');
const CARD_W = (SW - 48) / 2;

const DIFFICULTY_COLORS = ['', COLORS.neonGreen, COLORS.neonGreen, COLORS.neonYellow, COLORS.neonPink, COLORS.neonPink];
const DIFFICULTY_LABEL = ['', '●○○○○', '●●○○○', '●●●○○', '●●●●○', '●●●●●'];

export default function StageSelectScreen() {
  const navigation = useNavigation();
  const { unlockedStages, highScores, setCurrentStage } = useGameStore();

  const handleSelect = (stageId: number) => {
    if (!unlockedStages.includes(stageId)) return;
    setCurrentStage(stageId);
    navigation.navigate('Game' as never, { stageId } as never);
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <View style={styles.header}>
        <TouchableWithoutFeedback onPress={() => navigation.goBack()}>
          <Text style={styles.back}>◀ 뒤로</Text>
        </TouchableWithoutFeedback>
        <Text style={styles.title}>구역 선택</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView contentContainerStyle={styles.grid}>
        {STAGES.map(stage => {
          const unlocked = unlockedStages.includes(stage.id);
          const best = highScores[stage.id];
          return (
            <TouchableWithoutFeedback
              key={stage.id}
              onPress={() => handleSelect(stage.id)}
            >
              <View style={[styles.card, !unlocked && styles.cardLocked]}>
                {/* 구역 번호 */}
                <Text style={[styles.cardNum, !unlocked && styles.locked]}>
                  {String(stage.id).padStart(2, '0')}
                </Text>

                {/* 구역 이름 */}
                <Text
                  style={[styles.cardName, !unlocked && styles.locked]}
                  numberOfLines={2}
                >
                  {unlocked ? stage.name : '???'}
                </Text>

                {/* 난이도 */}
                <Text style={[
                  styles.cardDiff,
                  { color: unlocked ? DIFFICULTY_COLORS[stage.difficulty] : COLORS.textSecondary },
                ]}>
                  {DIFFICULTY_LABEL[stage.difficulty]}
                </Text>

                {/* 최고기록 */}
                {best !== undefined && (
                  <Text style={styles.cardBest}>BEST {best}m</Text>
                )}

                {/* 잠금 아이콘 */}
                {!unlocked && (
                  <View style={styles.lockOverlay}>
                    <Text style={styles.lockIcon}>🔒</Text>
                  </View>
                )}

                {/* 클리어 표시 */}
                {best !== undefined && unlocked && (
                  <View style={styles.clearBadge}>
                    <Text style={styles.clearBadgeText}>✓</Text>
                  </View>
                )}
              </View>
            </TouchableWithoutFeedback>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgDark },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.neonCyan,
  },
  back: { color: COLORS.neonCyan, fontSize: 8, fontFamily: 'PressStart2P_400Regular' },
  title: { color: COLORS.white, fontSize: 12, fontFamily: 'PressStart2P_400Regular' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  card: {
    width: CARD_W,
    backgroundColor: COLORS.bgMid,
    borderWidth: 1,
    borderColor: 'rgba(0,229,255,0.3)',
    padding: 12,
    gap: 6,
    minHeight: 120,
  },
  cardLocked: {
    borderColor: 'rgba(255,255,255,0.1)',
    opacity: 0.6,
  },
  cardNum: {
    color: COLORS.neonCyan,
    fontSize: 18,
    fontFamily: 'PressStart2P_400Regular',
  },
  cardName: {
    color: COLORS.white,
    fontSize: 8,
    fontFamily: 'PressStart2P_400Regular',
    lineHeight: 14,
  },
  cardDiff: { fontSize: 7, fontFamily: 'PressStart2P_400Regular' },
  cardBest: {
    color: COLORS.neonYellow,
    fontSize: 6,
    fontFamily: 'PressStart2P_400Regular',
  },
  locked: { color: COLORS.textSecondary },
  lockOverlay: {
    position: 'absolute',
    right: 8,
    top: 8,
  },
  lockIcon: { fontSize: 16 },
  clearBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    backgroundColor: COLORS.neonGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearBadgeText: {
    color: COLORS.black,
    fontSize: 10,
    fontWeight: 'bold',
  },
});
