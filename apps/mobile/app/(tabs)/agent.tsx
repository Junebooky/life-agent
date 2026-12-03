import { useState } from 'react';
import { router } from 'expo-router';
import { AppText, Card, Field, GlassButton, Header, IntelligenceOrb, Row, Screen, SectionHeading, StatusTag } from '@life/design-system';

export default function Agent() {
  const [query, setQuery] = useState('');
  function go() {
    const kind = /요거트|단백질|영양|식품/.test(query) ? 'food' : /컬러|색상|색깔/.test(query) ? 'color' : /옷|핏|사이즈|티셔츠/.test(query) ? 'fit' : 'shop';
    router.push({ pathname: '/studios/[kind]', params: { kind } });
  }
  return <Screen>
    <Header eyebrow="Life agent" title="무엇이 궁금하세요?" subtitle="어떤 비교가 필요한지 한 문장으로 적어보세요."/>
    <Card tone="frosted">
      <IntelligenceOrb active={false}/><StatusTag>키워드 기반 데모</StatusTag>
      <Field accessibilityLabel="질문" placeholder="이 티셔츠가 나에게 맞을까?" value={query} onChangeText={setQuery} multiline maxLength={2000} style={{ minHeight: 100, textAlignVertical: 'top' }}/>
      <GlassButton label="맞는 스튜디오 열기" disabled={!query.trim()} onPress={go}/>
      <AppText variant="caption" muted>입력한 키워드로 화면을 엽니다. AI 답변은 생성하지 않아요.</AppText>
    </Card>
    <SectionHeading title="정보와 기억"/><Row title="Life Lens" subtitle="복사한 상품 정보를 확인" onPress={()=>router.push('/intelligence/lens')}/><Row title="Life Memory" subtitle="나의 사실·선호·경험" onPress={()=>router.push('/intelligence/memory')}/><SectionHeading title="바로 비교하기"/>
    <Row title="사이즈 비교" subtitle="기준 옷과 상품 실측 비교" onPress={() => router.push('/studios/fit')}/>
    <Row title="구매 가치 분석" subtitle="예상 사용 비용과 내 기준" onPress={() => router.push('/studios/shop')}/>
    <Row title="영양 비교" subtitle="100g당 영양 및 가격 비교" onPress={() => router.push('/studios/food')}/>
  </Screen>;
}
