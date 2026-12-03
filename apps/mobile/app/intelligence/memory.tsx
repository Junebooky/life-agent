import {useState} from 'react';
import {router,useLocalSearchParams} from 'expo-router';
import {AppText,Card,Field,GlassButton,GlassSlider,Row,SectionHeading,SegmentedControl} from '@life/design-system';
import {confirmMemory,type MemoryKind,type MemoryScope,type MemoryContent} from '@life/domain';
import {DetailScreen} from '../../src/DetailScreen';
import {useLifeSession} from '../../src/LifeSession';
import {InlineDeleteAction} from '../../src/InlineDeleteAction';
import {memoryLabels,memoryTitle,sourceLabel,type RecordSource,type LifeMemory} from '../../src/IntelligenceRecords';
const kinds=[{label:'사실',value:'fact'},{label:'선호',value:'preference'},{label:'경험',value:'experience'}];
const scopes=[{label:'일반',value:'general'},{label:'예산',value:'budget'},{label:'사용 횟수',value:'uses'}];
export default function Memory(){
 const {captureId,noteId}=useLocalSearchParams<{captureId?:string;noteId?:string}>();
 const {captures,notes,memories,saveMemory,removeMemory}=useLifeSession();
 const capture=captures.find(c=>String(c.id)===captureId&&c.kind==='note'),note=notes.find(n=>String(n.id)===noteId);
 const [source,setSource]=useState<RecordSource>(capture?{kind:'capture',id:capture.id}:note?{kind:'playbook',id:note.id}:{kind:'direct'});
 const [text,setText]=useState(capture?.content??note?.text??''),[kind,setKind]=useState<MemoryKind>('preference'),[scope,setScope]=useState<MemoryScope>('general'),[budget,setBudget]=useState(''),[uses,setUses]=useState(40),[editing,setEditing]=useState<number|undefined>(),[review,setReview]=useState<MemoryContent|null>(null),[notice,setNotice]=useState(''),[pending,setPending]=useState<number|null>(null);
 function reset(){setSource({kind:'direct'});setText('');setKind('preference');setScope('general');setBudget('');setUses(40);setEditing(undefined);setReview(null);}
 function prepare(){try{const m=confirmMemory({kind,scope,text,value:scope==='budget'?budget:String(uses)});if(scope!=='general'&&memories.some(x=>x.scope===scope&&x.id!==editing))throw Error('duplicate');setReview(m);setNotice('');}catch(e){setReview(null);setNotice(e instanceof Error&&e.message==='duplicate'?'이미 같은 구매 기준이 있어요. 아래 기록을 수정해 주세요.':'기억 내용과 숫자를 확인해 주세요.');}}
 function approve(){if(!review)return;saveMemory({...review,source,confirmedAt:new Date().toISOString()},editing);reset();setNotice('확인한 기억을 저장했어요.');}
 function edit(m:LifeMemory){setEditing(m.id);setSource(m.source);setText(m.text);setKind(m.kind);setScope(m.scope);setBudget(m.scope==='budget'?String(m.value):'');setUses(m.scope==='uses'?m.value??40:40);setReview(null);setNotice('위 입력 영역에서 수정 후 다시 확인하세요.');}
 return <DetailScreen eyebrow="Life Memory" title="Remember what matters." subtitle="나에게 중요한 것만, 직접 확인하고 기억하세요.">
 <SectionHeading title={editing===undefined?'새 기억':'기억 수정'} detail={sourceLabel(source)+' · 직접 확인 필요'}/>
 <Card tone="frosted"><SegmentedControl items={kinds} value={kind} onChange={v=>{setKind(v as MemoryKind);setScope('general');setReview(null)}}/>
 {kind==='preference'&&<SegmentedControl items={scopes} value={scope} onChange={v=>{setScope(v as MemoryScope);setReview(null)}}/>}
 {scope==='budget'&&<Field accessibilityLabel="기억할 구매 예산" placeholder="예: 100000" keyboardType="numeric" maxLength={16} value={budget} onChangeText={v=>{setBudget(v);setReview(null)}}/>}
 {scope==='uses'&&<><AppText variant="heading">{uses}회</AppText><GlassSlider label="기억할 예상 사용 횟수" value={uses} min={5} max={150} step={5} unit="회" onChange={v=>{setUses(v);setReview(null)}}/></>}
 <Field accessibilityLabel="기억 내용" placeholder={scope==='general'?'예: 총장이 짧은 티셔츠를 선호해요.':'기준에 대한 메모 (선택)'} multiline maxLength={500} value={text} onChangeText={v=>{setText(v);setReview(null)}}/>
 <GlassButton label="기억 내용 확인" onPress={prepare}/>
 {review&&<><AppText variant="caption" muted>{memoryLabels[review.kind]} · 확인 전</AppText><AppText variant="title">{memoryTitle(review)}</AppText>{review.scope!=='general'&&!!review.text&&<AppText muted>{review.text}</AppText>}<GlassButton label="이 기억 승인 및 저장" onPress={approve}/></>}
 {editing!==undefined&&<Row title="수정 취소" subtitle="기존 기억 유지" onPress={()=>{reset();setNotice('')}}/>}
 {!!notice&&<AppText variant="caption" muted>{notice}</AppText>}</Card>
 <SectionHeading title="확인한 기억" detail={memories.length+'개 · 현재 세션'}/>
 {!memories.length&&<AppText muted>아직 승인한 기억이 없어요.</AppText>}
 {memories.map(m=><Card key={m.id}><AppText variant="caption" muted>{memoryLabels[m.kind]} · {sourceLabel(m.source)}</AppText><AppText variant="title">{memoryTitle(m)}</AppText>{m.scope!=='general'&&!!m.text&&<AppText muted>{m.text}</AppText>}<AppText variant="caption" muted>{m.scope==='general'?'참고용 기록 · 자동 분석에 적용하지 않음':'구매 가치 분석에서 직접 불러올 수 있는 기준'}</AppText><Row title="기억 수정" subtitle="확인한 내용을 변경" onPress={()=>edit(m)}/><InlineDeleteAction item={memoryTitle(m)} confirming={pending===m.id} question="이 기억을 삭제할까요?" detail="이미 기록한 구매 판단에는 영향을 주지 않습니다." onToggle={()=>setPending(v=>v===m.id?null:m.id)} onDelete={()=>{removeMemory(m.id);if(editing===m.id)reset();setPending(null)}}/></Card>)}
 <Row title="구매 가치 분석" subtitle="확인한 예산과 사용 횟수 적용" onPress={()=>router.push('/studios/shop')}/>
 <AppText variant="caption" muted>AI가 추론하거나 자동으로 학습한 기억은 없습니다. 원본 Inbox·Playbook과 별도로 관리하며 새로고침 시 초기화됩니다.</AppText>
 </DetailScreen>;
}
