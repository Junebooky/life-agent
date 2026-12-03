import { router } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { AppText, Card, EditorialPanel, GlassButton, Header, IntelligenceOrb, Row, Screen, SectionHeading, StudioCard, tokens as t, type ArtKind } from '@life/design-system';

const studios = [
  { kind: 'fit', title: 'Fit Studio', subtitle: '내 옷과 실측 비교', route: '/studios/fit' },
  { kind: 'color', title: 'Color Studio', subtitle: '색에 따라 달라지는 인상', route: '/studios/color' },
  { kind: 'food', title: 'Nutrition', subtitle: '같은 기준으로 영양 비교', route: '/studios/food' },
  { kind: 'shop', title: 'Smart Shopping', subtitle: '구매 전에 한 번 더 비교', route: '/studios/shop' },
] as const satisfies ReadonlyArray<{ kind: ArtKind; title: string; subtitle: string; route: string }>;

export default function Home() {
  const { width } = useWindowDimensions();
  const wide = width >= 720;
  const tile = (item: typeof studios[number]) => <StudioCard key={item.kind} kind={item.kind} title={item.title} subtitle={item.subtitle} onPress={() => router.push(item.route)}/>;
  return <Screen>
    <Header eyebrow="Personal intelligence" title="Life." subtitle="나에게 맞는 선택을 한곳에서."/>
    <EditorialPanel>
      <View style={s.heroRow}>
        <View style={s.heroCopy}>
          <AppText variant="caption" muted>AGENT</AppText>
          <AppText variant="heading">나에게 맞는 건?</AppText>
          <AppText muted>궁금한 걸 적고 비교해 보세요.</AppText>
        </View>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[s.heroArt, width < 360 && s.heroArtNarrow]}><IntelligenceOrb active={false}/></View>
      </View>
      <GlassButton label="질문 시작하기" onPress={() => router.push('/agent')}/>
    </EditorialPanel>
    <SectionHeading title="스튜디오" detail="색, 사이즈, 영양, 구매를 직접 비교해 보세요."/>
    <View style={s.grid}>{(wide ? studios : studios.slice(0, 2)).map(tile)}</View>
    {!wide && <View style={s.grid}>{studios.slice(2).map(tile)}</View>}
    <SectionHeading title="내 기록과 기준"/>
    <Card style={s.linkGroup}>
      <Row title="Life Inbox" subtitle="링크와 메모를 모아두기" onPress={() => router.push('/intelligence/inbox')}/>
      <Row title="Decision Studio" subtitle="중요한 기준으로 후보 비교" onPress={() => router.push('/intelligence/decision')}/>
      <Row title="My Universe" subtitle="내 기록과 규칙 한눈에 보기" onPress={() => router.push('/intelligence/universe')}/>
      <Row title="Playbook" subtitle="나만의 생활 기준 정리하기" onPress={() => router.push('/playbook')}/>
      <Row title="내 정보" subtitle="Fit 기록 저장과 삭제 관리" onPress={() => router.push('/my')}/>
    </Card>
  </Screen>;
}

const s = StyleSheet.create({
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: t.space.sm },
  heroCopy: { flex: 1, gap: t.space.xs },
  heroArt: { width: 108, height: 118, alignItems: 'center', justifyContent: 'center', transform: [{ scale: 0.82 }] },
  heroArtNarrow: { width: 78, transform: [{ scale: 0.68 }] },
  grid: { flexDirection: 'row', gap: t.space.sm },
  linkGroup: { padding: t.space.xs, gap: 0 },
});
