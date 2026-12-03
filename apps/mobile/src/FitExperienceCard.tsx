import { AppText, Card, tokens as t } from '@life/design-system';
import { fitCategories } from '@life/domain';
import { StyleSheet, View } from 'react-native';
import type { ReactNode } from 'react';
import type { FitExperienceRecord } from './FitSession';

export function FitExperienceCard({ record, actions }: { record: FitExperienceRecord; actions?: ReactNode }) {
  const category = fitCategories[record.category];
  const measurements = category.fields.map((label, i) =>
    label + ' ' + Number(record.measurements[i].toFixed(2)) + 'cm',
  );
  return (
    <View testID="fit-experience-card">
      <Card style={s.card}>
        <View style={s.titleGroup}>
          <AppText variant="caption" muted>{category.label}</AppText>
          <AppText heading variant="title">{record.product} · {record.size}</AppText>
        </View>
        <View style={s.details}>
          <AppText>만족도 {record.rating}/5</AppText>
          {record.note ? <AppText>{record.note}</AppText> : null}
          <View style={s.measurements}>
            {measurements.map((value, i) => <AppText key={category.fields[i]} variant="caption" muted numeric style={s.measure}>{value}</AppText>)}
          </View>
        </View>
        {actions ? <View style={s.actions}>{actions}</View> : null}
      </Card>
    </View>
  );
}

const s = StyleSheet.create({
  card: {gap:t.space.lg},
  titleGroup: {gap:t.space.xs},
  details: {gap:t.space.sm},
  measurements: {flexDirection:'row',flexWrap:'wrap',columnGap:t.space.md,rowGap:t.space.xs},
  measure: {flexBasis:'46%',flexGrow:1,minWidth:0},
  actions: {gap:t.space.xs},
});
