import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { colors } from '../../common/styles/colors';

interface AudioRecorderProps {
  onSend: (audioUri: string, duration: number) => void;
  onCancel: () => void;
}

const WAVE_BARS = 30;

const AudioRecorder: React.FC<AudioRecorderProps> = ({ onSend, onCancel }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [pulseAnim] = useState(new Animated.Value(1));
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Create animated values for each wave bar
  const waveAnims = useRef(
    Array.from({ length: WAVE_BARS }, () => new Animated.Value(0.3))
  ).current;

  // Timer effect
  useEffect(() => {
    if (isRecording) {
      intervalRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      };
    }
  }, [isRecording]);

  // Animation effect
  useEffect(() => {
    if (isRecording) {
      // Pulse animation for recording dot
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Animate wave bars
      const animations = waveAnims.map((anim) => {
        return Animated.loop(
          Animated.sequence([
            Animated.timing(anim, {
              toValue: Math.random() * 0.7 + 0.3,
              duration: 150 + Math.random() * 200,
              useNativeDriver: false,
            }),
            Animated.timing(anim, {
              toValue: Math.random() * 0.5 + 0.2,
              duration: 150 + Math.random() * 200,
              useNativeDriver: false,
            }),
          ])
        );
      });

      animations.forEach((anim, index) => {
        setTimeout(() => anim.start(), index * 20);
      });

      return () => {
        animations.forEach((anim) => anim.stop());
      };
    } else {
      waveAnims.forEach((anim) => anim.setValue(0.3));
    }
  }, [isRecording, pulseAnim, waveAnims]);

  const startRecording = () => {
    setDuration(0);
    setIsRecording(true);
  };

  const stopRecording = () => {
    setIsRecording(false);
    const mockAudioUri = 'file://path/to/audio.m4a';
    onSend(mockAudioUri, duration);
  };

  const cancelRecording = () => {
    setIsRecording(false);
    setDuration(0);
    onCancel();
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {!isRecording ? (
        <TouchableOpacity onPress={startRecording} style={styles.micButton}>
          <View style={styles.micIcon}>
            <View style={styles.micBody} />
            <View style={styles.micBase} />
          </View>
        </TouchableOpacity>
      ) : (
        <View style={styles.recordingContainer}>
          <TouchableOpacity onPress={cancelRecording} style={styles.cancelButton}>
            <Text style={styles.cancelText}>✕</Text>
          </TouchableOpacity>

          <Animated.View
            style={[
              styles.recordingDot,
              { transform: [{ scale: pulseAnim }] },
            ]}
          />

          <Text style={styles.durationText}>{formatTime(duration)}</Text>

          {/* Animated Waveform */}
          <View style={styles.waveformContainer}>
            {waveAnims.map((anim, index) => (
              <Animated.View
                key={index}
                style={[
                  styles.waveBar,
                  {
                    height: anim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['20%', '100%'],
                    }),
                  },
                ]}
              />
            ))}
          </View>

          <TouchableOpacity onPress={stopRecording} style={styles.sendButton}>
            <View style={styles.sendIcon} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  micButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  micIcon: {
    alignItems: 'center',
  },
  micBody: {
    width: 12,
    height: 18,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#fff',
    marginBottom: 2,
  },
  micBase: {
    width: 16,
    height: 2,
    backgroundColor: '#fff',
    borderRadius: 1,
  },
  recordingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    flex: 1,
  },
  cancelButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelText: {
    color: '#FF3B30',
    fontSize: 18,
    fontWeight: '600',
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF3B30',
  },
  durationText: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '600',
    minWidth: 40,
  },
  waveformContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    flex: 1,
    gap: 2,
    paddingHorizontal: 4,
  },
  waveBar: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 2,
    minHeight: 4,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendIcon: {
    width: 0,
    height: 0,
    borderLeftWidth: 14,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderLeftColor: '#fff',
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    marginLeft: 2,
  },
});

export default AudioRecorder;
