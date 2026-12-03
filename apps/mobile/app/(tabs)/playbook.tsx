import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText, Card, CinematicPressable, Field, GlassButton, Header, InsightCard, Row, Screen, SectionHeading, tokens as t } from '@life/design-system';
import { useLifeSession } from '../../src/LifeSession';

function noteExcerpt(text: string) {
  const chars = Array.from(text.trim().replace(/\s+/g, ' '));
  return chars.slice(0, 42).join('') + (chars.length > 42 ? '…' : '');
}

export default function Playbook() {
  const { notes, addNote, removeNote } = useLifeSession();
  const [draft, setDraft] = useState('');
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);
  const [notice, setNotice] = useState('');

  function saveDraft() {
    const text = draft.trim();
    if (!text) return;
    if (notes.some(note => note.text === text)) {
      setNotice('이미 추가한 기준이에요.');
      return;
    }
    addNote(text);
    setDraft('');
    setNotice('기준을 추가했어요.');
  }

  return <Screen>
    <Header eyebrow="Life playbook" title="나만의 기준" subtitle="다음 선택에도 쓰고 싶은 기준을 적어두세요."/>
    <Card tone="frosted">
      <Field accessibilityLabel="새 생활 지식" placeholder="예: 옷을 살 땐 사이즈보다 실측을 본다." value={draft} onChangeText={value => { setDraft(value); setNotice(''); }} maxLength={2000} multiline/>
      <GlassButton label="기준 추가" disabled={!draft.trim()} onPress={saveDraft}/>
      <View aria-live="polite" accessibilityLiveRegion="polite">
        {notice ? <AppText variant="caption" muted>{notice}</AppText> : null}
      </View>
      <AppText variant="caption" muted>이 세션에만 남고, 새로고침하면 사라져요.</AppText>
    </Card>
    <SectionHeading title="저장한 기준" detail={notes.length + '개'}/>
    {!notes.length && <InsightCard title="아직 기준이 없어요." body="다음에 다시 쓰고 싶은 기준을 위에 적어보세요."/>}
    {notes.map(note => {
      const confirming = pendingDelete === note.id;
      const excerpt = noteExcerpt(note.text);
      return <Card key={note.id}>
        <AppText>{note.text}</AppText>
        {confirming && <View aria-live="polite" accessibilityLiveRegion="polite"><AppText variant="caption" muted>이 기준을 삭제할까요?</AppText></View>}
        <View style={styles.actions}>
          <CinematicPressable style={styles.target} surfaceStyle={styles.action}
            accessibilityLabel={(confirming ? '취소: ' : '삭제: ') + excerpt}
            onPress={() => { setPendingDelete(confirming ? null : note.id); setNotice(''); }}>
            <AppText variant="caption" center>{confirming ? '취소' : '삭제'}</AppText>
          </CinematicPressable>
          {confirming && <CinematicPressable style={styles.target} surfaceStyle={[styles.action, styles.confirm]}
            accessibilityLabel={'삭제 확인: ' + excerpt}
            onPress={() => {
              removeNote(note.id);
              setPendingDelete(null);
              setNotice('기준을 삭제했어요.');
            }}>
            <AppText variant="caption" center>삭제 확인</AppText>
          </CinematicPressable>}
        </View>
      </Card>;
    })}
    <Row title="My Rules" subtitle="비교 참고 기준과 가상 평가 필터" onPress={() => router.push('/intelligence/rules')}/>
  </Screen>;
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: t.space.sm, alignSelf: 'flex-end' },
  target: { minWidth: 64, minHeight: 44 },
  action: { justifyContent: 'center', paddingHorizontal: t.space.md, borderRadius: t.radius.pill, backgroundColor: t.color.canvas },
  confirm: { backgroundColor: t.color.selected },
});
