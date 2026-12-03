import React,{useMemo,useRef,useState} from 'react';
import {PanResponder,View} from 'react-native';
import {GlassSliderVisual} from './GlassSliderVisual';
import {sliderValue,type GlassSliderProps} from './GlassSlider.types';
import {tokens as t} from './tokens';
export type {GlassSliderProps} from './GlassSlider.types';
export function GlassSlider(props:GlassSliderProps){
 const {label,value,min,max,step=1,onChange,disabled=false,unit=''}=props;
 const [width,setWidth]=useState(0),[active,setActive]=useState(false);
 const latest=useRef({props,width});latest.current={props,width};
 const origin=useRef(0);
 const responder=useMemo(()=>{
  function apply(x:number){const {props:p,width:w}=latest.current;if(p.disabled||w<=t.slider.thumbWidth)return;const f=Math.max(0,Math.min(1,(x-t.slider.thumbWidth/2)/(w-t.slider.thumbWidth)));p.onChange(sliderValue(p.min+f*(p.max-p.min),p.min,p.max,p.step));}
  return PanResponder.create({
   onStartShouldSetPanResponder:()=>!latest.current.props.disabled,
   onMoveShouldSetPanResponder:(_,g)=>!latest.current.props.disabled&&Math.abs(g.dx)>Math.abs(g.dy),
   onPanResponderGrant:e=>{origin.current=e.nativeEvent.locationX;setActive(true);apply(origin.current);},
   onPanResponderMove:(_,g)=>apply(origin.current+g.dx),
   onPanResponderRelease:()=>setActive(false),onPanResponderTerminate:()=>setActive(false),
   onPanResponderTerminationRequest:()=>true
  });
 },[]);
 return <View accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityState={{disabled}} accessibilityValue={{min,max,now:value,text:String(value)+(unit?' '+unit:'')}}
  accessibilityActions={[{name:'increment'},{name:'decrement'}]} onAccessibilityAction={e=>{if(!disabled){const action=e.nativeEvent.actionName;if(action==='increment'||action==='decrement')onChange(sliderValue(value+(action==='increment'?step:-step),min,max,step));}}}
  onLayout={e=>setWidth(e.nativeEvent.layout.width)} style={{height:t.slider.hitHeight,width:'100%'}} {...responder.panHandlers}>
  <GlassSliderVisual width={width} fraction={(value-min)/(max-min)} active={active} disabled={disabled}/>
 </View>;
}
