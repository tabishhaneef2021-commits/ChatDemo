/**
 * Audio Configuration Utility
 * Handles audio routing and volume settings for playback
 */

// Try to import native modules for audio routing
let AudioManager: any = null;
try {
  const { NativeModules } = require('react-native');
  AudioManager = NativeModules.AudioManager;
} catch (e) {
  console.log('AudioManager not available');
}

/**
 * Configure audio to play through loudspeaker instead of earpiece
 * This is important for audio messages to be audible
 */
export const setAudioToSpeaker = async (): Promise<void> => {
  try {
    // For iOS, audio automatically plays through speaker for media
    // For Android, we need to explicitly set speaker mode

    if (AudioManager && AudioManager.setMode) {
      // Set audio mode to normal (not in-call mode)
      await AudioManager.setMode('normal');
      // Enable speaker
      await AudioManager.setSpeakerphoneOn(true);
      console.log('Audio configured for speaker playback');
    }
  } catch (error) {
    console.warn('Could not configure audio routing:', error);
  }
};

/**
 * Reset audio to default routing (earpiece for calls)
 */
export const resetAudioRouting = async (): Promise<void> => {
  try {
    if (AudioManager && AudioManager.setSpeakerphoneOn) {
      await AudioManager.setSpeakerphoneOn(false);
    }
  } catch (error) {
    console.warn('Could not reset audio routing:', error);
  }
};

/**
 * Check device volume level
 */
export const getDeviceVolume = async (): Promise<number> => {
  try {
    if (AudioManager && AudioManager.getVolume) {
      return await AudioManager.getVolume();
    }
    return 1.0;
  } catch (error) {
    console.warn('Could not get device volume:', error);
    return 1.0;
  }
};
