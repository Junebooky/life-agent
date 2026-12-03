import React,{useState} from 'react';
import {AppText,Card,GlassButton,InsightCard} from '@life/design-system';
import {DetailScreen} from '../src/DetailScreen';
import {useLifeSession} from '../src/LifeSession';
export default function FitPrivacy(){
 const {fit}=useLifeSession();const [confirm,setConfirm]=useState(false);
 return <DetailScreen eyebrow="Privacy & data" title="Your data. Your choice." subtitle="Fit 기록의 저장과 삭제를 직접 관리하세요."><Card><AppText variant="heading">{fit.storageEnabled?'기기 저장 켜짐':'기기 저장 꺼짐'}</AppText><AppText>{fit.storageMessage}</AppText><AppText muted>기준 의류, 신체 둘레, 상품 사이즈표, 비교 설정과 착용 경험을 현재 기기 또는 브라우저에 저장합니다. 서버 동기화 및 계정 암호화 저장소는 아닙니다. 저장 데이터는 암호화하지 않으므로 공유 기기와 검수 환경에서는 예시 값만 사용하세요.</AppText><GlassButton label="이 기기에 Fit 기록 저장 허용" disabled={!fit.storageReady||fit.storageEnabled||fit.storageBusy||fit.storageMessage.includes('불러오지 못했습니다')||fit.storageMessage.includes('삭제 실패')} onPress={fit.enableStorage}/><AppText variant="caption" muted>웹은 같은 브라우저와 주소에서만 저장본을 불러옵니다. Preview 주소가 바뀌면 별도 저장소가 됩니다.</AppText></Card><Card><AppText variant="title">Fit 데이터 초기화</AppText><AppText muted>기기 저장본과 현재 세션의 Fit 기록을 삭제하고 예시 값으로 돌아갑니다.</AppText><GlassButton label={confirm?'삭제 확정':'Fit 기록 삭제'} disabled={!fit.storageReady||fit.storageBusy} onPress={()=>{if(confirm){fit.clearStorage();setConfirm(false)}else setConfirm(true)}}/>{confirm&&<GlassButton label="취소" onPress={()=>setConfirm(false)}/>}</Card><InsightCard title="Only Fit." body="다른 Life Inbox, Playbook 및 Decision 기록은 아직 세션 전용입니다."/></DetailScreen>;
}
