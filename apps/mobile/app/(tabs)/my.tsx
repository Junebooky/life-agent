import { router } from 'expo-router';
import { AppText, Card, Header, Row, Screen, SectionHeading, StatusTag } from '@life/design-system';
import { useLifeSession } from '../../src/LifeSession';

export default function My() {
  const { fit } = useLifeSession();
  return <Screen>
    <Header eyebrow="My life" title="내 정보" subtitle="기록과 저장 설정을 직접 관리하세요."/>
    <Card tone="frosted">
      <StatusTag>{!fit.storageReady ? '저장 상태 확인 중' : fit.storageEnabled ? 'Fit 기기 저장 켜짐' : 'Fit 기기 저장 꺼짐'}</StatusTag>
      <AppText variant="heading">Fit 데이터</AppText>
      <AppText muted>Fit 기록은 이 기기에만 저장할 수 있어요. 나머지 기록은 현재 세션에만 남아요.</AppText>
      <Row title="Fit 데이터 저장 및 삭제" subtitle="저장 허용 또는 기존 기록 삭제" onPress={() => router.push('/fit-privacy')}/>
    </Card>
    <SectionHeading title="내 기록"/><Row title="My DNA" subtitle="내가 확인한 정보와 경험" onPress={()=>router.push('/personal-context')}/>
    <Row title="Life Memory" subtitle="확인한 기억 관리" onPress={()=>router.push('/intelligence/memory')}/><Row title="선택 기록" subtitle="비교 결과와 적용한 기준" onPress={() => router.push('/intelligence/decision-history')}/>
    <Row title="내 컬렉션" subtitle="등록한 기준 의류와 상품" onPress={() => router.push('/collection')}/>
    <Row title="착용 경험" subtitle="직접 입어보고 남긴 기록" onPress={() => router.push('/experience-log')}/>
    <Row title="My Universe" subtitle="내 데이터 연결 보기" onPress={() => router.push('/intelligence/universe')}/>
    <Row title="My Rules" subtitle="판단 기준 관리" onPress={() => router.push('/intelligence/rules')}/>
    <Row title="Life Inbox" subtitle="저장한 링크와 메모" onPress={() => router.push('/intelligence/inbox')}/>
    <Row title="화면 및 데이터 설정" subtitle="유리 효과와 Fit 저장" onPress={() => router.push('/settings')}/>
    <SectionHeading title="스튜디오와 도구"/>
    <Row title="Color Studio" subtitle="선호 컬러 비교" onPress={() => router.push('/studios/color')}/>
    <Row title="기준 의류" subtitle="내 옷 실측 관리" onPress={() => router.push('/studios/fit')}/>
    <Card><Row title="Component Playground" subtitle="공통 UI 동작 확인" onPress={() => router.push('/playground')}/></Card>
  </Screen>;
}
