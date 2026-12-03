import {useState} from 'react';
import {router} from 'expo-router';
import {AppText,Card,Field,GlassButton,Header,Screen,Row} from '@life/design-system';
import {useLifeSession} from '../../src/LifeSession';
export default function Playbook(){
 const {notes,addNote,removeNote}=useLifeSession();const [draft,setDraft]=useState('');
 return <Screen><Header eyebrow="Personal knowledge" title="My playbook." subtitle="좋은 선택은 좋은 기준에서 시작해요."/><Row title="My Rules" subtitle="실제 판단에 사용하는 규칙" onPress={()=>router.push('/intelligence/rules')}/><Card><Field accessibilityLabel="새 생활 지식" placeholder="나만의 판단 기준" value={draft} onChangeText={setDraft} maxLength={2000}/><GlassButton label="새 지식 추가" disabled={!draft.trim()} onPress={()=>{addNote(draft);setDraft('')}}/><AppText variant="caption" muted>Life Inbox와 공유되는 세션 내 기록입니다.</AppText></Card>{notes.map(n=><Card key={n.id}><AppText variant="caption" muted>MY KNOWLEDGE</AppText><AppText variant="title">{n.text}</AppText><GlassButton label="삭제" onPress={()=>removeNote(n.id)}/></Card>)}</Screen>;
}
