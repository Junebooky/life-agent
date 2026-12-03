import React,{useMemo,useState} from 'react';
import {View} from 'react-native';
import {Canvas,Fill,Shader,Skia} from '@shopify/react-native-skia';
import OpticalLensFallback from './OpticalLensFallback';
import type {OpticalLensProps} from './OpticalLens.types';
// Samples a synthetic, local scene at displaced coordinates. Never captures screen content.
const code=`
uniform float2 resolution;
uniform float strength;
half3 scene(float2 p) {
  half3 base=mix(half3(.92,.91,.95),half3(.87,.91,.93),clamp(p.x,0.,1.));
  float a=1.-smoothstep(.14,.23,length(p-float2(.15,.30)));
  float b=1.-smoothstep(.16,.25,length(p-float2(.85,.73)));
  base=mix(base,half3(.68,.77,.84),a*.8);
  base=mix(base,half3(.80,.70,.77),b*.8);
  float bands=.5+.5*sin(p.x*30.+p.y*8.);
  return mix(base,half3(.98,.97,.99),bands*.18);
}
half4 main(float2 pos) {
  float2 uv=pos/resolution;
  float2 p=(pos-resolution*.5)/min(resolution.x,resolution.y);
  float r=length(p)/.37;
  half3 bg=scene(uv);
  if(r>1.) {
    float shadow=exp(-pow((r-1.)*6.,2.))*.09;
    return half4(bg-shadow,1.);
  }
  float z=sqrt(max(0.,1.-r*r));
  float2 shift=p*(.18+.30*(1.-z))*strength;
  half3 c=scene(uv-shift);
  c.r=scene(uv-shift*1.04).r;
  c.b=scene(uv-shift*.96).b;
  float edge=pow(1.-z,2.);
  float light=pow(max(0.,dot(normalize(float3(p/.37,z)),normalize(float3(-.45,-.55,.85)))),18.);
  c=mix(c,half3(.93,.91,.98),.12+edge*.16);
  c+=half3(light*.28+edge*.16);
  return half4(clamp(c,0.,1.),1.);
}`;
export default function OpticalLensSkia({strength,opaque}:OpticalLensProps){
 const [width,setWidth]=useState(0);
 const effect=useMemo(()=>{try{return Skia.RuntimeEffect.Make(code);}catch{return null;}},[]);
 if(opaque||!effect)return <OpticalLensFallback strength={strength} opaque={opaque}/>;
 return <View onLayout={e=>setWidth(e.nativeEvent.layout.width)} style={{height:210,width:'100%',borderRadius:20,overflow:'hidden'}}>
 {width>0?<Canvas style={{width,height:210}}><Fill><Shader source={effect} uniforms={{resolution:[width,210],strength:Math.max(0,Math.min(1,strength))}}/></Fill></Canvas>:<OpticalLensFallback strength={strength}/>}
 </View>;
}
