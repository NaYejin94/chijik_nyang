import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableWithoutFeedback,
  Dimensions, StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../constants/colors';
import { CHARACTERS } from '../constants/characters';
import { useGameStore } from '../store/useGameStore';
import CatSprite from '../components/CatSprite';

const { width: SW } = Dimensions.get('window');

export default function CharacterSelectScreen() {
  const navigation = useNavigation();
  const { unlockedCharacters, currentCharacterId, setCurrentCharacter } = useGameStore();
  const [selected, setSelected] = useState(currentCharacterId);

  const handleSelect = (id: string) => {
    if (!unlockedCharacters.includes(id)) return;
    setSelected(id);
    setCurrentCharacter(id);
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <View style={styles.header}>
        <TouchableWithoutFeedback onPress={() => navigation.goBack()}>
          <Text style={styles.back}>◀ 뒤로</Text>
        </TouchableWithoutFeedback>
        <Text style={styles.title}>냥이 선택</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {CHARACTERS.map(char => {
          const unlocked = unlockedCharacters.includes(char.id);
          const isSelected = selected === char.id;
          return (
            <TouchableWithoutFeedback key={char.id} onPress={() => handleSelect(char.id)}>
              <View style={[
                styles.card,
                isSelected && styles.cardSelected,
                !unlocked && styles.cardLocked,
              ]}>
                {/* 스프라이트 */}
                <View style={styles.spriteWrap}>
                  {unlocked ? (
                    <CatSprite characterId={char.id} size={72} />
                  ) : (
                    <View style={styles.lockedSprite}>
                      <Text style={styles.lockIcon}>🔒</Text>
                    </View>
                  )}
                </View>

                {/* 정보 */}
                <View style={styles.info}>
                  <Text style={[styles.charName, !unlocked && styles.dimText]}>
                    {unlocked ? char.name : '???'}
                  </Text>
                  <Text style={styles.charDesc} numberOfLines={3}>
                    {unlocked ? char.desc : `해금 조건:\n${char.unlockDesc}`}
                  </Text>
                  {isSelected && (
                    <View style={styles.selectedBadge}>
                      <Text style={styles.selectedBadgeText}>선택됨</Text>
                    </View>
                  )}
                </View>

                {/* 선택 표시 */}
                {isSelected && (
                  <View
                    style={[styles.selectedBorder, { borderColor: char.glowColor }]}
                  />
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
  list: { padding: 16, gap: 12 },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgMid,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 16,
    gap: 16,
    alignItems: 'center',
  },
  cardSelected: {
    backgroundColor: 'rgba(0,229,255,0.05)',
  },
  cardLocked: { opacity: 0.5 },
  spriteWrap: {
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedSprite: {
    width: 72,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.textSecondary,
  },
  lockIcon: { fontSize: 24 },
  info: { flex: 1, gap: 6 },
  charName: {
    color: COLORS.white,
    fontSize: 11,
    fontFamily: 'PressStart2P_400Regular',
  },
  charDesc: {
    color: COLORS.textSecondary,
    fontSize: 7,
    fontFamily: 'PressStart2P_400Regular',
    lineHeight: 14,
  },
  dimText: { color: COLORS.textSecondary },
  selectedBadge: {
    backgroundColor: COLORS.neonCyan,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 4,
  },
  selectedBadgeText: {
    color: COLORS.black,
    fontSize: 7,
    fontFamily: 'PressStart2P_400Regular',
  },
  selectedBorder: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    borderWidth: 2,
  },
});
