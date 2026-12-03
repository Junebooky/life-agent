import React, { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassView, isLiquidGlassAvailable, isGlassEffectAPIAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Stop, Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { useAmbientMotion, usePressMotion } from '@life/motion';
import { tokens as t } from './tokens';
import { NativeGlassButton, type GlassButtonProps } from './NativeGlassButton';
export { tokens } from './tokens';
type Variant = 'display' | 'heading' | 'title' | 'body' | 'caption';
export function AppText({ children, variant = 'body', muted = false, center = false }: { children: ReactNode; variant?: Variant; muted?: boolean; center?: boolean }) {
  return <Text style={{ color: muted ? t.color.muted : t.color.ink, fontSize: t.type[variant], fontWeight: variant === 'display' ? t.weight.light : t.weight.regular, letterSpacing: variant === 'display' ? -1.5 : variant === 'heading' ? -0.5 : 0, lineHeight: t.type[variant] * 1.35, textAlign: center ? 'center' : 'left' }}>{children}</Text>;
}
export function Screen({ children, bottom = 110 }: { children: ReactNode; bottom?: number }) {
  return <SafeAreaView style={s.screen} edges={['top']}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content, { paddingBottom: bottom }]}>{children}</ScrollView></SafeAreaView>;
}
export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}
export function Header({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return <View style={s.group}><AppText variant="caption" muted>{eyebrow.toUpperCase()}</AppText><AppText variant="display">{title}</AppText><AppText muted>{subtitle}</AppText></View>;
}
function useOpaqueGlass() {
  const [opaque, setOpaque] = useState(Platform.OS === 'ios');
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    let alive = true;
    AccessibilityInfo.isReduceTransparencyEnabled().then(v => { if (alive) setOpaque(v); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setOpaque);
    return () => { alive = false; sub.remove(); };
  }, []);
  return opaque;
}
export function GlassSurface({ children, style, interactive = false }: { children: ReactNode; style?: ViewStyle; interactive?: boolean }) {
  const opaque = useOpaqueGlass();
  const native = Platform.OS === 'ios' && !opaque && isGlassEffectAPIAvailable() && isLiquidGlassAvailable();
  return <View style={[s.glassShell, style]}>{native ? <GlassView glassEffectStyle="regular" colorScheme="light" isInteractive={interactive} style={s.glassFill}>{children}</GlassView> : <LinearGradient colors={opaque ? [t.color.paper, t.color.paper] : ['#FFFFFF', '#F0EFF5', '#FFFFFFD9']} start={{ x: 0, y: 0 }} end={{ x: 0.8, y: 1 }} style={s.glassFill}>{children}</LinearGradient>}</View>;
}
export function GlassButton(props: GlassButtonProps) {
  const opaque = useOpaqueGlass();
  return <NativeGlassButton {...props} opaque={opaque} fallback={<AdaptiveGlassButton {...props}/>}/>;
}
function AdaptiveGlassButton({ label, onPress, disabled = false }: GlassButtonProps) {
  const motion = usePressMotion(t.motion.press);
  return <Animated.View style={motion.style}><GlassSurface interactive><Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPressIn={motion.onPressIn} onPressOut={motion.onPressOut} onPress={() => { if (Platform.OS === 'ios' || Platform.OS === 'android') void Haptics.selectionAsync().catch(() => {}); onPress(); }} style={[s.button, disabled && { opacity: 0.5 }]}><AppText>{label}</AppText><AppText>↗</AppText></Pressable></GlassSurface></Animated.View>;
}
export function Field(props: TextInputProps) {
  return <TextInput placeholderTextColor={t.color.muted} {...props} style={[s.field, props.style]} />;
}
export function Row({ title, subtitle, onPress }: { title: string; subtitle: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={s.row}><View style={s.flex}><AppText>{title}</AppText><AppText variant="caption" muted>{subtitle}</AppText></View><AppText muted>›</AppText></Pressable>;
}
export function InsightCard({ title, body }: { title: string; body: string }) {
  return <Card><AppText variant="caption" muted>PERSONAL INSIGHT</AppText><AppText variant="title">{title}</AppText><AppText muted>{body}</AppText></Card>;
}
export function MetricCard({ label, value, unit, detail }: { label: string; value: string; unit: string; detail?: string }) {
  return <Card style={{ flex: 1 }}><AppText variant="caption" muted>{label}</AppText><AppText variant="display">{value} <AppText variant="caption" muted>{unit}</AppText></AppText>{detail && <AppText variant="caption" muted>{detail}</AppText>}</Card>;
}
export function SegmentedControl({ items, value, onChange }: { items: readonly { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return <View style={s.segment}>{items.map(item => <Pressable key={item.value} accessibilityRole="button" accessibilityState={{ selected: value === item.value }} onPress={() => onChange(item.value)} style={[s.segmentItem, value === item.value && s.segmentSelected]}><AppText variant="caption" center>{item.label}</AppText></Pressable>)}</View>;
}
export function IntelligenceOrb() {
  const motion = useAmbientMotion(t.motion.ambient);
  return <View style={s.orbStage}><Animated.View style={motion}><Svg width={124} height={134} viewBox="0 0 124 134"><Defs><RadialGradient id="orb" cx="28%" cy="20%" r="85%"><Stop offset="0" stopColor="#FFFFFF"/><Stop offset=".35" stopColor="#E6E4F2"/><Stop offset=".68" stopColor="#B7BBD8"/><Stop offset=".88" stopColor="#CDBCD9"/><Stop offset="1" stopColor="#F1EAF4"/></RadialGradient></Defs><Ellipse cx="62" cy="126" rx="34" ry="5" fill="#A4A1B9" opacity=".15"/><Circle cx="62" cy="60" r="55" fill="url(#orb)"/><Ellipse cx="43" cy="30" rx="19" ry="10" fill="#FFFFFF" opacity=".42"/></Svg></Animated.View></View>;
}
export type ArtKind = 'color' | 'fit' | 'food' | 'shop';
export function StudioArt({ kind }: { kind: ArtKind }) {
  return <Svg width="100%" height={92} viewBox="0 0 150 100">{kind === 'color' ? ['#B6C9DC','#A9B5A3','#C9A7AE','#DDCDB4','#EEECE6'].map((c,i) => <Rect key={c} x="59" y="12" width="32" height="76" rx="8" fill={c} rotation={(i-2)*24} origin="75,50"/>) : kind === 'fit' ? <Path d="M57 10L33 19 9 46 33 65 43 53V92H107V53L117 65 141 46 117 19 93 10Q75 30 57 10Z" fill="#D6D8E1"/> : kind === 'food' ? <><Ellipse cx="75" cy="90" rx="45" ry="5" fill="#DDDDE4"/><Path d="M28 36Q34 87 75 87T122 36" fill="#C5CBD7"/><Ellipse cx="75" cy="36" rx="47" ry="17" fill="#F9F7EF"/><Circle cx="62" cy="35" r="6" fill="#78839D"/><Circle cx="84" cy="31" r="5" fill="#78839D"/><Circle cx="78" cy="43" r="5" fill="#78839D"/></> : <><Rect x="37" y="27" width="76" height="62" rx="13" fill="#DED1C1"/><Path d="M57 36V24a18 18 0 0 1 36 0v12" stroke="#A99D8D" strokeWidth="3" fill="none"/><Path d="m63 58 8 8 16-19" stroke="#8D9A86" strokeWidth="3" fill="none"/></>}</Svg>;
}
export function StudioCard({ kind, title, subtitle, onPress }: { kind: ArtKind; title: string; subtitle: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={s.tile}><StudioArt kind={kind}/><AppText variant="body">{title}</AppText><AppText variant="caption" muted>{subtitle}</AppText></Pressable>;
}
export function GlassTabBar({ items, selected, onChange }: { items: readonly { key: string; label: string; symbol: string }[]; selected: string; onChange: (key: string) => void }) {
  return <GlassSurface><View style={s.tabRow}>{items.map(item => <Pressable key={item.key} accessibilityRole="tab" accessibilityState={{ selected: selected === item.key }} onPress={() => onChange(item.key)} style={[s.tab, selected === item.key && s.activeTab]}><AppText variant="title" center>{item.symbol}</AppText><AppText variant="caption" center>{item.label}</AppText></Pressable>)}</View></GlassSurface>;
}
export function ComparisonStage({ children }: { children: ReactNode }) { return <Card style={{ alignItems: 'center' }}>{children}</Card>; }
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: t.color.canvas },
  content: { width: '100%', maxWidth: 520, alignSelf: 'center', padding: t.space.lg, gap: t.space.lg },
  group: { gap: t.space.sm }, flex: { flex: 1, gap: t.space.xs },
  card: { backgroundColor: t.color.paper, borderRadius: t.radius.lg, padding: t.space.lg, gap: t.space.sm, ...t.shadow },
  glassShell: { borderRadius: t.radius.pill, ...t.shadow },
  glassFill: { borderRadius: t.radius.pill, overflow: 'hidden' },
  button: { minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: t.space.xl, gap: t.space.sm },
  field: { backgroundColor: t.color.canvas, borderRadius: t.radius.md, padding: t.space.lg, minHeight: 48, fontSize: t.type.body, color: t.color.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space.md, padding: t.space.lg, minHeight: 66, backgroundColor: t.color.paper, borderRadius: t.radius.md, ...t.shadow },
  orbStage: { minHeight: 154, justifyContent: 'center', alignItems: 'center' },
  tile: { flex: 1, backgroundColor: t.color.paper, borderRadius: t.radius.lg, minHeight: 155, padding: t.space.md, gap: t.space.xs, ...t.shadow },
  segment: { flexDirection: 'row', backgroundColor: t.color.silver, padding: t.space.xs, borderRadius: t.radius.pill, gap: t.space.xs },
  segmentItem: { flex: 1, minHeight: 44, justifyContent: 'center', borderRadius: t.radius.pill },
  segmentSelected: { backgroundColor: t.color.paper, ...t.shadow },
  tabRow: { flexDirection: 'row', padding: t.space.xs },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.pill, minHeight: 54, gap: 2 },
  activeTab: { backgroundColor: t.color.paper, ...t.shadow },
});
