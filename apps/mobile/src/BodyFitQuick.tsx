import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { AnimatedBar, AppText, Card, CinematicPressable, Field, GlassButton, Row, tokens as t } from '@life/design-system';
import { bodyEase, parseBodyCircumference, type FitCategory } from '@life/domain';
import { useLifeSession } from './LifeSession';

const signed = (n: number) => (n > 0 ? '+' : '') + String(n);

export function BodyFitQuick({ category, onProduct, size, onSizeChange }: {
  category: FitCategory; onProduct: () => void; size: string; onSizeChange: (value: string) => void;
}) {
  const { fit } = useLifeSession();
  const key = category === 'pants' ? 'waist' : 'chest';
  const label = key === 'waist' ? '허리둘레' : '가슴둘레';
  const body = fit.body[key];
  const product = fit.products[category];
  const [draft, setDraft] = useState(body === undefined ? '' : String(body));
  const [editing, setEditing] = useState(body === undefined);
  const [error, setError] = useState('');
  const row = product?.rows.find(r => r.label === size) ?? product?.rows[0];
  const result = body !== undefined && row ? bodyEase(category, row.measurements, body) : null;
  const max = body === undefined ? 1 : Math.max(body, ...(product?.rows.map(r => bodyEase(category, r.measurements, body).garment) ?? []));

  function save() {
    try {
      fit.saveBody(key, parseBodyCircumference(draft));
      setEditing(false);
      setError('');
    } catch {
      setError('0보다 크고 300 이하인 cm 값을 입력하세요.');
    }
  }

  return <>
    <Card>
      <AppText variant="caption" muted>MY BODY · 직접 측정</AppText>
      {editing ? <>
        <AppText variant="title">{label} (cm)</AppText>
        <Field accessibilityLabel={'내 ' + label + ' cm'} value={draft} onChangeText={v => { setDraft(v); setError(''); }}
          keyboardType="decimal-pad" placeholder="직접 측정한 둘레" maxLength={8}/>
        <AppText variant="caption" muted>{key === 'waist'
          ? '바지 허리밴드가 위치할 곳의 신체 둘레를 재세요.'
          : '줄자를 가슴의 가장 넓은 부분에 수평으로 둘러 측정하세요.'} 단면이 아닌 둘레입니다.</AppText>
        <View aria-live="polite" accessibilityLiveRegion="polite">{error ? <AppText>{error}</AppText> : null}</View>
        <GlassButton label="신체 치수 적용" onPress={save}/>
        {body !== undefined && <GlassButton label="치수 수정 취소" onPress={() => { setEditing(false); setError(''); }}/>}
      </> : <>
        <Row title={'내 ' + label + ' ' + body + 'cm'} subtitle="직접 입력한 둘레 · 수정"
          onPress={() => { setDraft(String(body)); setEditing(true); }}/>
        <GlassButton label="신체 치수 삭제" onPress={() => { fit.clearBody(key); setDraft(''); setEditing(true); }}/>
      </>}
    </Card>
    <Card>
      <Row title={product?.name ?? '상품 사이즈표 등록'} subtitle={!product
        ? '비교할 상품의 판매처 실측을 입력하세요.'
        : (product.source === 'example' ? '가상 상품 · 예시 실측' : '직접 입력한 사이즈표') + ' · 수정'}
        onPress={onProduct}/>
      {product && <View style={s.sizes} testID="body-fit-size-choices">{product.rows.map(candidate =>
        <CinematicPressable key={candidate.label} selected={candidate.label === row?.label}
          onPress={() => onSizeChange(candidate.label)} style={s.sizeTarget}
          surfaceStyle={[s.size, candidate.label === row?.label && s.selected]} emphasis="compact">
          <AppText center>{candidate.label}</AppText>
        </CinematicPressable>)}</View>}
      {result && row && <>
        <View style={s.result} testID="body-fit-result" aria-live="polite" accessibilityLiveRegion="polite">
          <AppText variant="caption" muted>{row.label} 사이즈 · 예상 둘레 차이</AppText>
          <AppText variant="display">{signed(result.ease)} cm</AppText>
          <AppText variant="title">{result.ease > 0 ? '신체 둘레보다 넉넉한 치수'
            : result.ease < 0 ? '신체 둘레보다 작은 치수' : '신체 둘레와 같은 치수'}</AppText>
        </View>
        <View style={s.visual}>
          <View style={s.row}><AppText>내 {label}</AppText><AppText>{result.body} cm</AppText></View>
          <AnimatedBar fraction={result.body / max} label={'신체 둘레 ' + result.body + ' cm'}/>
          <View style={s.row}><AppText>의류 예상 둘레</AppText><AppText>{result.garment} cm</AppText></View>
          <AnimatedBar fraction={result.garment / max} label={'의류 예상 둘레 ' + result.garment + ' cm'}/>
          <AppText variant="caption" muted>두 막대는 사이즈를 바꿔도 같은 축척으로 비교해요.</AppText>
        </View>
        <AppText variant="caption" muted>상품 {key === 'waist' ? '허리' : '가슴'} 단면 × 2 − 내 {label} = {signed(result.ease)}cm</AppText>
      </>}
      {!result && <AppText muted>신체 둘레와 상품 사이즈표를 입력하면 여유분을 비교할 수 있어요.</AppText>}
      <AppText variant="caption" muted>평면 실측으로 계산한 예상 둘레예요. 실제 착용감이나 어깨·기장 핏을 판정하지 않아요.</AppText>
    </Card>
  </>;
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.space.sm },
  sizes: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space.sm },
  sizeTarget: { flexGrow: 1, minHeight: 44, minWidth: 48 },
  size: { minHeight: 44, justifyContent: 'center', backgroundColor: t.color.canvas, borderRadius: t.radius.pill, paddingHorizontal: t.space.md },
  selected: { backgroundColor: t.color.selected },
  result: { gap: t.space.xs },
  visual: { backgroundColor: t.color.canvas, borderRadius: t.radius.lg, padding: t.space.lg, gap: t.space.md },
});
