// 픽셀 스프라이트 데이터 (null = 투명)
// 12 x 10 그리드, 픽셀당 5pt → 60×50 크기

const _ = null;

// ───── 주황냥이 ─────
const K = '#1a1a2e'; // 아웃라인
const O = '#f5a623'; // 주황
const D = '#c4841c'; // 어두운 주황 (음영)
const E = '#111122'; // 눈
const P = '#ff9999'; // 볼 (핑크)

export const ORANGE_RUN1: (string | null)[][] = [
  [_, _, K, _, _, _, _, K, _, _, _, _],
  [_, K, O, K, _, _, K, O, K, _, _, _],
  [K, O, O, O, K, K, O, O, O, K, _, _],
  [K, O, E, O, O, O, O, E, O, O, K, _],
  [K, O, O, O, O, O, O, O, O, O, K, K],
  [K, O, O, P, O, O, O, P, O, O, O, K],
  [K, O, O, O, O, O, O, O, O, O, K, _],
  [_, K, O, O, O, O, O, O, O, K, _, _],
  [_, _, K, K, O, O, O, K, K, _, _, _],
  [_, _, K, _, K, _, _, K, _, K, _, _],
];

export const ORANGE_RUN2: (string | null)[][] = [
  [_, _, K, _, _, _, _, K, _, _, _, _],
  [_, K, O, K, _, _, K, O, K, _, _, _],
  [K, O, O, O, K, K, O, O, O, K, _, _],
  [K, O, E, O, O, O, O, E, O, O, K, _],
  [K, O, O, O, O, O, O, O, O, O, K, K],
  [K, O, O, P, O, O, O, P, O, O, O, K],
  [K, O, O, O, O, O, O, O, O, O, K, _],
  [_, K, O, O, O, O, O, O, O, K, _, _],
  [_, _, K, K, O, O, O, K, K, _, _, _],
  [_, _, _, K, _, K, K, _, K, _, _, _],
];

export const ORANGE_JUMP: (string | null)[][] = [
  [_, _, K, _, _, _, _, K, _, _, _, _],
  [_, K, O, K, _, _, K, O, K, _, _, _],
  [K, O, O, O, K, K, O, O, O, K, _, _],
  [K, O, E, O, O, O, O, E, O, O, K, _],
  [K, O, O, O, O, O, O, O, O, O, K, K],
  [K, O, O, P, O, O, O, P, O, O, O, K],
  [K, O, O, O, O, O, O, O, O, O, K, _],
  [_, K, O, O, O, O, O, O, O, K, _, _],
  [_, _, K, K, K, K, K, K, K, _, _, _],
  [_, _, _, _, _, _, _, _, _, _, _, _],
];

// ───── 다크 사이버냥이 ─────
const DK = '#0a0a1a'; // 다크 아웃라인
const DC = '#333355'; // 몸
const DB = '#1a1a33'; // 어두운 몸
const DE = '#00e5ff'; // 사이버 눈 (네온)
const DW = '#aaaacc'; // 흰 배 부분

export const DARK_RUN1: (string | null)[][] = [
  [_, _, DK, _, _, _, _, DK, _, _, _, _],
  [_, DK, DC, DK, _, _, DK, DC, DK, _, _, _],
  [DK, DC, DC, DC, DK, DK, DC, DC, DC, DK, _, _],
  [DK, DC, DE, DC, DC, DC, DC, DE, DC, DC, DK, _],
  [DK, DC, DC, DC, DC, DC, DC, DC, DC, DC, DK, DK],
  [DK, DC, DC, DW, DC, DC, DC, DW, DC, DC, DC, DK],
  [DK, DC, DC, DC, DC, DC, DC, DC, DC, DC, DK, _],
  [_, DK, DC, DC, DC, DC, DC, DC, DC, DK, _, _],
  [_, _, DK, DK, DC, DC, DC, DK, DK, _, _, _],
  [_, _, DK, _, DK, _, _, DK, _, DK, _, _],
];

export const DARK_RUN2: (string | null)[][] = [
  [_, _, DK, _, _, _, _, DK, _, _, _, _],
  [_, DK, DC, DK, _, _, DK, DC, DK, _, _, _],
  [DK, DC, DC, DC, DK, DK, DC, DC, DC, DK, _, _],
  [DK, DC, DE, DC, DC, DC, DC, DE, DC, DC, DK, _],
  [DK, DC, DC, DC, DC, DC, DC, DC, DC, DC, DK, DK],
  [DK, DC, DC, DW, DC, DC, DC, DW, DC, DC, DC, DK],
  [DK, DC, DC, DC, DC, DC, DC, DC, DC, DC, DK, _],
  [_, DK, DC, DC, DC, DC, DC, DC, DC, DK, _, _],
  [_, _, DK, DK, DC, DC, DC, DK, DK, _, _, _],
  [_, _, _, DK, _, DK, DK, _, DK, _, _, _],
];

export const DARK_JUMP: (string | null)[][] = [
  [_, _, DK, _, _, _, _, DK, _, _, _, _],
  [_, DK, DC, DK, _, _, DK, DC, DK, _, _, _],
  [DK, DC, DC, DC, DK, DK, DC, DC, DC, DK, _, _],
  [DK, DC, DE, DC, DC, DC, DC, DE, DC, DC, DK, _],
  [DK, DC, DC, DC, DC, DC, DC, DC, DC, DC, DK, DK],
  [DK, DC, DC, DW, DC, DC, DC, DW, DC, DC, DC, DK],
  [DK, DC, DC, DC, DC, DC, DC, DC, DC, DC, DK, _],
  [_, DK, DC, DC, DC, DC, DC, DC, DC, DK, _, _],
  [_, _, DK, DK, DK, DK, DK, DK, DK, _, _, _],
  [_, _, _, _, _, _, _, _, _, _, _, _],
];

// ───── 데이터 고글냥이 (주황 + 고글) ─────
const G = '#ff0080'; // 고글 (핑크)
const GL = '#ff80c0'; // 고글 렌즈

export const GOGGLE_RUN1: (string | null)[][] = [
  [_, _, K, _, _, _, _, K, _, _, _, _],
  [_, K, O, K, _, _, K, O, K, _, _, _],
  [K, O, O, O, K, K, O, O, O, K, _, _],
  [K, O, G, G, G, G, G, G, O, O, K, _], // 고글 착용
  [K, O, G, GL, GL, GL, GL, GL, G, O, K, K],
  [K, O, O, P, O, O, O, P, O, O, O, K],
  [K, O, O, O, O, O, O, O, O, O, K, _],
  [_, K, O, O, O, O, O, O, O, K, _, _],
  [_, _, K, K, O, O, O, K, K, _, _, _],
  [_, _, K, _, K, _, _, K, _, K, _, _],
];

export const GOGGLE_RUN2: (string | null)[][] = [
  [_, _, K, _, _, _, _, K, _, _, _, _],
  [_, K, O, K, _, _, K, O, K, _, _, _],
  [K, O, O, O, K, K, O, O, O, K, _, _],
  [K, O, G, G, G, G, G, G, O, O, K, _],
  [K, O, G, GL, GL, GL, GL, GL, G, O, K, K],
  [K, O, O, P, O, O, O, P, O, O, O, K],
  [K, O, O, O, O, O, O, O, O, O, K, _],
  [_, K, O, O, O, O, O, O, O, K, _, _],
  [_, _, K, K, O, O, O, K, K, _, _, _],
  [_, _, _, K, _, K, K, _, K, _, _, _],
];

export const GOGGLE_JUMP = GOGGLE_RUN1; // 점프 시 고글 프레임 재사용

// ───── 홀로그램 팬텀냥이 ─────
const H = 'rgba(0,229,255,0.15)'; // 투명 몸
const HK = '#00e5ff';              // 네온 외곽선
const HE = '#ffffff';              // 흰 눈

export const HOLO_RUN1: (string | null)[][] = [
  [_, _, HK, _, _, _, _, HK, _, _, _, _],
  [_, HK, H, HK, _, _, HK, H, HK, _, _, _],
  [HK, H, H, H, HK, HK, H, H, H, HK, _, _],
  [HK, H, HE, H, H, H, H, HE, H, H, HK, _],
  [HK, H, H, H, H, H, H, H, H, H, HK, HK],
  [HK, H, H, H, H, H, H, H, H, H, H, HK],
  [HK, H, H, H, H, H, H, H, H, H, HK, _],
  [_, HK, H, H, H, H, H, H, H, HK, _, _],
  [_, _, HK, HK, H, H, H, HK, HK, _, _, _],
  [_, _, HK, _, HK, _, _, HK, _, HK, _, _],
];

export const HOLO_RUN2: (string | null)[][] = [
  [_, _, HK, _, _, _, _, HK, _, _, _, _],
  [_, HK, H, HK, _, _, HK, H, HK, _, _, _],
  [HK, H, H, H, HK, HK, H, H, H, HK, _, _],
  [HK, H, HE, H, H, H, H, HE, H, H, HK, _],
  [HK, H, H, H, H, H, H, H, H, H, HK, HK],
  [HK, H, H, H, H, H, H, H, H, H, H, HK],
  [HK, H, H, H, H, H, H, H, H, H, HK, _],
  [_, HK, H, H, H, H, H, H, H, HK, _, _],
  [_, _, HK, HK, H, H, H, HK, HK, _, _, _],
  [_, _, _, HK, _, HK, HK, _, HK, _, _, _],
];

export const HOLO_JUMP = HOLO_RUN1;
