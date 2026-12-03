import React, {type ReactNode} from 'react';
import {View} from 'react-native';
import {Host, BottomSheet, RNHostView} from '@expo/ui';
import {Picker} from '@expo/ui/community/picker';
import {tokens as t} from './tokens';
export function NativeSheet({open,onClose,children}:{open:boolean;onClose:()=>void;children:ReactNode}){
  return <Host matchContents colorScheme="light"><BottomSheet isPresented={open} onDismiss={onClose} snapPoints={['half','full']}><RNHostView><View style={{flex:1,padding:t.space.xl,gap:t.space.lg,backgroundColor:t.color.canvas}}>{children}</View></RNHostView></BottomSheet></Host>;
}
export function PlatformPicker({items,value,onChange}:{items:readonly {label:string;value:string}[];value:string;onChange:(v:string)=>void}){
  return <Picker selectedValue={value} onValueChange={v=>onChange(String(v))} style={{minHeight:48}}>{items.map(item=><Picker.Item key={item.value} label={item.label} value={item.value} color={t.color.ink}/>)}</Picker>;
}
