import React,{type ReactNode} from 'react';
import {router} from 'expo-router';
import {Screen,Header,GlassButton} from '@life/design-system';
export function DetailScreen({eyebrow,title,subtitle,children}:{eyebrow:string;title:string;subtitle:string;children:ReactNode}){
 return <Screen bottom={48}><GlassButton label="돌아가기" onPress={()=>router.canGoBack()?router.back():router.replace('/home')}/><Header eyebrow={eyebrow} title={title} subtitle={subtitle}/>{children}</Screen>;
}
