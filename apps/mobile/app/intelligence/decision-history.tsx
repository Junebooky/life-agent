import { router } from 'expo-router';
import { AppText, InsightCard, Row, SectionHeading } from '@life/design-system';
import { DecisionRecordCard } from '../../src/DecisionRecordCard';
import { DetailScreen } from '../../src/DetailScreen';
import { useLifeSession } from '../../src/LifeSession';

export default function DecisionHistory() {
  const { decisions, removeDecision } = useLifeSession();
  return (
    <DetailScreen eyebrow="Decision history" title="선택 기록" subtitle="비교 결과와 선택할 때 적용한 기준을 다시 보세요.">
      <AppText variant="caption" muted>가상 후보의 비교 결과예요. 기록은 현재 세션에만 남아요.</AppText>
      {decisions.length ? (
        <>
          <SectionHeading title="기록한 선택" detail={decisions.length + '개 · 최근 기록부터'}/>
          {decisions.map(record => <DecisionRecordCard key={record.id} record={record} onRemove={() => removeDecision(record.id)}/>)}
        </>
      ) : <InsightCard title="아직 선택 기록이 없어요." body="Decision Studio에서 비교 결과를 기록하면 여기에 표시돼요."/>}
      <Row title="Decision Studio 열기" subtitle="중요한 기준으로 가상 후보 비교" onPress={() => router.push('/intelligence/decision')}/>
    </DetailScreen>
  );
}
