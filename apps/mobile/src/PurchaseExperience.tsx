import React,{useState} from 'react';
import {StyleSheet,View} from 'react-native';
import {router} from 'expo-router';
import {AppText,Card,CinematicPressable,Field,GlassButton,GlassSlider,InsightCard,Row,SectionHeading,SegmentedControl,LivingNumber,AnimatedBar,tokens as t} from '@life/design-system';
import {fitCategories,fitRanking,purchaseAmounts,purchaseValue,type FitCategory,type PurchaseValue,type PurchaseInput} from '@life/domain';
import {useLifeSession} from './LifeSession';
import {defaultFitPreferences} from './FitSession';
import {purchaseIntents,type PurchaseIntent,type PurchaseFitEvidence} from './PurchaseRecord';
const won=(v:number)=>Math.round(v).toLocaleString()+'원';
export function PurchaseExperience({captureId,lensId}:{captureId?:string;lensId?:string}){
 const {fit,captures,purchases,savePurchase,lensRecords,memories}=useLifeSession();
 const lens=lensRecords.find(r=>String(r.id)===lensId);
 const capture=captures.find(c=>c.kind==='link'&&(String(c.id)===captureId||(lens?.source.kind==='capture'&&c.id===lens.source.id)));
 const budgetMemory=memories.find(m=>m.scope==='budget'),usesMemory=memories.find(m=>m.scope==='uses');
 const [name,setName]=useState(lens?.name??''),[price,setPrice]=useState(lens?String(lens.price):''),[budget,setBudget]=useState(''),[maintenance,setMaintenance]=useState('0');
 const [uses,setUses]=useState(40),[similar,setSimilar]=useState(0),[category,setCategory]=useState<FitCategory|''>(''),[size,setSize]=useState(''),[intent,setIntent]=useState<PurchaseIntent>('wait'),[saved,setSaved]=useState<{id:number;signature:string}|null>(null);
 const realCategories=(Object.keys(fitCategories) as FitCategory[]).filter(c=>fit.products[c]?.source==='user'&&(!capture||fit.products[c]?.url===capture.content)&&(!lens||fit.products[c]?.name===lens.name));
 const product=category&&realCategories.includes(category)?fit.products[category]:undefined;
 const reference=category?fit.references.find(r=>r.id===fit.selectedReferences[category]&&r.source!=='example'&&r.category===category)??fit.references.find(r=>r.category===category&&r.source!=='example'):undefined;
 const activeSize=product?.rows.find(r=>r.label===size)??product?.rows[0];
 const prefs=category?(fit.preferences[category]??defaultFitPreferences(category)):undefined;
 const comparison=category&&reference&&activeSize&&prefs?fitRanking(category,reference.measurements,[activeSize],prefs.weights,prefs.tolerances)[0]:undefined;
 const evidence:PurchaseFitEvidence|undefined=category&&reference&&product&&comparison?{category,reference:reference.name,product:product.name,size:comparison.label,delta:[...comparison.delta],within:comparison.within}:undefined;
 const candidate=product?.name??name.trim();
 const input:PurchaseInput={...purchaseAmounts({price,maintenance,budget}),uses,similarCount:similar};
 let result:PurchaseValue|null=null;
 try{result=purchaseValue(input)}catch{}
 const sourceUrl=capture?.content??product?.url??'';
 const signature=JSON.stringify({candidate,sourceUrl,input,intent,evidence});
 const isSaved=saved?.signature===signature&&purchases.some(record=>record.id===saved.id);
 function save(){if(!result||!candidate||isSaved)return;const id=savePurchase({name:candidate,sourceUrl,input,result,intent,fit:evidence,createdAt:new Date().toISOString()});setSaved({id,signature});}
 return <>
 <AppText muted>가격만이 아니라 실제 사용할 가치를 비교해 보세요. 계산은 직접 입력한 예상값과 확인된 실측을 사용합니다.</AppText>
 {capture&&<Card><AppText variant="caption" muted>INBOX에서 가져온 링크 · 내용 자동 추출 안 함</AppText><AppText>{capture.content}</AppText></Card>}
 {lens&&<AppText variant="caption" muted>Life Lens에서 확인한 상품명과 가격을 불러왔어요. 필요하면 수정하세요.</AppText>}
 <SectionHeading title="구매 후보"/>
 {(budgetMemory||usesMemory)&&<Card tone="frosted"><AppText variant="caption" muted>MY MEMORY · 직접 승인한 구매 기준</AppText>{budgetMemory&&<Row title={(budgetMemory.value??0).toLocaleString()+'원 예산 적용'} subtitle="기억에서 불러오기 · 현재 입력값 변경" onPress={()=>setBudget(String(budgetMemory.value??0))}/>}
 {usesMemory&&<Row title={usesMemory.value+'회 사용 기준 적용'} subtitle="기억에서 불러오기 · 현재 입력값 변경" onPress={()=>setUses(usesMemory.value??40)}/>}
 <Row title="기억 관리" subtitle="Life Memory에서 수정 및 삭제" onPress={()=>router.push('/intelligence/memory')}/></Card>}
 {realCategories.length>0&&<Card><AppText variant="caption" muted>FIT STUDIO 연결 · 직접 등록한 상품만</AppText><SegmentedControl items={[{value:'',label:'직접 입력'},...realCategories.map(c=>({value:c,label:fitCategories[c].label}))]} value={category} onChange={v=>{setCategory(v as FitCategory|'');setSize('')}}/>{product&&<><AppText variant="title">{product.name}</AppText><AppText variant="caption" muted>비교 사이즈</AppText><View style={s.sizes}>{product.rows.map(r=><CinematicPressable key={r.label} selected={activeSize?.label===r.label} accessibilityLabel={r.label+' 구매 후보 사이즈'} onPress={()=>setSize(r.label)} emphasis="compact" surfaceStyle={[s.sizeChip,activeSize?.label===r.label&&s.sizeSelected]}><AppText center>{r.label}</AppText></CinematicPressable>)}</View></>}</Card>}
 <Card>{!product&&<View style={s.nameField}><AppText variant="caption" muted>상품 이름</AppText><Field accessibilityLabel="구매 후보 이름" value={name} onChangeText={setName} maxLength={80} placeholder="상품명"/></View>}
 <View style={s.fields}>{[
   {label:'상품 가격',value:price,set:setPrice,amount:input.price,minimum:1},
   {label:'구매 예산 (선택)',value:budget,set:setBudget,amount:input.budget,minimum:0},
   {label:'예상 총 유지비',value:maintenance,set:setMaintenance,amount:input.maintenance,minimum:0},
 ].map(f=>{
   const invalid=Number.isNaN(f.amount)&&(f.value.length>0||f.minimum===0);
   return <View key={f.label} style={s.field}>
     <AppText variant="caption" muted>{f.label}</AppText>
     <Field accessibilityLabel={f.label} value={f.value} onChangeText={f.set} invalid={invalid} keyboardType="number-pad" placeholder="원"/>
     {invalid&&<AppText variant="caption">{f.minimum}원부터 10억 원까지 입력해 주세요.</AppText>}
   </View>;
 })}</View>
 <AppText variant="caption" muted>59,000원처럼 쉼표와 원을 포함해 붙여 넣어도 돼요.</AppText>
 <View style={s.sliderGroup}><View style={s.row}><AppText>예상 사용 횟수</AppText><AppText variant="heading">{uses}회</AppText></View><GlassSlider label="예상 사용 횟수" value={uses} min={5} max={150} step={5} onChange={setUses} unit="회"/><View style={s.row}><AppText variant="caption" muted>5회</AppText><AppText variant="caption" muted>150회</AppText></View></View>
 <View style={s.sliderGroup}><View style={s.row}><AppText>비슷한 보유품 (직접 입력)</AppText><AppText variant="heading">{similar}개</AppText></View><GlassSlider label="비슷한 보유품" value={similar} min={0} max={10} step={1} onChange={setSimilar} unit="개"/></View>
 <AppText variant="caption" muted>사용 횟수와 보유품 수는 추정·직접 입력값이며 자동 재고 분석이 아닙니다.</AppText>
 </Card>
 {result?<Card tone="frosted"><AppText variant="caption" muted>PERSONAL VALUE · 예상</AppText><LivingNumber value={result.costPerUse} decimals={0} unit="원"/><AppText>예상 1회 사용 비용</AppText><AppText variant="caption" muted>총 비용 {won(result.totalCost)} ÷ {uses}회</AppText>
 {result.remainingBudget!==null&&<><View style={s.row}><AppText>{result.withinBudget?'구매 후 남는 예산':'구매 예산 초과'}</AppText><AppText>{won(Math.abs(result.remainingBudget))}</AppText></View><AnimatedBar fraction={input.budget!>0?Math.min(1,input.price/input.budget!):1} label="구매 예산 사용 비율"/><AppText variant="caption" muted>구매 예산은 상품 가격 기준이며, 총 유지비는 사용 비용에 포함합니다.</AppText></>}
 <AppText muted>{similar?'유사 보유품 '+similar+'개를 직접 입력했어요. 기존 물건으로 대체할 수 있는지 확인하세요.':'유사 보유품을 0개로 입력했어요.'}</AppText>
 </Card>:<InsightCard title={price.trim()?"입력한 금액을 확인해 주세요.":"상품 가격을 입력해 주세요."} body="예상 사용 횟수에 따라 한 번 쓸 때 드는 비용을 보여드려요."/>}
 <SectionHeading title="나에게 맞는가?"/>
 {evidence?<Card><AppText variant="caption" muted>직접 확인한 기준 의류 · {evidence.reference}</AppText><AppText variant="title">{evidence.size} · {evidence.within?'설정한 실측 허용 범위 내':'실측 허용 범위 초과'}</AppText><AppText>{fitCategories[evidence.category].fields.map((l,i)=>l+' '+(evidence.delta[i]>0?'+':'')+evidence.delta[i]+'cm').join(' · ')}</AppText><AppText variant="caption" muted>실측 비교일 뿐 실제 착용 성공률은 아닙니다.</AppText><Row title="의류 그래픽 비교 열기" subtitle="Fit Studio의 등록 상품" onPress={()=>router.push({pathname:'/studios/fit',params:{category:evidence.category}})}/></Card>:<Row title="Fit Studio에서 실측 확인" subtitle="실제 등록 상품과 기준 의류를 선택하면 연결됩니다." onPress={()=>router.push('/studios/fit')}/>}
 <Card><AppText variant="title">나의 판단</AppText><SegmentedControl items={purchaseIntents} value={intent} onChange={v=>setIntent(v as PurchaseIntent)}/><AppText variant="caption" muted>Life.가 구매 여부를 대신 정하지 않습니다. 비교 근거와 내가 선택한 판단을 현재 세션에 기록합니다. Fit 실측 차이도 기록 당시의 값으로 남으며 선택 기록에서 별도 삭제할 수 있습니다.</AppText>{!candidate&&result&&<AppText variant="caption" muted>기록하려면 상품 이름을 입력해 주세요.</AppText>}<GlassButton label={isSaved?'현재 판단 기록됨':'내 판단 기록하기'} disabled={!result||!candidate||isSaved} onPress={save}/></Card>
 <Row title="선택 기록" subtitle={'구매 판단 '+purchases.length+'개 · '+(purchases.length>=2?'두 상품 비교하기':'현재 세션')} onPress={()=>router.push('/intelligence/decision-history')}/>
 </>;
}
const s=StyleSheet.create({fields:{flexDirection:'row',flexWrap:'wrap',gap:t.space.md},field:{flexBasis:'45%',flexGrow:1,minWidth:0,gap:t.space.xs},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:t.space.sm},sliderGroup:{gap:t.space.xs,paddingTop:t.space.md},nameField:{gap:t.space.xs},sizes:{flexDirection:'row',flexWrap:'wrap',gap:t.space.sm},sizeChip:{minWidth:48,minHeight:44,justifyContent:'center',paddingHorizontal:t.space.md,borderRadius:t.radius.pill,backgroundColor:t.color.canvas},sizeSelected:{backgroundColor:t.color.selected}});
