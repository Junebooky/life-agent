import React,{useState,useId} from 'react';
import {View} from 'react-native';
import {GlassSliderVisual} from './GlassSliderVisual';
import {type GlassSliderProps} from './GlassSlider.types';
import {tokens as t} from './tokens';
export type {GlassSliderProps} from './GlassSlider.types';
export function GlassSlider({label,value,min,max,step=1,onChange,disabled=false,unit=''}:GlassSliderProps){
 const [width,setWidth]=useState(0),[active,setActive]=useState(false),[focused,setFocused]=useState(false);
 const id='life-slider-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
 return <View onLayout={e=>setWidth(e.nativeEvent.layout.width)} style={{height:t.slider.hitHeight,width:'100%'}}>
  <GlassSliderVisual width={width} fraction={(value-min)/(max-min)} active={active} focused={focused} disabled={disabled}/>
  <style>{`#${id}{appearance:none;-webkit-appearance:none;background:transparent;outline:none;margin:0;padding:0;border:0;}#${id}::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:${t.slider.thumbWidth}px;height:${t.slider.thumbHeight}px;border:0;background:transparent;}#${id}::-moz-range-thumb{width:${t.slider.thumbWidth}px;height:${t.slider.thumbHeight}px;border:0;background:transparent;}#${id}::-moz-range-track{background:transparent;border:0;}`}</style>
  <input id={id} type="range" aria-label={label} aria-valuetext={String(value)+(unit?' '+unit:'')} min={min} max={max} step={step} value={value} disabled={disabled}
   onChange={e=>onChange(Number(e.currentTarget.value))} onPointerDown={()=>setActive(true)} onPointerUp={()=>setActive(false)} onPointerCancel={()=>setActive(false)} onFocus={()=>setFocused(true)} onBlur={()=>{setFocused(false);setActive(false)}}
   style={{position:'absolute',inset:0,width:'100%',height:'100%',opacity:0,cursor:disabled?'not-allowed':'ew-resize',touchAction:'pan-y'}}/>
 </View>;
}
