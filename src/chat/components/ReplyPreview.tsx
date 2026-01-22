import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Message } from '../types/chat.types';
import { colors } from '../../common/styles/colors';

interface ReplyPreviewProps {
  replyingTo: Message;
  onCancel: () => void;
}

const ReplyPreview: React.FC<ReplyPreviewProps> = ({ replyingTo, onCancel }) => {
  const getPreviewText = (): string => {
    if (replyingTo.text) {
      return replyingTo.text.length > 50
        ? replyingTo.text.substring(0, 50) + '...'
        : replyingTo.text;
    }
    if (replyingTo.mediaType === 'audio') return '🎵 Audio message';
    if (replyingTo.mediaType === 'image') return '📷 Photo';
    if (replyingTo.mediaType === 'video') return '🎥 Video';
    if (replyingTo.mediaType === 'file') return '📄 Document';
    return 'Message';
  };

  return (
    <View style={styles.container}>
      <View style={styles.replyBar} />
      <View style={styles.content}>
        <Text style={styles.senderName}>{replyingTo.sender.name}</Text>
        <Text style={styles.messageText} numberOfLines={1}>
          {getPreviewText()}
        </Text>
      </View>
      <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
        <View style={styles.closeIcon}>
          <View style={styles.closeLine1} />
          <View style={styles.closeLine2} />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'center',
  },
  replyBar: {
    width: 3,
    height: 40,
    backgroundColor: colors.primary,
    borderRadius: 2,
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  senderName: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 2,
  },
  messageText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  cancelButton: {
    padding: 8,
    marginLeft: 8,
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
});

export default ReplyPreview;
