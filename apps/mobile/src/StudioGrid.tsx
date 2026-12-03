import { router } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { StudioCard, tokens as t, type ArtKind } from '@life/design-system';

const studios = [
  { kind: 'fit', title: 'Fit Studio', subtitle: '내 옷과 실측 비교', route: '/studios/fit' },
  { kind: 'color', title: 'Color Studio', subtitle: '색에 따라 달라지는 인상', route: '/studios/color' },
  { kind: 'food', title: 'Nutrition', subtitle: '같은 기준으로 영양 비교', route: '/studios/food' },
  { kind: 'shop', title: 'Smart Shopping', subtitle: '구매 전에 한 번 더 비교', route: '/studios/shop' },
] as const satisfies ReadonlyArray<{ kind: ArtKind; title: string; subtitle: string; route: string }>;

export function StudioGrid() {
  const { width } = useWindowDimensions();
  const rows = width >= 720 ? [studios] : [studios.slice(0, 2), studios.slice(2)];
  return (
    <View style={s.grid}>
      {rows.map(row => (
        <View key={row[0].kind} style={s.row}>
          {row.map(item => (
            <StudioCard key={item.kind} kind={item.kind} title={item.title} subtitle={item.subtitle} onPress={() => router.push(item.route)}/>
          ))}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  grid: { gap: t.space.sm },
  row: { flexDirection: 'row', gap: t.space.sm },
});
