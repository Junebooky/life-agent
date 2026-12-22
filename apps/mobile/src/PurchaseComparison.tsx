import {useState} from 'react';
import {View} from 'react-native';
import {AppText, Card, GlassSlider, Row, SegmentedControl, tokens} from '@life/design-system';
import {comparePurchases} from '@life/domain';
import type {PurchaseRecord} from './PurchaseRecord';

const modes = [
  {label:'기록한 횟수', value:'original'},
  {label:'같은 횟수', value:'common'},
];
const won = (value:number) => value.toLocaleString('ko-KR', {maximumFractionDigits:2})+'원';
const description = (r:PurchaseRecord) =>
  '총 '+won(r.result.totalCost)+' · 예상 '+r.input.uses+'회'+(r.fit?' · '+r.fit.size:'');

export function PurchaseComparison({records}:{records:PurchaseRecord[]}) {
  const [left,setLeft]=useState(records[0]?.id);
  const [right,setRight]=useState(records[1]?.id);
  const [changing,setChanging]=useState<number|null>(null);
  const [mode,setMode]=useState('original');
  const [uses,setUses]=useState(40);
  const a=records.find(r=>r.id===left);
  const b=records.find(r=>r.id===right);
  if (!a || !b) return null;

  const common=mode==='common';
  const {first,second,difference}=comparePurchases(a.input,b.input,common?uses:null);
  const gap=Math.abs(difference);
  const summary=gap===0?'두 상품의 1회 비용이 같아요.':
    gap<1?'두 상품의 1회 비용 차이는 1원 미만이에요.':
    (difference<0?'A':'B')+'가 1회당 약 '+won(gap)+' 더 저렴해요.';

  return <Card tone="frosted">
    <AppText variant="title">한 번 쓸 때 얼마일까요?</AppText>
    <SegmentedControl items={modes} value={mode} onChange={setMode}/>
    {common&&<>
      <AppText>두 상품 모두 {uses}회 사용</AppText>
      <GlassSlider label="두 상품의 예상 사용 횟수" min={5} max={150} step={5} unit="회" value={uses} onChange={setUses}/>
    </>}
    {[a,b].map((record,index)=>{
      const label=index===0?'A':'B';
      const value=index===0?first:second;
      const title=label+' · '+record.name;
      const detail='총 '+won(value.totalCost)+' ÷ '+(common?uses:record.input.uses)+'회';
      return <View key={label} style={{gap:tokens.space.xs}}>
        {records.length>2?
          <Row title={title} subtitle={changing===index?'선택 닫기':label+' 상품 변경'} onPress={()=>setChanging(changing===index?null:index)}/>
          :<AppText>{title}</AppText>}
        {changing===index&&records.filter(r=>r!==a&&r!==b).map(r=>
          <Row key={r.id} title={r.name} subtitle={description(r)} onPress={()=>{
            if(index===0)setLeft(r.id);
            else setRight(r.id);
            setChanging(null);
          }}/>
        )}
        <AppText variant="heading">{won(value.costPerUse)}</AppText>
        <AppText variant="caption" muted>{detail}{record.fit?' · '+record.fit.size:''}</AppText>
      </View>;
    })}
    <View aria-live="polite" accessibilityLiveRegion="polite"><AppText>{summary}</AppText></View>
    <AppText variant="caption" muted>총비용은 상품 가격과 예상 유지비를 더한 값이에요. 여기서 횟수를 바꿔도 원래 기록은 유지돼요.</AppText>
  </Card>;
}
