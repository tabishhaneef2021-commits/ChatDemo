import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Text,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEnhancedMessages } from '../hooks/useEnhancedMessages';
import { useAutoScroll } from '../hooks/useAutoScroll';
import EnhancedMessageInput from '../components/EnhancedMessageInput';
import EnhancedMessageItem from '../components/EnhancedMessageItem';
import TypingIndicator from '../components/TypingIndicator';
import ScrollToBottomButton from '../components/ScrollToBottomButton';
import Avatar from '../../common/components/Avatar';
import { colors } from '../../common/styles/colors';
import { FlatList, ListRenderItem } from 'react-native';
import { Message } from '../types/chat.types';

const BOT_RESPONSES = [
  "That's interesting! Tell me more.",
  'I see what you mean. 🤔',
  'Thanks for sharing!',
  "That's a great point!",
  'I agree with you on that.',
  'Interesting perspective! 💭',
  'Got it! What else?',
  'That makes sense.',
];

const EnhancedChatScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {
    messages,
    sendMessage,
    sendMediaMessage,
    editMessage,
    deleteMessage,
    receiveMessage,
    replyingTo,
    startReply,
    cancelReply,
    editingMessage,
    startEdit,
    cancelEdit,
  } = useEnhancedMessages();

  const { flatListRef, scrollToBottom, handleContentSizeChange, handleScroll, showScrollButton, unreadCount } =
    useAutoScroll(messages);
  const [isTyping, setIsTyping] = useState(false);

  const simulateBotResponse = useCallback(() => {
    const shouldRespond = Math.random() > 0.3;
    if (!shouldRespond) return;

    setIsTyping(true);

    const typingDelay = 1000 + Math.random() * 1500;
    const responseDelay = typingDelay + 500;

    setTimeout(() => {
      setIsTyping(false);
    }, typingDelay);

    const randomResponse =
      BOT_RESPONSES[Math.floor(Math.random() * BOT_RESPONSES.length)];
    receiveMessage(randomResponse, responseDelay);
  }, [receiveMessage]);

  const handleSendText = useCallback(
    (text: string) => {
      if (editingMessage) {
        editMessage(editingMessage.id, text);
      } else {
        sendMessage(text, replyingTo);
        if (!replyingTo) {
          simulateBotResponse();
        }
      }
    },
    [editingMessage, editMessage, sendMessage, replyingTo, simulateBotResponse],
  );

  const handleSendMedia = useCallback(
    (
      uri: string,
      type: 'image' | 'video' | 'file' | 'audio',
      fileName?: string,
      fileSize?: number,
      duration?: number,
    ) => {
      sendMediaMessage(
        uri,
        type,
        undefined,
        fileName,
        fileSize,
        duration,
        replyingTo,
      );

      setTimeout(() => {
        let response = 'Nice! Thanks for sharing. 📎';
        if (type === 'audio') response = 'Got your voice message! 🎵';
        if (type === 'image') response = 'Great photo! 📷';
        if (type === 'video') response = 'Cool video! 🎥';
        receiveMessage(response);
      }, 2000);
    },
    [sendMediaMessage, receiveMessage, replyingTo],
  );

  const handleReply = useCallback(
    (message: Message) => {
      startReply(message);
    },
    [startReply],
  );

  const handleEdit = useCallback(
    (message: Message) => {
      startEdit(message);
    },
    [startEdit],
  );

  const handleDelete = useCallback(
    (messageId: string) => {
      deleteMessage(messageId);
    },
    [deleteMessage],
  );

  const renderItem: ListRenderItem<Message> = ({ item }) => (
    <EnhancedMessageItem
      message={item}
      onReply={handleReply}
      onEdit={handleEdit}
      onDelete={handleDelete}
    />
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Avatar name="Demo Bot" size={36} />
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Demo Bot</Text>
          <Text style={styles.headerSubtitle}>Always active</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <View style={styles.messagesContainer}>
          <FlatList
            ref={flatListRef}
            data={[...messages].reverse()}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
            initialNumToRender={20}
            maxToRenderPerBatch={10}
            windowSize={10}
            removeClippedSubviews={true}
            inverted
            onContentSizeChange={handleContentSizeChange}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            ListHeaderComponent={
              isTyping ? (
                <View style={styles.typingContainer}>
                  <TypingIndicator userName="Demo Bot" />
                </View>
              ) : null
            }
          />

          <ScrollToBottomButton
            visible={showScrollButton}
            unreadCount={unreadCount}
            onPress={() => scrollToBottom()}
          />
        </View>

        <EnhancedMessageInput
          onSendText={handleSendText}
          onSendMedia={handleSendMedia}
          replyingTo={replyingTo}
          onCancelReply={cancelReply}
          editingMessage={editingMessage}
          onCancelEdit={cancelEdit}
        />
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerInfo: {
    marginLeft: 12,
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  keyboardView: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  contentContainer: {
    paddingVertical: 8,
    flexGrow: 1,
  },
  typingContainer: {
    marginTop: 4,
  },
});

export default EnhancedChatScreen;
