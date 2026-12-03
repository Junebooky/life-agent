import {router} from 'expo-router';
import {AppText,Card,IntelligenceOrb,Row,SectionHeading} from '@life/design-system';
import {DetailScreen} from '../src/DetailScreen';
import {useLifeSession} from '../src/LifeSession';
export default function PersonalContext(){
 const {fit,notes,purchases,memories,lensRecords}=useLifeSession();
 const refs=fit.references.filter(r=>r.source!=='example');
 const products=Object.values(fit.products).filter(p=>p?.source==='user');
 return <DetailScreen eyebrow="My DNA" title="Uniquely yours." subtitle="내가 직접 확인한 정보가 더 좋은 선택으로 이어집니다.">
 <Card tone="frosted"><IntelligenceOrb active={false}/><AppText variant="title" center>My personal context.</AppText><AppText center muted>유전자 분석이나 AI 추정이 아닌, 기존 기록을 연결해 보여주는 공간입니다.</AppText></Card>
 <SectionHeading title="내가 확인한 정보"/><Row title="Life Memory" subtitle={memories.length+'개 확인한 기억 · 세션 전용'} onPress={()=>router.push('/intelligence/memory')}/><Row title="Life Lens" subtitle={lensRecords.length+'개 확인한 상품 · 세션 전용'} onPress={()=>router.push('/intelligence/lens')}/>
 <Row title="Fit DNA" subtitle={refs.length+'개 기준 의류 · '+products.length+'개 등록 상품'} onPress={()=>router.push('/collection')}/>
 <Row title="Body DNA" subtitle={Object.keys(fit.body).length+'개 직접 입력 치수'} onPress={()=>router.push('/studios/fit')}/>
 <Row title="Experience" subtitle={fit.experiences.length+'개 착용 경험'} onPress={()=>router.push('/experience-log')}/>
 <Row title="Spending" subtitle={purchases.length+'개 구매 판단 · 세션 전용'} onPress={()=>router.push('/intelligence/decision-history')}/>
 <Row title="Playbook" subtitle={notes.length+'개 직접 저장한 기준 · 세션 전용'} onPress={()=>router.push('/playbook')}/>
 <AppText variant="caption" muted>Fit 저장 여부는 기존 데이터 설정을 따릅니다. 자동 학습, 색상·식품 선호 추론, 계정 동기화는 아직 없습니다.</AppText>
 </DetailScreen>;
}
