import {
  ORANGE_RUN1, ORANGE_RUN2, ORANGE_JUMP,
  DARK_RUN1, DARK_RUN2, DARK_JUMP,
  GOGGLE_RUN1, GOGGLE_RUN2, GOGGLE_JUMP,
  HOLO_RUN1, HOLO_RUN2, HOLO_JUMP,
} from './sprites';

export type Character = {
  id: string;
  name: string;
  desc: string;
  unlockDesc: string;
  isDefault: boolean;
  frames: {
    run1: (string | null)[][];
    run2: (string | null)[][];
    jump: (string | null)[][];
  };
  glowColor: string;
};

export const CHARACTERS: Character[] = [
  {
    id: 'orange',
    name: '치직냥',
    desc: '치직시티에서 태어난 오류 고양이.\n시스템의 균열을 처음 발견한 존재.',
    unlockDesc: '기본 캐릭터',
    isDefault: true,
    frames: { run1: ORANGE_RUN1, run2: ORANGE_RUN2, jump: ORANGE_JUMP },
    glowColor: '#f5a623',
  },
  {
    id: 'dark',
    name: '다크냥',
    desc: '센티넬의 추적을 피하기 위해\n어둠 속에 몸을 숨긴 고양이.',
    unlockDesc: '누적 1,000점 달성',
    isDefault: false,
    frames: { run1: DARK_RUN1, run2: DARK_RUN2, jump: DARK_JUMP },
    glowColor: '#00e5ff',
  },
  {
    id: 'goggle',
    name: '고글냥',
    desc: '서버 깊은 곳의 데이터를 해석하기 위해\n데이터 고글을 장착한 고양이.',
    unlockDesc: '스테이지 10 클리어',
    isDefault: false,
    frames: { run1: GOGGLE_RUN1, run2: GOGGLE_RUN2, jump: GOGGLE_JUMP },
    glowColor: '#ff0080',
  },
  {
    id: 'holo',
    name: '팬텀냥',
    desc: '몸 자체를 홀로그램으로 위장한 고양이.\n센티넬도 탐지하지 못한다.',
    unlockDesc: '모든 스테이지 클리어',
    isDefault: false,
    frames: { run1: HOLO_RUN1, run2: HOLO_RUN2, jump: HOLO_JUMP },
    glowColor: '#00e5ff',
  },
];
