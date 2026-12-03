import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { AppText, Card, ComparisonStage, GlassButton, Header, InsightCard, MetricCard, Screen, SegmentedControl, StudioArt, tokens as t } from '@life/design-system';
import { measurementDelta, per100, proteinPer1000Won } from '@life/domain';
const sizes={S:[46,52,67,22],M:[48,55,70,23],L:[50,58,73,24],XL:[52,61,75,25]};
const base=[48,55,69,23];
const palette=[{label:'Ivory',value:'#E8E1D2'},{label:'Sage',value:'#8D9A86'},{label:'Rose',value:'#B98B95'},{label:'Navy',value:'#303943'}];
const foods=[{name:'요거트 A',g:100,p:11,s:2,w:3200},{name:'요거트 B',g:150,p:12,s:4.5,w:2700},{name:'요거트 C',g:400,p:36,s:10,w:6500}];
function silhouette(v:number[]){const a=v[0],b=v[1],h=v[2]*1.9,s=v[3];return 'M-20 0L'+(-a)+' 8L'+(-a-s-12)+' 52L'+(-b-10)+' 73L'+(-b)+' 61V'+h+'H'+b+'V61L'+(b+10)+' 73L'+(a+s+12)+' 52L'+a+' 8L20 0Q0 23-20 0Z'}
export default function Studio(){
  const {kind}=useLocalSearchParams<{kind:string}>();
  const [size,setSize]=useState<keyof typeof sizes>('M');
  const [color,setColor]=useState(palette[0].value);
  const [metric,setMetric]=useState('protein');
  const [saved,setSaved]=useState(false);
  const v=sizes[size],delta=measurementDelta(base,v);
  const score=(f:typeof foods[number])=>metric==='value'?proteinPer1000Won(f.p,f.w):metric==='sugar'?per100(f.s,f.g):per100(f.p,f.g);
  const ranked=[...foods].sort((a,b)=>metric==='sugar'?score(a)-score(b):score(b)-score(a));
  return <Screen bottom={48}><GlassButton label="돌아가기" onPress={()=>router.canGoBack()?router.back():router.replace('/home')}/>
  {kind==='fit'?<><Header eyebrow="Fit studio" title="Find your fit." subtitle="가장 마음에 들었던 핏을 기준으로."/><ComparisonStage><Svg width="100%" height={200} viewBox="-100 -12 200 175"><Path d={silhouette(base)} fill="#EEEEF2" stroke="#9999A5" strokeDasharray="4 4"/><Path d={silhouette(v)} fill="#C2B7D2" fillOpacity=".35" stroke="#777786"/></Svg><AppText variant="caption" muted>점선: 기준 의류 · 실선: 후보 의류</AppText></ComparisonStage><SegmentedControl items={Object.keys(sizes).map(k=>({label:k,value:k}))} value={size} onChange={k=>setSize(k as keyof typeof sizes)}/>{[0,2].map(start=><View key={start} style={{flexDirection:'row',gap:t.space.sm}}>{[start,start+1].map(i=><MetricCard key={i} label={['어깨','가슴 단면','총장','소매'][i]} value={String(v[i])} unit="cm" detail={'기준 대비 '+(delta[i]>0?'+':'')+delta[i]+'cm'}/>)}</View>)}<InsightCard title="실측으로 비교한 차이." body="가상 치수 기반 도식입니다. 실제 착용 핏을 예측하지 않습니다."/></>:
  kind==='color'?<><Header eyebrow="Color studio" title="Color. Reimagined." subtitle="같은 당신, 새로운 컬러."/><ComparisonStage><Svg width="100%" height={230} viewBox="0 0 240 230"><Rect width="240" height="230" rx="20" fill="#F2F2F5"/><Path d="M101 95V131Q120 151 139 131V95" fill="#D5AD95"/><Path d="M85 54Q120 12 155 54V93Q120 139 85 93Z" fill="#E4C1AA"/><Path d="M85 70Q64 20 120 19Q171 19 155 70L143 45Q116 52 105 42L90 63Z" fill="#443C39"/><Path d="M101 128L65 140 33 186 67 210 77 191V230H163V191L173 210 207 186 175 140 139 128Q120 150 101 128Z" fill={color}/></Svg><AppText variant="caption" muted>가상 인물 · 고정 배경</AppText></ComparisonStage><SegmentedControl items={palette} value={color} onChange={c=>{setColor(c);setSaved(false)}}/><GlassButton label={saved?'선호 컬러 선택됨':'이 컬러 선택'} onPress={()=>setSaved(true)}/><AppText variant="caption" muted>현재 화면의 선택 상태만 저장됩니다. 실제 퍼스널컬러 진단은 아닙니다.</AppText></>:
  kind==='food'?<><Header eyebrow="Nutrition studio" title="Better by choice." subtitle="같은 기준으로 더 좋은 영양을."/><Card><StudioArt kind="food"/><AppText variant="caption" muted>{metric==='value'?'1,000원당 단백질':metric==='sugar'?'100g당 당류':'100g당 단백질'}</AppText><AppText variant="display">{score(ranked[0]).toFixed(1)} g</AppText></Card><SegmentedControl items={[{label:'고단백',value:'protein'},{label:'가성비',value:'value'},{label:'저당',value:'sugar'}]} value={metric} onChange={setMetric}/>{ranked.map(f=><Card key={f.name}><AppText variant="title">{f.name} · {score(f).toFixed(1)}g</AppText><View style={{height:7,borderRadius:t.radius.pill,backgroundColor:t.color.silver}}><View style={{height:7,borderRadius:t.radius.pill,backgroundColor:t.color.aura,width:(score(f)/Math.max(...ranked.map(score))*100)+'%' as `${number}%`}}/></View><AppText variant="caption" muted>{f.g}g · {f.w.toLocaleString()}원</AppText></Card>)}<AppText variant="caption" muted>가상 상품을 실제 계산식으로 비교한 예시입니다.</AppText></>:
  <><Header eyebrow="Smart shopping" title="Before you buy." subtitle="나의 기준으로 구매하기."/><Card><StudioArt kind="shop"/><AppText variant="title">구매 후보 비교</AppText><AppText muted>상품 URL 수집과 실제 분석은 아직 연결하지 않았습니다.</AppText><GlassButton label="실측 비교 체험" onPress={()=>router.push('/studios/fit')}/></Card></>}
  </Screen>;
}
