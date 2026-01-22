import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Pressable,
  Animated,
  Platform,
} from 'react-native';
import { colors } from '../../common/styles/colors';

interface AttachmentPickerProps {
  visible: boolean;
  onClose: () => void;
  onTakePhoto: () => void;
  onChooseGallery: () => void;
  onChooseDocument: () => void;
}

const AttachmentPicker: React.FC<AttachmentPickerProps> = ({
  visible,
  onClose,
  onTakePhoto,
  onChooseGallery,
  onChooseDocument,
}) => {
  const slideAnim = useRef(new Animated.Value(300)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          damping: 20,
          stiffness: 150,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 300,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Animated.View
          style={[
            styles.overlayBackground,
            { opacity: opacityAnim },
          ]}
        />
      </Pressable>

      <Animated.View
        style={[
          styles.container,
          {
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* Handle bar */}
        <View style={styles.handleBar} />

        <View style={styles.content}>
          <Text style={styles.title}>Send Media</Text>
          <Text style={styles.subtitle}>Choose an option</Text>

          <View style={styles.optionsGrid}>
            <TouchableOpacity
              style={styles.optionCard}
              activeOpacity={0.7}
              onPress={() => {
                console.log('Camera button pressed in AttachmentPicker');
                onClose();
                setTimeout(onTakePhoto, 300);
              }}
            >
              <View style={[styles.iconCircle, styles.cameraIconBg]}>
                <Text style={styles.optionIcon}>📷</Text>
              </View>
              <Text style={styles.optionLabel}>Camera</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionCard}
              activeOpacity={0.7}
              onPress={() => {
                onClose();
                setTimeout(onChooseGallery, 300);
              }}
            >
              <View style={[styles.iconCircle, styles.galleryIconBg]}>
                <Text style={styles.optionIcon}>🖼️</Text>
              </View>
              <Text style={styles.optionLabel}>Gallery</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionCard}
              activeOpacity={0.7}
              onPress={() => {
                onClose();
                setTimeout(onChooseDocument, 300);
              }}
            >
              <View style={[styles.iconCircle, styles.documentIconBg]}>
                <Text style={styles.optionIcon}>📄</Text>
              </View>
              <Text style={styles.optionLabel}>Document</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.cancelButton}
            activeOpacity={0.8}
            onPress={onClose}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  overlayBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: {
        elevation: 16,
      },
    }),
  },
  handleBar: {
    width: 36,
    height: 4,
    backgroundColor: colors.border || '#E0E0E0',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 4,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  optionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  optionCard: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: 12,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  cameraIconBg: {
    backgroundColor: '#E3F2FD',
  },
  galleryIconBg: {
    backgroundColor: '#F3E5F5',
  },
  documentIconBg: {
    backgroundColor: '#FFF3E0',
  },
  optionIcon: {
    fontSize: 32,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  cancelButton: {
    backgroundColor: colors.background || '#F5F5F5',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

export default AttachmentPicker;
