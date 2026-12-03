import React,{useId,useRef,useState} from 'react';
import {Linking,Platform,Pressable,StyleSheet,Text,View,type TextInput} from 'react-native';
import {router} from 'expo-router';
import {AppText,BackButton,Card,CinematicPressable,Field,GlassButton,Header,Screen,SegmentedControl,InsightCard,Row,StatusTag,LivingNumber,FitDeltaBar,GarmentBlueprint,GarmentSizePair,tokens as t} from '@life/design-system';
import {fitCategories,fitRanking,normalizeFitValues,importFitTable,garmentGeometry,fitGeometryBounds,type FitCategory,type FitRank,type FitCandidate} from '@life/domain';
import {BodyFitQuick} from './BodyFitQuick';
import {FitExperienceCard} from './FitExperienceCard';
import {useLifeSession} from './LifeSession';
import {defaultFitPreferences,type FitReference,type FitExperienceRecord} from './FitSession';
type Mode='compare'|'reference'|'product'|'memory';
const modes=[{label:'분석',value:'compare'},{label:'기준 의류',value:'reference'},{label:'상품',value:'product'},{label:'경험',value:'memory'}];
const categories=(Object.keys(fitCategories) as FitCategory[]).map(key=>({label:fitCategories[key].label,value:key}));
const sign=(n:number)=>(n>0?'+':'')+String(n);
const fmt=(n:number)=>Number(n.toFixed(2)).toString();
const options=(numbers:number[])=>numbers.map(n=>({label:String(n),value:String(n)}));
const validURL=(v:string)=>{if(!v.trim())return true;try{const u=new URL(v.trim());return ['http:','https:'].includes(u.protocol)&&!!u.hostname&&!u.username&&!u.password;}catch{return false;}};
function MeasurementFields({labels,values,onChange}:{labels:readonly string[];values:string[];onChange:(v:string[])=>void}){
 return <View style={styles.fieldGrid}>{labels.map((label,i)=><View key={label} style={styles.field}><AppText variant="caption" muted>{label}</AppText><Field accessibilityLabel={label} value={values[i]??''} keyboardType="decimal-pad" maxLength={8} onChangeText={v=>onChange(values.map((x,j)=>j===i?v:x))}/></View>)}</View>;
}
function UnitSelector({unit,onChange}:{unit:'cm'|'in';onChange:(v:'cm'|'in')=>void}){
 return <SegmentedControl items={[{label:'cm',value:'cm'},{label:'inch',value:'in'}]} value={unit} onChange={v=>onChange(v as 'cm'|'in')}/>;
}
type ProductField = 'name' | 'url' | 'table';
function ProductEditor({ category, onDone, sourceUrl }: { category: FitCategory; onDone: () => void; sourceUrl?: string }) {
 const { fit } = useLifeSession();
 const existing = fit.products[category];
 const product = sourceUrl || existing?.source === 'example' ? undefined : existing;
 const labels = fitCategories[category].fields;
 const [name, setName] = useState(product?.name ?? '');
 const [url, setUrl] = useState(sourceUrl ?? product?.url ?? '');
 const [table, setTable] = useState(product?.rows.map(row => [row.label, ...row.measurements].join(',')).join('\n') ?? '');
 const [unit, setUnit] = useState<'cm'|'in'>('cm');
 const [failure, setFailure] = useState<{ field: ProductField; message: string; hint?: string } | null>(null);
 const errorId = useId().replace(/[^a-zA-Z0-9_-]/g, '') + '-fit-error';
 const nameInput = useRef<TextInput>(null);
 const urlInput = useRef<TextInput>(null);
 const tableInput = useRef<TextInput>(null);
 const [checked, setChecked] = useState(false);
 const [preview, setPreview] = useState<FitCandidate[] | null>(null);
 function clearError(field: ProductField) {
  setFailure(previous => previous?.field === field ? null : previous);
 }
 function fieldError(field: ProductField) {
  const error = failure?.field === field ? failure : null;
  const web = Platform.OS === 'web' && error ? { 'aria-describedby': errorId + '-' + field } : {};
  return { invalid: !!error, ...web, accessibilityHint: Platform.OS !== 'web' && error
   ? [error.message, error.hint].filter(Boolean).join(' ') : undefined };
 }
 function feedback(field: ProductField) {
  return <View nativeID={errorId + '-' + field} aria-live="polite" accessibilityLiveRegion="polite">
   {failure?.field === field ? <>
    <AppText>{failure.message}</AppText>
    {failure.hint ? <AppText variant="caption" muted>{failure.hint}</AppText> : null}
   </> : null}
  </View>;
 }
 function fail(field: ProductField, message: string, hint?: string) {
  setFailure({ field, message, hint });
  const target = { name: nameInput, url: urlInput, table: tableInput }[field];
  requestAnimationFrame(() => target.current?.focus());
 }
 function resetReview() {
  setPreview(null);
  setChecked(false);
  clearError('table');
 }
 function review() {
  resetReview();
  try {
   setPreview(importFitTable(category, table, unit));
  } catch (cause) {
   const hint = cause instanceof RangeError && cause.message.includes('가슴 단면')
    ? '가슴 열이 둘레인지 단면인지 판매처에서 확인해 주세요. 옷의 가슴둘레라면 2로 나눈 값을 “가슴 단면” 열에 입력하세요. 신체 둘레는 사용하지 않아요.'
    : '표의 열이 빠지지 않았는지 확인해 주세요. 같은 사이즈를 두 번 입력할 수 없어요.';
   fail('table', '측정 열 이름, 단면 여부, 행 개수와 숫자를 확인하세요.', hint);
  }
 }
 function save() {
  if (!name.trim()) return fail('name', '상품 이름을 입력해 주세요.');
  if (!validURL(url)) return fail('url', '상품 링크는 http:// 또는 https://로 시작해야 해요.');
  if (!preview || !checked) return fail('table', '미리보기에서 실측 기준을 확인해 주세요.');
  fit.saveProduct(category, { name: name.trim(), url: url.trim(), rows: preview, source: 'user' });
  onDone();
 }
 return <Card>
  <AppText variant="heading">상품 사이즈표</AppText>
  <AppText variant="caption" muted>{existing?.source === 'user'
   ? '저장하면 이 카테고리의 기존 사이즈표를 교체해요.'
   : '쇼핑몰의 실측을 직접 입력해요. 링크를 자동으로 읽지 않아요.'}</AppText>
  <View style={styles.fieldLabel}>
   <AppText variant="caption" muted>상품 이름</AppText>
   <Field ref={nameInput} {...fieldError('name')} accessibilityLabel="상품 이름" value={name}
    onChangeText={value => { setName(value); clearError('name'); }} maxLength={80}/>
   {feedback('name')}
  </View>
  <View style={styles.fieldLabel}>
   <AppText variant="caption" muted>상품 링크 (선택)</AppText>
   <Field ref={urlInput} {...fieldError('url')} accessibilityLabel="상품 링크" placeholder="https://…" value={url}
    onChangeText={value => { setUrl(value); clearError('url'); }} autoCapitalize="none" maxLength={1000}/>
   {feedback('url')}
  </View>
  <View style={styles.fieldLabel}>
   <AppText variant="title">사이즈표 붙여넣기</AppText>
   <AppText variant="caption" muted>판매처의 측정 단위</AppText>
   <UnitSelector unit={unit} onChange={value => { if (value !== unit) { setUnit(value); resetReview(); } }}/>
   <AppText variant="caption" muted>쉼표 또는 탭으로 나눈 표를 붙여넣으세요. 제목 줄이 없다면 사이즈 → {labels.join(' → ')} 순서예요.</AppText>
   <Field ref={tableInput} {...fieldError('table')} accessibilityLabel="사이즈표 행" multiline value={table} onChangeText={value => { setTable(value); resetReview(); }}
    placeholder={'사이즈,' + labels.join(',') + '\nM,' + labels.map(() => '실측').join(',')} maxLength={5000}
    style={{ minHeight: 138, textAlignVertical: 'top' }}/>
   {feedback('table')}
  </View>
  <AppText variant="caption" muted>‘단면’은 옷을 평평하게 펴서 잰 폭이에요. 목둘레만 의류 둘레로 입력해요.</AppText>
  <GlassButton label="사이즈표 확인" onPress={review} disabled={!table.trim()}/>
  {preview && <View style={styles.confirmGroup} testID="fit-import-preview">
   <AppText variant="title">확인된 표 · cm</AppText>
   <AppText variant="caption" muted>{preview.length}개 사이즈{unit === 'in' ? ' · inch에서 cm로 환산' : ' · 모든 수치는 cm'}</AppText>
   {preview.map(row => <View key={row.label} style={styles.previewRow}>
    <AppText variant="title">{row.label}</AppText>
    <AppText variant="caption" muted>{labels.map((label, i) => label + ' ' + fmt(row.measurements[i]) + 'cm').join(' · ')}</AppText>
   </View>)}
   <Pressable accessibilityRole="checkbox" accessibilityLabel="측정 항목·단위·순서를 확인했습니다."
    accessibilityState={{ checked }} aria-checked={checked} onPress={() => setChecked(value => !value)} style={styles.check}>
    <AppText>{checked ? '✓' : '○'} 측정 항목·단위·순서를 확인했습니다.</AppText>
   </Pressable>
  </View>}
  <GlassButton label="사이즈표 저장하고 분석" onPress={save} disabled={!preview || !checked || !name.trim() || !table.trim()}/>
 </Card>;
}
function ReferenceEditor({category,reference,onDone}:{category:FitCategory;reference?:FitReference;onDone:(id:number)=>void}){
 const {fit}=useLifeSession(),labels=fitCategories[category].fields;
 const [name,setName]=useState(reference?.name??''),[values,setValues]=useState(reference?.measurements.map(String)??labels.map(()=>'')),[unit,setUnit]=useState<'cm'|'in'>('cm'),[error,setError]=useState('');
 function save(){try{if(!name.trim())throw Error();const measurements=normalizeFitValues(category,values,unit);onDone(fit.saveReference({name:name.trim(),category,measurements,source:'user'},reference?.id));}catch{setError('이름과 모든 실측을 입력하세요. 변환된 cm 값은 0보다 크고 200 이하이어야 합니다.');}}
 return <Card><AppText variant="heading">{reference?'기준 의류 수정':'새 기준 의류'}</AppText><Field accessibilityLabel="기준 의류 이름" placeholder="가장 만족했던 옷의 이름" value={name} onChangeText={setName} maxLength={80}/><UnitSelector unit={unit} onChange={setUnit}/><MeasurementFields labels={labels} values={values} onChange={setValues}/><AppText variant="caption" muted>실제 옷을 평평하게 놓고 측정하세요. 신체 치수와 구분합니다. 목둘레 항목은 의류 둘레입니다.</AppText>{error!==''&&<AppText>{error}</AppText>}<GlassButton label="기준 의류 저장" onPress={save}/></Card>;
}
function MemoryEditor({category,product,size,onDone,onCancel}:{category:FitCategory;product:string;size:string;onDone:()=>void;onCancel:()=>void}){
 const {fit}=useLifeSession(),labels=fitCategories[category].fields;
 const [values,setValues]=useState(labels.map(()=>'')),[unit,setUnit]=useState<'cm'|'in'>('cm'),[rating,setRating]=useState(4),[note,setNote]=useState(''),[error,setError]=useState('');
 function save(){try{const measurements=normalizeFitValues(category,values,unit);fit.addExperience({category,product,size,measurements,rating,note:note.trim()});onDone();}catch{setError('실제 구매한 의류의 실측을 모두 입력하세요.');}}
 return <Card><AppText variant="heading">착용 경험 기록</AppText><AppText>{product} · {size}</AppText><AppText variant="caption" muted>구매 후 직접 입어본 의류만 기록하세요. 실제로 측정한 값을 입력합니다.</AppText><UnitSelector unit={unit} onChange={setUnit}/><MeasurementFields labels={labels} values={values} onChange={setValues}/><AppText>착용 만족도 · {rating}/5</AppText><SegmentedControl items={options([1,2,3,4,5])} value={String(rating)} onChange={v=>setRating(Number(v))}/><Field accessibilityLabel="착용 경험 메모" placeholder="기장, 여유, 소재 등" value={note} onChangeText={setNote} multiline maxLength={500}/>{error!==''&&<AppText>{error}</AppText>}<GlassButton label="실제 착용 경험 저장" onPress={save}/><GlassButton label="기록 취소" onPress={onCancel}/></Card>;
}
function FitReadiness({ hasReference, hasProduct, onReference, onProduct }: {
 hasReference:boolean; hasProduct:boolean; onReference:()=>void; onProduct:()=>void;
}){
 const count=Number(hasReference)+Number(hasProduct);
 const title=hasReference?'상품 사이즈표가 필요해요.':hasProduct?'내 기준 옷의 실측이 필요해요.':'두 가지 실측을 준비해 주세요.';
 return <View testID="fit-comparison-readiness">
  <Card tone="frosted">
   <StatusTag>비교 준비 {count}/2</StatusTag>
   <AppText variant="heading">{title}</AppText>
   <AppText muted>같은 종류의 기준 옷과 상품을 비교해요. 두 실측이 있어야 도식이 나와요.</AppText>
   {hasReference?<AppText variant="caption" muted>기준 의류 등록됨</AppText>:<Row title="기준 의류 등록" subtitle="내가 잘 입는 옷의 실측 입력" onPress={onReference}/>}
   {hasProduct?<AppText variant="caption" muted>상품 사이즈표 등록됨</AppText>:<Row title="상품 사이즈표 등록" subtitle="판매처 실측을 직접 붙여넣기" onPress={onProduct}/>}
  </Card>
 </View>;
}
function FitSizeSummary({ size, labels }: { size: FitRank; labels: readonly string[] }) {
 const outliers=labels.flatMap((label,i)=>size.exceeded[i]?[label+' '+sign(size.delta[i])+' cm']:[]);
 return <View style={styles.sizeSummary} testID="fit-size-summary" aria-live="polite" accessibilityLiveRegion="polite">
  <AppText variant="caption" muted>지금 보는 사이즈</AppText>
  <AppText variant="title">{size.label} · {outliers.length?outliers.length+'개 항목 허용 범위 초과':'모든 항목 허용 범위 내'}</AppText>
  {outliers.length>0 && <AppText muted>{outliers.join(' · ')}</AppText>}
  <AppText variant="caption" muted>기준 옷 대비 실측 차이예요. 실제 착용감과는 다를 수 있어요.</AppText>
 </View>;
}
function CategoryFit({category,sourceUrl,initialMode,onCaptureSaved}:{category:FitCategory;sourceUrl?:string;initialMode:Mode;onCaptureSaved:()=>void}){
 const {fit}=useLifeSession(),labels=fitCategories[category].fields;
 const refs=fit.references.filter(r=>r.category===category),product=fit.products[category],prefs=fit.preferences[category]??defaultFitPreferences(category);
 const [mode,setMode]=useState<Mode>(sourceUrl?'product':initialMode),[size,setSize]=useState(''),[editId,setEditId]=useState<number|undefined>(),[editor,setEditor]=useState(false),[showPrefs,setShowPrefs]=useState(false),[recording,setRecording]=useState(false),[message,setMessage]=useState('');
 const [basis,setBasis]=useState<'garment'|'body'>('garment'),[showDetails,setShowDetails]=useState(false);
 const [showPair,setShowPair]=useState(false),[pairSize,setPairSize]=useState('');
 const reference=refs.find(r=>r.id===fit.selectedReferences[category])??refs.find(r=>r.source!=='example')??refs[0];
 const setRefId=(id:number)=>fit.selectReference(category,id);
 const ranked=reference&&product?fitRanking(category,reference.measurements,product.rows,prefs.weights,prefs.tolerances):[];
 const rankedByLabel = new Map(ranked.map(candidate => [candidate.label, candidate]));
 const sizeChoices = (product?.rows ?? []).flatMap(row => {
  const candidate = rankedByLabel.get(row.label);
  return candidate ? [candidate] : [];
 });
 const best=ranked[0],selected=rankedByLabel.get(size)??best;
 const selectedIndex=sizeChoices.findIndex(r=>r.label===selected?.label);
 const pairOptions=sizeChoices.filter(r=>r.label!==selected?.label);
 const pair=pairOptions.find(r=>r.label===pairSize)??sizeChoices[selectedIndex+1]??sizeChoices[selectedIndex-1];
 const tied=best?ranked.filter(r=>r.within===best.within&&Math.abs(r.excess-best.excess)<1e-8&&Math.abs(r.distance-best.distance)<1e-8):[];
 const referenceGeometry=reference?garmentGeometry(category,reference.measurements):null;
 const candidateGeometry=selected?garmentGeometry(category,selected.measurements):null;
 const bounds=fitGeometryBounds([referenceGeometry,...(product?.rows.map(r=>garmentGeometry(category,r.measurements))??[])]);
 const scale=Math.max(5,...(selected?.delta.map(Math.abs)??[]),...prefs.tolerances);
 const setPreference=(kind:'weights'|'tolerances',index:number,value:number)=>fit.savePreferences(category,{...prefs,[kind]:prefs[kind].map((x,i)=>i===index?value:x)});
 const changeMode=(m:Mode)=>{setMode(m);setMessage('');setRecording(false);};
 const startExperience=()=>{changeMode('memory');setRecording(true);};
 const addReference=()=>{setEditId(undefined);setEditor(true);changeMode('reference');};
 function promote(record:FitExperienceRecord){const key=fit.saveReference({name:record.product+' '+record.size,category,measurements:[...record.measurements],source:'experience'});setRefId(key);setMessage('직접 확인한 실측을 기준 의류로 저장했습니다.');}
 return <>
 <SegmentedControl items={modes} value={mode} onChange={v=>changeMode(v as Mode)}/>
 {mode==='reference'?<>
 <GlassButton label="새 기준 의류 등록" onPress={()=>{setEditId(undefined);setEditor(true)}}/>
 {editor&&<ReferenceEditor key={editId??'new'} category={category} reference={refs.find(r=>r.id===editId)} onDone={key=>{setRefId(key);setEditor(false);setMode('compare')}}/>}
 {refs.length===0&&<InsightCard title="기준 의류를 등록하세요." body="실제로 만족한 옷을 기준으로 삼으면 상품 사이즈 비교를 시작할 수 있어요."/>}
 {refs.map(r=><Card key={r.id}><AppText variant="caption" muted>{r.source==='example'?'EXAMPLE':r.source==='experience'?'CONFIRMED EXPERIENCE':'USER PROVIDED'}</AppText><AppText variant="title">{r.name}</AppText><AppText muted>{labels.map((l,i)=>l+' '+fmt(r.measurements[i])+'cm').join(' · ')}</AppText><GlassButton label={reference?.id===r.id?'현재 기준 의류':'이 옷을 기준으로 선택'} disabled={reference?.id===r.id} onPress={()=>{setRefId(r.id);setMode('compare')}}/><GlassButton label="실측 수정" onPress={()=>{setEditId(r.id);setEditor(true)}}/><GlassButton label="삭제" onPress={()=>{fit.removeReference(r.id);if(editId===r.id)setEditor(false)}}/></Card>)}
 </>:mode==='product'?<ProductEditor category={category} sourceUrl={sourceUrl} onDone={()=>{if(sourceUrl)onCaptureSaved();setSize('');setShowPair(false);setPairSize('');setMode('compare')}}/>:mode==='memory'?<>
 {selected&&product?.source==='user'?(!recording&&<GlassButton label={'구매 후 착용 경험 기록 · '+selected.label} onPress={()=>setRecording(true)}/>):<InsightCard title="실제 상품부터 등록하세요." body="예시 상품을 실제 경험으로 기록하지 않습니다."/>}
 {recording&&selected&&product?.source==='user'&&<MemoryEditor category={category} product={product.name} size={selected.label} onCancel={()=>setRecording(false)} onDone={()=>{setRecording(false);setMessage('착용 경험을 기록했습니다.')}}/>}
 {message!==''&&<AppText>{message}</AppText>}
 {fit.experiences.filter(r=>r.category===category).length===0&&<InsightCard title="아직 착용 기록이 없어요." body="실제 구매 후 만족도를 기록하면 직접 기준 의류로 지정할 수 있습니다."/>}
 {fit.experiences.filter(r=>r.category===category).map(r=><FitExperienceCard key={r.id} record={r} fitReview actions={<>
  <GlassButton label="이 실측을 기준 의류로 추가" onPress={()=>promote(r)}/>
  <CinematicPressable accessibilityLabel="경험 삭제" style={fitReview.deleteTarget} surfaceStyle={fitReview.deleteSurface} onPress={()=>fit.removeExperience(r.id)}>
   <Text style={fitReview.deleteLabel}>경험 삭제</Text>
  </CinematicPressable>
 </>}/>)}
 <Row title="모든 착용 경험 보기" subtitle="카테고리와 관계없이 한곳에서 보기" onPress={()=>router.push('/experience-log')}/>
 </>:<>
 <SegmentedControl items={[{label:'좋아하는 옷',value:'garment'},{label:'내 신체 치수',value:'body'}]} value={basis} onChange={v=>setBasis(v as 'garment'|'body')}/>
 {basis==='body'?<BodyFitQuick category={category} size={size||selected?.label||product?.rows[0]?.label||''} onSizeChange={setSize} onProduct={()=>changeMode('product')}/>:<>
 {(!reference || !product) && <FitReadiness hasReference={!!reference} hasProduct={!!product}
 onReference={addReference} onProduct={()=>changeMode('product')}/>}
 {selected&&reference&&<Card><AppText variant="caption" muted>VISUAL FIT · {product?.source==='example'?'예시 상품':'직접 입력한 상품'}</AppText><AppText variant="heading">어느 정도 다를까요?</AppText><AppText variant="caption" muted>기준: {reference.name} · 상품: {product?.name}</AppText>
 {best && <View style={styles.nearest} testID="fit-nearest-summary">
  <AppText variant="caption" muted>{best.within?'가장 가까운 실측':'가까운 참고 후보'}{tied.length>1?' · 동률':''}</AppText>
  <AppText variant="title">{tied.map(r=>r.label).join(' / ')} · {best.within?'허용 범위 내':'허용 범위 초과'}</AppText>
  {!best.within && <AppText variant="caption" muted>모든 항목이 허용 범위에 드는 후보는 없어요.</AppText>}
 </View>}
 <AppText variant="caption" muted>카드의 숫자는 기준 옷과의 가중 평균 절대 차이예요.</AppText>
 <View style={styles.sizeGrid} testID="fit-size-choices">{sizeChoices.map(r=>{
  const near=tied.some(entry=>entry.label===r.label);
  return <CinematicPressable key={r.label} selected={selected.label===r.label} onPress={()=>setSize(r.label)} emphasis="compact"
   style={styles.sizeTarget} surfaceStyle={[styles.sizeTile,selected.label===r.label&&styles.activeSize]}>
   <AppText variant="title" center>{r.label}</AppText>
   <AppText variant="caption" center muted>{r.within?'범위 내':'범위 밖'}</AppText>
   <AppText variant="caption" center>{r.distance.toFixed(2)}cm</AppText>
   <View style={styles.sizeBadge}>{near && <AppText variant="caption" center muted>{r.within?'가까움':'참고'}</AppText>}</View>
  </CinematicPressable>;
 })}</View>

 <FitSizeSummary size={selected} labels={labels}/>
 {pair && <GlassButton label={showPair?'기준 옷과 비교로 돌아가기':'두 사이즈 나란히 비교'} onPress={()=>setShowPair(v=>!v)}/>}
 {showPair&&pair?<View style={fitReview.pair} testID="fit-size-pair">
  <Text style={fitReview.heading} accessibilityRole="header">두 사이즈, 뭐가 다를까요?</Text>
  <View style={fitReview.choiceGroup}>
  <Text style={fitReview.label}>비교 사이즈</Text>
  <View style={styles.pairChoices}>{pairOptions.map(r=><CinematicPressable key={r.label}
   selected={r.label===pair.label} accessibilityLabel={r.label+' 비교 사이즈'} onPress={()=>setPairSize(r.label)} emphasis="compact"
   surfaceStyle={[styles.pairChoice,r.label===pair.label&&styles.activeSize]}>
   <Text style={fitReview.chip}>{r.label}</Text>
  </CinematicPressable>)}</View>
  </View>
  <GarmentSizePair category={category} bounds={bounds} labels={labels}
   primary={{...selected,geometry:candidateGeometry}} secondary={{...pair,geometry:garmentGeometry(category,pair.measurements)}}/>
  <GlassButton label={pair.label+'로 선택 바꾸기'} onPress={()=>{setPairSize(selected.label);setSize(pair.label);}}/>
 </View>:referenceGeometry&&candidateGeometry?<GarmentBlueprint key={category+':'+reference.id} reference={referenceGeometry} candidate={candidateGeometry} bounds={bounds} category={category} labels={labels} values={selected.measurements} referenceValues={reference.measurements} size={selected.label}/>:<AppText muted>입력 실측을 현재 도면으로 표현하기 어렵습니다. 아래 실측 차이는 그대로 확인할 수 있습니다.</AppText>}
 {(!showPair || !pair) && (!referenceGeometry || !candidateGeometry) && <AppText muted>{labels.map((l,i)=>l+' '+sign(selected.delta[i])+'cm').join(' · ')}</AppText>}
 {product?.source==='user'&&<Row title={'착용 경험 남기기 · '+selected.label}
  subtitle="구매해서 직접 입어봤다면 실제 실측과 메모를 남길 수 있어요." onPress={startExperience}/>}
 </Card>}
 {reference&&product&&<Card><Row title={reference.name} subtitle={reference.source==='example'?'예시 기준 · 내 옷으로 바꾸기':'비교 기준 선택 · 수정'} onPress={()=>changeMode('reference')}/><Row title={product.name} subtitle={product.source==='example'?'예시 상품 · 실제 사이즈표 입력':'상품 링크 · 사이즈표 수정'} onPress={()=>changeMode('product')}/></Card>}
 {product?.url&&<GlassButton label="상품 원본 페이지 열기" onPress={()=>{if(validURL(product.url))void Linking.openURL(product.url).catch(()=>setMessage('링크를 열 수 없습니다.'))}}/>}{message!==''&&<AppText>{message}</AppText>}
 {best&&<GlassButton label={showDetails?'상세 비교 접기':'상세 비교 및 설정'} onPress={()=>setShowDetails(v=>!v)}/>}
 {showDetails&&<> {best&&selected?<><Card><AppText variant="caption" muted>{best.within?'WITHIN YOUR LIMITS':'OUTSIDE YOUR LIMITS'}</AppText><AppText variant="display">{tied.map(r=>r.label).join(' / ')}</AppText><AppText variant="title">{best.within?'허용 범위 내 가장 가까운 실측':'허용 범위 내 후보 없음'}</AppText><AppText muted>{best.within?'가중 실측 차이가 가장 작은 후보입니다.':'아래 후보는 허용 범위를 초과합니다. 가장 적은 가중 초과량 기준의 참고 결과입니다.'}</AppText><LivingNumber value={best.distance} decimals={2} unit="cm"/><AppText variant="caption" muted>가중 평균 절대 차이 · 착용 성공 확률 아님{tied.length>1?' · 동률 후보':''}</AppText></Card>
 <Card><AppText variant="heading">Fit differences.</AppText><AppText variant="caption" muted>{selected.label} · 공통 축 ±{fmt(scale)}cm · 중앙 0 · 허용 범위 음영</AppText>{labels.map((l,i)=><View key={l} style={styles.group}><View style={styles.row}><AppText>{l}</AppText><AppText variant="title">{sign(selected.delta[i])} cm</AppText></View><FitDeltaBar delta={selected.delta[i]} tolerance={prefs.tolerances[i]} scale={scale} label={l}/><View style={styles.row}><AppText variant="caption" muted>{fmt(reference!.measurements[i])} → {fmt(selected.measurements[i])}</AppText><AppText variant="caption" muted>{selected.exceeded[i]?'허용 범위 초과':'허용 범위 내'} · ±{prefs.tolerances[i]}cm</AppText></View></View>)}</Card>
 <InsightCard title={selected.within?'설정한 허용 범위 안입니다.':'실측을 다시 확인하세요.'} body={labels.filter((_,i)=>selected.exceeded[i]).join(', ')+(selected.within?'기준 의류와 비교한 모든 항목이 허용 범위 안입니다.':' 항목이 허용 범위를 넘었습니다.')+' 실제 착용감은 패턴, 신축성, 소재에 따라 달라질 수 있습니다.'}/>
 </>:<InsightCard title="비교를 시작할 준비가 필요해요." body="같은 카테고리의 기준 의류와 상품 사이즈표를 등록하세요."/>}
 <Card><AppText variant="title">나의 실측 중요도와 허용 범위</AppText><AppText variant="caption" muted>초기값은 예시입니다. 실제 선호에 맞게 조정하세요. 순위: 허용 범위 충족 → 가중 초과량 → 가중 평균 절대 차이.</AppText><GlassButton label={showPrefs?'설정 접기':'비교 기준 설정'} onPress={()=>setShowPrefs(v=>!v)}/>{showPrefs&&labels.map((l,i)=><View style={styles.group} key={l}><AppText>{l}</AppText><SegmentedControl items={[{label:'보통',value:'1'},{label:'중요',value:'2'},{label:'매우 중요',value:'3'}]} value={String(prefs.weights[i])} onChange={v=>setPreference('weights',i,Number(v))}/><AppText variant="caption" muted>허용 차이 ±{prefs.tolerances[i]}cm</AppText><SegmentedControl items={options([0,1,2,3,5,10])} value={String(prefs.tolerances[i])} onChange={v=>setPreference('tolerances',i,Number(v))}/></View>)}</Card>
 </>}
 {reference&&product&&!best&&<InsightCard title="비교할 사이즈가 없어요." body="기준 의류나 상품의 실측을 확인해 주세요."/>}
 </>}
 </>}
 <AppText variant="caption" muted>기기 저장은 My에서 직접 허용할 수 있습니다. 링크 자동 분석·OCR·가상 착용은 지원하지 않습니다.</AppText>
 </>;
}
export default function FitExperience({captureId,initialMode='compare',initialCategory='tee'}:{captureId?:string;initialMode?:Mode;initialCategory?:FitCategory}={}){
 const {fit,captures}=useLifeSession();
 const [savedCaptureId,setSavedCaptureId]=useState<string>();
 const sourceUrl=captureId&&captureId!==savedCaptureId?captures.find(c=>String(c.id)===captureId&&c.kind==='link')?.content:undefined;
 const [category,setCategory]=useState<FitCategory>(initialCategory);
 if(!fit.storageReady||fit.storageBusy)return <Screen><AppText muted>Fit 기록을 준비하고 있습니다.</AppText></Screen>;
 return <Screen bottom={48}><BackButton onPress={()=>router.canGoBack()?router.back():router.replace('/home')}/><Header eyebrow="Size intelligence" title="Find your fit." subtitle="가장 만족했던 옷이 가장 좋은 출발점."/><AppText variant="caption" muted>GARMENT CATEGORY</AppText><View style={styles.sizeGrid}>{categories.map(c=><CinematicPressable key={c.value} selected={category===c.value} onPress={()=>setCategory(c.value)} emphasis="compact" style={styles.categoryTarget} surfaceStyle={[styles.categoryTile,category===c.value&&styles.activeSize]}><AppText center variant="caption">{c.label}</AppText></CinematicPressable>)}</View><CategoryFit key={category} category={category} sourceUrl={sourceUrl} initialMode={initialMode} onCaptureSaved={()=>setSavedCaptureId(captureId)}/><Row title="Fit 데이터 저장 및 삭제" subtitle={fit.storageMessage} onPress={()=>router.push('/fit-privacy')}/></Screen>;
}
const styles=StyleSheet.create({pairChoices:{flexDirection:'row',flexWrap:'wrap',gap:t.space.xs},pairChoice:{minWidth:44,minHeight:44,justifyContent:'center',paddingHorizontal:t.space.sm,borderRadius:t.radius.pill,backgroundColor:t.color.canvas},fieldLabel:{gap:t.space.xs},confirmGroup:{gap:t.space.sm},previewRow:{backgroundColor:t.color.canvas,borderRadius:t.radius.md,padding:t.space.md,gap:t.space.xs},fieldGrid:{flexDirection:'row',flexWrap:'wrap',gap:t.space.sm},field:{flexBasis:'46%',flexGrow:1,gap:t.space.xs},check:{backgroundColor:t.color.canvas,borderRadius:t.radius.md,padding:t.space.md,minHeight:48,justifyContent:'center'},sizeGrid:{flexDirection:'row',flexWrap:'wrap',gap:t.space.sm},sizeTarget:{flexBasis:'22%',flexGrow:1,minWidth:0},sizeTile:{minHeight:82,justifyContent:'center',backgroundColor:t.color.paper,borderRadius:t.radius.md,gap:t.space.xs,padding:t.space.sm},categoryTarget:{flexGrow:1,minHeight:44},categoryTile:{minHeight:44,justifyContent:'center',backgroundColor:t.color.paper,borderRadius:t.radius.pill,paddingHorizontal:t.space.md},activeSize:{backgroundColor:t.color.selected},sizeBadge:{minHeight:16},nearest:{gap:t.space.xs,paddingVertical:t.space.xs},sizeSummary:{backgroundColor:t.color.canvas,borderRadius:t.radius.md,padding:t.space.md,gap:t.space.xs},group:{gap:t.space.sm,paddingVertical:t.space.sm},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:t.space.sm}});


const fitReview=StyleSheet.create({
 pair:{gap:t.space.md,paddingTop:t.space.sm},
 choiceGroup:{gap:t.space.sm},
 heading:{fontSize:22,lineHeight:29,fontWeight:'600',letterSpacing:-.3,color:t.color.ink},
 label:{fontSize:14,lineHeight:20,fontWeight:'500',color:t.color.ink},
 chip:{fontSize:15,lineHeight:21,fontWeight:'500',color:t.color.ink,textAlign:'center'},
 deleteTarget:{alignSelf:'flex-start',minHeight:44},
 deleteSurface:{justifyContent:'center',paddingHorizontal:t.space.sm},
 deleteLabel:{fontSize:13,lineHeight:19,color:t.color.danger},
});
