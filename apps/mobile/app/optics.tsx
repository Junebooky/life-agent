import React,{useState} from 'react';
import {Switch,View} from 'react-native';
import {AppText,Card,SegmentedControl,tokens} from '@life/design-system';
import OpticalLens from '../../../packages/design-system/src/OpticalLens';
import {DetailScreen} from '../src/DetailScreen';
export default function Optics(){
 const [strength,setStrength]=useState('0.65'),[opaque,setOpaque]=useState(false);
 return <DetailScreen eyebrow="Optical engine · research" title="Light, reimagined." subtitle="Life.의 광학 소재 실험실."><Card><OpticalLens strength={Number(strength)} opaque={opaque}/><AppText variant="caption" muted>LOCAL SYNTHETIC SCENE · 실험용 셰이더, 지원 실패 시 벡터 대체 표현</AppText><SegmentedControl items={[{label:'없음',value:'0'},{label:'Soft',value:'0.35'},{label:'Glass',value:'0.65'},{label:'Deep',value:'1'}]} value={strength} onChange={setStrength}/><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><AppText>불투명 대체 표현</AppText><Switch accessibilityLabel="불투명 대체 표현" value={opaque} onValueChange={setOpaque} trackColor={{false:tokens.color.silver,true:tokens.color.sage}} thumbColor={tokens.color.paper}/></View><AppText muted>직접 만든 배경을 광학적으로 왜곡하는 실험입니다. 실제 화면의 배경을 캡처하거나 버튼에 굴절을 적용하지 않습니다.</AppText></Card></DetailScreen>;
}
