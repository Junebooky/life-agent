import { useState } from 'react';
import { router } from 'expo-router';
import { AppText, Card, Field, GlassButton, Header, IntelligenceOrb, Row, Screen } from '@life/design-system';
export default function Agent() {
  const [query,setQuery]=useState('');
  const go=()=>{const p=/요거트|단백질|영양|식품/.test(query)?'food':/컬러|색상|색깔/.test(query)?'color':/옷|핏|사이즈|티셔츠/.test(query)?'fit':'shop';router.push({pathname:'/studios/[kind]',params:{kind:p}})};
  return <Screen><Header eyebrow="Life intelligence" title="Ask anything." subtitle="당신의 기준에서 시작하는 모든 질문."/><Card><IntelligenceOrb/><AppText variant="title" center>Good choices begin here.</AppText><Field accessibilityLabel="질문" placeholder="이 티셔츠가 나에게 잘 맞을까?" value={query} onChangeText={setQuery} multiline/><GlassButton label="예시 분석 열기" disabled={!query.trim()} onPress={go}/><AppText variant="caption" muted>키워드 기반 시연입니다. 실제 AI 호출은 없습니다.</AppText></Card><Row title="사이즈 비교" subtitle="가상 실측 데이터" onPress={()=>router.push('/studios/fit')}/><Row title="영양 비교" subtitle="100g 기준" onPress={()=>router.push('/studios/food')}/></Screen>;
}
