import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
} from 'react-native';
import { colors } from '../../common/styles/colors';

// Conditional import for audio player
let AudioRecorderPlayer: any = null;
try {
  AudioRecorderPlayer = require('react-native-audio-recorder-player').default;
} catch (e) {
  console.log('react-native-audio-recorder-player not installed');
}

interface AudioPlayerProps {
  audioUri: string;
  duration?: number;
  isOwn: boolean;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({
  audioUri,
  duration,
  isOwn,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [actualDuration, setActualDuration] = useState(duration || 0);

  const audioRecorderPlayerRef = useRef<any>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);

  const totalDuration = actualDuration;

  // Initialize audio player
  useEffect(() => {
    if (AudioRecorderPlayer) {
      audioRecorderPlayerRef.current = new AudioRecorderPlayer();

      // Set audio to play through speaker (not earpiece)
      audioRecorderPlayerRef.current.setVolume(1.0);

      // Set subscription duration for Android (helps with audio routing)
      if (Platform.OS === 'android') {
        audioRecorderPlayerRef.current.setSubscriptionDuration(0.1);
      }
    }
    return () => {
      // Cleanup on unmount
      if (audioRecorderPlayerRef.current) {
        audioRecorderPlayerRef.current.stopPlayer();
        audioRecorderPlayerRef.current.removePlayBackListener();
      }
    };
  }, []);

  // Cleanup when audio finishes
  useEffect(() => {
    if (!isPlaying && audioRecorderPlayerRef.current) {
      audioRecorderPlayerRef.current.removePlayBackListener();
    }
  }, [isPlaying]);

  // Fallback timer for simulation (when library not installed)
  useEffect(() => {
    if (!AudioRecorderPlayer && isPlaying) {
      startTimeRef.current = Date.now() - pausedTimeRef.current * 1000;

      intervalRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);

        if (elapsed >= totalDuration) {
          setIsPlaying(false);
          setCurrentTime(totalDuration);
          pausedTimeRef.current = 0;
        } else {
          setCurrentTime(elapsed);
          pausedTimeRef.current = elapsed;
        }
      }, 100);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      };
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  }, [isPlaying, totalDuration, AudioRecorderPlayer]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const togglePlayPause = async () => {
    if (!isPlaying) {
      // Start playing
      if (!isPlaying && currentTime >= totalDuration) {
        // Restart from beginning if finished
        setCurrentTime(0);
        pausedTimeRef.current = 0;
      }

      // Use actual audio player if available
      if (audioRecorderPlayerRef.current && audioUri) {
        try {
          // IMPORTANT: Set volume to maximum before playing
          await audioRecorderPlayerRef.current.setVolume(1.0);

          // Start playing the audio
          console.log('Starting playback for:', audioUri);
          const msg = await audioRecorderPlayerRef.current.startPlayer(
            audioUri,
          );
          console.log('Player started:', msg);

          // Show alert to help user locate sound
          if (Platform.OS === 'android') {
            Alert.alert(
              'Audio Playing',
              "If you can't hear the sound:\n\n1. Turn up your volume\n2. Hold phone to your ear (sound might be in earpiece)\n3. Try with headphones",
              [{ text: 'OK' }],
            );
          }

          // Set up playback listener for real-time updates
          audioRecorderPlayerRef.current.addPlayBackListener((e: any) => {
            const currentPos = Math.floor(e.currentPosition / 1000);
            const duration = Math.floor(e.duration / 1000);

            setCurrentTime(currentPos);
            setActualDuration(duration);

            // Auto-stop when finished
            if (currentPos >= duration && duration > 0) {
              setIsPlaying(false);
              setCurrentTime(duration);
              audioRecorderPlayerRef.current.stopPlayer();
              audioRecorderPlayerRef.current.removePlayBackListener();
            }
          });

          setIsPlaying(true);
        } catch (error) {
          console.error('Failed to start playback:', error);
          console.error('Audio URI:', audioUri);
          // Fallback to simulation
          setIsPlaying(true);
        }
      } else {
        console.log('No audio player or URI:', {
          hasPlayer: !!audioRecorderPlayerRef.current,
          audioUri,
        });
        // Fallback to simulation if library not installed
        setIsPlaying(true);
      }
    } else {
      // Pause playing
      if (audioRecorderPlayerRef.current) {
        try {
          await audioRecorderPlayerRef.current.pausePlayer();
          console.log('Playback paused');
        } catch (error) {
          console.error('Failed to pause playback:', error);
        }
      }
      setIsPlaying(false);
    }
  };

  const displayTime = currentTime;

  return (
    <View style={[styles.container, isOwn && styles.containerOwn]}>
      <TouchableOpacity
        onPress={togglePlayPause}
        style={[styles.playButton, isOwn && styles.playButtonOwn]}
      >
        {isPlaying ? (
          <View style={styles.pauseIcon}>
            <View style={[styles.pauseBar, isOwn && styles.iconOwn]} />
            <View style={[styles.pauseBar, isOwn && styles.iconOwn]} />
          </View>
        ) : (
          <View style={[styles.playIcon, isOwn && styles.playIconOwn]} />
        )}
      </TouchableOpacity>

      <View style={styles.waveformContainer}>
        {/* Waveform with progress indicator */}
        {[...Array(20)].map((_, i) => {
          const progress = totalDuration > 0 ? currentTime / totalDuration : 0;
          const barProgress = i / 20;
          const isPlayed = barProgress <= progress;

          return (
            <View
              key={i}
              style={[
                styles.waveformBar,
                {
                  height: Math.random() * 20 + 10,
                  backgroundColor: isOwn
                    ? isPlayed
                      ? 'rgba(255,255,255,0.9)'
                      : 'rgba(255,255,255,0.4)'
                    : isPlayed
                    ? colors.primary
                    : 'rgba(0,0,0,0.2)',
                },
              ]}
            />
          );
        })}
      </View>

      <Text style={[styles.duration, isOwn && styles.durationOwn]}>
        {formatTime(displayTime)} / {formatTime(totalDuration)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    minWidth: 200,
  },
  containerOwn: {
    // Additional styles for own messages if needed
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  playButtonOwn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  playIcon: {
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderLeftColor: colors.primary,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    marginLeft: 3,
  },
  playIconOwn: {
    borderLeftColor: '#fff',
  },
  pauseIcon: {
    flexDirection: 'row',
    gap: 3,
  },
  pauseBar: {
    width: 3,
    height: 14,
    backgroundColor: colors.primary,
  },
  iconOwn: {
    backgroundColor: '#fff',
  },
  waveformContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
    gap: 2,
  },
  waveformBar: {
    flex: 1,
    borderRadius: 2,
  },
  duration: {
    fontSize: 11,
    color: colors.textSecondary,
    marginLeft: 8,
    minWidth: 70,
  },
  durationOwn: {
    color: 'rgba(255,255,255,0.8)',
  },
});

export default AudioPlayer;
