import { useState, useCallback } from 'react';
import { Message } from '../types/chat.types';
import {
  createMessage,
  createMediaMessage,
  updateMessageStatus,
  getMockMessages,
} from '../utils/messageHelpers';

export const useMessages = () => {
  const [messages, setMessages] = useState<Message[]>(getMockMessages());

  const sendMessage = useCallback((text: string) => {
    if (!text.trim()) return;

    const newMessage = createMessage(text);
    setMessages((prev) => [...prev, newMessage]);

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
      mediaType: 'image' | 'video' | 'file',
      text?: string,
      fileName?: string,
      fileSize?: number
    ) => {
      const newMessage = createMediaMessage(
        mediaUri,
        mediaType,
        text,
        fileName,
        fileSize
      );
      setMessages((prev) => [...prev, newMessage]);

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

  const receiveMessage = useCallback((text: string, delay: number = 0) => {
    setTimeout(() => {
      const botMessage = createMessage(text, false, 'bot1', 'Demo Bot');
      setMessages((prev) => [...prev, botMessage]);
    }, delay);
  }, []);

  return {
    messages,
    sendMessage,
    sendMediaMessage,
    receiveMessage,
  };
};
