import { useState } from 'react';
import FitExperience from '../../src/FitExperience';
import { NutritionCompare } from '../../src/NutritionCompare';
import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { AppText, BackButton, Card, ComparisonStage, GlassButton, Header, InsightCard, MetricCard, Screen, SegmentedControl, StudioArt, LivingNumber, AnimatedBar, tokens as t } from '@life/design-system';
import { fitCategories, per100, proteinPer1000Won, type FitCategory } from '@life/domain';
const palette=[{label:'Ivory',value:'#E8E1D2'},{label:'Sage',value:'#8D9A86'},{label:'Rose',value:'#B98B95'},{label:'Navy',value:'#303943'}];
const foods=[{name:'요거트 A',g:100,p:11,s:2,w:3200},{name:'요거트 B',g:150,p:12,s:4.5,w:2700},{name:'요거트 C',g:400,p:36,s:10,w:6500}];
export default function Studio(){
  const {kind,captureId,tab,category}=useLocalSearchParams<{kind:string;captureId?:string;tab?:string;category?:string}>();
  const [color,setColor]=useState(palette[0].value);
  const [metric,setMetric]=useState('protein');
  const [nutritionMode,setNutritionMode]=useState('demo');
  const [saved,setSaved]=useState(false);
  const score=(f:typeof foods[number])=>metric==='value'?proteinPer1000Won(f.p,f.w):metric==='sugar'?per100(f.s,f.g):per100(f.p,f.g);
  const ranked=[...foods].sort((a,b)=>metric==='sugar'?score(a)-score(b):score(b)-score(a));
  if(kind==='fit') {
    const initialCategory = !captureId && typeof category === 'string' && Object.hasOwn(fitCategories, category) ? category as FitCategory : 'tee';
    const initialMode = tab==='experience'?'memory':tab==='reference'||tab==='product'?tab:'compare';
    return <FitExperience key={captureId??initialCategory+':'+initialMode} captureId={captureId} initialCategory={initialCategory} initialMode={initialMode}/>;
  }
  return <Screen bottom={48}><BackButton onPress={()=>router.canGoBack()?router.back():router.replace('/home')}/>
  {kind==='color'?<><Header eyebrow="Color studio" title="Color. Reimagined." subtitle="같은 당신, 새로운 컬러."/><ComparisonStage><Svg width="100%" height={230} viewBox="0 0 240 230"><Rect width="240" height="230" rx="20" fill="#F2F2F5"/><Path d="M101 95V131Q120 151 139 131V95" fill="#D5AD95"/><Path d="M85 54Q120 12 155 54V93Q120 139 85 93Z" fill="#E4C1AA"/><Path d="M85 70Q64 20 120 19Q171 19 155 70L143 45Q116 52 105 42L90 63Z" fill="#443C39"/><Path d="M101 128L65 140 33 186 67 210 77 191V230H163V191L173 210 207 186 175 140 139 128Q120 150 101 128Z" fill={color}/></Svg><AppText variant="caption" muted>가상 인물 · 고정 배경</AppText></ComparisonStage><SegmentedControl items={palette} value={color} onChange={c=>{setColor(c);setSaved(false)}}/><GlassButton label={saved?'선호 컬러 선택됨':'이 컬러 선택'} onPress={()=>setSaved(true)}/><AppText variant="caption" muted>현재 화면의 선택 상태만 저장됩니다. 실제 퍼스널컬러 진단은 아닙니다.</AppText></>:
  kind==='food'?<><Header eyebrow="Nutrition studio" title="Better by choice." subtitle="같은 기준으로 더 좋은 영양을."/><SegmentedControl items={[{label:'비교 예시',value:'demo'},{label:'직접 입력',value:'user'}]} value={nutritionMode} onChange={setNutritionMode}/>{nutritionMode==='user' ? <NutritionCompare/> : <><Card><StudioArt kind="food"/><AppText variant="caption" muted>{metric==='value'?'1,000원당 단백질':metric==='sugar'?'100g당 당류':'100g당 단백질'}</AppText><LivingNumber value={score(ranked[0])} decimals={1} unit="g"/></Card><SegmentedControl items={[{label:'고단백',value:'protein'},{label:'가성비',value:'value'},{label:'저당',value:'sugar'}]} value={metric} onChange={setMetric}/>{ranked.map(f=><Card key={f.name}><AppText variant="title">{f.name} · {score(f).toFixed(1)}g</AppText><AnimatedBar fraction={score(f)/Math.max(...ranked.map(score))} label={f.name+' 비교 수치'}/><AppText variant="caption" muted>{f.g}g · {f.w.toLocaleString()}원</AppText></Card>)}<AppText variant="caption" muted>가상 상품을 실제 계산식으로 비교한 예시입니다.</AppText></>}</>:
  <><Header eyebrow="Smart shopping" title="Before you buy." subtitle="나의 기준으로 구매하기."/><Card><StudioArt kind="shop"/><AppText variant="title">구매 후보 비교</AppText><AppText muted>상품 링크와 사이즈표를 직접 입력하고 기준 의류 실측으로 비교하세요. 자동 추출은 아직 지원하지 않습니다.</AppText><GlassButton label="상품 사이즈 비교" onPress={()=>router.push('/studios/fit')}/></Card></>}
  </Screen>;
}
