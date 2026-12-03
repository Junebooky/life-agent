import React,{useState} from 'react';
import {router} from 'expo-router';
import {AppText,Card,Field,GlassButton,SegmentedControl,InsightCard} from '@life/design-system';
import {useLifeSession,type Capture} from '../../src/LifeSession';
import {DetailScreen} from '../../src/DetailScreen';
export default function Inbox(){
 const {captures,addCapture,removeCapture,addNote,notes}=useLifeSession();
 const [kind,setKind]=useState<Capture['kind']>('link'),[draft,setDraft]=useState(''),[error,setError]=useState('');
 function add(){const v=draft.trim();if(!v)return;if(kind==='link'){try{const u=new URL(v);if(!['https:','http:'].includes(u.protocol)||!u.hostname||u.username||u.password)throw Error();}catch{setError('http 또는 https 형식의 링크를 입력해주세요.');return;}}addCapture(kind,v);setDraft('');setError('');}
 return <DetailScreen eyebrow="Life inbox" title="Capture anything." subtitle="좋은 발견을 놓치지 않도록.">
 <Card><SegmentedControl items={[{label:'링크',value:'link'},{label:'생활 메모',value:'note'}]} value={kind} onChange={v=>{setKind(v as Capture['kind']);setError('')}}/><Field accessibilityLabel={kind==='link'?'링크':'생활 메모'} placeholder={kind==='link'?'https://...':'발견한 생활 노하우'} value={draft} onChangeText={v=>{setDraft(v);setError('')}} multiline maxLength={2000} autoCapitalize="none"/>{error!==''&&<AppText muted>{error}</AppText>}<GlassButton label="Inbox에 담기" onPress={add} disabled={!draft.trim()}/><AppText variant="caption" muted>현재 세션에만 저장되며, 링크 접속·AI 추출·사진 처리는 하지 않습니다.</AppText></Card>
 <AppText variant="heading">Your discoveries. · {captures.length}</AppText>{captures.length===0?<InsightCard title="Nothing here, yet." body="첫 번째 발견을 저장하세요."/>:captures.map(c=><Card key={c.id}><AppText variant="caption" muted>{c.kind==='link'?'LINK':'NOTE'}</AppText><AppText>{c.content}</AppText>{c.kind==='link'&&<GlassButton label="의류 사이즈 비교로 보내기" onPress={()=>router.push({pathname:'/studios/[kind]',params:{kind:'fit',captureId:String(c.id)}})}/>}{c.kind==='note'&&<GlassButton label={notes.some(n=>n.text===c.content)?'Playbook에 담김':'Playbook에 담기'} disabled={notes.some(n=>n.text===c.content)} onPress={()=>addNote(c.content)}/>}<GlassButton label="삭제" onPress={()=>removeCapture(c.id)}/></Card>)}
 </DetailScreen>;
}
