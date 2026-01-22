import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MessageStatus as StatusType } from '../types/chat.types';
import { colors } from '../../common/styles/colors';

interface MessageStatusProps {
  status: StatusType;
}

const MessageStatus: React.FC<MessageStatusProps> = ({ status }) => {
  const getCheckmarkColor = () => {
    return status === 'read' ? colors.statusRead : colors.statusSent;
  };

  if (status === 'sending') {
    return (
      <View style={styles.container}>
        <View style={[styles.clock, styles.clockBorder]} />
      </View>
    );
  }

  if (status === 'sent') {
    return (
      <View style={styles.container}>
        <Checkmark color={getCheckmarkColor()} />
      </View>
    );
  }

  if (status === 'delivered' || status === 'read') {
    return (
      <View style={styles.container}>
        <View style={styles.doubleCheck}>
          <Checkmark color={getCheckmarkColor()} style={{ marginRight: -6 }} />
          <Checkmark color={getCheckmarkColor()} />
        </View>
      </View>
    );
  }

  return null;
};

const Checkmark: React.FC<{ color: string; style?: any }> = ({ color, style }) => (
  <View style={[styles.checkmark, style]}>
    <View style={[styles.checkmarkStem, { backgroundColor: color }]} />
    <View style={[styles.checkmarkKick, { backgroundColor: color }]} />
  </View>
);

const styles = StyleSheet.create({
  container: {
    marginLeft: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  doubleCheck: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkmark: {
    width: 12,
    height: 12,
    position: 'relative',
  },
  checkmarkStem: {
    position: 'absolute',
    width: 2,
    height: 8,
    bottom: 0,
    right: 2,
    transform: [{ rotate: '45deg' }],
  },
  checkmarkKick: {
    position: 'absolute',
    width: 2,
    height: 4,
    bottom: 0,
    left: 2,
    transform: [{ rotate: '-45deg' }],
  },
  clock: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
  },
  clockBorder: {
    borderColor: colors.statusSending,
  },
});

export default MessageStatus;
