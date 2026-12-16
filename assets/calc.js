/* NDYP research price calculator: shared logic for the homepage and research page.
   Prices come from rates (R) and bus fares (BUS) loaded from data/ or Google Sheets. */
(function(){
const UB='Улаанбаатар';
const fmt=n=>Math.round(n).toLocaleString('en-US');
const mln=n=>(Math.round(n/100000)/10).toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1});
const TYPE={quant:'Тоон',qual:'Чанарын',mixed:'Холимог'};
const GROUP={general:'Олон нийт, оюутан',hard:'Хүрэхэд хэцүү бүлэг (сургууль, цагдаа, төрийн байгууллага, малчин, хүүхэд)'};
const INSTR={ready:'Бэлэн байгаа',translate:'Орчуулах',adapt:'Хэмжүүр орчуулж дасгах',new:'Шинээр боловсруулах'};
const AN={basic:'Суурь шинжилгээ',adv:'Ахисан шинжилгээ (суурь шинжилгээ багтсан)'};
const URG={std:'Стандарт',urgent:'Яаралтай (+25%)',vurgent:'Маш яаралтай (тохиролцоно)'};

/* researchers needed to finish n interviews in `days` (one researcher ≈ R.perDay a day at 20 min) */
function autoResearchers(R,n,len,days){
  const m=len/R.baseLen;const per=Math.max(1,(R.perDay||20)/m);
  return Math.max(1,Math.ceil(n/(per*Math.max(1,days||1))));
}
function fieldDays(R,n,len,r){
  const m=len/R.baseLen;const per=Math.max(1,(R.perDay||20)/m);
  return n>0?Math.ceil(n/(per*Math.max(1,r))):0;
}
/* fill in researchers and days for each location */
function plan(R,s){
  return (s.locs||[]).filter(l=>l.n>0).map(l=>{
    const r=l.r>0?Math.round(l.r):autoResearchers(R,l.n,s.len,s.days);
    return {name:l.name,n:l.n,r,auto:!(l.r>0),days:fieldDays(R,l.n,s.len,r)};
  });
}

function compute(R,BUS,s){
  const L=[];const add=(cat,label,sub,amt,hi)=>{if(amt>0||hi>0)L.push({cat,label,sub,amt,hi:hi??amt})};
  const warn=[];const quant=s.type!=='qual',qual=s.type!=='quant';
  const m=s.len/R.baseLen, hard=s.group==='hard'?1+R.hard:1;
  let field=false;const fieldPlan={locs:[],days:0,researchers:0,n:0};
  if(quant){
    if(s.mode==='online'){
      fieldPlan.n=s.nOnline;
      add('field','Онлайн судалгаа',`${fmt(s.nOnline)} хариулт × ${fmt(R.online)}₮`+(hard>1?' (+20%)':''),s.nOnline*R.online*hard);
    }else{
      const P=plan(R,s);fieldPlan.locs=P;
      fieldPlan.n=P.reduce((a,l)=>a+l.n,0);fieldPlan.researchers=P.reduce((a,l)=>a+l.r,0);fieldPlan.days=Math.max(0,...P.map(l=>l.days));
      if(P.length)field=true;
      const ub=P.find(l=>l.name===UB),aim=P.filter(l=>l.name!==UB);
      if(ub)add('field','Түүвэр, Улаанбаатар',`${fmt(ub.n)} × ${fmt(R.ub*m*hard)}₮ · ${ub.r} судлаач · ${ub.days} өдөр`,ub.n*R.ub*m*hard);
      if(aim.length){
        const rate=(s.level==='soum'?R.soum:R.center)*m*hard;let bus=0,rs=0,n=0;
        aim.forEach(a=>{rs+=a.r;n+=a.n;if(BUS[a.name]==null)warn.push(`${a.name}: унааны зардал тодорхойгүй`);else bus+=a.r*BUS[a.name];});
        add('field',`Түүвэр, ${s.level==='soum'?'сум':'аймгийн төв'} (${aim.length} аймаг)`,`${fmt(n)} × ${fmt(rate)}₮ · ${rs} судлаач`,n*rate);
        add('travel','Автобус УБ–аймаг–УБ',`${rs} судлаач`,bus);
        if(s.level==='soum')warn.push('Сумын машин түрээсийг нарийвчилсан үнийн саналд тусгана');
      }
      if(!P.length)warn.push('Тоон түүврийн байршил, тоог оруулна уу');
    }
  }
  if(qual&&(s.fgd>0||s.idi>0)){
    field=true;
    if(s.fgd>0){add('qual','Бүлгийн ярилцлага',`${s.fgd} × ${fmt(R.fgd)}₮`,s.fgd*R.fgd);
      add('qual','Оролцогчийн урамшуулал',`${s.fgd*R.fgdSize} × ${fmt(R.fgdInc)}₮`,s.fgd*R.fgdSize*R.fgdInc);}
    if(s.idi>0)add('qual','Ганцаарчилсан ярилцлага',`${s.idi} × ${fmt(R.idi+R.idiInc)}₮ (урамшуулалтай)`,s.idi*(R.idi+R.idiInc));
    if(s.qAimags.length){if(s.fgd>0)add('qual','Заал түрээс',`${s.qAimags.length} байршил`,s.qAimags.length*R.hall);
      let b=0;s.qAimags.forEach(a=>{if(BUS[a]==null)warn.push(`${a}: унааны зардал тодорхойгүй`);else b+=BUS[a]});
      add('travel','Автобус, чанарын баг',`${s.qAimags.length} аймаг × 1 судлаач`,b);}
    add('qual','Транскрипт, кодлол',`${s.fgd+s.idi} цаг × ${fmt(R.trans)}₮`,(s.fgd+s.idi)*R.trans);
  }
  if(s.instr==='translate')add('instr','Асуулга орчуулах',`${s.pages} A4 × ${fmt(R.page)}₮`,s.pages*R.page);
  if(s.instr==='adapt'){const per=4*R.scaleTr+R.scaleCoord+R.committee;add('instr','Хэмжүүр орчуулж дасгах',`${s.pages} хэмжүүр × ${fmt(per)}₮ (4 орчуулагч, зохицуулагч, хороо)`,s.pages*per);}
  if(s.instr==='new')warn.push('Асуулга шинээр боловсруулах үнийг тусад нь тохиролцоно');
  if(field)add('team','Судалгааны зохицуулагч','',R.coord);
  if(s.an==='basic')add('team','Суурь шинжилгээ','Дескриптив, t, корреляц, χ², график',R.anBasic);
  else add('team','Ахисан шинжилгээ','Суурь шинжилгээ багтсан + EFA, CFA, регресс, SEM',R.anLo,R.anHi);
  if(s.report)add('team','Нэгдсэн тайлан, дизайн','',R.report);
  const sub=L.reduce((a,x)=>a+x.amt,0),subHi=L.reduce((a,x)=>a+x.hi,0);
  const fees=[];const pushFee=(label,lo,hi)=>fees.push({cat:'fees',label,sub:'',amt:lo,hi});
  const oh=[sub*R.overhead,subHi*R.overhead];pushFee(`Удирдлагын зардал ${Math.round(R.overhead*100)}%`,...oh);
  let t=[sub+oh[0],subHi+oh[1]];
  if(s.urg!=='std'){const p=s.urg==='urgent'?R.urgent:R.vurgent;const u=[t[0]*p,t[1]*p];pushFee(s.urg==='urgent'?'Яаралтай ажил +25%':'Маш яаралтай, дээд тал нь +50%',...u);t=[t[0]+u[0],t[1]+u[1]];
    if(s.urg==='vurgent')warn.push('Маш яаралтай ажлын нэмэгдлийг тохиролцоно');}
  if(s.vat){const v=[t[0]*R.vat,t[1]*R.vat];pushFee(`НӨАТ ${Math.round(R.vat*100)}%`,...v);t=[t[0]+v[0],t[1]+v[1]];}
  return {lines:L.concat(fees),sub,total:t,lo:t[0]*(1-R.band),hi:t[1]*(1+R.band),warn:[...new Set(warn)],field:fieldPlan};
}

/* homepage / hero quick estimate: rough split, UB 40% when both */
function quickState(o){
  const loc=o.loc,n=o.n,aim=['Архангай','Дорнод','Өмнөговь'];let locs;
  const split=(tot)=>aim.map((a,i)=>({name:a,n:Math.floor(tot/3)+(i<tot%3?1:0)}));
  if(loc==='ub')locs=[{name:UB,n}];
  else if(loc==='rural')locs=split(n);
  else{const ub=Math.round(n*0.4);locs=[{name:UB,n:ub}].concat(split(n-ub));}
  return {type:o.type,mode:'f2f',nOnline:n,len:20,group:o.group,level:'center',locs,days:20,
    fgd:o.type==='quant'?0:4,idi:0,qAimags:[],instr:'ready',pages:0,an:'basic',urg:'std',report:true,vat:true};
}

/* plain-text summary of the choices and the estimate, sent with the quote request */
function summary(s,r){
  const out=[];const T=(r.total[0]===r.total[1])?fmt(r.total[0])+'₮':fmt(r.total[0])+'–'+fmt(r.total[1])+'₮';
  out.push(`Ойролцоо үнэ: ${mln(r.lo)}–${mln(r.hi)} сая ₮ (тооцсон дүн ${T}${s.vat?', НӨАТ-тай':''})`);
  out.push(`Судалгааны төрөл: ${TYPE[s.type]}`);
  if(s.type!=='qual'){
    out.push(`Цуглуулах арга: ${s.mode==='online'?'Онлайн':'Нүүр тулсан'} · Асуулгын урт: ${s.len} мин · Оролцогчид: ${GROUP[s.group]}`);
    if(s.mode==='online')out.push(`Түүвэр: ${fmt(s.nOnline)}`);
    else{
      out.push(`Нийт түүвэр: ${fmt(r.field.n)} · Судлаач: ${r.field.researchers} · Хүссэн хугацаа: ${s.days} өдөр · Тооцсон хугацаа: ${r.field.days} өдөр · Аймагт: ${s.level==='soum'?'сумдад':'аймгийн төвд'}`);
      r.field.locs.forEach(l=>out.push(`  - ${l.name}: ${fmt(l.n)} оролцогч, ${l.r} судлаач, ${l.days} өдөр`));
    }
  }
  if(s.type!=='quant')out.push(`Бүлгийн ярилцлага: ${s.fgd} · Ганцаарчилсан ярилцлага: ${s.idi} · Орон нутаг: ${s.qAimags.length?s.qAimags.join(', '):'Улаанбаатар'}`);
  out.push(`Асуулга: ${INSTR[s.instr]}${(s.instr==='translate'||s.instr==='adapt')?` (${s.pages})`:''} · Шинжилгээ: ${AN[s.an]} · Хугацаа: ${URG[s.urg]} · Тайлан: ${s.report?'тийм':'үгүй'}`);
  out.push('','Задаргаа:');
  r.lines.forEach(x=>out.push(`  ${x.label}${x.sub?' ('+x.sub+')':''}: ${x.hi!==x.amt?fmt(x.amt)+'–'+fmt(x.hi):fmt(x.amt)}₮`));
  if(r.warn.length)out.push('','Тэмдэглэл: '+r.warn.join('; '));
  return out.join('\n');
}

window.NDYP_CALC={compute,plan,autoResearchers,fieldDays,quickState,summary,fmt,mln,UB,AN};
})();
