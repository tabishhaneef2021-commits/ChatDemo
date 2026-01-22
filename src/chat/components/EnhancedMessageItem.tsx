import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Message } from '../types/chat.types';
import { colors } from '../../common/styles/colors';
import Avatar from '../../common/components/Avatar';
import MessageStatus from './MessageStatus';
import MediaMessage from './MediaMessage';
import AudioPlayer from './AudioPlayer';

interface EnhancedMessageItemProps {
  message: Message;
  onReply?: (message: Message) => void;
  onEdit?: (message: Message) => void;
  onDelete?: (messageId: string) => void;
}

const EnhancedMessageItem: React.FC<EnhancedMessageItemProps> = ({
  message,
  onReply,
  onEdit,
  onDelete,
}) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);
  const translateX = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 300 });
    translateY.value = withSpring(0, {
      damping: 15,
      stiffness: 150,
    });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
    ],
  }));

  // Swipe to reply gesture
  const panGesture = Gesture.Pan()
    .activeOffsetX([-15, 15]) // Require 15px horizontal movement to activate
    .failOffsetY([-15, 15]) // Fail if vertical movement exceeds 15px
    .enableTrackpadTwoFingerGesture(false)
    .onUpdate(event => {
      // Only allow swipe from the edge appropriate for the message
      const maxSwipe = 80;
      if (message.isOwn) {
        // Swipe from right
        translateX.value = Math.min(0, Math.max(-maxSwipe, event.translationX));
      } else {
        // Swipe from left
        translateX.value = Math.max(0, Math.min(maxSwipe, event.translationX));
      }
    })
    .onEnd(() => {
      const threshold = 40;
      if (Math.abs(translateX.value) > threshold && onReply) {
        runOnJS(onReply)(message);
      }
      translateX.value = withSpring(0);
    });

  const formatTime = (date: Date): string => {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  };

  const handleLongPress = () => {
    const options: string[] = [];
    const actions: (() => void)[] = [];

    if (onReply) {
      options.push('Reply');
      actions.push(() => onReply(message));
    }

    if (message.isOwn && onEdit && message.text) {
      options.push('Edit');
      actions.push(() => onEdit(message));
    }

    if (message.isOwn && onDelete) {
      options.push('Delete');
      actions.push(() => {
        Alert.alert(
          'Delete Message',
          'Are you sure you want to delete this message?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => onDelete(message.id),
            },
          ],
        );
      });
    }

    options.push('Cancel');

    Alert.alert('Message Actions', '', [
      ...options.map((option, index) => {
        const style =
          option === 'Delete'
            ? ('destructive' as const)
            : option === 'Cancel'
            ? ('cancel' as const)
            : ('default' as const);

        return {
          text: option,
          onPress: () => {
            if (index < actions.length) {
              actions[index]();
            }
          },
          style,
        };
      }),
    ]);
  };

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.container,
          message.isOwn
            ? styles.ownMessageContainer
            : styles.otherMessageContainer,
          animatedStyle,
        ]}
      >
        {!message.isOwn && (
          <Avatar
            uri={message.sender.avatar}
            name={message.sender.name}
            size={32}
            style={styles.avatar}
          />
        )}

        <TouchableOpacity
          activeOpacity={0.9}
          onLongPress={handleLongPress}
          style={styles.messageWrapper}
        >
          {!message.isOwn && (
            <Text style={styles.senderName}>{message.sender.name}</Text>
          )}

          <View
            style={[
              styles.bubble,
              message.isOwn ? styles.ownBubble : styles.otherBubble,
            ]}
          >
            {/* Reply preview */}
            {message.replyTo && (
              <View style={styles.replyContainer}>
                <View style={styles.replyBar} />
                <View style={styles.replyContent}>
                  <Text style={styles.replyName}>
                    {message.replyTo.sender.name}
                  </Text>
                  <Text style={styles.replyText} numberOfLines={1}>
                    {message.replyTo.text || '📎 Media'}
                  </Text>
                </View>
              </View>
            )}

            {/* Audio message */}
            {message.mediaType === 'audio' && message.mediaUri && (
              <AudioPlayer
                audioUri={message.mediaUri}
                duration={message.audioDuration}
                isOwn={message.isOwn}
              />
            )}

            {/* Other media */}
            {message.mediaType &&
              message.mediaType !== 'audio' &&
              message.mediaUri && (
                <View style={styles.mediaContainer}>
                  <MediaMessage
                    mediaType={message.mediaType}
                    mediaUri={message.mediaUri}
                    fileName={message.fileName}
                    fileSize={message.fileSize}
                  />
                </View>
              )}

            {/* Text */}
            {message.text && (
              <Text
                style={[
                  styles.text,
                  message.isOwn ? styles.ownText : styles.otherText,
                ]}
              >
                {message.text}
              </Text>
            )}

            {/* Footer with timestamp and status */}
            <View style={styles.footer}>
              <Text
                style={[
                  styles.time,
                  message.isOwn ? styles.ownTime : styles.otherTime,
                ]}
              >
                {formatTime(message.timestamp)}
                {message.isEdited && ' (edited)'}
              </Text>
              {message.isOwn && <MessageStatus status={message.status} />}
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginVertical: 4,
    paddingHorizontal: 16,
  },
  ownMessageContainer: {
    justifyContent: 'flex-end',
  },
  otherMessageContainer: {
    justifyContent: 'flex-start',
  },
  avatar: {
    marginRight: 8,
  },
  messageWrapper: {
    maxWidth: '75%',
  },
  senderName: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
    marginLeft: 12,
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  ownBubble: {
    backgroundColor: colors.ownMessageBg,
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: colors.otherMessageBg,
    borderBottomLeftRadius: 4,
  },
  replyContainer: {
    marginBottom: 8,
    paddingLeft: 8,
    opacity: 0.6,
  },
  replyBar: {
    backgroundColor: colors.primary,
    borderRadius: 2,
    marginRight: 8,
  },
  replyContent: {
    flex: 1,
  },
  replyName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.avatarText,
    marginBottom: 2,
  },
  replyText: {
    fontSize: 12,
    color: colors.avatarText,
  },
  mediaContainer: {
    marginBottom: 4,
  },
  text: {
    fontSize: 16,
    lineHeight: 22,
  },
  ownText: {
    color: colors.ownMessageText,
  },
  otherText: {
    color: colors.otherMessageText,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  time: {
    fontSize: 11,
  },
  ownTime: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  otherTime: {
    color: colors.textTertiary,
  },
});

export default EnhancedMessageItem;
