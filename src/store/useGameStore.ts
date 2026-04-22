import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

async function load<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function save(key: string, value: unknown) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

interface GameStore {
  hydrated: boolean;
  unlockedStages: number[];
  unlockedCharacters: string[];
  highScores: Record<number, number>;
  totalScore: number;
  currentStageId: number;
  currentCharacterId: string;

  hydrate: () => Promise<void>;
  setCurrentStage: (id: number) => void;
  setCurrentCharacter: (id: string) => void;
  completeStage: (stageId: number, score: number) => void;
  addTotalScore: (amount: number) => void;
  unlockCharacter: (id: string) => void;
  resetAll: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  hydrated: false,
  unlockedStages: [1],
  unlockedCharacters: ['orange'],
  highScores: {},
  totalScore: 0,
  currentStageId: 1,
  currentCharacterId: 'orange',

  hydrate: async () => {
    const [unlockedStages, unlockedCharacters, highScores, totalScore] = await Promise.all([
      load('unlockedStages', [1]),
      load('unlockedCharacters', ['orange']),
      load('highScores', {}),
      load('totalScore', 0),
    ]);
    set({ hydrated: true, unlockedStages, unlockedCharacters, highScores, totalScore });
  },

  setCurrentStage: (id) => set({ currentStageId: id }),
  setCurrentCharacter: (id) => set({ currentCharacterId: id }),

  completeStage: (stageId, score) => {
    const { highScores, unlockedStages } = get();
    const newHighScores = { ...highScores, [stageId]: Math.max(highScores[stageId] ?? 0, score) };
    const newUnlocked = unlockedStages.includes(stageId + 1)
      ? unlockedStages
      : [...unlockedStages, stageId + 1];
    save('highScores', newHighScores);
    save('unlockedStages', newUnlocked);
    set({ highScores: newHighScores, unlockedStages: newUnlocked });
  },

  addTotalScore: (amount) => {
    const next = get().totalScore + amount;
    save('totalScore', next);
    set({ totalScore: next });
    if (next >= 1000 && !get().unlockedCharacters.includes('dark')) {
      get().unlockCharacter('dark');
    }
  },

  unlockCharacter: (id) => {
    const { unlockedCharacters } = get();
    if (unlockedCharacters.includes(id)) return;
    const next = [...unlockedCharacters, id];
    save('unlockedCharacters', next);
    set({ unlockedCharacters: next });
  },

  resetAll: () => {
    AsyncStorage.multiRemove(['unlockedStages', 'unlockedCharacters', 'highScores', 'totalScore']);
    set({ unlockedStages: [1], unlockedCharacters: ['orange'], highScores: {}, totalScore: 0 });
  },
}));
