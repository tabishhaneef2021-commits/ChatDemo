import React, { useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { Rect, Circle, Polygon, Path } from 'react-native-svg';
import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPolygon = Animated.createAnimatedComponent(Polygon);
const AnimatedPath = Animated.createAnimatedComponent(Path);

type Props = {
  side: 'left' | 'right';
  color: string;
  delay: number;
};

const Strips: React.FC<Props> = ({ side, color, delay }) => {
  const startX = side === 'left' ? -40 : width + 40;
  const startY = height + 80;
  const translateX = useSharedValue(startX);
  const translateY = useSharedValue(startY);
  const rotate = useSharedValue(90);
  const curveHeight = 80 + Math.random() * 40;
  const curveX = 10 + Math.random() * 20;
  const curvedPath = `
  M 0 0
  Q ${curveX} ${curveHeight / 2}, 0 ${curveHeight}
`;
  const fallDrift = (Math.random() - 0.5) * width * 1;
  const fallDuration = 3200 + Math.random() * 2500;
  const shapeType = Math.floor(Math.random() * 5);
  const size = 6 + Math.random() * 10;
  const popX = Math.random() * width;
  const popY = Math.random() * height * 0.8;

  useEffect(() => {
    translateX.value = withDelay(
      delay * 1000,
      withTiming(popX, {
        duration: 400,
        easing: Easing.out(Easing.cubic),
      }),
    );

    translateY.value = withDelay(
      delay * 5000,
      withTiming(
        popY,
        {
          duration: 500,
          easing: Easing.out(Easing.cubic),
        },
        finished => {
          if (finished) {
            // 🌧 STEP 2 — FALL DOWN FROM THAT POSITION
            translateY.value = withTiming(height + 200, {
              duration: fallDuration,
              easing: Easing.in(Easing.quad),
            });

            translateX.value = withTiming(popX + fallDrift, {
              duration: fallDuration,
              easing: Easing.inOut(Easing.quad),
            });
          }
        },
      ),
    );

    rotate.value = withDelay(
      delay * 1000,
      withTiming(rotate.value + 500, {
        duration: fallDuration + 400,
        easing: Easing.linear,
      }),
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  const animatedStyleForStar = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
      { scale: size / 80 },
    ],
  }));

  /* ================= SHAPES ================= */

  // ⭐ Star points (5-point star)
  const starPoints = `
    50,0
    61,35
    98,35
    68,57
    79,91
    50,70
    21,91
    32,57
    2,35
    39,35
  `;

  switch (shapeType) {
    // 🟦 Square
    case 0:
      return (
        <AnimatedRect
          width={size}
          height={size}
          fill={color}
          rx={2}
          animatedProps={animatedStyle}
        />
      );

    // ▭ Rectangle
    case 1:
      return (
        <AnimatedRect
          width={size * 1.5}
          height={size * 0.7}
          fill={color}
          rx={2}
          animatedProps={animatedStyle}
        />
      );

    // ➖ Line
    // case 2:
    //   return (
    //     <AnimatedPath
    //       d={curvedPath}
    //       stroke={color}
    //       strokeWidth={3}
    //       fill="none"
    //       strokeLinecap="round"
    //       animatedProps={animatedStyle}
    //     />
    //   );

    // ⚪ Circle
    case 3:
      return (
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={size / 2}
          fill={color}
          animatedProps={animatedStyle}
        />
      );

    // ⭐ Star
    default:
      return (
        <AnimatedPolygon
          points={starPoints}
          fill={color}
          animatedProps={animatedStyleForStar}
        />
      );
  }
};

export default Strips;
