import React,{useState} from 'react';
import {View} from 'react-native';
import {router} from 'expo-router';
import {AppText,Card,Field,GlassButton,SegmentedControl,InsightCard,Row} from '@life/design-system';
import {fitCategories, type FitCategory} from '@life/domain';
import {useLifeSession,type Capture} from '../../src/LifeSession';
import {InlineDeleteAction} from '../../src/InlineDeleteAction';
import {DetailScreen} from '../../src/DetailScreen';
export default function Inbox(){
 const {captures,addCapture,removeCapture,addNote,notes,fit}=useLifeSession();
 const [kind,setKind]=useState<Capture['kind']>('link'),[draft,setDraft]=useState(''),[error,setError]=useState('');
 const [pendingDelete,setPendingDelete]=useState<number|null>(null),[notice,setNotice]=useState('');
 function add(){const v=draft.trim();if(!v)return;if(kind==='link'){try{const u=new URL(v);if(!['https:','http:'].includes(u.protocol)||!u.hostname||u.username||u.password)throw Error();}catch{setError('http 또는 https 형식의 링크를 입력해주세요.');return;}}addCapture(kind,v);setNotice('');setDraft('');setError('');}
 return <DetailScreen eyebrow="Life inbox" title="Capture anything." subtitle="좋은 발견을 놓치지 않도록.">
 <Card><SegmentedControl items={[{label:'링크',value:'link'},{label:'생활 메모',value:'note'}]} value={kind} onChange={v=>{setKind(v as Capture['kind']);setError('')}}/><Field accessibilityLabel={kind==='link'?'링크':'생활 메모'} placeholder={kind==='link'?'https://...':'발견한 생활 노하우'} value={draft} onChangeText={v=>{setDraft(v);setError('')}} multiline maxLength={2000} autoCapitalize="none"/>{error!==''&&<AppText muted>{error}</AppText>}<GlassButton label="Inbox에 담기" onPress={add} disabled={!draft.trim()}/><AppText variant="caption" muted>현재 세션에만 저장되며, 링크 접속·AI 추출·사진 처리는 하지 않습니다.</AppText></Card>
 <AppText variant="heading">Your discoveries. · {captures.length}</AppText>
 <View aria-live="polite" accessibilityLiveRegion="polite">
  {notice ? <AppText variant="caption" muted>{notice}</AppText> : null}
 </View>
 {captures.length === 0 ? <InsightCard title="Nothing here, yet." body="첫 번째 발견을 저장하세요."/> : captures.map(c => {
  const linked = c.kind === 'link' ? (Object.keys(fitCategories) as FitCategory[]).flatMap(category => {
   const product = fit.products[category];
   return product?.source === 'user' && product.url === c.content ? [{ category, name: product.name }] : [];
  }) : [];
  const confirming = pendingDelete === c.id;
  const noteSaved = c.kind === 'note' && notes.some(n => n.text === c.content);

  return <Card key={c.id}>
   <AppText variant="caption" muted>{c.kind === 'link' ? 'LINK' : 'NOTE'}</AppText>
   <AppText>{c.content}</AppText>
   {c.kind === 'link' ? linked.length > 0 ? <>
    <AppText variant="caption" muted>같은 링크로 등록한 상품</AppText>
    {linked.map(({ category, name }) => <Row key={category} title={name + ' 비교 열기'}
     subtitle={fitCategories[category].label + ' · 등록한 사이즈표 사용'}
     onPress={() => router.push({ pathname: '/studios/fit', params: { category } })}/>)}
   </> : <GlassButton label="의류 사이즈 비교로 보내기"
    onPress={() => router.push({ pathname: '/studios/[kind]', params: { kind: 'fit', captureId: String(c.id) } })}/>
   : <GlassButton label={noteSaved ? 'Playbook에 담김' : 'Playbook에 담기'} disabled={noteSaved} onPress={() => addNote(c.content)}/>}
   {c.kind==='link'&&<Row title="구매 가치 분석" subtitle="이 링크를 후보로 전달 · 직접 정보 입력" onPress={()=>router.push({pathname:'/studios/shop',params:{captureId:String(c.id)}})}/>}
   <Row title="Life Lens에서 확인" subtitle="상품명과 가격 정리" onPress={()=>router.push({pathname:'/intelligence/lens',params:{captureId:String(c.id)}})}/>
   {c.kind==='note'&&<Row title="기억으로 확인" subtitle="사실·선호·경험 구분" onPress={()=>router.push({pathname:'/intelligence/memory',params:{captureId:String(c.id)}})}/>}
   <InlineDeleteAction item={(c.kind === 'link' ? '링크 ' : '메모 ') + c.content} confirming={confirming}
    question={c.kind === 'link' ? '이 링크를 Inbox에서 지울까요?' : '이 메모를 Inbox에서 지울까요?'}
    detail={linked.length ? 'Fit에 등록한 상품과 실측은 그대로 남아요.' : noteSaved ? 'Playbook에 담은 메모와 별도로 확인한 기억·상품은 그대로 남아요.' : '별도로 확인한 기억·상품은 그대로 남아요.'}
    onToggle={() => { setPendingDelete(confirming ? null : c.id); setNotice(''); }}
    onDelete={() => { removeCapture(c.id); setPendingDelete(null); setNotice('Inbox에서 삭제했어요.'); }}/>
  </Card>;
 })}
 </DetailScreen>;
}
