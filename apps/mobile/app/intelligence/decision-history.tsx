import { router } from 'expo-router';
import { AppText, InsightCard, Row, SectionHeading } from '@life/design-system';
import { PurchaseComparison } from '../../src/PurchaseComparison';
import { PurchaseRecordCard } from '../../src/PurchaseRecordCard';
import { DecisionRecordCard } from '../../src/DecisionRecordCard';
import { DetailScreen } from '../../src/DetailScreen';
import { useLifeSession } from '../../src/LifeSession';

export default function DecisionHistory() {
  const { decisions, removeDecision, purchases, removePurchase } = useLifeSession();
  return (
    <DetailScreen eyebrow="Decision history" title="선택 기록" subtitle="비교 결과와 선택할 때 적용한 기준을 다시 보세요.">
      <AppText variant="caption" muted>직접 남긴 구매 판단과 가상 후보 비교 기록입니다. 현재 세션에만 남아요.</AppText>
      {purchases.length>=2&&<PurchaseComparison key={purchases.map(p=>p.id).join(',')} records={purchases}/>}
      {purchases.length===1&&<Row title="두 번째 상품 추가" subtitle="같은 횟수로 사용할 때의 비용을 비교해 보세요." onPress={()=>router.push('/studios/shop')}/>}
      <SectionHeading title="구매 판단" detail={purchases.length+'개'}/>
      {purchases.length?purchases.map(record=><PurchaseRecordCard key={record.id} record={record} onRemove={()=>removePurchase(record.id)}/>):<AppText muted>아직 구매 판단이 없습니다.</AppText>}
      {purchases.length!==1&&<Row title="구매 가치 분석" subtitle="예상 사용 비용과 나의 판단" onPress={()=>router.push('/studios/shop')}/>}
      {decisions.length ? (
        <>
          <SectionHeading title="기록한 선택" detail={decisions.length + '개 · 최근 기록부터'}/>
          {decisions.map(record => <DecisionRecordCard key={record.id} record={record} onRemove={() => removeDecision(record.id)}/>)}
        </>
      ) : <InsightCard title="아직 가상 후보 비교 기록이 없어요." body="Decision Studio에서 비교 결과를 기록하면 여기에 표시돼요."/>}
      <Row title="Decision Studio 열기" subtitle="중요한 기준으로 가상 후보 비교" onPress={() => router.push('/intelligence/decision')}/>
    </DetailScreen>
  );
}
