import {useState} from 'react';
import {router,useLocalSearchParams} from 'expo-router';
import {AppText,Card,Field,GlassButton,IntelligenceOrb,Row,SectionHeading} from '@life/design-system';
import {extractProductText,confirmProduct} from '@life/domain';
import {DetailScreen} from '../../src/DetailScreen';
import {useLifeSession} from '../../src/LifeSession';
import {InlineDeleteAction} from '../../src/InlineDeleteAction';
import {sourceLabel,type RecordSource} from '../../src/IntelligenceRecords';
export default function Lens(){
 const {captureId}=useLocalSearchParams<{captureId?:string}>();
 const {captures,lensRecords,saveLens,removeLens}=useLifeSession();
 const capture=captures.find(c=>String(c.id)===captureId);
 const [raw,setRaw]=useState(capture?.kind==='note'?capture.content:'');
 const [review,setReview]=useState(false),[name,setName]=useState(''),[price,setPrice]=useState(''),[notice,setNotice]=useState(''),[pending,setPending]=useState<number|null>(null);
 const source:RecordSource=capture?{kind:'capture',id:capture.id}:{kind:'direct'};
 function read(){try{const r=extractProductText(raw);setName(r.name);setPrice(r.price===null?'':String(r.price));setReview(true);setNotice((r.issues.length?'명확하지 않은 항목은 비워 두었어요. 직접 확인해 주세요.':'두 항목을 읽었어요. 원본과 대조해 주세요.')+(r.ignored?' · 읽지 않은 줄 '+r.ignored+'개':''));}catch{setNotice('입력을 확인해 주세요.');}}
 function save(){try{const data=confirmProduct(name,price);saveLens({...data,source,confirmedAt:new Date().toISOString()});setReview(false);setRaw('');setName('');setPrice('');setNotice('확인한 상품을 저장했어요. 아래에서 구매 가치를 비교하세요.');}catch{setNotice('상품명과 원 단위 가격을 확인해 주세요.');}}
 return <DetailScreen eyebrow="Life Lens" title="Capture. Understand." subtitle="한 번 가져온 정보로 더 좋은 선택을.">
 <Card tone="frosted"><IntelligenceOrb active={false}/><AppText variant="title" center>From information to insight.</AppText><AppText muted center>상품명과 가격이 표시된 텍스트를 읽습니다. 링크 자동 접속, 사진 인식, AI 추론은 아직 하지 않아요.</AppText></Card>
 {capture&&<Card><AppText variant="caption" muted>출처 · Life Inbox</AppText><AppText>{capture.content}</AppText></Card>}
 <SectionHeading title="상품 정보 가져오기"/>
 <Card><Field accessibilityLabel="복사한 상품 정보" placeholder={'상품명: Cotton T-shirt\n가격: 59,000원'} multiline maxLength={6000} value={raw} onChangeText={v=>{setRaw(v);setReview(false);setNotice('')}} style={{minHeight:112,textAlignVertical:'top'}}/>
 <AppText variant="caption" muted>상품명·제품명 및 가격·판매가처럼 명확한 이름과 콜론으로 구분된 원 단위 값만 읽습니다.</AppText>
 <GlassButton label="상품 정보 확인" onPress={read} disabled={!raw.trim()}/>
 {review&&<><AppText variant="title">원본과 비교하고 수정</AppText><Field accessibilityLabel="확인할 상품명" value={name} onChangeText={setName} maxLength={80}/><Field accessibilityLabel="확인할 가격 (원)" value={price} onChangeText={setPrice} maxLength={16} keyboardType="numeric"/><AppText variant="caption" muted>직접 확인한 상품명과 가격을 다음 분석에 사용할 수 있도록 저장합니다.</AppText><GlassButton label="확인한 상품 저장" onPress={save} disabled={!name.trim()||!price.trim()}/></>}
 <AppText variant="caption" muted>{notice}</AppText></Card>
 <SectionHeading title="확인한 상품" detail={lensRecords.length+'개 · 현재 세션'}/>
 {lensRecords.map(r=><Card key={r.id}><AppText variant="caption" muted>{sourceLabel(r.source)} · 사용자 확인</AppText><AppText variant="title">{r.name}</AppText><AppText variant="heading">{r.price.toLocaleString()}원</AppText><Row title="구매 가치 분석" subtitle="확인한 이름과 가격을 불러오기" onPress={()=>router.push({pathname:'/studios/shop',params:{lensId:String(r.id)}})}/><InlineDeleteAction item={r.name} confirming={pending===r.id} question="확인한 상품을 삭제할까요?" detail="이미 남긴 구매 판단 기록은 유지됩니다." onToggle={()=>setPending(p=>p===r.id?null:r.id)} onDelete={()=>{removeLens(r.id);setPending(null)}}/></Card>)}
 <AppText variant="caption" muted>원본 Inbox 기록과 확인한 상품은 별도로 관리합니다. 서버에 전송하거나 계정에 저장하지 않습니다.</AppText>
 </DetailScreen>;
}
