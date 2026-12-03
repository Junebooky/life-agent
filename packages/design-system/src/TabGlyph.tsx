import React from 'react';
import Svg,{Path,Circle,Rect} from 'react-native-svg';
import {tokens as t} from './tokens';
export function TabGlyph({name,selected}:{name:string;selected:boolean}) {
  const color=selected?t.color.ink:t.color.muted;
  const common={stroke:color,strokeWidth:selected?1.7:1.45,strokeLinecap:'round' as const,strokeLinejoin:'round' as const,fill:'none'};
  return <Svg width={23} height={23} viewBox="0 0 24 24" accessible={false}>
    {name==='home'?<Path {...common} d="M3.5 10.5 12 3l8.5 7.5v9.2a1.3 1.3 0 0 1-1.3 1.3H15v-6H9v6H4.8a1.3 1.3 0 0 1-1.3-1.3Z"/>:
    name==='agent'?<Path {...common} d="m12 2.5 2.6 6.9 6.9 2.6-6.9 2.6-2.6 6.9-2.6-6.9-6.9-2.6 6.9-2.6Z"/>:
    name==='playbook'?<><Rect {...common} x="4.5" y="3.5" width="15" height="17" rx="3"/><Path {...common} d="M8.5 8h7m-7 4h7m-7 4h4.5"/></>:
    <><Circle {...common} cx="12" cy="7.5" r="3.6"/><Path {...common} d="M4.5 20v-1.3q0-5.3 7.5-5.3t7.5 5.3V20"/></>}
  </Svg>;
}
