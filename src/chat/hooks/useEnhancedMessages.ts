import { useState, useCallback } from 'react';
import { Message } from '../types/chat.types';
import {
  createMessage,
  createMediaMessage,
  updateMessageStatus,
  getMockMessages,
} from '../utils/messageHelpers';

export const useEnhancedMessages = () => {
  const [messages, setMessages] = useState<Message[]>(getMockMessages());
  const [replyingTo, setReplyingTo] = useState<Message | undefined>(undefined);
  const [editingMessage, setEditingMessage] = useState<Message | undefined>(undefined);

  const sendMessage = useCallback((text: string, replyTo?: Message) => {
    if (!text.trim()) return;

    const newMessage = createMessage(text);
    if (replyTo) {
      newMessage.replyTo = replyTo;
    }

    setMessages((prev) => [...prev, newMessage]);
    setReplyingTo(undefined);

    setTimeout(() => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === newMessage.id ? updateMessageStatus(msg, 'sent') : msg
        )
      );
    }, 500);

    setTimeout(() => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === newMessage.id ? updateMessageStatus(msg, 'delivered') : msg
        )
      );
    }, 1000);
  }, []);

  const sendMediaMessage = useCallback(
    (
      mediaUri: string,
      mediaType: 'image' | 'video' | 'file' | 'audio',
      text?: string,
      fileName?: string,
      fileSize?: number,
      duration?: number,
      replyTo?: Message
    ) => {
      const newMessage = createMediaMessage(
        mediaUri,
        mediaType,
        text,
        fileName,
        fileSize,
        duration
      );
      if (replyTo) {
        newMessage.replyTo = replyTo;
      }

      setMessages((prev) => [...prev, newMessage]);
      setReplyingTo(undefined);

      setTimeout(() => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === newMessage.id ? updateMessageStatus(msg, 'sent') : msg
          )
        );
      }, 500);

      setTimeout(() => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === newMessage.id ? updateMessageStatus(msg, 'delivered') : msg
          )
        );
      }, 1000);
    },
    []
  );

  const editMessage = useCallback((messageId: string, newText: string) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? { ...msg, text: newText, isEdited: true }
          : msg
      )
    );
    setEditingMessage(undefined);
  }, []);

  const deleteMessage = useCallback((messageId: string) => {
    setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
  }, []);

  const receiveMessage = useCallback((text: string, delay: number = 0) => {
    setTimeout(() => {
      const botMessage = createMessage(text, false, 'bot1', 'Demo Bot');
      setMessages((prev) => [...prev, botMessage]);
    }, delay);
  }, []);

  const startReply = useCallback((message: Message) => {
    setReplyingTo(message);
    setEditingMessage(undefined);
  }, []);

  const cancelReply = useCallback(() => {
    setReplyingTo(undefined);
  }, []);

  const startEdit = useCallback((message: Message) => {
    setEditingMessage(message);
    setReplyingTo(undefined);
  }, []);

  const cancelEdit = useCallback(() => {
    setEditingMessage(undefined);
  }, []);

  return {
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
  };
};
