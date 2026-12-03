import { useState } from 'react';
import { router } from 'expo-router';
import { AppText, Card, EditorialPanel, Field, GlassButton, Header, InsightCard, Row, Screen, SectionHeading } from '@life/design-system';
import { useLifeSession } from '../../src/LifeSession';

export default function Playbook() {
  const { notes, addNote, removeNote } = useLifeSession();
  const [draft, setDraft] = useState('');
  return <Screen>
    <Header eyebrow="Life playbook" title="나만의 기준" subtitle="다음 선택에도 쓰고 싶은 기준을 적어두세요."/>
    <EditorialPanel>
      <Field accessibilityLabel="새 생활 지식" placeholder="예: 옷을 살 땐 사이즈보다 실측을 본다." value={draft} onChangeText={setDraft} maxLength={2000} multiline/>
      <GlassButton label="기준 추가" disabled={!draft.trim()} onPress={() => { addNote(draft); setDraft(''); }}/>
      <AppText variant="caption" muted>기준은 현재 세션에만 남아요.</AppText>
    </EditorialPanel>
    <SectionHeading title="저장한 기준" detail={notes.length + '개'}/>
    {!notes.length && <InsightCard title="아직 기준이 없어요." body="다음에 다시 쓰고 싶은 기준을 위에 적어보세요."/>}
    {notes.map(note => <Card key={note.id}><AppText>{note.text}</AppText><GlassButton label="삭제" onPress={() => removeNote(note.id)}/></Card>)}
    <Row title="My Rules" subtitle="비교에 적용하는 규칙 확인" onPress={() => router.push('/intelligence/rules')}/>
  </Screen>;
}
