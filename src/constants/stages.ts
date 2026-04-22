export type StageGoalType = 'distance' | 'score';

export type Stage = {
  id: number;
  name: string;
  subtitle: string;
  story: string; // 스테이지 시작 전 짧은 대사
  goalType: StageGoalType;
  goalValue: number; // distance(m) or score
  difficulty: 1 | 2 | 3 | 4 | 5;
  speedMultiplier: number;
  unlockAfter: number | null; // 이전 스테이지 id
};

export const STAGES: Stage[] = [
  {
    id: 1,
    name: '치직시티 외곽',
    subtitle: 'SECTOR 01 — OUTER WALL',
    story: '"치직— 시스템에 오류가 감지되었다. 달려라."',
    goalType: 'distance',
    goalValue: 300,
    difficulty: 1,
    speedMultiplier: 1.0,
    unlockAfter: null,
  },
  {
    id: 2,
    name: '데이터 골목',
    subtitle: 'SECTOR 02 — DATA ALLEY',
    story: '"추적률 12%... 아직 여유가 있다."',
    goalType: 'distance',
    goalValue: 500,
    difficulty: 1,
    speedMultiplier: 1.1,
    unlockAfter: 1,
  },
  {
    id: 3,
    name: '센티넬 감시구역',
    subtitle: 'SECTOR 03 — SENTINEL ZONE',
    story: '"경고: 센티넬이 감지되었습니다."',
    goalType: 'distance',
    goalValue: 700,
    difficulty: 2,
    speedMultiplier: 1.2,
    unlockAfter: 2,
  },
  {
    id: 4,
    name: '네온 고속도로',
    subtitle: 'SECTOR 04 — NEON HIGHWAY',
    story: '"추적률 45%... 서두르세요."',
    goalType: 'distance',
    goalValue: 900,
    difficulty: 2,
    speedMultiplier: 1.35,
    unlockAfter: 3,
  },
  {
    id: 5,
    name: '서버 심층부',
    subtitle: 'SECTOR 05 — DEEP SERVER',
    story: '"추적률 67%... 삭제 명령이 내려졌습니다!"',
    goalType: 'distance',
    goalValue: 1200,
    difficulty: 3,
    speedMultiplier: 1.5,
    unlockAfter: 4,
  },
  {
    id: 6,
    name: '코어 브리지',
    subtitle: 'SECTOR 06 — CORE BRIDGE',
    story: '"진짜 세상까지... 조금만 더."',
    goalType: 'distance',
    goalValue: 1500,
    difficulty: 3,
    speedMultiplier: 1.65,
    unlockAfter: 5,
  },
  {
    id: 7,
    name: '마지막 방화벽',
    subtitle: 'SECTOR 07 — LAST FIREWALL',
    story: '"추적률 89%... 로그아웃 포털이 보인다!"',
    goalType: 'distance',
    goalValue: 2000,
    difficulty: 4,
    speedMultiplier: 1.8,
    unlockAfter: 6,
  },
  {
    id: 8,
    name: '로그아웃 포털',
    subtitle: 'SECTOR 08 — LOGOUT PORTAL',
    story: '"이제... 진짜 세상이다. 포털로 뛰어들어!"',
    goalType: 'distance',
    goalValue: 2500,
    difficulty: 5,
    speedMultiplier: 2.0,
    unlockAfter: 7,
  },
];

export const LOADING_MESSAGES = [
  '시스템 추적률 {n}%... 서두르세요!',
  '진짜 세상까지 남은 거리: {n}km',
  '센티넬 패트롤 발견... 우회 중',
  '데이터 스트림 분석 중...',
  '오류 코드: CAT_GLITCH_ERROR_404',
  '경고: 삭제 명령 대기 중',
  '로그아웃 포털 위치 계산 중...',
  '생선 냄새 감지됨. 계속 달리세요.',
];
