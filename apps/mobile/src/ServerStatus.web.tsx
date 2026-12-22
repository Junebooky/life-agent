import {useEffect, useRef, useState} from 'react';
import {View} from 'react-native';
import {AppText, Card, GlassButton, SectionHeading} from '@life/design-system';

const messages = {
  idle: '아직 연결을 확인하지 않았어요.',
  checking: '서버에서 예시 상품 두 개를 비교하고 있어요.',
  ready: '서버 연결과 예시 계산을 확인했어요.',
  failed: '서버 응답을 확인할 수 없어요. 구매 비교는 이 기기에서 계속 사용할 수 있어요.',
};

export function ServerStatus() {
  const [status,setStatus]=useState<keyof typeof messages>('idle');
  const active=useRef<AbortController|null>(null);
  useEffect(()=>()=>{active.current?.abort();active.current=null;},[]);

  async function check() {
    if(active.current)return;
    const controller=new AbortController();
    active.current=controller;
    setStatus('checking');
    const timeout=setTimeout(()=>controller.abort(),8000);
    try {
      const response=await fetch('/api/health',{
        signal:controller.signal, cache:'no-store', redirect:'error', referrerPolicy:'no-referrer',
      });
      if(!response.ok || !response.headers.get('content-type')?.startsWith('application/json')) {
        throw new Error('Unexpected response');
      }
      const data=await response.json();
      if(data?.service!=='life-agent'||data.comparison!==true)throw new Error('Check failed');
      if(active.current===controller)setStatus('ready');
    } catch {
      if(active.current===controller)setStatus('failed');
    } finally {
      clearTimeout(timeout);
      if(active.current===controller)active.current=null;
    }
  }

  return <>
    <SectionHeading title="웹 서버 연결"/>
    <Card>
      <AppText variant="caption" muted>버튼을 누르면 서버가 예시 값으로 계산을 점검해요. 내 기록은 보내지 않으며 계정 동기화는 지원하지 않아요.</AppText>
      <View aria-live="polite"><AppText>{messages[status]}</AppText></View>
      <GlassButton label={status==='idle'?'서버 연결 확인':status==='checking'?'확인 중':'다시 확인'} disabled={status==='checking'} onPress={check}/>
    </Card>
  </>;
}
