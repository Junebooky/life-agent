import type { ReactNode } from 'react';
export type GlassButtonProps = { label: string; onPress: () => void; disabled?: boolean };
export type NativeGlassButtonProps = GlassButtonProps & { opaque: boolean; fallback: ReactNode };
