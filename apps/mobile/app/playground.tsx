import { useState } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';
import { AppText, Card, Field, GlassButton, Header, IntelligenceOrb, MetricCard, InsightCard, Screen, SegmentedControl, tokens } from '@life/design-system';
export default function Playground(){
  const [choice,setChoice]=useState('a'),[text,setText]=useState(''),[count,setCount]=useState(0);
  return <Screen bottom={48}><GlassButton label="돌아가기" onPress={()=>router.canGoBack()?router.back():router.replace('/my')}/><Header eyebrow="Developer studio" title="Component playground." subtitle="하나의 디자인 시스템으로 모든 화면을."/><Card><AppText variant="caption" muted>COLOR TOKENS</AppText><View style={{flexDirection:'row',gap:tokens.space.sm}}>{[tokens.color.paper,tokens.color.canvas,tokens.color.silver,tokens.color.aura,tokens.color.ink].map(c=><View key={c} style={{flex:1,height:40,borderRadius:tokens.radius.md,backgroundColor:c}}/>)}</View><IntelligenceOrb/><GlassButton label={'Glass press · '+count} onPress={()=>setCount(n=>n+1)}/><GlassButton label="Disabled" disabled onPress={()=>{}}/><Field accessibilityLabel="입력 예시" placeholder="공통 입력창" value={text} onChangeText={setText}/><SegmentedControl items={[{label:'Option A',value:'a'},{label:'Option B',value:'b'}]} value={choice} onChange={setChoice}/></Card><View style={{flexDirection:'row',gap:tokens.space.sm}}><MetricCard label="단백질 / 100g" value="11.0" unit="g"/><MetricCard label="가슴 단면" value="55" unit="cm"/></View><InsightCard title="Beautifully consistent." body="공통 컴포넌트에서 모든 시각 규칙을 관리합니다."/></Screen>;
}
