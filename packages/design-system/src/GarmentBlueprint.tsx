import { useEffect, useId, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, G, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';
import Animated, { cancelAnimation, Easing, ReduceMotion, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import { useCinematicValue, useSystemReducedMotion } from '@life/motion';
import type { FitBounds, FitCategory, FitGeometry, FitGuide } from '@life/domain';
import { AppText, CinematicPressable, SegmentedControl } from './index';
import { tokens as t } from './tokens';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedLabel = Animated.createAnimatedComponent(SvgText);
const AnimatedGuide = Animated.createAnimatedComponent(G);

function contour(p: number[], top: boolean) {
  'worklet';
  const last = top ? p.length - 2 : p.length;
  let d = '';
  for (let i = 0; i < last; i += 2) d += (i ? 'L' : 'M') + p[i] + ' ' + p[i + 1] + ' ';
  if (top) d += 'Q 0 ' + p[25] * 2 + ' ' + p[0] + ' ' + p[1] + ' ';
  return d + 'Z';
}

function seams(p: number[], top: boolean, collar: boolean) {
  'worklet';
  if (!top) {
    const inset = Math.min(1.3, p[7] * 0.025);
    const waist = Math.abs(p[0]), rise = p[13];
    const waistBand = Math.min(2.6, rise * .12);
    const pocketY = Math.min(12, rise * .44);
    return `M ${p[0] * .94} ${inset} H ${p[2] * .94}
      M ${p[6]} ${p[7] - inset} H ${p[8]}
      M ${p[16]} ${p[17] - inset} H ${p[18]}
      M ${-waist * .96} ${waistBand} H ${waist * .96}
      M ${-waist * .74} ${waistBand} Q ${-waist * .63} ${pocketY * .8} ${-waist * .91} ${pocketY}
      M ${waist * .74} ${waistBand} Q ${waist * .63} ${pocketY * .8} ${waist * .91} ${pocketY}
      M 0 0 V ${rise * .33}`;
  }
  const hem = Math.min(1.6, p[11] * .035);
  const cuff = Math.min(1.4, Math.abs(p[4] - p[2]) * .13);
  const inset = Math.min(1.6, p[25] * .33);
  if (collar) {
    const n = Math.abs(p[0]), neckDepth = p[25], length = p[11];
    const leftCuffX = (p[4] + p[6]) / 2, leftCuffY = (p[5] + p[7]) / 2;
    const rightCuffX = (p[16] + p[18]) / 2, rightCuffY = (p[17] + p[19]) / 2;
    const towardShoulder = .12, tip = neckDepth + Math.min(6, length * .08);
    const x = (value: number, from: number, to: number) => value + (to - from) * towardShoulder;
    const buttonRadius = Math.min(.5, n * .055);
    const buttons = [0.15, .31, .47, .63, .79, .91].map(f => {
      const y = tip + f * (length - tip - hem);
      return `M ${buttonRadius} ${y} a ${buttonRadius} ${buttonRadius} 0 1 1 ${-2*buttonRadius} 0 a ${buttonRadius} ${buttonRadius} 0 1 1 ${2*buttonRadius} 0`;
    }).join(' ');
    return `M ${p[10]+.5} ${length-hem} H ${p[12]-.5}
      M ${x(p[4],leftCuffX,p[2])} ${x(p[5],leftCuffY,p[3])} L ${x(p[6],leftCuffX,p[2])} ${x(p[7],leftCuffY,p[3])}
      M ${x(p[16],rightCuffX,p[20])} ${x(p[17],rightCuffY,p[21])} L ${x(p[18],rightCuffX,p[20])} ${x(p[19],rightCuffY,p[21])}
      M ${-n} .6 L ${-n*.66} ${tip} L 0 ${neckDepth+1} L ${n*.66} ${tip} L ${n} .6
      M -1.3 ${neckDepth+2} V ${length-hem} M 1.3 ${neckDepth+2} V ${length-hem}
      ${buttons}`;
  }
  return `M ${p[10] + .5} ${p[11] - hem} H ${p[12] - .5}
    M ${p[4] + cuff} ${p[5] - cuff} L ${p[6] + cuff} ${p[7] - cuff}
    M ${p[18] - cuff} ${p[19] - cuff} L ${p[16] - cuff} ${p[17] - cuff}
    M ${p[0] - inset} ${p[1] + .3} Q 0 ${p[25] * 2 + 2.5} ${p[22] + inset} ${p[23] + .3}`;
}

function Outfit({ geometry, top, collar, color, fill, ghost, stroke }: {
  geometry: FitGeometry; top: boolean; collar: boolean; color: string; fill: string; ghost: boolean; stroke: number;
}) {
  const points = useSharedValue(geometry.points);
  const reduced = useSystemReducedMotion();
  useEffect(() => {
    points.value = reduced || ghost ? geometry.points : withTiming(geometry.points, {
      duration: t.motion.transition, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.Never,
    });
    return () => cancelAnimation(points);
  }, [geometry.points, ghost, reduced, points]);
  const outline = useAnimatedProps(() => ({ d: contour(points.value, top) }));
  const detail = useAnimatedProps(() => ({ d: seams(points.value, top, collar) }));
  return <>
    <AnimatedPath testID={ghost ? 'fit-reference-outline' : 'fit-solid-outline'}
      d={contour(geometry.points, top)} animatedProps={outline} stroke={color} fill={fill}
      strokeWidth={stroke} strokeLinejoin="round" strokeDasharray={ghost ? [stroke * 2.4, stroke * 1.8] : undefined}
      fillOpacity={ghost ? .20 : .73}/>
    {!ghost && <AnimatedPath testID="fit-construction-detail" d={seams(geometry.points, top, collar)} animatedProps={detail}
      fill="none" stroke={color} strokeWidth={stroke * .64} strokeOpacity={.63} strokeLinecap="round"/>}
  </>;
}

function guideShape([x1, y1, x2, y2]: number[], tick: number) {
  'worklet';
  const length = Math.max(Math.hypot(x2 - x1, y2 - y1), 1);
  const dx = -(y2 - y1) / length * tick;
  const dy = (x2 - x1) / length * tick;
  return `M ${x1} ${y1} L ${x2} ${y2} M ${x1-dx} ${y1-dy} L ${x1+dx} ${y1+dy} M ${x2-dx} ${y2-dy} L ${x2+dx} ${y2+dy}`;
}

function MeasurementGuide({ guide, index, scale, emphasis }: {
  guide: FitGuide; index: number; scale: number; emphasis: 'normal' | 'focused' | 'muted';
}) {
  const { x1, y1, x2, y2 } = guide;
  const coords = useSharedValue([x1, y1, x2, y2]);
  const reduced = useSystemReducedMotion();
  useEffect(() => {
    const next = [x1, y1, x2, y2];
    coords.value = reduced ? next : withTiming(next, {
      duration: t.motion.transition, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.Never,
    });
    return () => cancelAnimation(coords);
  }, [x1, x2, y1, y2, coords, reduced]);
  const line = useAnimatedProps(() => ({ d: guideShape(coords.value, scale * 2.9) }));
  const label = useAnimatedProps(() => ({
    x: (coords.value[0] + coords.value[2]) / 2 - (Math.abs(coords.value[2] - coords.value[0]) < .01 ? 4 * scale : 0),
    y: (coords.value[1] + coords.value[3]) / 2 - 3 * scale,
  }));
  const opacity = useCinematicValue(emphasis === 'muted' ? .16 : 1, t.motion.press);
  const appearance = useAnimatedProps(() => ({ opacity: opacity.value }));
  return <AnimatedGuide animatedProps={appearance} opacity={emphasis === 'muted' ? .16 : 1}
    testID={`fit-guide-${index}-${emphasis}`}>
    <AnimatedPath testID={`fit-measure-guide-${index}`} d={guideShape([x1, y1, x2, y2], scale * 2.9)} animatedProps={line}
      fill="none" stroke={t.fit.guide} strokeWidth={scale * (emphasis === 'focused' ? 1.45 : .85)} strokeLinecap="round"/>
    <AnimatedLabel x={(x1+x2)/2} y={(y1+y2)/2 - 3*scale} animatedProps={label} fill={t.fit.guide}
      fontWeight={emphasis === 'focused' ? '600' : '500'} fontSize={scale * 11} textAnchor="middle">{String(index + 1)}</AnimatedLabel>
  </AnimatedGuide>;
}

function Plot({ reference, candidate, bounds, category, showGuides, focus = null, overlay = false, sharedGrid = false, plotHeight }: {
  reference?: FitGeometry; candidate?: FitGeometry; bounds: FitBounds; category: FitCategory; showGuides: boolean; focus?: string | null; overlay?: boolean; sharedGrid?: boolean; plotHeight?: number;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const top = category !== 'pants';
  const collar = category === 'shirt';
  const scale = bounds.width / 300;
  const baseline = sharedGrid ? bounds.y + bounds.height - scale * 12 : Math.max(0, ...[reference, candidate].flatMap(g => g?.points.filter((_, i) => i % 2) ?? []));
  const grid = [0, .2, .4, .6, .8, 1].map(f => `M ${bounds.x * .84} ${baseline * f} H ${-bounds.x * .84}`).join(' ');
  return <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Svg width="100%" height={plotHeight ?? (overlay ? 285 : 210)}
      viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`} preserveAspectRatio="xMidYMid meet">
      <Defs>
        <LinearGradient id={id+'reference'} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={t.color.paper}/><Stop offset="100%" stopColor={t.color.silver}/>
        </LinearGradient>
        <LinearGradient id={id+'candidate'} x1="0%" y1="0%" x2="90%" y2="100%">
          <Stop offset="0%" stopColor={t.color.paper}/><Stop offset="70%" stopColor={t.color.aura}/><Stop offset="100%" stopColor={t.fit.candidateShade}/>
        </LinearGradient>
      </Defs>
      <Path d={grid} stroke={t.color.silver} strokeWidth={scale * .45} fill="none"/>
      <Path d={`M 0 ${bounds.y+2} V ${bounds.y+bounds.height-2}`} stroke={t.color.silver}
        strokeWidth={scale * .6} strokeDasharray={[scale * 2, scale * 3]}/>
      {candidate && <Outfit geometry={candidate} top={top} collar={collar} color={t.fit.candidate} fill={`url(#${id}candidate)`} ghost={false} stroke={scale * 1.45}/>}
      {reference && <Outfit geometry={reference} top={top} collar={collar} color={t.fit.reference} fill={`url(#${id}reference)`} ghost={overlay} stroke={scale * 1.3}/>}
      {showGuides && (candidate ?? reference)?.guides.map((guide, i) =>
        <MeasurementGuide guide={guide} index={i} scale={scale} key={guide.label}
          emphasis={focus === null ? 'normal' : focus === guide.label ? 'focused' : 'muted'}/>)}
    </Svg>
  </View>;
}

function signed(value: number) {
  const rounded = Math.round(value * 100) / 100;
  return (rounded > 0 ? '+' : '') + rounded;
}
export function GarmentBlueprint({ category, reference, candidate, bounds, labels, values, referenceValues, size }: {
  category: FitCategory; reference: FitGeometry; candidate: FitGeometry; bounds: FitBounds;
  labels: readonly string[]; values: readonly number[]; referenceValues: readonly number[]; size: string;
}) {
  const [mode, setMode] = useState('overlay');
  const [guides, setGuides] = useState('on');
  const [focus, setFocus] = useState<string | null>(null);
  const top = category !== 'pants';
  const hasGuide = (label: string) => candidate.guides.some(guide => guide.label === label);
  return <View style={s.group}>
    <SegmentedControl items={[{label:'겹쳐 보기',value:'overlay'},{label:'나란히 보기',value:'side'}]} value={mode} onChange={setMode}/>
    <SegmentedControl items={[{label:'측정선 표시',value:'on'},{label:'형태만 보기',value:'off'}]} value={guides} onChange={setGuides}/>
    {guides === 'on' && <View style={s.focusGroup} testID="fit-measure-choices">
      <View aria-live="polite" accessibilityLiveRegion="polite">
        <AppText variant="caption" muted>{focus ? '강조: ' + focus + ' · 다시 누르면 전체 표시' : '강조할 측정선을 선택하세요.'}</AppText>
      </View>
      <View style={s.focusChoices}>{labels.map((label, i) => hasGuide(label) ?
        <View key={label} testID={`fit-measure-choice-${i}`}>
          <CinematicPressable selected={focus === label} accessibilityLabel={(i + 1) + '. ' + label + ' 측정선'}
            onPress={() => setFocus(previous => previous === label ? null : label)}
            surfaceStyle={[s.focusItem, focus === label && s.legendSelected]} emphasis="compact">
            <AppText variant="caption" center>{(i + 1) + '. ' + label}</AppText>
          </CinematicPressable>
        </View> : null)}</View>
    </View>}
    <View style={s.stage} testID={mode === 'overlay' ? 'fit-visual-overlay' : 'fit-visual-side'}>
      {mode === 'overlay' ? <Plot reference={reference} candidate={candidate} bounds={bounds} category={category} showGuides={guides==='on'} focus={focus} overlay/> :
        <View style={s.columns}>
          <View style={s.half}><Plot reference={reference} bounds={bounds} category={category} showGuides={guides==='on' && focus !== null} focus={focus}/><AppText variant="caption" center>기준 의류</AppText></View>
          <View style={s.half}><Plot candidate={candidate} bounds={bounds} category={category} showGuides={guides==='on'} focus={focus}/><AppText variant="caption" center>후보 {size}</AppText></View>
        </View>}
    </View>
    <View style={s.columns}>
      <View style={s.legend}><View style={[s.swatch,{backgroundColor:t.fit.reference}]}/><AppText variant="caption" muted>기준 의류</AppText></View>
      <View style={s.legend}><View style={[s.swatch,{backgroundColor:t.fit.candidate}]}/><AppText variant="caption" muted>후보 {size}</AppText></View>
    </View>
    {guides === 'on' && <View style={s.legendGrid}>{labels.map((label, i) => {
      const onDiagram = hasGuide(label);
      const difference = signed(values[i] - referenceValues[i]);
      return <View key={label} testID={`fit-measure-value-${i}`}
        style={[s.legendTarget, s.legendItem, focus === label && s.legendSelected]}>
        <AppText variant="caption" muted>{onDiagram ? (i + 1) + '. ' : ''}{label}</AppText>
        <AppText variant="title">{difference} cm</AppText>
        <AppText variant="caption" muted>{referenceValues[i]} → {values[i]} cm</AppText>
        {!onDiagram && <AppText variant="caption" muted>수치만 표시</AppText>}
      </View>;
    })}</View>}
    <AppText variant="caption" muted>{category === 'shirt' ? '같은 축척의 평면 도식이에요. 칼라·단추·커프스 모양은 설명용이에요.' : top ? '같은 축척의 평면 도식이에요. 봉제선·목선·소매 각도는 설명용이에요.' : '같은 축척의 평면 도식이에요. 봉제선·주머니 모양은 설명용이에요.'} 실제 착용 모습은 아니에요.</AppText>
  </View>;
}

type BlueprintSize = {
  label: string;
  measurements: readonly number[];
  geometry: FitGeometry | null;
};

export function GarmentSizePair({ category, bounds, primary, secondary, labels }: {
  category: FitCategory;
  bounds: FitBounds;
  primary: BlueprintSize;
  secondary: BlueprintSize;
  labels: readonly string[];
}) {
  const [focus, setFocus] = useState(0);
  const { width } = useWindowDimensions();
  const plotHeight = width < 480 ? 116 : 156;
  const figures = [primary, secondary];
  const hasGuide = (i: number) => figures.every(size => size.geometry?.guides.some(guide => guide.label === labels[i]));
  return <View style={pairStyle.group} testID="fit-size-pair-graphic">
    <View style={s.focusGroup}>
      <Text style={pairStyle.label}>볼 치수</Text>
      <View style={s.focusChoices}>{labels.map((label, i) =>
        <CinematicPressable key={label} onPress={() => setFocus(i)} selected={focus === i} emphasis="compact"
          accessibilityLabel={label + ' 두 사이즈 비교'}
          surfaceStyle={[s.focusItem, focus === i && s.legendSelected]}>
          <Text style={pairStyle.control}>{label}</Text>
        </CinematicPressable>)}</View>
    </View>
    <View style={[s.stage, s.columns, pairStyle.stage]}>
      {figures.map((size, i) => <View key={i} style={s.half} testID={i === 0 ? 'fit-pair-current' : 'fit-pair-other'}>
        <Text style={pairStyle.figureLabel}>{i === 0 ? '선택한 사이즈' : '비교 사이즈'}</Text>
        <Text style={pairStyle.figureSize}>{size.label}</Text>
        {size.geometry
          ? <Plot candidate={size.geometry} bounds={bounds} category={category} showGuides={hasGuide(focus)} focus={labels[focus]} sharedGrid plotHeight={plotHeight}/>
          : <View style={[pairStyle.fallback, { minHeight: plotHeight }]}><AppText variant="caption" muted center>도식으로 표현할 수 없는 실측이에요.</AppText></View>}
      </View>)}
    </View>
    <View style={pairStyle.result} aria-live="polite" accessibilityLiveRegion="polite" testID="fit-pair-measurement">
      <Text style={pairStyle.label}>{labels[focus]}{!hasGuide(focus) ? ' · 수치만 표시' : ' 차이'}</Text>
      <Text style={pairStyle.delta}>{signed(secondary.measurements[focus] - primary.measurements[focus])} cm</Text>
      <Text style={pairStyle.help}>{primary.label} {primary.measurements[focus]} → {secondary.label} {secondary.measurements[focus]} cm</Text>
    </View>
    <Text style={pairStyle.help}>같은 축척의 도식 · 봉제선은 설명용 · 착용 예측 아님</Text>
  </View>;
}

const s = StyleSheet.create({
  group: { gap: t.space.md },
  stage: { backgroundColor: t.color.canvas, borderRadius: t.radius.lg, padding: t.space.sm },
  columns: { flexDirection: 'row', gap: t.space.sm, justifyContent: 'center' },
  half: { flex: 1, minWidth: 0, gap: t.space.xs },
  legend: { flexDirection: 'row', alignItems: 'center', gap: t.space.xs },
  swatch: { width: t.space.sm, height: t.space.sm, borderRadius: t.radius.pill },
  focusGroup: { gap: t.space.xs },
  focusChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space.xs },
  focusItem: { minWidth: 44, minHeight: 44, justifyContent: 'center', paddingHorizontal: t.space.sm,
    backgroundColor: t.color.canvas, borderRadius: t.radius.pill },
  legendGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space.sm },
  legendTarget: { flexBasis: '45%', flexGrow: 1, minWidth: 0 },
  legendSelected: { backgroundColor: t.color.selected },
  legendItem: { gap: t.space.xs, padding: t.space.md, backgroundColor: t.color.canvas, borderRadius: t.radius.md },
});


// Scoped to the size-pair review. App-wide text and spacing tokens are unchanged.
const pairStyle = StyleSheet.create({
  group: { gap: t.space.md },
  stage: { paddingHorizontal: t.space.sm, paddingTop: t.space.md, paddingBottom: t.space.xs },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '500', color: t.color.ink },
  control: { fontSize: 14, lineHeight: 20, fontWeight: '500', color: t.color.ink, textAlign: 'center' },
  figureLabel: { fontSize: 13, lineHeight: 18, color: t.color.muted, textAlign: 'center' },
  figureSize: { fontSize: 20, lineHeight: 26, fontWeight: '600', color: t.color.ink, textAlign: 'center' },
  result: { gap: t.space.xs, padding: t.space.lg, borderRadius: t.radius.md, backgroundColor: t.color.selected },
  delta: { fontSize: 28, lineHeight: 34, fontWeight: '600', fontVariant: ['tabular-nums'], color: t.color.ink },
  help: { fontSize: 13, lineHeight: 19, color: t.color.muted },
  fallback: { justifyContent: 'center' },
});
