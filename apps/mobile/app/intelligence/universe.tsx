import React,{useState,useId} from 'react';
import {router} from 'expo-router';
import Svg,{Defs,RadialGradient,Stop,Circle,Ellipse,Line,Text as SvgText} from 'react-native-svg';
import {AppText,Card,SegmentedControl,Row,tokens as t} from '@life/design-system';
import {DetailScreen} from '../../src/DetailScreen';
import {useLifeSession} from '../../src/LifeSession';
const nodes=[{key:'capture',label:'수집',x:68,y:65,color:'#C8D5E0'},{key:'rule',label:'규칙',x:232,y:65,color:'#C8D5C3'},{key:'note',label:'지식',x:68,y:187,color:'#E1D1BB'},{key:'decision',label:'선택',x:232,y:187,color:'#D8C4D9'}] as const;
export default function Universe(){
 const {captures,fitRule,notes,decisions,purchases}=useLifeSession(),[selected,setSelected]=useState('capture');
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
 const counts={capture:captures.length,rule:fitRule?1:0,note:notes.length,decision:decisions.length+purchases.length};
 const detail={capture:['Life Inbox','수집한 링크 및 생활 메모','/intelligence/inbox'],rule:['My Rules','켜 둔 가상 후보 필터','/intelligence/rules'],note:['My Playbook','직접 저장한 생활 지식','/playbook'],decision:['선택 기록','기록한 선택','/intelligence/decision-history']} as const;
 const key=selected as keyof typeof detail;const item=detail[key];
 return <DetailScreen eyebrow="Personal universe" title="Uniquely yours." subtitle="나의 데이터가 연결되는 공간."><Card><Svg width="100%" height={252} viewBox="0 0 300 252"><Defs><RadialGradient id={id+'core'} cx="26%" cy="20%" r="85%"><Stop offset="0" stopColor="#FFFFFF"/><Stop offset=".48" stopColor="#DAD8E9"/><Stop offset="1" stopColor="#B9B6D1"/></RadialGradient>{nodes.map(n=><RadialGradient key={n.key} id={id+n.key} cx="25%" cy="20%" r="85%"><Stop offset="0" stopColor="#FFFFFF"/><Stop offset="1" stopColor={n.color}/></RadialGradient>)}</Defs><Ellipse cx="150" cy="126" rx="112" ry="91" stroke={t.color.silver} strokeWidth=".8" fill="none" strokeDasharray="3 5"/>{nodes.map(n=><React.Fragment key={n.key}><Line x1="150" y1="126" x2={n.x} y2={n.y} stroke={n.color} strokeWidth={selected===n.key?2:.8}/><Circle cx={n.x} cy={n.y} r={selected===n.key?27:23} fill={'url(#'+id+n.key+')'}/><SvgText x={n.x} y={n.y+5} fill={t.color.ink} fontSize="15" textAnchor="middle">{counts[n.key]}</SvgText><SvgText x={n.x} y={n.y+39} fontSize="11" fill={t.color.muted} textAnchor="middle">{n.label}</SvgText></React.Fragment>)}<Circle cx="150" cy="126" r="43" fill={'url(#'+id+'core)'}/><SvgText x="150" y="133" textAnchor="middle" fontSize="22" fontWeight="300" fill={t.color.ink}>Me.</SvgText></Svg><SegmentedControl items={nodes.map(n=>({label:n.label,value:n.key}))} value={selected} onChange={setSelected}/><AppText variant="heading">{counts[key]}개 · {item[0]}</AppText><AppText muted>{item[1]}</AppText></Card><Row title={item[0]} subtitle="자세히 보기" onPress={()=>router.push(item[2])}/><AppText variant="caption" muted>수집·지식·선택은 이 세션에 직접 남긴 기록이에요. 규칙은 가상 평가에서 직접 켠 필터만 세어요. 얼굴과 건강 데이터는 수집하지 않아요.</AppText></DetailScreen>;
}
