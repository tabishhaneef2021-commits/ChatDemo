import { useRef, useEffect, useCallback, useState } from 'react';
import { FlatList } from 'react-native';
import { Message } from '../types/chat.types';

export const useAutoScroll = (messages: Message[]) => {
  const flatListRef = useRef<FlatList>(null);
  const shouldScrollRef = useRef(true);
  const lastMessageCountRef = useRef(0);
  const lastSeenMessageIndexRef = useRef(0);

  const [showScrollButton, setShowScrollButton] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const scrollToBottom = useCallback((animated: boolean = true) => {
    if (messages.length > 0) {
      // For inverted list, scroll to index 0 (first item = bottom in inverted mode)
      flatListRef.current?.scrollToIndex({ index: 0, animated, viewPosition: 0 });
      // Reset unread count when manually scrolling to bottom
      setUnreadCount(0);
      lastSeenMessageIndexRef.current = messages.length;
    }
  }, [messages.length]);

  const handleContentSizeChange = useCallback(() => {
    if (shouldScrollRef.current && messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({ index: 0, animated: true, viewPosition: 0 });
      }, 50);
    }
  }, [messages.length]);

  const handleScroll = useCallback((event: any) => {
    const { contentOffset } = event.nativeEvent;
    // For inverted list, we're at bottom when offset is near 0
    // Increased threshold to 100 for better detection
    const isAtBottom = contentOffset.y <= 100;
    shouldScrollRef.current = isAtBottom;

    // Show/hide scroll to bottom button
    setShowScrollButton(!isAtBottom);

    // Reset unread count when user scrolls to bottom
    if (isAtBottom) {
      setUnreadCount(0);
      lastSeenMessageIndexRef.current = messages.length;
    }
  }, [messages.length]);

  // Initial scroll on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      if (messages.length > 0) {
        flatListRef.current?.scrollToIndex({ index: 0, animated: false, viewPosition: 0 });
        lastSeenMessageIndexRef.current = messages.length;
      }
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  // Auto-scroll when new messages arrive and track unread count
  useEffect(() => {
    const newMessageCount = messages.length - lastMessageCountRef.current;

    if (newMessageCount > 0) {
      if (shouldScrollRef.current) {
        // User is at bottom, auto-scroll and mark as seen
        setTimeout(() => {
          if (messages.length > 0) {
            flatListRef.current?.scrollToIndex({ index: 0, animated: true, viewPosition: 0 });
          }
        }, 100);
        lastSeenMessageIndexRef.current = messages.length;
        setUnreadCount(0);
      } else {
        // User is scrolled up, increment unread count
        setUnreadCount(prev => prev + newMessageCount);
      }
    }

    lastMessageCountRef.current = messages.length;
  }, [messages.length]);

  return {
    flatListRef,
    scrollToBottom,
    handleContentSizeChange,
    handleScroll,
    showScrollButton,
    unreadCount,
  };
};
