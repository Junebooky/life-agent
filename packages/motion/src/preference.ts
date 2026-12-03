import { createContext, createElement, useContext, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { useReducedMotion as useStartupReducedMotion } from 'react-native-reanimated';

const Preference = createContext<boolean | null>(null);
const query = '(prefers-reduced-motion: reduce)';

export function MotionPreferenceProvider({ children }: { children: ReactNode }) {
  const initial = useStartupReducedMotion();
  const [reduced, setReduced] = useState(initial);
  useEffect(() => {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined' || !window.matchMedia) return;
      const media = window.matchMedia(query);
      const update = () => setReduced(media.matches);
      media.addEventListener('change', update);
      update();
      return () => media.removeEventListener('change', update);
    }
    let active = true;
    let changed = false;
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', value => {
      changed = true;
      setReduced(value);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (active && !changed) setReduced(value);
    }).catch(() => {});
    return () => { active = false; sub.remove(); };
  }, []);
  return createElement(Preference.Provider, { value: reduced }, children);
}

export function useSystemReducedMotion() {
  const reduced = useContext(Preference);
  const fallback = useStartupReducedMotion();
  return reduced ?? fallback;
}
