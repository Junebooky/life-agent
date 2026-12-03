import { useState } from 'react';
import { router } from 'expo-router';
import { AppText, InsightCard, Row, SectionHeading, SegmentedControl } from '@life/design-system';
import { fitCategories, type FitCategory } from '@life/domain';
import { DetailScreen } from '../src/DetailScreen';
import { useLifeSession } from '../src/LifeSession';

const views = [
  { value: 'references', label: '기준 의류' },
  { value: 'products', label: '상품 사이즈표' },
] as const;

export default function Collection() {
  const { fit } = useLifeSession();
  const [view, setView] = useState<string>('references');
  const references = fit.references.filter(record => record.source !== 'example').slice().reverse();
  const products = (Object.keys(fitCategories) as FitCategory[]).flatMap(category => {
    const product = fit.products[category];
    return product?.source === 'user' ? [{ category, ...product }] : [];
  });
  const toFit = (category: FitCategory, tab: 'reference' | 'compare' | 'product') =>
    router.push({ pathname: '/studios/fit', params: { category, tab } });
  const showReferences = view === 'references';
  const count = showReferences ? references.length : products.length;

  return (
    <DetailScreen eyebrow="My collection" title="내 컬렉션" subtitle="내가 등록한 기준 의류와 상품 사이즈표를 모아봤어요.">
      {!fit.storageReady || fit.storageBusy ? <AppText muted>컬렉션을 불러오는 중이에요.</AppText> : (
        <>
          <AppText variant="caption" muted>{fit.storageMessage}</AppText>
          <SegmentedControl items={views} value={view} onChange={setView}/>
          <SectionHeading title={showReferences ? '등록한 기준 의류' : '등록한 상품 사이즈표'} detail={count + '개'}/>
          {count === 0 ? (
            <>
              <InsightCard
                title={showReferences ? '아직 등록한 기준 의류가 없어요.' : '아직 등록한 상품 사이즈표가 없어요.'}
                body={showReferences ? 'Fit에서 직접 실측을 등록하거나 착용 경험을 기준으로 추가할 수 있어요.' : 'Fit에서 비교할 상품의 사이즈표를 직접 입력해 보세요.'}
              />
              <Row title="Fit Studio 열기" subtitle={showReferences ? '내 옷 실측 등록' : '상품 사이즈표 등록'} onPress={() => toFit('tee', showReferences ? 'reference' : 'product')}/>
            </>
          ) : showReferences ? references.map(record => (
            <Row key={record.id} title={record.name}
              subtitle={fitCategories[record.category].label + (record.source === 'experience' ? ' · 착용 경험에서 등록' : ' · 직접 입력')}
              onPress={() => toFit(record.category, 'reference')}/>
          )) : products.map(product => (
            <Row key={product.category} title={product.name}
              subtitle={fitCategories[product.category].label + ' · ' + product.rows.length + '개 사이즈'}
              onPress={() => toFit(product.category, 'compare')}/>
          ))}
        </>
      )}
    </DetailScreen>
  );
}
