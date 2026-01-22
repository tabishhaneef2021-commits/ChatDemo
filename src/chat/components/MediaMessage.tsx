import React, { useState } from 'react';
import {
  View,
  Image,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Dimensions,
  Pressable,
} from 'react-native';
import { MediaType } from '../types/chat.types';
import { colors } from '../../common/styles/colors';

interface MediaMessageProps {
  mediaType: MediaType;
  mediaUri: string;
  fileName?: string;
  fileSize?: number;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const MEDIA_WIDTH = SCREEN_WIDTH * 0.6;
const MEDIA_HEIGHT = 200;

const MediaMessage: React.FC<MediaMessageProps> = ({
  mediaType,
  mediaUri,
  fileName,
  fileSize,
}) => {
  const [showFullscreen, setShowFullscreen] = useState(false);

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (fileName?: string): string => {
    if (!fileName) return '📄';

    const ext = fileName.split('.').pop()?.toLowerCase();

    switch (ext) {
      case 'pdf':
        return '📕';
      case 'doc':
      case 'docx':
        return '📘';
      case 'xls':
      case 'xlsx':
        return '📗';
      case 'ppt':
      case 'pptx':
        return '📙';
      case 'txt':
        return '📝';
      case 'zip':
      case 'rar':
      case '7z':
        return '🗜️';
      default:
        return '📄';
    }
  };

  if (mediaType === 'image') {
    return (
      <>
        <TouchableOpacity onPress={() => setShowFullscreen(true)}>
          <Image
            source={{ uri: mediaUri }}
            style={styles.image}
            resizeMode="cover"
          />
        </TouchableOpacity>

        <Modal
          visible={showFullscreen}
          transparent
          animationType="fade"
          onRequestClose={() => setShowFullscreen(false)}
        >
          <Pressable
            style={styles.fullscreenContainer}
            onPress={() => setShowFullscreen(false)}
          >
            <Image
              source={{ uri: mediaUri }}
              style={styles.fullscreenImage}
              resizeMode="contain"
            />
          </Pressable>
        </Modal>
      </>
    );
  }

  if (mediaType === 'video') {
    return (
      <View style={styles.videoContainer}>
        <Image
          source={{ uri: mediaUri }}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.playButton}>
          <View style={styles.playIcon} />
        </View>
      </View>
    );
  }

  if (mediaType === 'file') {
    return (
      <View style={styles.fileContainer}>
        <View style={styles.fileIcon}>
          <Text style={styles.fileIconText}>{getFileIcon(fileName)}</Text>
        </View>
        <View style={styles.fileInfo}>
          <Text style={styles.fileName} numberOfLines={1}>
            {fileName || 'Document'}
          </Text>
          {fileSize && (
            <Text style={styles.fileSize}>{formatFileSize(fileSize)}</Text>
          )}
        </View>
        <View style={styles.downloadIcon}>
          <View style={styles.downloadArrow} />
        </View>
      </View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  image: {
    width: MEDIA_WIDTH,
    height: MEDIA_HEIGHT,
    borderRadius: 12,
  },
  videoContainer: {
    width: MEDIA_WIDTH,
    height: MEDIA_HEIGHT,
    borderRadius: 12,
    position: 'relative',
  },
  playButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ translateX: -25 }, { translateY: -25 }],
  },
  playIcon: {
    width: 0,
    height: 0,
    borderLeftWidth: 15,
    borderTopWidth: 10,
    borderBottomWidth: 10,
    borderLeftColor: '#FFFFFF',
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    marginLeft: 4,
  },
  fileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: 12,
    minWidth: 200,
  },
  fileIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  fileIconText: {
    fontSize: 20,
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  fileSize: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  downloadIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  downloadArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.primary,
  },
  fullscreenContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
});

export default MediaMessage;
