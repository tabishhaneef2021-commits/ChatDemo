import { useEffect } from 'react';
import { Modal, View, StyleSheet, Dimensions, Image, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';

type Props = {
  visible: boolean;
  onClose: () => void;
};

const AUTO_CLOSE_TIME = 2500;
const SCREEN_HEIGHT = Dimensions.get('window').height;

const CouponSuccessModal = ({ visible, onClose }: Props) => {
  const modalOpacity = useSharedValue(0);
  const modalTranslateY = useSharedValue(SCREEN_HEIGHT);

  const textOpacity = useSharedValue(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (visible) {
      modalOpacity.value = 0;
      modalTranslateY.value = SCREEN_HEIGHT;
      textOpacity.value = 0;

      modalOpacity.value = withTiming(1, { duration: 200 });

      modalTranslateY.value = withTiming(0, {
        duration: 450,
        easing: Easing.out(Easing.cubic),
      });

      textOpacity.value = withDelay(450, withTiming(1, { duration: 450 }));

      timer = setTimeout(onClose, AUTO_CLOSE_TIME);
    } else {
      modalOpacity.value = 0;
      modalTranslateY.value = SCREEN_HEIGHT;
      textOpacity.value = 0;
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [visible]);

  const modalStyle = useAnimatedStyle(() => ({
    opacity: modalOpacity.value,
    transform: [{ translateY: modalTranslateY.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }));

  return (
    <Modal
      transparent
      visible={visible}
      animationType="slide"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Animated.View style={[styles.container, modalStyle]}>
          {/* Icon */}

          {/* Text */}
          <Animated.View style={textStyle}>
            <Text
              style={{
                fontSize: 20,
                fontWeight: '600',
                color: '#212121',
                textAlign: 'center',
              }}
            >
              Coupon Applied Successfully!
            </Text>

            <Text
              style={{
                fontSize: 16,
                fontWeight: '400',
                color: '#4CAF50',
                textAlign: 'center',
              }}
            >
              You saved ₹120
            </Text>
          </Animated.View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default CouponSuccessModal;
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '80%',
    height: 200,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 28,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
});
