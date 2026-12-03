import { router } from 'expo-router';
import { AppText, Card, Row, SectionHeading } from '@life/design-system';
import { DetailScreen } from '../src/DetailScreen';

export default function Start() {
  return (
    <DetailScreen eyebrow="Start here" title="처음 시작하기" subtitle="오늘 필요한 것부터 골라보세요.">
      <SectionHeading title="무엇을 하고 싶나요?"/>
      <Row title="옷 사이즈 비교" subtitle="좋아하는 옷과 새 옷의 실측을 비교해요." onPress={() => router.push('/studios/fit')}/>
      <Row title="링크와 메모 담기" subtitle="비교하거나 기억하고 싶은 내용을 Inbox에 모아요." onPress={() => router.push('/intelligence/inbox')}/>
      <Row title="나만의 기준 적기" subtitle="다음에 다시 쓰고 싶은 기준을 Playbook에 남겨요." onPress={() => router.push('/playbook')}/>
      <Card tone="frosted">
        <AppText variant="title">내 기록은 어떻게 남나요?</AppText>
        <AppText muted>링크와 메모는 현재 세션에만 남아요. Fit 기록은 허용한 경우에만 이 기기에 저장돼요.</AppText>
        <Row title="Fit 저장 설정 보기" subtitle="저장 범위를 확인하고 직접 변경" onPress={() => router.push('/fit-privacy')}/>
      </Card>
    </DetailScreen>
  );
}
