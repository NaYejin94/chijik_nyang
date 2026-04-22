import React, { useEffect, useRef, useState } from 'react';
import { Text, View, StyleSheet, TextStyle } from 'react-native';
import { COLORS } from '../constants/colors';

const GLITCH_CHARS = '!@#$%^&*치직노이즈ERROR01';

type Props = {
  text: string;
  style?: TextStyle;
  active?: boolean; // false면 일반 텍스트
  interval?: number;
};

const GlitchText = ({ text, style, active = true, interval = 100 }: Props) => {
  const [displayed, setDisplayed] = useState(text);
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    if (!active) {
      setDisplayed(text);
      return;
    }
    let frame = 0;
    timerRef.current = setInterval(() => {
      frame++;
      if (frame % 8 === 0) {
        // 가끔 글리치 문자 삽입
        const arr = text.split('');
        const idx = Math.floor(Math.random() * arr.length);
        arr[idx] = GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
        setDisplayed(arr.join(''));
      } else if (frame % 8 === 2) {
        setDisplayed(text);
      }
    }, interval);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [text, active, interval]);

  return <Text style={[styles.base, style]}>{displayed}</Text>;
};

const styles = StyleSheet.create({
  base: {
    color: COLORS.textPrimary,
    fontFamily: 'PressStart2P_400Regular',
  },
});

export default GlitchText;
