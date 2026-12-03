import React,{useState} from 'react';
import {Image,Pressable,StyleSheet,View} from 'react-native';
import {router} from 'expo-router';
import {AppText,Card,Field,GlassButton,Header,Screen,SegmentedControl,InsightCard,GlassSurface,tokens as t} from '@life/design-system';
import {measurementDelta,parseGarmentMeasurements} from '@life/domain';
import {useLifeSession} from './LifeSession';
import {fitAssets,fitColors,fitSizes,measurementLabels,type FitColor,type FitSize} from './fitAssets';
type Page='reference'|'preview'|'compare';
const modes=[{label:'기준 의류',value:'reference'},{label:'착용 프리뷰',value:'preview'},{label:'비교',value:'compare'}] as const;
const sign=(n:number)=>(n>0?'+':'')+String(n);
const impression={S:'좁은 형태',M:'기본 형태',L:'여유 있는 형태',XL:'넓고 긴 형태'} as const;
function GarmentPhoto({color,size,label,small=false}:{color:FitColor;size:FitSize;label:string;small?:boolean}){
 return <View style={[styles.photo,small&&styles.smallPhoto]}><Image source={fitAssets[color][size]} accessibilityLabel={label+' · AI 생성 착용 참고 이미지'} style={styles.image} resizeMode="contain" fadeDuration={0}/><View style={styles.photoLabel}><GlassSurface><View style={styles.pill}><AppText variant="caption">{label}</AppText></View></GlassSurface></View></View>;
}
export default function FitExperience(){
 const {referenceGarment,setReferenceGarment}=useLifeSession();
 const [page,setPage]=useState<Page>('preview'),[size,setSize]=useState<FitSize>('M'),[color,setColor]=useState<FitColor>('sage');
 const [draft,setDraft]=useState(referenceGarment.measurements.map(String)),[name,setName]=useState(referenceGarment.name),[message,setMessage]=useState('');
 const base=referenceGarment.measurements,candidate=fitSizes[size],delta=measurementDelta(base,candidate),palette=fitColors.find(c=>c.key===color)!;
 const summary='기준 대비 가슴 단면 '+sign(delta[1])+'cm, 총장 '+sign(delta[2])+'cm. '+(delta[1]>0?'폭이 더 넓은 의류입니다.':delta[1]<0?'폭이 더 좁은 의류입니다.':'가슴 단면 폭이 같습니다.');
 function save(){try{const values=parseGarmentMeasurements(draft);setReferenceGarment({measurements:values,name:name.trim()||'기준 티셔츠',custom:true});setMessage('현재 앱 세션에 저장했습니다. 비교 수치에 즉시 반영됩니다.');}catch{setMessage('네 항목에 0보다 크고 200 이하인 cm 값을 입력하세요.');}}
 return <Screen key={page} bottom={48}>
 <GlassButton label="돌아가기" onPress={()=>router.canGoBack()?router.back():router.replace('/home')}/>
 <Header eyebrow="Fit studio · pro" title={page==='reference'?'Your favorite fit.':page==='compare'?'See the difference.':'Find your fit.'} subtitle={page==='reference'?'가장 만족한 옷을 나만의 기준으로.':page==='compare'?'같은 조건의 참고 이미지와 실측 차이.':'입었을 때의 대략적인 인상을 확인하세요.'}/>
 <SegmentedControl items={modes} value={page} onChange={v=>setPage(v as Page)}/>
 {page==='preview'?<>
 <GarmentPhoto color={color} size={size} label={size+' · '+impression[size]}/>
 <Card><View style={styles.row}><AppText variant="caption" muted>COLOR</AppText><AppText>{palette.label}</AppText></View>
 <View style={styles.swatches}>{fitColors.map(c=><Pressable key={c.key} accessibilityRole="button" accessibilityLabel={c.label} accessibilityState={{selected:c.key===color}} onPress={()=>setColor(c.key)} style={[styles.swatchWrap,c.key===color&&styles.selectedSwatch]}><View style={[styles.swatch,{backgroundColor:c.hex}]}/><AppText variant="caption" center>{c.label.split(' ')[0]}</AppText></Pressable>)}</View>
 <AppText variant="caption" muted>SIZE · 가상 상품</AppText><SegmentedControl items={(Object.keys(fitSizes) as FitSize[]).map(s=>({label:s,value:s}))} value={size} onChange={s=>setSize(s as FitSize)}/>
 <AppText variant="heading">기준 대비 총장 {sign(delta[2])}cm</AppText><AppText muted>{summary}</AppText><GlassButton label="기준 의류와 비교" onPress={()=>setPage('compare')}/></Card>
 </>:page==='reference'?<>
 <GarmentPhoto color="sage" size="M" label="예시 착용 이미지"/>
 <Card><AppText variant="caption" muted>{referenceGarment.custom?'USER PROVIDED · 직접 입력':'EXAMPLE · 초기 가상 실측'}</AppText><AppText variant="title">기준 의류 이름</AppText><Field accessibilityLabel="기준 의류 이름" value={name} maxLength={60} onChangeText={setName}/>
 {[0,2].map(start=><View key={start} style={styles.fields}>{[start,start+1].map(i=><View key={i} style={styles.field}><AppText variant="caption" muted>{measurementLabels[i]} (cm)</AppText><Field accessibilityLabel={measurementLabels[i]+' cm'} keyboardType="decimal-pad" value={draft[i]} maxLength={6} onChangeText={v=>{setDraft(old=>old.map((x,j)=>j===i?v:x));setMessage('')}}/></View>)}</View>)}
 <AppText variant="caption" muted>가슴 단면은 옷을 평평하게 놓고 잰 폭입니다. 신체 가슴둘레가 아닙니다. 예시 착용 사진은 입력한 실측에 따라 변하지 않습니다.</AppText><GlassButton label="기준 실측 저장" onPress={save}/>{message!==''&&<AppText>{message}</AppText>}</Card>
 </>:<>
 <View style={styles.fields}><View style={styles.field}><GarmentPhoto small color="sage" size="M" label="기준 예시"/><AppText>{referenceGarment.name}</AppText><AppText variant="caption" muted>고정 M 이미지 · 실제 기준 의류 사진 아님</AppText></View><View style={styles.field}><GarmentPhoto small color={color} size={size} label={'후보 '+size}/><AppText>구매 후보</AppText><AppText variant="caption" muted>{palette.label} · {size}</AppText></View></View>
 <AppText variant="heading">실측 차이</AppText>{[0,2].map(start=><View key={start} style={styles.fields}>{[start,start+1].map(i=><Card key={i} style={{flex:1}}><AppText variant="caption" muted>{measurementLabels[i]}</AppText><AppText variant="display">{sign(delta[i])}<AppText variant="caption" muted> cm</AppText></AppText><AppText variant="caption" muted>{base[i]} → {candidate[i]} cm</AppText></Card>)}</View>)}
 <InsightCard title="실측 기준으로 비교하세요." body={summary+' 실제 착용감은 체형과 소재에 따라 달라집니다.'}/><GlassButton label="착용 프리뷰로 돌아가기" onPress={()=>setPage('preview')}/>
 </>}
 <AppText variant="caption" muted>AI 생성 모델의 예시 착용 사진을 색상·형태별로 제한 변형했습니다. 실제 사용자 신체, 원단 물성, 상품별 핏을 계산하지 않습니다. 후보 실측은 가상 데이터이며 기준 실측은 앱 세션에서만 저장됩니다.</AppText>
 </Screen>;
}
const styles=StyleSheet.create({
 photo:{width:'100%',aspectRatio:372/588,maxHeight:500,borderRadius:t.radius.lg,backgroundColor:'#E5E4E5',overflow:'hidden',position:'relative'},
 smallPhoto:{maxHeight:300},image:{width:'100%',height:'100%'},photoLabel:{position:'absolute',left:t.space.sm,top:t.space.sm},pill:{paddingHorizontal:t.space.md,paddingVertical:t.space.sm},
 row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:t.space.sm},swatches:{flexDirection:'row',justifyContent:'space-around',gap:t.space.xs,paddingVertical:t.space.sm},
 swatchWrap:{alignItems:'center',gap:t.space.xs,padding:4,borderRadius:t.radius.md,flex:1},selectedSwatch:{backgroundColor:t.color.selected},swatch:{width:42,height:42,borderRadius:21},
 fields:{flexDirection:'row',gap:t.space.sm},field:{flex:1,minWidth:0,gap:t.space.xs}
});
