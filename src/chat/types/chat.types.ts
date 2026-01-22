export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';
export type MediaType = 'image' | 'video' | 'file' | 'audio';

export interface Sender {
  id: string;
  name: string;
  avatar?: string;
}

export interface Message {
  id: string;
  text?: string;
  mediaType?: MediaType;
  mediaUri?: string;
  fileName?: string;
  fileSize?: number;
  audioDuration?: number; // Duration in seconds for audio messages
  timestamp: Date;
  status: MessageStatus;
  isOwn: boolean;
  sender: Sender;
  replyTo?: Message; // Reference to message being replied to
  isEdited?: boolean; // Flag to show message was edited
}

export interface ChatUser {
  id: string;
  name: string;
  avatar?: string;
  isTyping?: boolean;
}
