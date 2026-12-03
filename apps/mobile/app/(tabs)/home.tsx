import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText, Card, GlassButton, Header, IntelligenceOrb, Row, Screen, SectionHeading, tokens as t } from '@life/design-system';

import { StudioGrid } from '../../src/StudioGrid';

export default function Home() {
  return <Screen>
    <Header eyebrow="Personal intelligence" title="Made for you." subtitle="당신의 일상을, 더 좋은 선택으로."/>
    <Card tone="frosted" style={s.hero}>
      <AppText variant="caption" muted>LIFE INTELLIGENCE</AppText>
      <AppText variant="heading">무엇을 도와줄까요?</AppText>
      <View style={s.heroArt} pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <IntelligenceOrb/>
      </View>
      <GlassButton label="질문 시작하기" onPress={() => router.push('/agent')}/>
    </Card>
    <SectionHeading title="스튜디오" detail="색, 사이즈, 영양, 구매를 직접 비교해 보세요." action={<GlassButton label="전체 보기" onPress={() => router.push('/studios')}/>}/>
    <StudioGrid/>
    <SectionHeading title="내 기록과 기준"/>
    <Card style={s.linkGroup}>
      <Row title="Life Lens" subtitle="상품 정보 가져오기" onPress={()=>router.push('/intelligence/lens')}/><Row title="Life Inbox" subtitle="링크와 메모를 모아두기" onPress={() => router.push('/intelligence/inbox')}/>
      <Row title="Decision Studio" subtitle="중요한 기준으로 후보 비교" onPress={() => router.push('/intelligence/decision')}/>
      <Row title="My Universe" subtitle="내 기록과 규칙 한눈에 보기" onPress={() => router.push('/intelligence/universe')}/>
      <Row title="Playbook" subtitle="나만의 생활 기준 정리하기" onPress={() => router.push('/playbook')}/>
      <Row title="처음 시작하기" subtitle="지금 쓸 수 있는 기능과 저장 범위 보기" onPress={() => router.push('/start')}/>
      <Row title="내 정보" subtitle="Fit 기록 저장과 삭제 관리" onPress={() => router.push('/my')}/>
    </Card>
  </Screen>;
}

const s = StyleSheet.create({
  hero: { padding: t.space.lg },
  heroArt: { alignItems: 'center', justifyContent: 'center' },
  linkGroup: { padding: t.space.xs, gap: 0 },
});
