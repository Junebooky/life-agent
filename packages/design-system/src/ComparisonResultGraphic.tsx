import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps } from 'react-native-reanimated';
import Svg, { Rect } from 'react-native-svg';
import { useCinematicValue } from '@life/motion';
import { AppText, Card } from './index';
import { tokens as t } from './tokens';

const AnimatedRect = Animated.createAnimatedComponent(Rect);
const chartWidth = 240;
type Value = { label: string; value: number };

function ValueTrack({ target, color }: { target: number; color: string }) {
  const width = useCinematicValue(target, t.motion.data, 0);
  const animatedProps = useAnimatedProps(() => ({ width: width.value }));
  return (
    <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height={10} viewBox={`0 0 ${chartWidth} 10`} preserveAspectRatio="none">
        <Rect width={chartWidth} height={10} rx={5} fill={t.color.selected}/>
        <AnimatedRect width={target} animatedProps={animatedProps} height={10} rx={5} fill={color}/>
      </Svg>
    </View>
  );
}

export function ComparisonResultGraphic({ title, unit, values }: { title: string; unit: string; values: readonly [Value, Value] }) {
  const max = Math.max(...values.map(item => item.value), 0);
  return (
    <Card tone="frosted">
      <AppText variant="title">{title}</AppText>
      <View testID="comparison-result-graphic" style={styles.content}>
        {values.map((item, index) => <View key={index} style={styles.item}>
          <View style={styles.label}>
            <View style={styles.name}><AppText muted>{item.label}</AppText></View>
            <AppText>{item.value.toFixed(1)}{unit}</AppText>
          </View>
          <ValueTrack target={max > 0 ? chartWidth * item.value / max : 0} color={index === 0 ? t.color.aura : t.color.sage}/>
        </View>)}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { gap: t.space.md },
  item: { gap: t.space.xs },
  label: { flexDirection: 'row', alignItems: 'center', gap: t.space.sm },
  name: { flex: 1, minWidth: 0 },
});
