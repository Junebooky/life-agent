import { useState } from 'react';
import { AppText, Card, Field, GlassButton, Header, Screen } from '@life/design-system';
export default function Playbook() {
  const [rules,setRules]=useState(['사이즈보다 실측을 비교한다.','영양성분은 100g 기준으로 비교한다.','가격보다 실제 사용 가치를 고려한다.']);
  const [draft,setDraft]=useState('');
  return <Screen><Header eyebrow="Personal knowledge" title="My playbook." subtitle="좋은 선택은 좋은 기준에서 시작해요."/><Card><Field accessibilityLabel="새 판단 기준" placeholder="나만의 판단 기준" value={draft} onChangeText={setDraft}/><GlassButton label="새 기준 추가" disabled={!draft.trim()} onPress={()=>{setRules(old=>[...old,draft.trim()]);setDraft('')}}/><AppText variant="caption" muted>세션 내 시연용 기록입니다.</AppText></Card>{rules.map((rule,i)=><Card key={i}><AppText variant="caption" muted>{String(i+1).padStart(2,'0')} / MY RULE</AppText><AppText variant="title">{rule}</AppText><GlassButton label="삭제" onPress={()=>setRules(old=>old.filter((_,j)=>i!==j))}/></Card>)}</Screen>;
}
