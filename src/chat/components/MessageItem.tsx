import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { Message } from '../types/chat.types';
import { colors } from '../../common/styles/colors';
import Avatar from '../../common/components/Avatar';
import MessageStatus from './MessageStatus';
import MediaMessage from './MediaMessage';

interface MessageItemProps {
  message: Message;
}

const MessageItem: React.FC<MessageItemProps> = ({ message }) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 300 });
    translateY.value = withSpring(0, {
      damping: 15,
      stiffness: 150,
    });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const formatTime = (date: Date): string => {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  };

  return (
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

      <View style={styles.messageWrapper}>
        {!message.isOwn && (
          <Text style={styles.senderName}>{message.sender.name}</Text>
        )}

        <View
          style={[
            styles.bubble,
            message.isOwn ? styles.ownBubble : styles.otherBubble,
          ]}
        >
          {message.mediaType && message.mediaUri && (
            <View style={styles.mediaContainer}>
              <MediaMessage
                mediaType={message.mediaType}
                mediaUri={message.mediaUri}
                fileName={message.fileName}
                fileSize={message.fileSize}
              />
            </View>
          )}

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

          <View style={styles.footer}>
            <Text
              style={[
                styles.time,
                message.isOwn ? styles.ownTime : styles.otherTime,
              ]}
            >
              {formatTime(message.timestamp)}
            </Text>
            {message.isOwn && <MessageStatus status={message.status} />}
          </View>
        </View>
      </View>
    </Animated.View>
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

export default MessageItem;
