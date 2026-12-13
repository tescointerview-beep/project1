import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from './theme';

interface QuantityStepperProps {
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  maxQuantity?: number;
  compact?: boolean;
  testIDPrefix?: string;
}

export function QuantityStepper({
  quantity,
  onIncrement,
  onDecrement,
  maxQuantity = 99,
  compact = false,
  testIDPrefix = 'stepper',
}: QuantityStepperProps) {
  const isMaxed = quantity >= maxQuantity;

  return (
    <View
      style={[
        styles.container,
        compact ? styles.containerCompact : styles.containerRegular,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
        testID={`${testIDPrefix}-decrement`}
        onPress={onDecrement}
        style={({ pressed }) => [
          styles.button,
          compact && styles.buttonCompact,
          pressed && styles.buttonPressed,
        ]}
      >
        <Text style={[styles.buttonText, compact && styles.buttonTextCompact]}>
          {quantity === 1 ? '−' : '−'}
        </Text>
      </Pressable>

      <Text
        testID={`${testIDPrefix}-value`}
        style={[styles.value, compact && styles.valueCompact]}
      >
        {quantity}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        testID={`${testIDPrefix}-increment`}
        onPress={onIncrement}
        disabled={isMaxed}
        style={({ pressed }) => [
          styles.button,
          compact && styles.buttonCompact,
          isMaxed && styles.buttonDisabled,
          pressed && !isMaxed && styles.buttonPressed,
        ]}
      >
        <Text style={[styles.buttonText, compact && styles.buttonTextCompact]}>
          +
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  containerRegular: {
    height: 40,
    paddingHorizontal: SPACING.xs,
    minWidth: 120,
  },
  containerCompact: {
    height: 32,
    paddingHorizontal: 3,
    minWidth: 94,
  },
  button: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonCompact: {
    width: 26,
    height: 26,
  },
  buttonPressed: {
    backgroundColor: COLORS.primaryDark,
  },
  buttonDisabled: {
    backgroundColor: COLORS.textMuted,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 20,
  },
  buttonTextCompact: {
    fontSize: 15,
    lineHeight: 17,
  },
  value: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primaryDark,
    minWidth: 28,
    textAlign: 'center',
  },
  valueCompact: {
    fontSize: 13,
    minWidth: 22,
  },
});
