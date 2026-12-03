import { AppText, Card, GlassButton } from '@life/design-system';
import type { Decision } from './LifeSession';

export const decisionDimensions = ['가격 만족도', '착용감', '디자인', '활용도'] as const;

export function DecisionRecordCard({ record, onRemove }: { record: Decision; onRemove: () => void }) {
  return (
    <Card>
      <AppText variant="caption" muted>가상 운동화 비교</AppText>
      <AppText variant="title">후보 {record.candidate} · {record.score.toFixed(1)}점</AppText>
      <AppText variant="caption" muted>{decisionDimensions.map((label, i) => label + ' ' + record.weights[i]).join(' · ')}</AppText>
      <AppText variant="caption" muted>착용감 필터 {record.fitRule ? '켜짐' : '꺼짐'}</AppText>
      <GlassButton label="기록 삭제" onPress={onRemove}/>
    </Card>
  );
}
