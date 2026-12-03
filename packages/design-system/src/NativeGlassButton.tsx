import React from 'react';
import type { NativeGlassButtonProps } from './NativeGlassButton.types';
export type { GlassButtonProps } from './NativeGlassButton.types';
// The SwiftUI implementation is resolved by Metro only on iOS.
export function NativeGlassButton({ fallback }: NativeGlassButtonProps) {
  return <>{fallback}</>;
}
