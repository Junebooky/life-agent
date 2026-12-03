import React,{type ReactNode} from 'react';
import {router} from 'expo-router';
import {Screen,Header,BackButton} from '@life/design-system';
export function DetailScreen({eyebrow,title,subtitle,children}:{eyebrow:string;title:string;subtitle:string;children:ReactNode}){
 return <Screen bottom={48}><BackButton onPress={()=>router.canGoBack()?router.back():router.replace('/home')}/><Header eyebrow={eyebrow} title={title} subtitle={subtitle}/>{children}</Screen>;
}
