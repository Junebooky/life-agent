import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { usePressMotion } from '@life/motion';
import { tokens as t } from './tokens';

type Props = {
  children: ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  surfaceStyle?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  selected?: boolean;
  disabled?: boolean;
  emphasis?: 'subtle' | 'compact';
};

// Only the painted surface animates; layout, focus and the touch target stay put.
export function CinematicPressable({ children, onPress, style, surfaceStyle, accessibilityLabel, selected, disabled = false, emphasis = 'subtle' }: Props) {
  const motion = usePressMotion(t.motion.press, emphasis === 'compact' ? 0.97 : 0.985);
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel}
    accessibilityState={{ disabled, ...(Platform.OS === 'web' || selected === undefined ? {} : { selected }) }}
    disabled={disabled}
    aria-pressed={Platform.OS === 'web' ? selected : undefined}
    onPress={onPress} onPressIn={motion.onPressIn} onPressOut={motion.onPressOut} style={style}>
    <Animated.View style={[s.surface, surfaceStyle, disabled && s.disabled, motion.style]}>{children}</Animated.View>
  </Pressable>;
}

const s = StyleSheet.create({ surface: { flex: 1, minWidth: 0 }, disabled: { opacity: 0.5 } });
