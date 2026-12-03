import { useEffect } from 'react';
import { cancelAnimation, Easing, useAnimatedStyle, ReduceMotion, useSharedValue, withRepeat, withTiming, withSpring } from 'react-native-reanimated';
import { useSystemReducedMotion } from './preference';
export { MotionPreferenceProvider, useSystemReducedMotion } from './preference';
// All animations below are gated by the live preference rather than Reanimated's startup snapshot.
export function useAmbientMotion(duration = 2400, active = true) {
  const reduced = useSystemReducedMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = 0;
    if (!reduced && active) y.value = withRepeat(withTiming(-8, { duration, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.Never }), -1, true, undefined, ReduceMotion.Never);
    return () => { cancelAnimation(y); };
  }, [duration, reduced, y, active]);
  return useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
}
export function usePressMotion(duration = 150, pressedScale = 0.97) {
  const reduced = useSystemReducedMotion();
  const scale = useSharedValue(1);
  useEffect(() => { if (reduced) { cancelAnimation(scale); scale.value = 1; } }, [reduced, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return { style, onPressIn: () => { if (!reduced) scale.value = withTiming(pressedScale, { duration, reduceMotion: ReduceMotion.Never }); }, onPressOut: () => { scale.value = reduced ? 1 : withSpring(1, { damping: 17, stiffness: 260, mass: .65, reduceMotion: ReduceMotion.Never }); } };
}

export function useSlideIndicator(target: number, duration = 350) {
  const reduced = useSystemReducedMotion();
  const x = useSharedValue(target);
  useEffect(() => { x.value = reduced ? target : withTiming(target, {duration, easing:Easing.out(Easing.cubic),reduceMotion:ReduceMotion.Never}); }, [target, reduced, duration, x]);
  return useAnimatedStyle(() => ({transform:[{translateX:x.value}]}));
}

// Presentation-only value transition: the final result always comes from the caller.
export function useCinematicValue(target: number, duration = 500, start = target) {
  const reduced = useSystemReducedMotion();
  const value = useSharedValue(reduced ? target : start);
  useEffect(() => {
    value.value = reduced ? target : withTiming(target, { duration, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.Never });
    return () => cancelAnimation(value);
  }, [target, reduced, duration, value]);
  return value;
}
