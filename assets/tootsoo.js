{const R=NDYP_DATA.rates,BUS=NDYP_DATA.bus;
NDYP.onData(d=>{Object.assign(R,d.rates);Object.assign(BUS,d.bus);if(window.__r)render()});

// Rates: snapshot of the NDYP rate sheet. perDay = interviews one researcher finishes per day (20-min survey)
const C=window.NDYP_CALC,{fmt,mln,UB}=C;
const compute=s=>C.compute(R,BUS,s);
const AIMAGS=Object.keys(BUS);
const COLORS={field:'#1f1f1f',travel:'#8a5a00',qual:'#ffffff',instr:'#c98a1b',team:'#6b6b6b',fees:'#fff3d6'};
const NAMES={field:'Өгөгдөл цуглуулах',travel:'Тээвэр',qual:'Чанарын судалгаа',instr:'Асуулга',team:'Удирдлага, шинжилгээ, тайлан',fees:'Нэмэгдэл, НӨАТ'};

// locs: one row per place; r=null means "work it out from the deadline"
const S={type:'quant',mode:'f2f',nOnline:800,len:20,group:'general',level:'center',days:20,
 locs:[{name:UB,n:320,r:null},{name:'Архангай',n:160,r:null},{name:'Дорнод',n:160,r:null},{name:'Өмнөговь',n:160,r:null}],
 fgd:4,idi:0,qAimags:[],instr:'ready',pages:2,an:'basic',urg:'std',report:true,vat:true};

const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function chips(el,list,isOn,onToggle){
 el.innerHTML=list.map(a=>`<button type="button" class="chip" data-a="${esc(a)}" aria-pressed="${isOn(a)}">${esc(a)}</button>`).join('');
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;onToggle(b.dataset.a);render(true);[...el.children].find(x=>x.dataset.a===b.dataset.a)?.focus();};
}
function toggleLoc(a){
 const i=S.locs.findIndex(l=>l.name===a);
 if(i>=0)S.locs.splice(i,1);
 else{const row={name:a,n:a===UB?200:80,r:null};if(a===UB)S.locs.unshift(row);else S.locs.push(row);}
}
// table of places: rebuilt only when places change, so typing keeps focus
function buildTable(){
 const t=$('f_loctab');
 if(!S.locs.length){t.innerHTML='<div class="lt-row"><span class="hint" style="grid-column:1/-1;margin:0">Дээрээс Улаанбаатар эсвэл аймаг сонгоно уу.</span></div>';return;}
 t.innerHTML='<div class="lt-row lt-h"><span>Байршил</span><span>Түүвэр</span><span>Судлаач</span><span style="text-align:right">Хугацаа</span></div>'+
  S.locs.map((l,i)=>`<div class="lt-row" data-i="${i}"><span class="lt-name">${esc(l.name)}</span>
   <span><span class="lt-l">Түүвэр</span><input type="number" min="0" step="10" inputmode="numeric" data-k="n" value="${l.n}" aria-label="${esc(l.name)}: түүврийн тоо"></span>
   <span><span class="lt-l">Судлаач</span><input type="number" min="1" inputmode="numeric" data-k="r" aria-label="${esc(l.name)}: судлаачийн тоо"></span>
   <span class="lt-d" data-d></span></div>`).join('')+
  '<div class="lt-row lt-sum"><span class="lt-name">Нийт</span><span id="lt_n"></span><span id="lt_r"></span><span class="lt-d" id="lt_d"></span></div>';
 t.oninput=e=>{const inp=e.target,row=inp.closest('[data-i]');if(!row)return;const l=S.locs[+row.dataset.i];
  if(inp.dataset.k==='n')l.n=Math.max(0,Math.round(+inp.value||0));
  else{const v=Math.round(+inp.value||0);l.r=v>0?v:null;}
  render();};
 t.onchange=e=>{if(e.target.dataset.k==='r'&&!e.target.value){render();}};
}
function fillTable(r){
 const P=C.plan(R,S),byName=Object.fromEntries(P.map(p=>[p.name,p]));
 document.querySelectorAll('#f_loctab [data-i]').forEach(row=>{
  const l=S.locs[+row.dataset.i],p=byName[l.name],inp=row.querySelector('[data-k=r]');
  const auto=l.r==null;inp.classList.toggle('auto',auto);
  if(document.activeElement!==inp)inp.value=p?p.r:(auto?'':l.r);
  inp.title=auto?'Хүссэн хугацаанд багтахаар автоматаар тооцсон. Өөрчилж болно.':'';
  row.querySelector('[data-d]').innerHTML=p?`${p.days} өдөр`:'–';
 });
 if($('lt_n')){$('lt_n').textContent=fmt(r.field.n);$('lt_r').textContent=r.field.researchers+' судлаач';$('lt_d').textContent=r.field.days?r.field.days+' өдөр':'–';}
 const per=Math.max(1,Math.round((R.perDay||20)*R.baseLen/S.len));
 const late=r.field.days>S.days;
 $('f_rate').innerHTML=`Нэг судлаач өдөрт ≈${per} оролцогчоос (${S.len} минутын асуулгаар) мэдээлэл цуглуулна. Судлаачийн тоог ${S.days} өдөрт багтахаар автоматаар санал болгоно, та өөрөө өөрчилж болно.`+
  (late?` <b>Анхаар: таны сонгосон судлаачийн тоогоор ${r.field.days} өдөр шаардлагатай.</b>`:'');
}
window.__r=0;function render(rebuild){window.__r=1;
 ['quant','qual'].forEach(k=>$('p_'+k).hidden=!(S.type==='mixed'||S.type===k));
 [...$('f_type').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.type));
 const online=S.mode==='online';
 $('locs').hidden=online;$('w_online').hidden=!online;
 if(rebuild){
  chips($('f_locs'),[UB].concat(AIMAGS),a=>S.locs.some(l=>l.name===a),toggleLoc);
  chips($('f_qlocs'),AIMAGS,a=>S.qAimags.includes(a),a=>{S.qAimags=S.qAimags.includes(a)?S.qAimags.filter(x=>x!==a):[...S.qAimags,a];});
  buildTable();
 }
 $('f_level').disabled=!S.locs.some(l=>l.name!==UB);
 $('w_pages').hidden=!(S.instr==='translate'||S.instr==='adapt');
 $('f_anhint').textContent=S.an==='adv'?'Ахисан шинжилгээнд суурь шинжилгээ бүхэлдээ багтсан: дескриптив, t, корреляц, χ², график + EFA, CFA, хэмжилтийн инвариант, регресс, замын шинжилгээ, SEM.':'';
 $('f_lenv').textContent=S.len;
 const r=compute(S);
 fillTable(r);
 const rng=`${mln(r.lo)}–${mln(r.hi)} сая ₮`;
 $('r_range').textContent=rng;
 $('r_mid').textContent=`Тооцсон дүн ${r.total[0]===r.total[1]?fmt(r.total[0]):fmt(r.total[0])+'–'+fmt(r.total[1])}₮, ±15% хүрээтэй`;
 const showT=S.type!=='qual'&&!online&&r.field.days>0;$('r_time').hidden=!showT;
 if(showT)$('r_days').textContent=`${r.field.days} өдөр · ${r.field.researchers} судлаач`;
 const cats={};r.lines.forEach(x=>cats[x.cat]=(cats[x.cat]||0)+(x.amt+x.hi)/2);const tot=Object.values(cats).reduce((a,b)=>a+b,0)||1;
 $('r_stack').innerHTML=Object.entries(cats).map(([c,v])=>`<span style="width:${v/tot*100}%;background:${COLORS[c]}" title="${NAMES[c]}"></span>`).join('');
 $('r_legend').innerHTML=Object.entries(cats).map(([c,v])=>`<div><i style="background:${COLORS[c]}"></i><span>${NAMES[c]}</span><b>${mln(v)} сая</b></div>`).join('');
 $('r_lines').innerHTML=r.lines.map(x=>`<tr><td>${esc(x.label)}${x.sub?`<span class="sub">${esc(x.sub)}</span>`:''}</td><td>${x.hi!==x.amt?fmt(x.amt)+'–'+fmt(x.hi):fmt(x.amt)}</td></tr>`).join('')+
  `<tr class="sum"><td>Нийт${S.vat?', НӨАТ-тай':''}</td><td>${r.total[0]===r.total[1]?fmt(r.total[0]):fmt(r.total[0])+'–'+fmt(r.total[1])}</td></tr>`;
 $('r_warn').innerHTML=r.warn.map(w=>`• ${esc(w)}`).join('<br>');
 $('q_sum').textContent=C.summary(S,r);
}
const bind=(id,key,num)=>$(id).addEventListener('input',e=>{S[key]=num?Math.max(0,+e.target.value||0):e.target.value;render();});
bind('f_mode','mode');bind('f_n','nOnline',1);bind('f_len','len',1);bind('f_group','group');bind('f_level','level');
bind('f_fgd','fgd',1);bind('f_idi','idi',1);bind('f_instr','instr');bind('f_pages','pages',1);bind('f_an','an');bind('f_urg','urg');
// a new deadline re-suggests researchers everywhere
$('f_days').addEventListener('input',e=>{S.days=Math.max(1,Math.round(+e.target.value||1));S.locs.forEach(l=>l.r=null);render();});
$('f_report').addEventListener('change',e=>{S.report=e.target.checked;render();});
$('f_vat').addEventListener('change',e=>{S.vat=e.target.checked;render();});
$('f_type').addEventListener('click',e=>{const b=e.target.closest('button');if(b){S.type=b.dataset.v;render();}});
const collect=()=>{const r=compute(S);return {kind:'Судалгаа (дэлгэрэнгүй)',choice:C.summary(S,r),estimate:`${mln(r.lo)}–${mln(r.hi)} сая ₮`};};
NDYP.wire('#qform','order','Таны хүсэлт сонголтуудын хамт бидэнд очлоо. Ажлын 2 өдөрт холбогдоно.',collect);
const q=new URLSearchParams(location.search),one=(k,l)=>l.includes(q.get(k))?q.get(k):'';
if(one('t',['quant','qual','mixed'])){const g=C.quickState({type:q.get('t'),group:one('g',['general','hard'])||'general',loc:one('l',['ub','rural','both'])||'both',n:Math.min(5000,Math.max(10,+q.get('n')||400))});S.type=g.type;S.group=g.group;S.locs=g.locs.map(x=>({...x,r:null}));S.nOnline=g.nOnline;$('f_group').value=S.group;$('f_n').value=S.nOnline}
render(true);
}
