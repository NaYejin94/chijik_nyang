import React from 'react';
import { View, StyleSheet } from 'react-native';

type Props = {
  pixels: (string | null)[][];
  pixelSize?: number;
};

const PixelSprite = ({ pixels, pixelSize = 5 }: Props) => {
  return (
    <View style={styles.container}>
      {pixels.map((row, rowIdx) => (
        <View key={rowIdx} style={styles.row}>
          {row.map((color, colIdx) => (
            <View
              key={colIdx}
              style={[
                { width: pixelSize, height: pixelSize },
                color ? { backgroundColor: color } : styles.transparent,
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'column' },
  row: { flexDirection: 'row' },
  transparent: { backgroundColor: 'transparent' },
});

export default React.memo(PixelSprite);
