import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
  Keyboard,
  PermissionsAndroid,
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { pick } from '@react-native-documents/picker';
import { colors } from '../../common/styles/colors';
import AudioRecorder from './AudioRecorder';
import ReplyPreview from './ReplyPreview';
import AttachmentPicker from './AttachmentPicker';
import { Message } from '../types/chat.types';

interface EnhancedMessageInputProps {
  onSendText: (text: string) => void;
  onSendMedia: (
    uri: string,
    type: 'image' | 'video' | 'file' | 'audio',
    fileName?: string,
    fileSize?: number,
    duration?: number
  ) => void;
  replyingTo?: Message;
  onCancelReply?: () => void;
  editingMessage?: Message;
  onCancelEdit?: () => void;
}

const EnhancedMessageInput: React.FC<EnhancedMessageInputProps> = ({
  onSendText,
  onSendMedia,
  replyingTo,
  onCancelReply,
  editingMessage,
  onCancelEdit,
}) => {
  const [text, setText] = useState(editingMessage?.text || '');
  const [showAudioRecorder, setShowAudioRecorder] = useState(false);
  const [showAttachmentModal, setShowAttachmentModal] = useState(false);

  const handleSend = () => {
    if (text.trim()) {
      onSendText(text.trim());
      setText('');
      if (editingMessage && onCancelEdit) {
        onCancelEdit();
      }
    }
  };

  const requestCameraPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'This app needs access to your camera to take photos.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn('Camera permission error:', err);
        return false;
      }
    }
    return true; // iOS permissions are handled by Info.plist
  };

  const handleCamera = async () => {
    try {
      console.log('Requesting camera permission...');
      const hasPermission = await requestCameraPermission();

      if (!hasPermission) {
        Alert.alert(
          'Permission Denied',
          'Camera permission is required to take photos. Please enable it in settings.'
        );
        return;
      }

      console.log('Opening camera...');
      const result = await launchCamera({
        mediaType: 'photo',
        quality: 0.8,
        saveToPhotos: true,
      });

      console.log('Camera result:', result);

      if (result.didCancel) {
        console.log('User cancelled camera');
        return;
      }

      if (result.errorCode) {
        console.error('Camera error code:', result.errorCode, result.errorMessage);
        Alert.alert('Camera Error', result.errorMessage || 'Failed to open camera');
        return;
      }

      if (result.assets && result.assets[0]) {
        const asset = result.assets[0];
        console.log('Camera photo taken:', asset.uri);
        onSendMedia(asset.uri!, 'image', asset.fileName, asset.fileSize);
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to open camera. Please check permissions.');
    }
  };

  const handleGallery = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'mixed',
        quality: 0.8,
        selectionLimit: 1,
        presentationStyle: Platform.OS === 'android' ? 'pageSheet' : 'fullScreen',
      });

      if (result.assets && result.assets[0]) {
        const asset = result.assets[0];
        const mediaType = asset.type?.startsWith('video') ? 'video' : 'image';
        onSendMedia(asset.uri!, mediaType, asset.fileName, asset.fileSize);
      }
    } catch (error) {
      console.error('Gallery error:', error);
    }
  };

  const handleDocuments = async () => {
    try {
      const result = await pick({
        mode: 'open',
        allowMultiSelection: false,
        copyTo: 'cachesDirectory',
      });

      if (result && result.length > 0) {
        const doc = result[0];
        const fileName = doc.name || 'document';
        const fileSize = doc.size || undefined;
        const uri = doc.uri;

        // Send the document
        onSendMedia(uri, 'file', fileName, fileSize);
      }
    } catch (error: any) {
      if (error?.message !== 'User canceled document picker') {
        console.error('Document picker error:', error);
        Alert.alert('Error', 'Failed to pick document. Please try again.');
      }
    }
  };

  const showAttachmentOptions = () => {
    Keyboard.dismiss();
    setShowAttachmentModal(true);
  };

  const handleMicPress = () => {
    if (!text.trim()) {
      setShowAudioRecorder(true);
    }
  };

  const handleAudioSend = (audioUri: string, duration: number) => {
    onSendMedia(audioUri, 'audio', 'audio.m4a', undefined, duration);
    setShowAudioRecorder(false);
  };

  const handleAudioCancel = () => {
    setShowAudioRecorder(false);
  };

  return (
    <View style={styles.outerContainer}>
      <AttachmentPicker
        visible={showAttachmentModal}
        onClose={() => setShowAttachmentModal(false)}
        onTakePhoto={handleCamera}
        onChooseGallery={handleGallery}
        onChooseDocument={handleDocuments}
      />

      {replyingTo && onCancelReply && (
        <ReplyPreview replyingTo={replyingTo} onCancel={onCancelReply} />
      )}

      {editingMessage && onCancelEdit && (
        <View style={styles.editingBar}>
          <View style={styles.editingIndicator} />
          <View style={styles.editingContent}>
            <Text style={styles.editingText}>✏️ Editing message</Text>
          </View>
          <TouchableOpacity onPress={onCancelEdit} style={styles.cancelButton}>
            <View style={styles.closeIcon}>
              <View style={styles.closeLine1} />
              <View style={styles.closeLine2} />
            </View>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.container}>
        {!showAudioRecorder ? (
          <>
            <TouchableOpacity
              style={styles.attachButton}
              onPress={showAttachmentOptions}
            >
              <View style={styles.attachIcon}>
                <View style={styles.paperclip} />
              </View>
            </TouchableOpacity>

            <TextInput
              style={styles.input}
              value={text}
              onChangeText={setText}
              placeholder="Type a message..."
              placeholderTextColor={colors.placeholder}
              multiline
              maxLength={1000}
              textAlignVertical="center"
            />

            {text.trim() ? (
              <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
                <View style={styles.sendIcon} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.micButton} onPress={handleMicPress}>
                <View style={styles.micIcon}>
                  <View style={styles.micBody} />
                  <View style={styles.micBase} />
                </View>
              </TouchableOpacity>
            )}
          </>
        ) : (
          <AudioRecorder onSend={handleAudioSend} onCancel={handleAudioCancel} />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    backgroundColor: colors.surface,
  },
  editingBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'center',
  },
  editingIndicator: {
    width: 3,
    height: 30,
    backgroundColor: colors.primary,
    borderRadius: 2,
    marginRight: 12,
  },
  editingContent: {
    flex: 1,
  },
  editingText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  cancelButton: {
    padding: 8,
  },
  closeIcon: {
    width: 20,
    height: 20,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeLine1: {
    position: 'absolute',
    width: 16,
    height: 2,
    backgroundColor: colors.textSecondary,
    transform: [{ rotate: '45deg' }],
  },
  closeLine2: {
    position: 'absolute',
    width: 16,
    height: 2,
    backgroundColor: colors.textSecondary,
    transform: [{ rotate: '-45deg' }],
  },
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.surface,
  },
  attachButton: {
    padding: 8,
    marginRight: 8,
    marginBottom: 4,
  },
  attachIcon: {
    width: 24,
    height: 24,
    position: 'relative',
  },
  paperclip: {
    width: 16,
    height: 20,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 8,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    position: 'absolute',
    top: 2,
    left: 4,
    transform: [{ rotate: '45deg' }],
  },
  input: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
    paddingTop: Platform.OS === 'ios' ? 12 : 10,
    fontSize: 16,
    color: colors.textPrimary,
    minHeight: 40,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: colors.border,
    textAlignVertical: 'center',
  },
  sendButton: {
    padding: 8,
    marginLeft: 8,
    marginBottom: 4,
  },
  sendIcon: {
    width: 0,
    height: 0,
    borderLeftWidth: 24,
    borderTopWidth: 12,
    borderBottomWidth: 12,
    borderLeftColor: colors.primary,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  micButton: {
    padding: 8,
    marginLeft: 8,
    marginBottom: 4,
  },
  micIcon: {
    alignItems: 'center',
  },
  micBody: {
    width: 10,
    height: 16,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: colors.primary,
    marginBottom: 2,
  },
  micBase: {
    width: 14,
    height: 2,
    backgroundColor: colors.primary,
    borderRadius: 1,
  },
});

export default EnhancedMessageInput;
