import React from 'react';
import {View,Switch} from 'react-native';
import {AppText,Card,InsightCard,tokens} from '@life/design-system';
import {useLifeSession} from '../../src/LifeSession';
import {DetailScreen} from '../../src/DetailScreen';
export default function Rules(){
 const {rules,toggleRule}=useLifeSession();
 return <DetailScreen eyebrow="Personal decision engine" title="My rules. My life." subtitle="나의 기준을 직접 선택하세요."><Card><AppText variant="heading">{rules.filter(r=>r.enabled).length}개의 활성 규칙</AppText><AppText muted>현재 세션의 명시적인 사용자 선택입니다. AI가 자동으로 승인하지 않습니다.</AppText></Card>{rules.map(r=><Card key={r.id}><View style={{flexDirection:'row',alignItems:'center',gap:tokens.space.md}}><View style={{flex:1,gap:tokens.space.xs}}><AppText variant="title">{r.title}</AppText><AppText variant="caption" muted>{r.detail}</AppText></View><Switch accessibilityLabel={r.title} value={r.enabled} onValueChange={()=>toggleRule(r.id)} trackColor={{false:tokens.color.silver,true:tokens.color.sage}} thumbColor={tokens.color.paper}/></View></Card>)}<InsightCard title="You decide." body="착용감 규칙은 Decision Studio 예시 후보 필터에 실제 적용됩니다. 나머지 규칙은 향후 연결 대상으로 표시합니다."/></DetailScreen>;
}
