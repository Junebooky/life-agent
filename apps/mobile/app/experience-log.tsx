import { router } from 'expo-router';
import { AppText, GlassButton, InsightCard, Row, SectionHeading } from '@life/design-system';
import { DetailScreen } from '../src/DetailScreen';
import { FitExperienceCard } from '../src/FitExperienceCard';
import { useLifeSession } from '../src/LifeSession';

export default function ExperienceLog() {
  const { fit } = useLifeSession();
  const loading = !fit.storageReady || fit.storageBusy;
  const openFit = () => router.push({ pathname: '/studios/fit', params: { tab: 'experience' } });
  return (
    <DetailScreen eyebrow="Experience log" title="착용 경험" subtitle="직접 입어보고 남긴 기록을 한곳에서 보세요.">
      {loading ? <AppText muted>착용 기록을 불러오는 중이에요.</AppText> : (
        <>
          <AppText variant="caption" muted>{fit.storageMessage}</AppText>
          {fit.experiences.length === 0 ? (
            <InsightCard title="아직 착용 경험이 없어요." body="Fit Studio에서 실제 구매한 옷의 실측과 착용감을 남겨보세요."/>
          ) : (
            <>
              <SectionHeading title="기록한 경험" detail={fit.experiences.length + '개 · 최근 기록부터'}/>
              {fit.experiences.map(record => <FitExperienceCard key={record.id} record={record}/>)}
            </>
          )}
          <GlassButton label="Fit에서 착용 경험 관리" onPress={openFit}/>
          <Row title="Fit 데이터 저장 및 삭제" subtitle="이 기기의 저장 범위 확인" onPress={() => router.push('/fit-privacy')}/>
        </>
      )}
    </DetailScreen>
  );
}
