import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Card, ComparisonResultGraphic, Field, GlassButton, InsightCard, SectionHeading, SegmentedControl, tokens as t } from '@life/design-system';
import { nutritionFromLabel, type NutritionBasis, type NutritionComparison } from '@life/domain';

type Draft = { name: string; packageGrams: string; proteinGrams: string; sugarGrams: string; priceWon: string; basis: NutritionBasis };
const blank = (): Draft => ({ name: '', packageGrams: '', proteinGrams: '', sugarGrams: '', priceWon: '', basis: '100g' });
const fields = [
  { key: 'name', label: '상품명', unit: '', keyboard: 'default' },
  { key: 'packageGrams', label: '전체 중량', unit: 'g', keyboard: 'decimal-pad' },
  { key: 'proteinGrams', label: '단백질', unit: 'g', keyboard: 'decimal-pad' },
  { key: 'sugarGrams', label: '당류', unit: 'g', keyboard: 'decimal-pad' },
  { key: 'priceWon', label: '한 팩 가격', unit: '원', keyboard: 'number-pad' },
] as const;
const bases = [{ value: '100g', label: '100g 기준' }, { value: 'package', label: '한 팩 전체' }] as const;
const metrics = [
  { value: 'proteinPer100g', label: '단백질', title: '100g당 단백질' },
  { value: 'sugarPer100g', label: '당류', title: '100g당 당류' },
  { value: 'proteinPer1000Won', label: '가격 대비', title: '1,000원당 단백질' },
] as const;
type Metric = typeof metrics[number]['value'];
const errors: Record<string, string> = {
  name: '상품명을 입력해 주세요.',
  packageGrams: '한 팩의 전체 중량을 g으로 입력해 주세요.',
  labelGrams: '선택한 기준과 단백질·당류의 g 값을 확인해 주세요.',
  priceWon: '한 팩 가격을 1원 이상 정수로 입력해 주세요.',
};
function number(text: string) { return /^\d+(?:\.\d{1,2})?$/.test(text.trim()) ? Number(text) : NaN; }

export function NutritionCompare() {
  const [items, setItems] = useState(() => [blank(), blank()]);
  const [result, setResult] = useState<NutritionComparison[] | null>(null);
  const [error, setError] = useState('');
  const [metric, setMetric] = useState<Metric>('proteinPer100g');
  const activeMetric = metrics.find(option => option.value === metric) ?? metrics[0];
  function update(index: number, values: Partial<Draft>) {
    setItems(old => old.map((item, i) => i === index ? { ...item, ...values } : item));
    setResult(null);
    setError('');
  }
  function compare() {
    const calculated = [];
    for (const [index, item] of items.entries()) {
      try {
        calculated.push(nutritionFromLabel({ name: item.name, basis: item.basis, packageGrams: number(item.packageGrams),
          proteinGrams: number(item.proteinGrams), sugarGrams: number(item.sugarGrams), priceWon: number(item.priceWon) }));
      } catch (e) {
        setError('상품 ' + (index + 1) + ': ' + (e instanceof Error ? errors[e.message] ?? '영양표 기준을 확인해 주세요.' : '입력값을 확인해 주세요.'));
        return;
      }
    }
    setError('');
    setResult(calculated);
  }

  return <>
    <AppText muted>상품 두 개의 영양표를 보고 입력하세요. 사용자가 적은 값만 비교하며 이 기록은 저장하지 않아요.</AppText>
    {items.map((item, index) => <Card key={index}>
      <AppText variant="title">상품 {index + 1}</AppText>
      <AppText variant="caption" muted>포장지의 단백질·당류 표기 기준</AppText>
      <SegmentedControl items={bases} value={item.basis} onChange={basis => {
        if ((basis === '100g' || basis === 'package') && item.basis !== basis) {
          update(index, { basis, proteinGrams: '', sugarGrams: '' });
        }
      }}/>
      <View style={styles.fields}>
        {fields.map(field => <View key={field.key} style={field.key === 'name' ? styles.name : styles.amount}>
          <AppText variant="caption" muted>{field.label}{field.unit ? ' (' + field.unit + ')' : ''}</AppText>
          <Field accessibilityLabel={'상품 ' + (index + 1) + ' ' + field.label}
            keyboardType={field.keyboard} maxLength={field.key === 'name' ? 60 : 9}
            value={item[field.key]} onChangeText={value => update(index, { [field.key]: value })}/>
        </View>)}
      </View>
    </Card>)}
    {error ? <InsightCard title="입력값을 확인해 주세요." body={error}/> : null}
    <GlassButton label="입력값으로 비교" onPress={compare}/>
    {result ? <>
      <SectionHeading title="같은 기준으로 비교" detail="직접 입력한 영양표 기준 · 소수점 한 자리까지 표시"/>
      <SegmentedControl items={metrics} value={metric} onChange={value => {
        const option = metrics.find(item => item.value === value);
        if (option) setMetric(option.value);
      }}/>
      <View aria-live="polite" accessibilityLiveRegion="polite">
        <ComparisonResultGraphic title={activeMetric.title} unit="g" values={[
          { label: result[0].name, value: result[0][activeMetric.value] },
          { label: result[1].name, value: result[1][activeMetric.value] },
        ]}/>
      </View>
      <AppText variant="caption" muted>막대 길이는 선택한 항목 안에서만 비교해요.</AppText>
      {result.map((item, index) => <Card key={index} tone="frosted">
        <AppText variant="title">{item.name}</AppText>
        <AppText>100g당 단백질 {item.proteinPer100g.toFixed(1)}g</AppText>
        <AppText>100g당 당류 {item.sugarPer100g.toFixed(1)}g</AppText>
        <AppText>1,000원당 단백질 {item.proteinPer1000Won.toFixed(1)}g</AppText>
      </Card>)}
    </> : null}
  </>;
}

const styles = StyleSheet.create({
  fields: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space.sm },
  name: { width: '100%', gap: t.space.xs },
  amount: { flexBasis: '45%', flexGrow: 1, minWidth: 0, gap: t.space.xs },
});
