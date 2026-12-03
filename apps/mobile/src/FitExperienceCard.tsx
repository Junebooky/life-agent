import { AppText, Card } from '@life/design-system';
import { fitCategories } from '@life/domain';
import type { ReactNode } from 'react';
import type { FitExperienceRecord } from './FitSession';

export function FitExperienceCard({ record, actions }: { record: FitExperienceRecord; actions?: ReactNode }) {
  const category = fitCategories[record.category];
  const measurements = category.fields.map((label, i) =>
    label + ' ' + Number(record.measurements[i].toFixed(2)) + 'cm',
  ).join(' · ');
  return (
    <Card>
      <AppText variant="caption" muted>{category.label}</AppText>
      <AppText variant="title">{record.product} · {record.size}</AppText>
      <AppText>만족도 {record.rating}/5</AppText>
      {record.note ? <AppText muted>{record.note}</AppText> : null}
      <AppText variant="caption" muted>{measurements}</AppText>
      {actions}
    </Card>
  );
}
