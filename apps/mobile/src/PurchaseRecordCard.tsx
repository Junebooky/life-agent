import {useState} from 'react';
import {AppText,Card} from '@life/design-system';
import {fitCategories} from '@life/domain';
import {InlineDeleteAction} from './InlineDeleteAction';
import {purchaseIntents,type PurchaseRecord} from './PurchaseRecord';
export function PurchaseRecordCard({record,onRemove}:{record:PurchaseRecord;onRemove:()=>void}){
 const [confirm,setConfirm]=useState(false);
 return <Card><AppText variant="caption" muted>구매 판단 · {purchaseIntents.find(i=>i.value===record.intent)?.label}</AppText><AppText variant="title">{record.name}</AppText>
 <AppText>예상 1회 사용 비용 {Math.round(record.result.costPerUse).toLocaleString()}원</AppText><AppText muted>가격 {record.input.price.toLocaleString()}원 · 예상 {record.input.uses}회 · 유지비 {(record.input.maintenance??0).toLocaleString()}원</AppText>
 {record.result.remainingBudget!==null&&<AppText muted>구매 후 예산 {record.result.remainingBudget.toLocaleString()}원</AppText>}
 <AppText variant="caption" muted>유사 보유품 직접 입력 {record.result.similarCount}개 · 기록 당시 예상값</AppText>
 {record.fit&&<><AppText variant="caption" muted>기준 의류 {record.fit.reference} · 후보 {record.fit.product} {record.fit.size}</AppText><AppText muted>{fitCategories[record.fit.category].fields.map((l,i)=>l+' '+(record.fit!.delta[i]>0?'+':'')+record.fit!.delta[i]+'cm').join(' · ')}</AppText></>}
 <InlineDeleteAction item={record.name} confirming={confirm} question="이 구매 판단 기록을 지울까요?" onToggle={()=>setConfirm(v=>!v)} onDelete={onRemove}/>
 </Card>;
}
