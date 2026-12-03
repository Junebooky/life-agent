import { AppText, Card, tokens as t } from '@life/design-system';
import { fitCategories } from '@life/domain';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { FitExperienceRecord } from './FitSession';

export function FitExperienceCard({ record, actions, fitReview = false }: { record: FitExperienceRecord; actions?: ReactNode; fitReview?: boolean }) {
  const category = fitCategories[record.category];
  const measurements = category.fields.map((label, i) =>
    label + ' ' + Number(record.measurements[i].toFixed(2)) + 'cm',
  );
  if (fitReview) return (
    <View testID="fit-experience-review-card">
      <Card style={s.card}>
        <View style={s.group}>
          <Text style={s.caption}>{category.label}</Text>
          <Text style={s.title} accessibilityRole="header">{record.product} · {record.size}</Text>
        </View>
        <View style={s.details}>
          <Text style={s.rating}>만족도 {record.rating}/5</Text>
          {record.note ? <Text style={s.note}>{record.note}</Text> : null}
          <View style={s.measurementGrid}>
            {measurements.map((value, i) => <Text key={category.fields[i]} style={s.measurements}>{value}</Text>)}
          </View>
        </View>
        {actions ? <View style={s.actions}>{actions}</View> : null}
      </Card>
    </View>
  );

  return (
    <Card>
      <AppText variant="caption" muted>{category.label}</AppText>
      <AppText variant="title">{record.product} · {record.size}</AppText>
      <AppText>만족도 {record.rating}/5</AppText>
      {record.note ? <AppText muted>{record.note}</AppText> : null}
      <AppText variant="caption" muted>{measurements.join(' · ')}</AppText>
      {actions}
    </Card>
  );
}


const s=StyleSheet.create({
  card:{padding:t.space.lg,gap:t.space.lg},
  group:{gap:t.space.xs},
  caption:{fontSize:13,lineHeight:18,color:t.color.muted},
  title:{fontSize:19,lineHeight:26,fontWeight:'600',letterSpacing:-.15,color:t.color.ink},
  details:{gap:t.space.sm},
  rating:{fontSize:14,lineHeight:20,fontWeight:'500',color:t.color.ink},
  note:{fontSize:15,lineHeight:22,color:t.color.ink},
  measurementGrid:{flexDirection:'row',flexWrap:'wrap',columnGap:t.space.sm,rowGap:t.space.xs},
  measurements:{flexBasis:'46%',flexGrow:1,minWidth:0,fontSize:13,lineHeight:20,fontVariant:['tabular-nums'],color:t.color.muted},
  actions:{gap:t.space.xs},
});
