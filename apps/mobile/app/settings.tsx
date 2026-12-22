import { router } from 'expo-router';
import { AppText, Card, Row, SectionHeading, SegmentedControl } from '@life/design-system';
import { DetailScreen } from '../src/DetailScreen';
import { ServerStatus } from '../src/ServerStatus';
import { useLifeSession } from '../src/LifeSession';

const transparencyModes = [
  { label: '기본 설정', value: 'system' },
  { label: '투명도 줄이기', value: 'opaque' },
] as const;

export default function Settings() {
  const { opaqueGlass, setOpaqueGlass, fit } = useLifeSession();
  return (
    <DetailScreen eyebrow="Settings" title="화면 및 데이터 설정" subtitle="화면의 표시 방식과 Fit 저장 범위를 관리하세요.">
      <SectionHeading title="화면 표시"/>
      <Card tone="frosted">
        <AppText variant="title">유리 효과</AppText>
        <SegmentedControl items={transparencyModes} value={opaqueGlass ? 'opaque' : 'system'} onChange={mode => setOpaqueGlass(mode === 'opaque')}/>
        <AppText muted>투명도를 줄이면 반투명 카드와 버튼을 더 또렷하게 볼 수 있어요. 변경은 현재 세션에만 적용돼요.</AppText>
      </Card>
      <SectionHeading title="데이터"/>
      <Row title="Fit 데이터 저장 및 삭제" subtitle={fit.storageMessage} onPress={() => router.push('/fit-privacy')}/>
      <ServerStatus/>
    </DetailScreen>
  );
}
