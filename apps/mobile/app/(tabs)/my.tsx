import { router } from 'expo-router';
import { AppText, Card, Header, Row, Screen } from '@life/design-system';
export default function My() {
  return <Screen><Header eyebrow="Personal identity" title="All about me." subtitle="모든 개인화는 여기에서 시작해요."/><Card><AppText variant="caption" muted>MY DIGITAL IDENTITY</AppText><AppText variant="heading">Uniquely yours.</AppText><AppText muted>얼굴, 신체, 취향, 경험을 하나로.</AppText></Card><Row title="Color DNA" subtitle="선호 컬러 체험" onPress={()=>router.push('/studios/color')}/><Row title="Reference garment" subtitle="기준 의류 실측 비교" onPress={()=>router.push('/studios/fit')}/><Row title="Component Playground" subtitle="공통 UI 검수" onPress={()=>router.push('/playground')}/><Card><AppText variant="title">Private by design.</AppText><AppText muted>현재 버전은 개인정보를 수집하거나 서버로 전송하지 않습니다.</AppText></Card></Screen>;
}
