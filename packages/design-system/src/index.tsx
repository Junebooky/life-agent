import React, { createContext, useContext, useEffect, useState, type ReactNode, type Ref } from 'react';
import { AccessibilityInfo, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextStyle, type TextInputProps, type ViewStyle, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassView, isLiquidGlassAvailable, isGlassEffectAPIAvailable } from 'expo-glass-effect';
import * as Haptics from 'expo-haptics';
import Animated from 'react-native-reanimated';
import { usePressMotion, useSlideIndicator } from '@life/motion';
import { CinematicPressable } from './CinematicPressable';
export { CinematicPressable };
import { GlassMaterial } from './GlassMaterial';
import { TabGlyph } from './TabGlyph';
import { LivingNumber, AnimatedBar } from './LivingData';
import { NativeSheet, PlatformPicker } from './PlatformControls';
import { StudioArt } from './StudioArt';
export { StudioArt, LivingNumber, AnimatedBar, NativeSheet, PlatformPicker };
export { IntelligenceOrb, type OrbState } from './IntelligenceOrb';
import { tokens as t } from './tokens';
import { NativeGlassButton, type GlassButtonProps } from './NativeGlassButton';
export { tokens } from './tokens';
export { ComparisonResultGraphic } from './ComparisonResultGraphic';
type Variant = keyof typeof t.typography;
export function AppText({ children, variant = 'body', muted = false, center = false, emphasis = false, numeric = false,
  tone, heading = false, style }: {
  children: ReactNode; variant?: Variant; muted?: boolean; center?: boolean; emphasis?: boolean;
  numeric?: boolean; tone?: 'danger'; heading?: boolean; style?: StyleProp<TextStyle>;
}) {
  const color = tone === 'danger' ? t.color.danger : muted ? t.color.muted : t.color.ink;
  return <Text accessibilityRole={heading ? 'header' : undefined} style={[t.typography[variant],
    { color, textAlign: center ? 'center' : 'left' }, emphasis && s.textEmphasis, numeric && s.tabular, style]}>{children}</Text>;
}
export function Screen({ children, bottom = 110 }: { children: ReactNode; bottom?: number }) {
  const { width } = useWindowDimensions();
  const wide = width >= 720;
  return <SafeAreaView role={Platform.OS === 'web' ? 'main' : undefined} style={s.screen} edges={['top']}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content, wide && s.contentWide, { paddingBottom: bottom }]}>{children}</ScrollView></SafeAreaView>;
}
export function Card({ children, style, tone = 'solid' }: { children: ReactNode; style?: ViewStyle; tone?: 'solid' | 'frosted' }) {
  return tone === 'frosted' ? <FrostedCard style={style}>{children}</FrostedCard> : <View style={[s.card, style]}>{children}</View>;
}
function FrostedCard({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const opaque = useOpaqueGlass();
  return <View style={[s.card, s.frostedCard, opaque && s.opaqueCard, style]}>{children}</View>;
}
export function Header({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  const {width} = useWindowDimensions();
  return <View style={s.header}>
    <AppText variant="eyebrow">{eyebrow.toUpperCase()}</AppText>
    <AppText heading variant={width < 360 ? 'displayCompact' : 'display'}>{title}</AppText>
    <AppText muted>{subtitle}</AppText>
  </View>;
}
export function SectionHeading({ title, detail, action }: { title: string; detail?: string; action?: ReactNode }) {
  return <View style={s.sectionHeading}>
    <View style={s.sectionHeadingRow}>
      <AppText heading variant="section" style={s.sectionTitleFlexible}>{title}</AppText>
      {action}
    </View>
    {detail ? <AppText variant="caption" muted>{detail}</AppText> : null}
  </View>;
}
export function StatusTag({ children }: { children: ReactNode }) {
  return <View style={s.tag}><AppText emphasis variant="caption">{children}</AppText></View>;
}
function Chevron({ back = false, muted = false }: { back?: boolean; muted?: boolean }) {
  return <View pointerEvents="none" accessible={false} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Svg width={15} height={15} viewBox="0 0 16 16"><Path d={back?'M10 3 5 8l5 5':'m6 3 5 5-5 5'} stroke={muted?t.color.muted:t.color.ink} strokeWidth={1.65} fill="none" strokeLinecap="round" strokeLinejoin="round"/></Svg></View>;
}
export function BackButton({ onPress }: { onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel="돌아가기" onPress={onPress} style={({ pressed }) => [s.back, pressed && { opacity: 0.65 }]}><Chevron back/><AppText variant="caption">돌아가기</AppText></Pressable>;
}
const GlassPreferences = createContext({ opaque: false, custom: false });
export function GlassPreferenceProvider({ children, opaque = false, custom = false }: { children: ReactNode; opaque?: boolean; custom?: boolean }) {
  const parent = useContext(GlassPreferences);
  return <GlassPreferences.Provider value={{ opaque: parent.opaque || opaque, custom: parent.custom || custom }}>{children}</GlassPreferences.Provider>;
}
function useOpaqueGlass() {
  const prefs = useContext(GlassPreferences);
  const [opaque, setOpaque] = useState(Platform.OS === 'ios');
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.matchMedia) {
      const media = window.matchMedia('(prefers-reduced-transparency: reduce)');
      const update = () => setOpaque(media.matches);
      update();
      media.addEventListener('change', update);
      return () => media.removeEventListener('change', update);
    }
    if (Platform.OS !== 'ios') return;
    let alive = true;
    AccessibilityInfo.isReduceTransparencyEnabled().then(v => { if (alive) setOpaque(v); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setOpaque);
    return () => { alive = false; sub.remove(); };
  }, []);
  return opaque || prefs.opaque;
}
export function GlassSurface({ children, style, interactive = false, floating = false, pressed = false }: { children: ReactNode; style?: ViewStyle; interactive?: boolean; floating?: boolean; pressed?: boolean }) {
  const opaque = useOpaqueGlass();
  const prefs = useContext(GlassPreferences);
  const native = Platform.OS === 'ios' && !prefs.custom && !opaque && isGlassEffectAPIAvailable() && isLiquidGlassAvailable();
  return <View style={[s.glassShell, style]}>{native ? <GlassView glassEffectStyle="regular" colorScheme="light" isInteractive={interactive} style={s.glassFill}>{children}</GlassView> : <GlassMaterial opaque={opaque} floating={floating} pressed={pressed}>{children}</GlassMaterial>}</View>;
}
export function GlassButton(props: GlassButtonProps) {
  const opaque = useOpaqueGlass();
  const prefs = useContext(GlassPreferences);
  const fallback = <AdaptiveGlassButton {...props}/>;
  return prefs.custom ? fallback : <NativeGlassButton {...props} opaque={opaque} fallback={fallback}/>;
}
function AdaptiveGlassButton({ label, onPress, disabled = false }: GlassButtonProps) {
  const motion = usePressMotion(t.motion.press);
  const [pressed, setPressed] = useState(false);
  return <Animated.View style={motion.style}><GlassSurface interactive pressed={pressed && !disabled}><Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPressIn={()=>{setPressed(true);motion.onPressIn();}} onPressOut={()=>{setPressed(false);motion.onPressOut();}} onPress={() => { if (Platform.OS === 'ios' || Platform.OS === 'android') void Haptics.selectionAsync().catch(() => {}); onPress(); }} style={[s.button, disabled && { opacity: 0.5 }]}><AppText>{label}</AppText><Chevron/></Pressable></GlassSurface></Animated.View>;
}
export function Field({ invalid = false, ref, ...props }: TextInputProps & { invalid?: boolean; ref?: Ref<TextInput> }) {
  const semantics = Platform.OS === 'web' && invalid ? { 'aria-invalid': true } : {};
  return <TextInput {...semantics} ref={ref} placeholderTextColor={t.color.muted} {...props}
    style={[s.field, props.style, invalid && { borderColor: t.color.danger, borderWidth: 1 }]} />;
}
// Embedded rows keep the same hit target without painting a second raised surface.
export function Row({ title, subtitle, onPress, embedded = false }: { title: string; subtitle: string; onPress: () => void; embedded?: boolean }) {
  const motion = usePressMotion(t.motion.press, 0.985);
  return <Animated.View style={motion.style}>
    <Pressable accessibilityRole="button" onPress={onPress} onPressIn={motion.onPressIn} onPressOut={motion.onPressOut} style={[s.row, embedded && s.embeddedRow]}>
      <View style={s.flex}><AppText>{title}</AppText><AppText variant="caption" muted>{subtitle}</AppText></View>
      <Chevron muted/>
    </Pressable>
  </Animated.View>;
}
// Use GlassButton for the primary action. These roles share its interaction style, not its material.
export function TextAction({ label, onPress, kind = 'tertiary', disabled }: {
  label: string; onPress: () => void; kind?: 'secondary' | 'tertiary' | 'destructive'; disabled?: boolean;
}) {
  return <CinematicPressable disabled={disabled} accessibilityLabel={label} onPress={onPress} style={s.actionTarget}
    surfaceStyle={[s.action, kind === 'secondary' && s.secondaryAction]}>
    <AppText variant="body" emphasis={kind === 'secondary'} tone={kind === 'destructive' ? 'danger' : undefined}>{label}</AppText>
  </CinematicPressable>;
}
export function InsightCard({ title, body }: { title: string; body: string }) {
  return <Card><AppText variant="caption" muted>PERSONAL INSIGHT</AppText><AppText variant="title">{title}</AppText><AppText muted>{body}</AppText></Card>;
}
export function MetricCard({ label, value, unit, detail }: { label: string; value: string; unit: string; detail?: string }) {
  return <Card style={{ flex: 1 }}><AppText variant="caption" muted>{label}</AppText>{Number.isFinite(Number(value)) && value.trim() !== '' ? <LivingNumber value={Number(value)} decimals={value.includes('.') ? value.split('.')[1].length : 0} unit={unit}/> : <AppText variant="display">{value} {unit}</AppText>}{detail && <AppText variant="caption" muted>{detail}</AppText>}</Card>;
}
export function SegmentedControl({ items, value, onChange }: { items: readonly { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return <View style={s.segment}>{items.map(item => <CinematicPressable key={item.value}
    selected={value === item.value} onPress={() => onChange(item.value)} emphasis="compact"
    style={s.segmentTarget} surfaceStyle={[s.segmentItem, value === item.value && s.segmentSelected]}>
    <AppText variant="caption" center>{item.label}</AppText>
  </CinematicPressable>)}</View>;
}
export type { ArtKind } from './StudioArt';
import type { ArtKind } from './StudioArt';
export function StudioCard({ kind, title, subtitle, onPress }: { kind: ArtKind; title: string; subtitle: string; onPress: () => void }) {
  return <CinematicPressable style={s.tileTarget} surfaceStyle={s.tile} onPress={onPress}
    accessibilityLabel={Platform.OS === 'web' ? undefined : title + ', ' + subtitle}>
    <View style={s.tileArt} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><StudioArt kind={kind}/></View>
    <View style={s.tileTitle}><AppText emphasis style={s.tileLabel}>{title}</AppText><Chevron/></View>
    <AppText variant="caption" muted>{subtitle}</AppText>
  </CinematicPressable>;
}
export function GlassTabBar({ items, selected, onChange }: { items: readonly { key: string; label: string; symbol: string }[]; selected: string; onChange: (key: string) => void }) {
  const [width, setWidth] = useState(0);
  const cell = Math.max(0, width - 2 * t.space.xs) / Math.max(1, items.length);
  const active = Math.max(0, items.findIndex(item => item.key === selected));
  const indicator = useSlideIndicator(active * cell, t.motion.transition);
  return <GlassSurface floating><View accessibilityRole="tablist" style={s.tabRow} onLayout={e=>setWidth(e.nativeEvent.layout.width)}>
    {cell > 0 && <Animated.View pointerEvents="none" style={[s.tabIndicator, { width: cell }, indicator]}><GlassMaterial opaque floating={false}/></Animated.View>}
    {items.map(item => <Pressable key={item.key} accessibilityRole="tab" aria-selected={selected === item.key} accessibilityState={{ selected: selected === item.key }} onPress={() => onChange(item.key)} style={s.tab}><TabGlyph name={item.key} selected={selected === item.key}/><AppText variant="caption" center muted={selected !== item.key}>{item.label}</AppText></Pressable>)}
  </View></GlassSurface>;
}
export function ComparisonStage({ children }: { children: ReactNode }) { return <Card style={{ alignItems: 'center' }}>{children}</Card>; }
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: t.color.canvas },
  content: { width: '100%', maxWidth: 550, alignSelf: 'center', padding: t.space.lg, gap: t.space.lg },
  contentWide: { maxWidth: 728, paddingHorizontal: t.space.xl, paddingTop: t.space.xl, gap: t.space.xl },
  header: { gap: t.space.xs, paddingTop: t.space.xs, paddingBottom: t.space.sm },
  sectionHeading: { gap: t.space.xs, paddingTop: t.space.xs },
  sectionHeadingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.space.sm },
  sectionTitleFlexible: { flexShrink: 1 },
  textEmphasis: { fontWeight: t.weight.medium },
  tabular: { fontVariant: ['tabular-nums'] },
  opaqueCard: { backgroundColor: t.color.paper },
  frostedCard: { backgroundColor: t.color.glass, gap: t.space.md },
  tag: { alignSelf:'flex-start', backgroundColor:t.color.selected, borderRadius:t.radius.pill, paddingHorizontal:t.space.md, paddingVertical:t.space.sm },
  back: { alignSelf:'flex-start', flexDirection:'row', alignItems:'center', minHeight:44, paddingHorizontal:t.space.md, gap:t.space.xs, backgroundColor:t.color.paper, borderRadius:t.radius.pill },
  group: { gap: t.space.sm }, flex: { flex: 1, gap: t.space.xs },
  card: { backgroundColor: t.color.paper, borderRadius: t.radius.lg, padding: t.space.lg, gap: t.space.sm, ...t.shadow },
  glassShell: { borderRadius: t.radius.pill, ...t.glass.shadow },
  glassFill: { borderRadius: t.radius.pill, overflow: 'hidden' },
  button: { minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: t.space.xl, gap: t.space.sm },
  field: { backgroundColor: t.color.canvas, borderRadius: t.radius.md, padding: t.space.lg, minHeight: 48, fontSize: t.type.body, color: t.color.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space.md, padding: t.space.lg, minHeight: 66, backgroundColor: t.color.paper, borderRadius: t.radius.md, ...t.shadow },
  embeddedRow: { backgroundColor: 'transparent', shadowOpacity: 0, elevation: 0, minHeight: 54, paddingVertical: t.space.sm },
  actionTarget: {alignSelf:'flex-start',minHeight:44,maxWidth:'100%'},
  action: {paddingHorizontal:t.space.md,paddingVertical:t.space.sm,justifyContent:'center',borderRadius:t.radius.pill},
  secondaryAction: {backgroundColor:t.color.canvas},
  tileTarget: { flex: 1, minWidth: 0 },
  tile: { backgroundColor: t.color.paper, borderRadius: t.radius.lg, minHeight: 155, minWidth: 0, padding: t.space.sm, gap: t.space.xs, ...t.shadow },
  tileArt: { backgroundColor:t.color.canvas, borderRadius:t.radius.md, paddingHorizontal:t.space.xs },
  tileTitle: { flexDirection:'row', alignItems:'center', justifyContent:'space-between', gap:t.space.xs, paddingTop:t.space.xs },
  tileLabel: { flexShrink:1 },
  segment: { flexDirection: 'row', backgroundColor: t.color.silver, padding: t.space.xs, borderRadius: t.radius.pill, gap: 2 },
  segmentTarget: { flex: 1, minWidth: 0 },
  segmentItem: { minHeight: 44, justifyContent: 'center', borderRadius: t.radius.pill },
  segmentSelected: { backgroundColor: t.color.paper, ...t.shadow },
  tabRow: { flexDirection: 'row', padding: t.space.xs },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.pill, minHeight: 54, gap: 2 },
  tabIndicator: { position: 'absolute', left: t.space.xs, top: t.space.xs, bottom: t.space.xs, borderRadius: t.radius.pill, backgroundColor: t.color.paper, ...t.shadow },
});

export { FitDeltaBar } from './FitDeltaBar';

export {GarmentBlueprint, GarmentSizePair} from './GarmentBlueprint';
