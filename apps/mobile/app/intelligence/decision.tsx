import React,{useState} from 'react';
import {View} from 'react-native';
import {AppText,Card,GlassButton,SegmentedControl,AnimatedBar,LivingNumber,InsightCard,Row,tokens as t} from '@life/design-system';
import {rankCandidates} from '@life/domain';
import {router} from 'expo-router';
import {DetailScreen} from '../../src/DetailScreen';
import {useLifeSession} from '../../src/LifeSession';
const candidates=[{id:'A',scores:[90,65,78,75]},{id:'B',scores:[60,97,85,92]},{id:'C',scores:[80,78,98,70]}];
const dimensions=['가격 만족도','착용감','디자인','활용도'];
const levels=[0,25,50,75,100].map(v=>({label:String(v),value:String(v)}));
export default function Decision(){
 const {rules,saveDecision,decisions,removeDecision}=useLifeSession();
 const [weights,setWeights]=useState([25,100,75,75]);
 const fitRule=rules.some(r=>r.id==='fit'&&r.enabled);
 const ranked=rankCandidates(candidates.filter(c=>!fitRule||c.scores[1]>=80),weights);
 const best=ranked[0];
 const already=best&&decisions.some(d=>d.candidate===best.id&&d.fitRule===fitRule&&d.weights.every((w,i)=>w===weights[i]));
 return <DetailScreen eyebrow="Decision studio" title="What matters to you?" subtitle="나의 중요도에 따라 달라지는 선택.">
 <Card><AppText variant="caption" muted>EXAMPLE · 가상의 운동화 평가</AppText>{dimensions.map((label,i)=><View key={label} style={{gap:t.space.xs}}><AppText>{label}</AppText><SegmentedControl items={levels} value={String(weights[i])} onChange={v=>setWeights(old=>old.map((w,j)=>i===j?Number(v):w))}/></View>)}<AppText variant="caption" muted>0은 제외, 100은 매우 중요. 점수는 가중 평균으로 계산합니다.</AppText></Card>
 <Row title="My Rules" subtitle={fitRule?'착용감 80점 미만 제외 적용 중':'착용감 필터 꺼짐'} onPress={()=>router.push('/intelligence/rules')}/>
 {best?<><Card><AppText variant="caption" muted>YOUR PERSONAL MATCH · 가상 평가</AppText><AppText variant="heading">후보 {best.id}</AppText><LivingNumber value={best.score} decimals={1} unit="점"/><GlassButton label={already?'선택 기록에 저장됨':'이 선택 기록하기'} disabled={!!already} onPress={()=>saveDecision(best.id,best.score,weights,fitRule)}/></Card>{ranked.map((c,i)=><Card key={c.id}><AppText variant="title">{i+1}. 후보 {c.id} · {c.score.toFixed(1)}점</AppText><AnimatedBar fraction={c.score/100} label={'후보 '+c.id}/><AppText variant="caption" muted>{dimensions.map((d,j)=>d+' '+candidates.find(x=>x.id===c.id)!.scores[j]).join(' · ')}</AppText></Card>)}</>:<InsightCard title="Choose what matters." body="한 가지 이상의 중요도를 0보다 크게 설정하세요."/>}
 <AppText variant="heading">Decision history.</AppText>{decisions.length===0?<InsightCard title="아직 기록이 없어요." body="선택을 기록하면 My Universe에서도 확인할 수 있어요."/>:decisions.map(d=><Card key={d.id}><AppText>후보 {d.candidate} · {d.score.toFixed(1)}점</AppText><AppText variant="caption" muted>중요도 {d.weights.join(' / ')} · 필터 {d.fitRule?'켜짐':'꺼짐'}</AppText><GlassButton label="기록 삭제" onPress={()=>removeDecision(d.id)}/></Card>)}</DetailScreen>;
}
