// Flat garment diagram, not a pattern or body simulation. All coordinates in cm.
// Unmeasured construction details are illustrative. No independent x/y scaling.
export function garmentGeometry(category,values){
 const pants=category==='pants',n=category==='shirt'||pants?5:4;
 if(!['tee','shirt','knit','outer','pants'].includes(category)||values.length!==n||values.some(v=>!Number.isFinite(v)||v<=0||v>200))return null;
 const [a,b,c,d,e]=values;
 if(pants){
  const waist=a/2,thigh=b,rise=c,hem=d,total=e;
  if(rise>=total||thigh<hem/4)return null;
  const thighY=rise+(total-rise)*.12,legCenter=thigh*.55,outerThigh=legCenter+thigh/2,innerThigh=legCenter-thigh/2,outerHem=legCenter+hem/2,innerHem=legCenter-hem/2;
  if(innerHem<0)return null;
  return {points:[-waist,0,waist,0,outerThigh,thighY,outerHem,total,innerHem,total,innerThigh,thighY,0,rise,-innerThigh,thighY,-innerHem,total,-outerHem,total,-outerThigh,thighY],guides:[{label:'허리 단면',value:a,x1:-waist,y1:0,x2:waist,y2:0},{label:'허벅지 단면',value:b,x1:innerThigh,y1:thighY,x2:outerThigh,y2:thighY},{label:'밑위',value:c,x1:0,y1:0,x2:0,y2:rise},{label:'밑단 단면',value:d,x1:innerHem,y1:total,x2:outerHem,y2:total},{label:'총장',value:e,x1:-Math.max(waist,outerThigh,outerHem)-4,y1:0,x2:-Math.max(waist,outerThigh,outerHem)-4,y2:total}]};
 }
 const shoulder=a/2,chest=b/2,length=c,sleeve=d;
 const angle=category==='tee'?Math.PI/5:Math.PI/3;
 const neck=Math.min(9,shoulder*.42),neckDepth=Math.min(5,length*.09),shoulderY=Math.min(3,length*.05);
 const cuffX=shoulder+sleeve*Math.cos(angle),cuffY=shoulderY+sleeve*Math.sin(angle);
 const halfCuff=Math.min(chest*.22,sleeve*.25);
 const dx=halfCuff*Math.sin(angle),dy=halfCuff*Math.cos(angle);
 const underarm=Math.min(length*.68,Math.max(shoulderY+2,shoulderY+Math.min(sleeve*.65,chest*.65)));
 if(underarm>=length||chest>cuffX+dx||length<=shoulderY+2)return null;
 return {points:[-neck,0,-shoulder,shoulderY,-cuffX-dx,cuffY-dy,-cuffX+dx,cuffY+dy,-chest,underarm,-chest,length,chest,length,chest,underarm,cuffX-dx,cuffY+dy,cuffX+dx,cuffY-dy,shoulder,shoulderY,neck,0,0,neckDepth],guides:[{label:'어깨',value:a,x1:-shoulder,y1:shoulderY,x2:shoulder,y2:shoulderY},{label:'가슴 단면',value:b,x1:-chest,y1:underarm,x2:chest,y2:underarm},{label:'총장',value:c,x1:-Math.max(cuffX+dx,chest)-4,y1:0,x2:-Math.max(cuffX+dx,chest)-4,y2:length},{label:'소매 길이',value:d,x1:shoulder,y1:shoulderY,x2:cuffX,y2:cuffY}]};
}
export function fitGeometryBounds(geometries){
 const valid=geometries.filter(Boolean);
 if(!valid.length)return {x:-60,y:-12,width:120,height:100};
 const xs=valid.flatMap(g=>[...g.points.filter((_,i)=>i%2===0),...g.guides.flatMap(l=>[l.x1,l.x2])]);
 const ys=valid.flatMap(g=>[...g.points.filter((_,i)=>i%2===1),...g.guides.flatMap(l=>[l.y1,l.y2])]);
 const maxX=Math.max(20,...xs.map(Math.abs)),maxY=Math.max(20,...ys),pad=Math.max(8,maxX*.16,maxY*.10);
 return {x:-maxX-pad,y:-pad,width:2*(maxX+pad),height:maxY+2*pad};
}
