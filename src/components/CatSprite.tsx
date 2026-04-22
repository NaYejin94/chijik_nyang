import React from 'react';
import { Image, View, StyleSheet } from 'react-native';

// 달리기 이미지 (GIF 애니메이션)
const CAT_RUN_IMAGES: Record<string, any> = {
  orange: require('../../assets/cat_run.gif'),
  dark: require('../../assets/cat_orange.png'),    // 추후 교체
  goggle: require('../../assets/cat_orange.png'),  // 추후 교체
  holo: require('../../assets/cat_orange.png'),    // 추후 교체
};

// 점프 이미지 (없으면 달리기 이미지 사용 + 회전)
const CAT_JUMP_IMAGES: Record<string, any | null> = {
  orange: require('../../assets/cat_jump.gif'),
  dark: null,
  goggle: null,
  holo: null,
};

// 캐릭터별 색상 틴트 (tintColor로 색상 변환, GIF에는 미적용)
const CAT_TINTS: Record<string, string | undefined> = {
  orange: undefined,
  dark: '#6688cc',
  goggle: '#ff6699',
  holo: '#00e5ff',
};

// GIF 파일 여부 (tintColor 적용 제외)
const IS_GIF: Record<string, boolean> = {
  orange: true,
  dark: false,
  goggle: false,
  holo: false,
};

type Props = {
  characterId: string;
  size?: number;
  isJumping?: boolean;
  glowColor?: string;
};

export default function CatSprite({ characterId, size = 64, isJumping = false, glowColor }: Props) {
  const jumpSrc = CAT_JUMP_IMAGES[characterId];
  const runSrc = CAT_RUN_IMAGES[characterId] ?? CAT_RUN_IMAGES.orange;
  const hasJumpGif = !!jumpSrc;

  const isGif = IS_GIF[characterId];
  const tint = isGif ? undefined : CAT_TINTS[characterId];

  return (
    <View
      style={[
        styles.wrap,
        { width: size, height: size },
        // 점프 전용 GIF 없을 때만 회전
        (!hasJumpGif && isJumping) && styles.jumping,
        glowColor ? { shadowColor: glowColor, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.9, shadowRadius: 10 } : undefined,
      ]}
    >
      {/* 달리기 GIF: 항상 렌더링, 점프 중에만 숨김 */}
      <Image
        source={runSrc}
        style={[
          styles.absImg,
          { width: size, height: size, opacity: (hasJumpGif && isJumping) ? 0 : 1 },
          tint ? { tintColor: tint } : undefined,
        ]}
        resizeMode="contain"
        fadeDuration={0}
      />
      {/* 점프 GIF: 있을 때만 렌더링, 점프 중에만 표시 */}
      {hasJumpGif && (
        <Image
          source={jumpSrc}
          style={[
            styles.absImg,
            { width: size, height: size, opacity: isJumping ? 1 : 0 },
            tint ? { tintColor: tint } : undefined,
          ]}
          resizeMode="contain"
          fadeDuration={0}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    imageRendering: 'pixelated' as any,
  },
  absImg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  jumping: {
    transform: [{ rotate: '-15deg' }],
  },
});
