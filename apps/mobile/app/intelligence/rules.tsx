import React from 'react';
import {StyleSheet,Switch,View} from 'react-native';
import {AppText,Card,SectionHeading,tokens as t} from '@life/design-system';
import {useLifeSession} from '../../src/LifeSession';
import {DetailScreen} from '../../src/DetailScreen';

const demoFilterName='착용감 80점 미만 후보 제외';

export default function Rules(){
 const {fitRule,setFitRule}=useLifeSession();

 return <DetailScreen eyebrow="Personal decision engine" title="My rules. My life." subtitle="가상 평가에 쓰는 필터와 비교할 때 참고할 기준이에요.">
  <SectionHeading title="가상 운동화 평가 필터" detail="Decision Studio에서만 적용돼요."/>
  <Card>
   <View style={s.filter}>
    <View style={s.label}>
     <AppText variant="title">{demoFilterName}</AppText>
     <AppText variant="caption" muted>이 세션에서만 유지돼요.</AppText>
    </View>
    <Switch accessibilityLabel={demoFilterName} value={fitRule} onValueChange={setFitRule} trackColor={{false:t.color.silver,true:t.color.sage}} thumbColor={t.color.paper}/>
   </View>
  </Card>
  <SectionHeading title="비교할 때 참고할 기준" detail="참고용 안내이며 후보를 자동으로 제외하지 않아요."/>
  <Card>
   <View style={s.label}><AppText variant="caption" muted>Fit Studio</AppText><AppText>의류는 실측을 먼저 확인해요.</AppText></View>
   <View style={s.guide}><AppText variant="caption" muted>Nutrition Studio</AppText><AppText>영양성분은 100g 기준으로 비교해요.</AppText></View>
  </Card>
 </DetailScreen>;
}

const s=StyleSheet.create({
 filter:{flexDirection:'row',alignItems:'center',gap:t.space.md},
 label:{flexShrink:1,gap:t.space.xs},
 guide:{gap:t.space.xs,borderTopWidth:1,borderTopColor:t.color.silver,paddingTop:t.space.sm},
});
