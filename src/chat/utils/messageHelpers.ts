import { Message } from '../types/chat.types';

export const generateMessageId = (): string => {
  return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const createMessage = (
  text: string,
  isOwn: boolean = true,
  senderId: string = 'user1',
  senderName: string = 'You'
): Message => {
  return {
    id: generateMessageId(),
    text,
    timestamp: new Date(),
    status: isOwn ? 'sending' : 'read',
    isOwn,
    sender: {
      id: senderId,
      name: senderName,
    },
  };
};

export const createMediaMessage = (
  mediaUri: string,
  mediaType: 'image' | 'video' | 'file' | 'audio',
  text?: string,
  fileName?: string,
  fileSize?: number,
  duration?: number,
  isOwn: boolean = true,
  senderId: string = 'user1',
  senderName: string = 'You'
): Message => {
  return {
    id: generateMessageId(),
    text,
    mediaType,
    mediaUri,
    fileName,
    fileSize,
    audioDuration: duration,
    timestamp: new Date(),
    status: isOwn ? 'sending' : 'read',
    isOwn,
    sender: {
      id: senderId,
      name: senderName,
    },
  };
};

export const updateMessageStatus = (
  message: Message,
  status: Message['status']
): Message => {
  return {
    ...message,
    status,
  };
};

export const getMockMessages = (): Message[] => {
  const now = new Date();
  const getTimeAgo = (minutesAgo: number) => {
    return new Date(now.getTime() - minutesAgo * 60000);
  };

  return [
    {
      id: 'msg1',
      text: 'Hey! How are you doing?',
      timestamp: getTimeAgo(30),
      status: 'read',
      isOwn: false,
      sender: {
        id: 'bot1',
        name: 'Demo Bot',
      },
    },
    {
      id: 'msg2',
      text: "I'm doing great! Thanks for asking. How about you?",
      timestamp: getTimeAgo(29),
      status: 'read',
      isOwn: true,
      sender: {
        id: 'user1',
        name: 'You',
      },
    },
    {
      id: 'msg3',
      text: "I'm doing well! This is a demo chat app with full media support.",
      timestamp: getTimeAgo(28),
      status: 'read',
      isOwn: false,
      sender: {
        id: 'bot1',
        name: 'Demo Bot',
      },
    },
    {
      id: 'msg4',
      text: 'You can send text messages with emojis 🎉✨',
      timestamp: getTimeAgo(27),
      status: 'read',
      isOwn: false,
      sender: {
        id: 'bot1',
        name: 'Demo Bot',
      },
    },
    {
      id: 'msg5',
      text: 'That sounds amazing! Can I try sending an image?',
      timestamp: getTimeAgo(26),
      status: 'read',
      isOwn: true,
      sender: {
        id: 'user1',
        name: 'You',
      },
    },
    {
      id: 'msg6',
      text: 'Absolutely! You can tap the attachment button to send images, videos, or files.',
      timestamp: getTimeAgo(25),
      status: 'read',
      isOwn: false,
      sender: {
        id: 'bot1',
        name: 'Demo Bot',
      },
    },
    {
      id: 'msg7',
      text: 'The chat automatically scrolls to show new messages.',
      timestamp: getTimeAgo(24),
      status: 'read',
      isOwn: false,
      sender: {
        id: 'bot1',
        name: 'Demo Bot',
      },
    },
    {
      id: 'msg8',
      text: 'Cool! I love how smooth the animations are.',
      timestamp: getTimeAgo(23),
      status: 'delivered',
      isOwn: true,
      sender: {
        id: 'user1',
        name: 'You',
      },
    },
  ];
};
