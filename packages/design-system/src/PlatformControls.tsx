import React, {type ReactNode} from 'react';
import {Platform, Text, View} from 'react-native';
import {Host, BottomSheet, RNHostView} from '@expo/ui';
import {Picker} from '@expo/ui/community/picker';
import {tokens as t} from './tokens';
export function NativeSheet({open,onClose,children}:{open:boolean;onClose:()=>void;children:ReactNode}){
  return <Host matchContents colorScheme="light"><BottomSheet isPresented={open} onDismiss={onClose} snapPoints={['half','full']}><RNHostView><View style={{flex:1,padding:t.space.xl,gap:t.space.lg,backgroundColor:t.color.canvas}}>{children}</View></RNHostView></BottomSheet></Host>;
}
export function PlatformPicker({label,items,value,onChange}:{label:string;items:readonly {label:string;value:string}[];value:string;onChange:(v:string)=>void}){
  const picker = <Picker selectedValue={value} onValueChange={v=>onChange(String(v))} style={{minHeight:48}}>{items.map(item=><Picker.Item key={item.value} label={item.label} value={item.value} color={t.color.ink}/>)}</Picker>;
  const caption = <Text style={[t.typography.caption,{color:t.color.muted}]}>{label}</Text>;
  // The Expo web picker renders a native select, but does not forward accessible naming props.
  return Platform.OS === 'web'
    ? <label style={{display:'grid',gap:t.space.xs}}>{caption}{picker}</label>
    : <View style={{gap:t.space.xs}}>{caption}{picker}</View>;
}
