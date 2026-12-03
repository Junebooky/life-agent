import {StyleSheet, View} from 'react-native';
import {AppText, CinematicPressable, tokens as t} from '@life/design-system';

function excerpt(text: string) {
  const chars = Array.from(text.trim().replace(/\s+/g, ' '));
  return chars.slice(0, 42).join('') + (chars.length > 42 ? '…' : '');
}

export function InlineDeleteAction({item, confirming, question, detail, onToggle, onDelete}: {
  item: string;
  confirming: boolean;
  question: string;
  detail?: string;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const label = excerpt(item);
  return <View style={styles.block}>
    {confirming && <View style={styles.message} aria-live="polite" accessibilityLiveRegion="polite">
      <AppText variant="caption" muted>{question}</AppText>
      {detail && <AppText variant="caption" muted>{detail}</AppText>}
    </View>}
    <View style={styles.actions}>
      <CinematicPressable style={styles.target} surfaceStyle={styles.action}
        accessibilityLabel={(confirming ? '취소: ' : '삭제: ') + label} onPress={onToggle}>
        <AppText variant="caption" center>{confirming ? '취소' : '삭제'}</AppText>
      </CinematicPressable>
      {confirming && <CinematicPressable style={styles.target} surfaceStyle={[styles.action, styles.confirm]}
        accessibilityLabel={'삭제 확인: ' + label} onPress={onDelete}>
        <AppText variant="caption" center>삭제 확인</AppText>
      </CinematicPressable>}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  block: {gap: t.space.sm},
  message: {gap: t.space.xs},
  actions: {flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: t.space.sm},
  target: {minWidth: 64, minHeight: 44},
  action: {justifyContent: 'center', paddingHorizontal: t.space.md, borderRadius: t.radius.pill, backgroundColor: t.color.canvas},
  confirm: {backgroundColor: t.color.selected},
});
