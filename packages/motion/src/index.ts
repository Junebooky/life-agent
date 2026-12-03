import { useEffect } from 'react';
import { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
export function useAmbientMotion(duration = 2400) {
  const reduced = useReducedMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = 0;
    if (!reduced) y.value = withRepeat(withTiming(-8, { duration, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => { cancelAnimation(y); };
  }, [duration, reduced, y]);
  return useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
}
export function usePressMotion(duration = 150) {
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return { style, onPressIn: () => { if (!reduced) scale.value = withTiming(0.97, { duration }); }, onPressOut: () => { scale.value = withTiming(1, { duration }); } };
}
