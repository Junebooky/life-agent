import React, { useState } from 'react';
import { Platform, View } from 'react-native';
import { Button, Host, Text } from '@expo/ui/swift-ui';
import { buttonStyle, controlSize, buttonBorderShape, disabled as disabledModifier, font, foregroundStyle, frame } from '@expo/ui/swift-ui/modifiers';
import { isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { tokens } from './tokens';
import type { NativeGlassButtonProps } from './NativeGlassButton.types';
export type { GlassButtonProps } from './NativeGlassButton.types';

export function NativeGlassButton({ label, onPress, disabled = false, opaque, fallback }: NativeGlassButtonProps) {
  const [width, setWidth] = useState(0);
  // Use the platform control only when both the OS and compiled API support it.
  if (parseInt(String(Platform.Version), 10) < 26 || opaque || !isGlassEffectAPIAvailable() || !isLiquidGlassAvailable()) {
    return <>{fallback}</>;
  }
  return <View style={{ width: '100%' }} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
    {width < 120 ? fallback : <Host colorScheme="light" matchContents={{ vertical: true }} style={{ width: '100%' }}>
    <Button onPress={() => { if (!disabled) onPress(); }} modifiers={[
      buttonStyle('glass'), controlSize('large'), buttonBorderShape('capsule'), disabledModifier(disabled),
    ]}>
      <Text modifiers={[font({ textStyle: 'body', weight: 'regular' }), foregroundStyle(tokens.color.ink), frame({ minHeight: 44, width: Math.max(44, Math.floor(width) - 2 * tokens.space.xl) })]}>{label}</Text>
    </Button>
  </Host>}
  </View>;
}
