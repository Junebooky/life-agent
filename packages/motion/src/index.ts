import { useEffect } from 'react';
import { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming, withSpring } from 'react-native-reanimated';
export function useAmbientMotion(duration = 2400, active = true) {
  const reduced = useReducedMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = 0;
    if (!reduced && active) y.value = withRepeat(withTiming(-8, { duration, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => { cancelAnimation(y); };
  }, [duration, reduced, y, active]);
  return useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
}
export function usePressMotion(duration = 150) {
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return { style, onPressIn: () => { if (!reduced) scale.value = withTiming(0.97, { duration }); }, onPressOut: () => { scale.value = reduced ? 1 : withSpring(1, { damping: 17, stiffness: 260, mass: .65 }); } };
}

export function useSlideIndicator(target: number, duration = 350) {
  const reduced = useReducedMotion();
  const x = useSharedValue(target);
  useEffect(() => { x.value = reduced ? target : withTiming(target, {duration, easing:Easing.out(Easing.cubic)}); }, [target, reduced, duration, x]);
  return useAnimatedStyle(() => ({transform:[{translateX:x.value}]}));
}
