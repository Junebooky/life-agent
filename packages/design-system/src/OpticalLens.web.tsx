import React,{useEffect,useState,Component,type ReactNode,type ComponentType} from 'react';
import {LoadSkiaWeb} from '@shopify/react-native-skia/lib/module/web';
import OpticalLensFallback from './OpticalLensFallback';
import type {OpticalLensProps} from './OpticalLens.types';
let pending:Promise<ComponentType<OpticalLensProps>>|undefined;
function load(){return pending??=(LoadSkiaWeb().then(()=>import('./OpticalLensSkia')).then(m=>m.default).catch(error=>{pending=undefined;throw error;}));}
class SafeLens extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true}}render(){return this.state.failed?this.props.fallback:this.props.children;}}
export default function OpticalLens(props:OpticalLensProps){
 const [Renderer,setRenderer]=useState<ComponentType<OpticalLensProps>|null>(null);
 useEffect(()=>{if(props.opaque)return;let live=true;load().then(C=>{if(live)setRenderer(()=>C)}).catch(()=>{});return ()=>{live=false}},[props.opaque]);
 const fallback=<OpticalLensFallback {...props}/>;
 return Renderer&&!props.opaque?<SafeLens fallback={fallback}><Renderer {...props}/></SafeLens>:fallback;
}
