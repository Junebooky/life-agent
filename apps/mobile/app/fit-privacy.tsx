import React,{useState} from 'react';
import {View} from 'react-native';
import {AppText,Card,GlassButton,SectionHeading,StatusTag} from '@life/design-system';
import {DetailScreen} from '../src/DetailScreen';
import {InlineDeleteAction} from '../src/InlineDeleteAction';
import {useLifeSession} from '../src/LifeSession';

export default function FitPrivacy(){
 const {fit}=useLifeSession();
 const [confirm,setConfirm]=useState(false);
 const canChange=fit.storageReady&&!fit.storageBusy;
 const canEnable=canChange&&!fit.storageEnabled&&!fit.storageMessage.includes('불러오지 못했습니다')&&!fit.storageMessage.includes('삭제 실패');
 const storageStatus=!fit.storageReady?'저장 상태 확인 중':fit.storageBusy?'Fit 기록 삭제 중':fit.storageEnabled?'기기 저장 켜짐':'기기 저장 꺼짐';

 return <DetailScreen eyebrow="Privacy & data" title="Your data. Your choice." subtitle="Fit 기록의 저장 범위와 삭제를 관리하세요.">
  <SectionHeading title="이 기기에 저장"/>
  <Card>
   <StatusTag>{storageStatus}</StatusTag>
   <View aria-live="polite" accessibilityLiveRegion="polite"><AppText>{fit.storageBusy?'Fit 기록을 삭제하고 있어요.':fit.storageMessage}</AppText></View>
   <AppText muted>허용하면 기준 의류, 신체 둘레, 상품 사이즈표, 비교 설정과 착용 경험을 저장해요.</AppText>
   <AppText variant="caption" muted>서버로 보내거나 기기 간 동기화하지 않아요. 웹에서는 같은 브라우저와 사이트 주소에서만 열 수 있어요. 저장본은 암호화되지 않으니 공유 기기에선 예시 값만 써 주세요.</AppText>
   <GlassButton label="이 기기에 Fit 기록 저장 허용" disabled={!canEnable} onPress={fit.enableStorage}/>
  </Card>
  <SectionHeading title="Fit 데이터 초기화"/>
  <Card>
   <AppText>이 기기의 저장본과 현재 세션의 Fit 기록을 삭제하고 예시 값으로 돌아가요.</AppText>
   <InlineDeleteAction confirming={confirm} disabled={!canChange} launchLabel="Fit 기록 삭제" confirmLabel="삭제 확정"
    question="Fit 기록을 모두 지울까요?" detail="기기 저장도 함께 꺼져요. Inbox, Playbook, 선택 기록은 남아요."
    onToggle={()=>setConfirm(v=>!v)} onDelete={()=>{fit.clearStorage();setConfirm(false);}}/>
  </Card>
  <AppText variant="caption" muted>Inbox, Playbook, 선택 기록은 이 세션에만 남아요.</AppText>
 <AppText variant="caption" muted>구매 판단에 별도로 남긴 기준 의류 이름과 실측 차이는 선택 기록에서 삭제할 수 있어요.</AppText></DetailScreen>;
}
