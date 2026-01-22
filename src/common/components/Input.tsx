import React from 'react';
import {
  TextInput,
  StyleSheet,
  View,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { colors } from '../styles/colors';

interface InputProps extends TextInputProps {
  containerStyle?: ViewStyle;
  error?: string;
}

const Input: React.FC<InputProps> = ({
  containerStyle,
  error,
  style,
  ...textInputProps
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <TextInput
        style={[styles.input, error && styles.inputError, style]}
        placeholderTextColor={colors.placeholder}
        {...textInputProps}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.textPrimary,
    backgroundColor: colors.background,
  },
  inputError: {
    borderColor: '#DC2626',
  },
});

export default Input;
