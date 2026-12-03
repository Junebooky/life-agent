import React,{useState} from 'react';
import {View,Pressable,StyleSheet} from 'react-native';
import {AppText,Card,Field,GlassButton,AnimatedBar,tokens as t} from '@life/design-system';
import {bodyEase,parseBodyCircumference,type FitCategory} from '@life/domain';
import {useLifeSession} from './LifeSession';
const signed=(n:number)=>(n>0?'+':'')+String(n);
export function BodyFitQuick({category,onProduct,size,onSizeChange}:{category:FitCategory;onProduct:()=>void;size:string;onSizeChange:(v:string)=>void}){
 const {fit}=useLifeSession(),key=category==='pants'?'waist':'chest',label=key==='waist'?'허리둘레':'가슴둘레',body=fit.body[key],product=fit.products[category];
 const [draft,setDraft]=useState(body===undefined?'':String(body)),[editing,setEditing]=useState(body===undefined),[error,setError]=useState('');
 const row=product?.rows.find(r=>r.label===size)??product?.rows[0];
 const result=body!==undefined&&row?bodyEase(category,row.measurements,body):null;
 const max=body===undefined?1:Math.max(body,...(product?.rows.map(r=>bodyEase(category,r.measurements,body).garment)??[]));
 return <>
 <Card><AppText variant="caption" muted>MY BODY · 직접 측정</AppText>{editing?<><AppText variant="title">{label} (cm)</AppText><Field accessibilityLabel={'내 '+label+' cm'} value={draft} onChangeText={v=>{setDraft(v);setError('')}} keyboardType="decimal-pad" placeholder="직접 측정한 둘레" maxLength={8}/><AppText variant="caption" muted>{key==='waist'?'바지 허리밴드가 위치할 곳의 신체 둘레를 재세요.':'줄자를 가슴의 가장 넓은 부분에 수평으로 둘러 측정하세요.'} 단면이 아닌 둘레입니다.</AppText>{error!==''&&<AppText>{error}</AppText>}<GlassButton label="신체 치수 적용" onPress={()=>{try{fit.saveBody(key,parseBodyCircumference(draft));setEditing(false);setError('')}catch{setError('0보다 크고 300 이하인 cm 값을 입력하세요.')}}}/></>:<><View style={s.row}><AppText variant="title">내 {label} {body}cm</AppText><Pressable accessibilityRole="button" onPress={()=>{setDraft(String(body));setEditing(true)}} style={s.tap}><AppText muted>수정</AppText></Pressable></View><Pressable accessibilityRole="button" onPress={()=>{fit.clearBody(key);setDraft('');setEditing(true)}} style={s.tap}><AppText variant="caption" muted>신체 치수 삭제</AppText></Pressable></>}</Card>
 <Card><View style={s.row}><View style={{flex:1,gap:t.space.xs}}><AppText variant="title">{product?.name??'상품 사이즈표 없음'}</AppText><AppText variant="caption" muted>{product?.source==='example'?'가상 상품 · 예시 실측':'직접 입력한 사이즈표'}</AppText></View><Pressable accessibilityRole="button" onPress={onProduct} style={s.tap}><AppText muted>상품 입력</AppText></Pressable></View>
 {product&&<View style={s.sizes}>{product.rows.map(r=><Pressable key={r.label} accessibilityRole="button" accessibilityState={{selected:r.label===row?.label}} onPress={()=>onSizeChange(r.label)} style={[s.size,r.label===row?.label&&{backgroundColor:t.color.selected}]}><AppText center>{r.label}</AppText></Pressable>)}</View>}
 {result&&<><AppText variant="display">{signed(result.ease)} cm</AppText><AppText variant="title">{result.ease>0?'신체 둘레보다 넉넉한 치수':result.ease<0?'신체 둘레보다 작은 치수':'신체 둘레와 같은 치수'}</AppText>
 <View style={s.visual}><View style={s.row}><AppText>내 {label}</AppText><AppText>{result.body} cm</AppText></View><AnimatedBar fraction={result.body/max} label={'신체 둘레 '+result.body+' cm'}/><View style={s.row}><AppText>의류 예상 둘레</AppText><AppText>{result.garment} cm</AppText></View><AnimatedBar fraction={result.garment/max} label={'의류 예상 둘레 '+result.garment+' cm'}/><AppText variant="caption" muted>두 막대는 동일한 축척입니다.</AppText></View>
 <AppText muted>상품 {key==='waist'?'허리':'가슴'} 단면 × 2 − 내 {label} = {signed(result.ease)}cm. {result.ease<0?'신축성에 따라 착용 가능성이 달라질 수 있습니다.':'여유분이 있다고 해서 실제 핏이 보장되지는 않습니다.'}</AppText></>}
 {!result&&<AppText muted>신체 둘레와 상품 사이즈표를 입력하면 여유분을 비교할 수 있어요.</AppText>}
 <AppText variant="caption" muted>평면 단면을 두 배로 계산한 예상 둘레입니다. 소재, 측정 위치, 패턴, 신축성에 따라 실제 착용감이 달라집니다. 신체 기준에서는 기장이나 어깨 핏을 추정하지 않습니다.</AppText></Card>
 </>;
}
const s=StyleSheet.create({row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:t.space.sm},tap:{minHeight:44,justifyContent:'center',paddingHorizontal:t.space.sm},sizes:{flexDirection:'row',flexWrap:'wrap',gap:t.space.sm},size:{flexGrow:1,minHeight:44,minWidth:48,backgroundColor:t.color.canvas,borderRadius:t.radius.pill,justifyContent:'center',paddingHorizontal:t.space.md},visual:{backgroundColor:t.color.canvas,borderRadius:t.radius.lg,padding:t.space.lg,gap:t.space.md}});
