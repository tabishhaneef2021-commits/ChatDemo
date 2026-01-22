import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Svg from 'react-native-svg';
import Strips from './Strips';

const { width, height } = Dimensions.get('window');

const COLORS = ['#FF5252', '#FFD740', '#69F0AE', '#40C4FF', '#B388FF'];

const StripSVG = () => {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={width} height={height}>
        {Array.from({ length: 120 }).map((_, i) => (
          <Strips
            key={i}
            side={i % 2 === 0 ? 'left' : 'right'} // 🎯 both corners
            color={COLORS[i % COLORS.length]}
            delay={Math.random() * 0.4}
          />
        ))}
      </Svg>
    </View>
  );
};

export default StripSVG;
