/* NDYP: сайт дээрээ засах горим. Зөвхөн /zasah.html-ээр орсон хүнд ачаалагдана. */
(async()=>{
const N=window.NDYP,{$,$$,esc,KEYS,norm,IM,CFG}=N,API=CFG.apiUrl||'',DEMO=!API;
const SS={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}}};
const copy=o=>JSON.parse(JSON.stringify(o)),J=JSON.stringify;

/* ---------- Ноорог: энэ хөтөч дээр хадгалагдана, хуудас солиход алдагдахгүй ---------- */
const DB={open:()=>new Promise((y,n)=>{try{const r=indexedDB.open('ndyp-zasah',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>y(r.result);r.onerror=n}catch(e){n(e)}}),
 async run(m,f){try{const d=await DB.open();return await new Promise((y,n)=>{const t=d.transaction('s',m),q=f(t.objectStore('s'));t.oncomplete=()=>{y(q.result);d.close()};t.onerror=n})}catch(e){return undefined}},
 get:()=>DB.run('readonly',s=>s.get('n')),set:v=>DB.run('readwrite',s=>s.put(v,'n')),del:()=>DB.run('readwrite',s=>s.delete('n'))};
let S=null,undo=[],saving=Promise.resolve();
const save=()=>saving=DB.set({data:copy(S.data),base:S.base,sha:S.sha,imgs:S.imgs,log:S.log,demo:DEMO});
const dirty=()=>S&&J(S.data)!==J(S.base);
const tag=()=>KEYS.forEach(k=>{S.data[k]=S.data[k]||[];S.data[k].forEach((o,i)=>{Object.defineProperty(o,'_k',{value:k,configurable:true});Object.defineProperty(o,'_i',{value:i,configurable:true})})});
const imgsOn=()=>{Object.keys(IM).forEach(k=>delete IM[k]);Object.entries(S.imgs||{}).forEach(([k,v])=>IM[k]='data:image/'+(k.endsWith('png')?'png':k.endsWith('webp')?'webp':'jpeg')+';base64,'+v.b64)};
const draw=()=>{tag();N.put(S.data);bar()};
const step=n=>{undo.push({d:J(S.data),n});if(undo.length>40)undo.shift()};
const done=n=>{if(n&&!S.log.includes(n))S.log.push(n);draw();save()};

/* ---------- Сервер ---------- */
async function call(o){
  const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:J({form:'zasah',token:SS.get('ndyp-t'),...o})}).then(x=>x.json()).catch(()=>({ok:false,why:'net'}));
  if(r.why==='token'&&o.do!=='login'){SS.set('ndyp-t',null);await login('Нэвтэрсэн хугацаа дууссан байна. Дахин нэвтэрнэ үү. Засвар тань хэвээрээ.');return call(o)}
  return r;
}
const WHY={net:'Интернэт эсвэл серверт холбогдсонгүй. Засвар тань энд хадгалагдсан, дахин оролдоорой.',pass:'Нууц үг буруу байна.',tugj:'Олон удаа буруу оруулсан тул 15 минут хүлээнэ үү.',aldaa:'Болсонгүй.'};

/* ---------- Бүрхүүл: доод мөр, хажуугийн цонх ---------- */
const root=document.createElement('div');root.className='zs';root.innerHTML='<div class="zb" role="toolbar" aria-label="Засах горим"></div><aside class="zp" hidden tabindex="-1"></aside><div class="zt" role="status"></div>';document.body.append(root);
const B=$('.zb',root),P=$('.zp',root),T=$('.zt',root);let tt=0,view=false,shine=0,onClose=null;
const toast=(m,act,f)=>{T.innerHTML=`<span>${esc(m)}</span>${act?`<button type="button">${esc(act)}</button>`:''}`;T.classList.add('on');if(act)$('button',T).onclick=()=>{T.classList.remove('on');f()};clearTimeout(tt);tt=setTimeout(()=>T.classList.remove('on'),act?7000:4200)};
const PAGES=[['index.html','Нүүр'],['ajil.html','Бидний ажил'],['podlogy.html','Podlogy Podcast'],['ur-dun.html','Үр дүн, баримт'],['zahialga.html','Судалгаа, сургалт захиалах'],['tootsoo.html','Үнэ тооцоолуур'],['niitlel.html','Нийтлэл, мэдээ'],['event.html','Эвент'],['tuhai.html','Бидний тухай, баг'],['negdeh.html','Бидэнтэй нэгдэх'],['handiv.html','Хандив'],['tuslamj.html','Тусламж']];
const here=location.pathname.split('/').pop()||'index.html';
const go=async u=>{await saving;location.href=u};
function bar(){
  const d=dirty();
  B.innerHTML=`<select aria-label="Хуудас сонгох">${PAGES.map(([h,t])=>`<option value="${h}"${h===here?' selected':''}>${t}</option>`).join('')}</select><button type="button" data-a="undo" aria-label="Буцаах" title="Буцаах"${undo.length?'':' disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6L4 11l5 5M4 11h10a6 6 0 0 1 0 12h-2" transform="translate(0 -3)"/></svg></button><button type="button" data-a="view" aria-pressed="${view}">${view?'Засах':'Үзэх'}</button><button type="button" data-a="more" aria-haspopup="true">Цэс${shine?`<i>${shine}</i>`:''}</button><button type="button" class="zy" data-a="pub"${d?'':' disabled'}>Нийтлэх</button>`;
  $('select',B).onchange=e=>go(e.target.value);
}
B.onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(a)ACT[a]()};
const ACT={undo(){const u=undo.pop();if(!u)return;S.data=JSON.parse(u.d);close(true);draw();save();toast('Буцаалаа: '+u.n)},
 view(){view=!view;document.documentElement.classList.toggle('zs-on',!view);close();bar()},more:menu,pub:publish};
function open(h,html,f){T.classList.remove('on');if(onClose){const g=onClose;onClose=null;g()}P.innerHTML=`<header><h2>${esc(h)}</h2><button type="button" class="zx" aria-label="Хаах">×</button></header><div class="zc">${html}</div>`;P.hidden=false;P.scrollTop=0;$('.zx',P).onclick=()=>close();if(f)f(P);P.focus({preventScroll:true})}
function close(quiet){if(onClose){const g=onClose;onClose=null;if(!quiet)g()}P.hidden=true;$$('.zs-now').forEach(x=>x.classList.remove('zs-now'))}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!P.hidden&&S)close();if((e.ctrlKey||e.metaKey)&&e.key==='z'&&!/INPUT|TEXTAREA/.test(document.activeElement.nodeName)&&undo.length){e.preventDefault();ACT.undo()}});

/* ---------- Талбарууд: [код, нэр, төрөл, сонголт] ---------- */
const YN=v=>v.map(x=>[x,x]);
const FORM={
 events:{n:'Эвент',a:[['title','Нэр'],['date','Өдөр','date'],['start','Эхлэх','time'],['end','Дуусах','time'],['place','Байршил'],['img','Зураг, 4:5','img'],['desc','Тайлбар','area']],b:[['seats','Суудлын тоо (хоосон бол хязгааргүй)','num'],['type','Төрөл','sel',YN(['Уулзалт','Лекц','Сургалт','Бусад'])],['fee','Төлбөр'],['access','Хүртээмж']],en:['title','place','desc','fee','access'],nw:()=>({id:id(),title:'Шинэ эвент',date:day(14),start:'14:00',end:'16:00',place:'',type:'Уулзалт',fee:'Үнэгүй',desc:'',img:'',seats:'',access:''}),add:'push'},
 works:{n:'Ажил',a:[['title','Нэр'],['img','Зураг, 4:5','img'],['when','Хэзээ'],['short','Товч','area']],b:[['sec','Хэсэг','sel',YN(['Хөтөлбөр','Судалгаа','Уулзалт'])],['status','Байдал','sel',YN(['Хийсэн','Хийж байгаа'])],['more','Дэлгэрэнгүй (мөр бүр нэг цэг, : төгссөн мөр дэд гарчиг)','area'],['who','Оролцогч'],['partner','Хамтрагч'],['num','Зураггүй бол том тоо'],['numl','Тооны тайлбар'],['link','Холбоос','url'],['linkt','Холбоосын нэр'],['home','«Бидний түүх»-эд хэддүгээрт (том нь дээрээ)','num']],en:['title','when','short','more','who','partner','numl','linkt'],nw:()=>({sec:'Уулзалт',title:'Шинэ ажил',status:'Хийсэн',short:'',more:'',when:'',who:'',partner:'',img:'',num:'',numl:'',link:'',linkt:'',home:''}),mv:1},
 articles:{n:'Нийтлэл',a:[['title','Гарчиг'],['short','Товч','area'],['body','Бичвэр','body']],b:[['cat','Ангилал','list'],['date','Огноо','date'],['author','Зохиогч'],['img','Зураг','img'],['src','Эх сурвалж','area'],['link','Эх сурвалжийн холбоос','url']],en:['title','short','body','author','src'],nw:()=>({id:id(),cat:'Мэргэжил',title:'Шинэ нийтлэл',date:day(0),author:'NDYP баг',author_en:'NDYP team',short:'',body:'',src:'',link:'',img:''}),open:o=>'niitlel.html#'+encodeURIComponent(o.id)},
 news:{n:'Гадаад мэдээ',a:[['title','Гарчиг'],['title_en','Эх гарчиг (англи)'],['link','Холбоос','url']],b:[['short','Товч','area'],['short_en','Товч (англи)','area'],['src','Эх сурвалж'],['date','Огноо','date']],nw:()=>({title:'Шинэ мэдээ',title_en:'',short:'',short_en:'',src:'',date:day(0),link:''}),open:o=>o.link},
 episodes:{n:'Подкаст',a:[['title','Нэр'],['url','YouTube холбоос','url'],['n','Дугаар','num'],['len','Урт, жишээ нь 58:21']],b:[['topic','Сэдэв','sel',YN(['Сэтгэцийн эмгэг','Стресс, сэтгэл санаа','Харилцаа, хайр','Хувь хүн, хөгжил','Нийгэм','Судалгаа, мэргэжил'])],['guest','Зочин']],en:['title'],nw:()=>({n:Math.max(0,...S.data.episodes.map(x=>+x.n||0))+1,title:'Шинэ дугаар',topic:'Нийгэм',len:'',guest:'',url:''}),open:o=>o.url},
 docs:{n:'Баримт',a:[['title','Нэр'],['desc','Товч','area'],['link','PDF-ийн холбоос','url']],b:[['type','Төрөл'],['year','Он']],en:['title','desc','type'],nw:()=>({title:'Шинэ баримт',type:'Тайлан',year:day(0).slice(0,4),desc:'',link:''}),mv:1,open:o=>o.link},
 partners:{n:'Хамтрагч',a:[['title','Нэр'],['logo','Лого','img'],['bg','Дэвсгэр','sel',YN(['Цагаан','Хар'])]],en:['title'],nw:()=>({title:'Шинэ хамтрагч',logo:'',bg:'Цагаан',url:''}),add:'push',mv:1},
 courses:{n:'Сургалт',a:[['title','Нэр'],['len','Хугацаа'],['desc','Тайлбар','area']],b:[['for','Хэнд','area'],['outline','Хөтөлбөр (мөр бүр нэг сэдэв)','area']],en:['title','len','desc','for','outline'],nw:()=>({id:id(),title:'Шинэ сургалт',desc:'',len:'',format:'',for:'',outline:''}),add:'push',mv:1},
 team:{n:'Хүн',a:[['name','Нэр'],['role','Үүрэг'],['short','Товч туршлага'],['img','Зураг','img'],['edu','Боловсрол (мөр бүрт нэг)','area'],['exp','Туршлага (мөр бүрт нэг)','area']],b:[['g','Хэсэг','sel',YN(['Үүсгэн байгуулагч','Удирдах зөвлөл','Баг'])]],en:['name','role','short','edu','exp'],nw:g=>({g,name:'Шинэ хүн',role:'',short:'',edu:'',exp:'',img:'',pos:''}),add:'push',mv:1}};
const id=()=>'n'+Math.random().toString(36).slice(2,10),day=n=>{const d=new Date(Date.now()+n*864e5);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const ADD={'event.html':[['#next','events']],'ajil.html':[['#wks','works']],'niitlel.html':[['#arts','articles'],['#news','news']],'podlogy.html':[['#eps','episodes']],'ur-dun.html':[['#docs','docs']],'zahialga.html':[['#courses','courses']],'tuhai.html':[['#p1','team','Үүсгэн байгуулагч'],['#p2','team','Удирдах зөвлөл'],['#p3','team','Баг']],'index.html':[['#flow','partners']]};

const val=v=>v===undefined||v===null?'':String(v);
function field([k,l,t,o],v,x=''){
  const i=`id="zf_${k}" data-k="${k}"`;v=val(v);
  if(t==='area'||t==='body')return `<label><span>${esc(l)}</span>${t==='body'?'<span class="zr"><button type="button" data-m="# ">Дэд гарчиг</button><button type="button" data-m="- ">Жагсаалт</button><button type="button" data-m="> ">Онцлох</button></span>':''}<textarea ${i} rows="${t==='body'?14:3}"${x}>${esc(v)}</textarea></label>`;
  if(t==='sel')return `<label><span>${esc(l)}</span><select ${i}>${(o.some(y=>y[0]===v)?o:[[v,v||'Сонгох'],...o]).map(([a,b])=>`<option value="${esc(a)}"${a===v?' selected':''}>${esc(b)}</option>`).join('')}</select></label>`;
  if(t==='img')return `<div class="zi"><span>${esc(l)}</span><div>${N.pic(v)?`<img src="${esc(N.pic(v))}" alt="">`:'<em>Зураггүй</em>'}<label class="zbtn">Зураг сонгох<input type="file" accept="image/*" data-img="${k}"></label>${v?`<button type="button" class="zl" data-noimg="${k}">Авах</button>`:''}</div></div>`;
  const ty={date:'date',time:'time',num:'number',url:'url'}[t]||'text';
  return `<label><span>${esc(l)}</span><input ${i} type="${ty}"${t==='num'?' inputmode="numeric" min="0"':''}${t==='list'?' list="zl_cat"':''} value="${esc(v)}"${x}></label>`;
}
/* зургийг багасгаж ноорогт нэмнэ */
async function photo(f,max=1400){
  const u=URL.createObjectURL(f),im=new Image();await new Promise((y,n)=>{im.onload=y;im.onerror=()=>n(Error('Зургийг нээж чадсангүй. JPG эсвэл PNG сонгоорой.'));im.src=u});
  const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
  const png=/png|svg/.test(f.type);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
  let b=c.toDataURL(png?'image/png':'image/jpeg',.86),ext=png?'png':'jpg';if(png&&b.length>9e5){const g=c.getContext('2d');g.globalCompositeOperation='destination-over';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);b=c.toDataURL('image/jpeg',.86);ext='jpg'}
  const p=`assets/up/${day(0).replace(/-/g,'')}-${Math.random().toString(36).slice(2,8)}.${ext}`;S.imgs[p]={b64:b.split(',')[1],t:Date.now()};imgsOn();return p;
}

/* ---------- Карт засах ---------- */
function item(k,i,fresh){
  const F=FORM[k],o=S.data[k][i];if(!o)return;const before=J(S.data),own=new Set();let moved=fresh;
  const label=()=>F.n+': '+(o.title||o.name||'');
  const form=()=>{
    const en=(F.en||[]).map(f=>{const d=[...F.a,...(F.b||[])].find(x=>x[0]===f);return field([f+'_en',d[1].replace(/ \(.*/,''),d[2]==='body'?'area':d[2]],o[f+'_en'])}).join('');
    const link=F.open&&F.open(o);
    return `${F.a.map(f=>field(f,o[f[0]])).join('')}${F.b?`<details><summary>Нэмэлт</summary>${F.b.map(f=>field(f,o[f[0]])).join('')}</details>`:''}${en?`<details><summary>Англи хувилбар</summary><p class="zn">Хоосон үлдээвэл нийтлэх үед өөрөө орчуулна.</p>${en}</details>`:''}<datalist id="zl_cat">${[...new Set(S.data.articles.map(a=>a.cat))].map(c=>`<option value="${esc(c)}">`).join('')}</datalist>
    <footer><button type="button" class="zy" data-x="ok">Болсон</button>${link?`<button type="button" data-x="go">Нээж үзэх</button>`:''}${F.mv?'<button type="button" data-x="up" aria-label="Өмнө нь тавих">↑</button><button type="button" data-x="dn" aria-label="Ард нь тавих">↓</button>':''}<button type="button" data-x="off">${o.pub==='Үгүй'?'Харуулах':'Нуух'}</button><button type="button" class="zd" data-x="del">Устгах</button></footer>`};
  const mark=()=>{$$('.zs-now').forEach(x=>x.classList.remove('zs-now'));$$(`[data-e="${k}:${o._i}"]`).forEach(x=>x.classList.add('zs-now'))};
  let t=0;const live=()=>{moved=true;clearTimeout(t);t=setTimeout(()=>{draw();mark()},140)};
  const bind=()=>{
    $$('[data-k]',P).forEach(x=>x.oninput=()=>{const f=x.dataset.k,v=x.value;if(String(o[f]??'')===v)return;o[f]=v;
      if(f.endsWith('_en'))own.add(f);else if((F.en||[]).includes(f)&&!own.has(f+'_en')){delete o[f+'_en'];const e=$(`[data-k="${f}_en"]`,P);if(e)e.value=''}live()});
    $$('[data-m]',P).forEach(b=>b.onclick=()=>{const a=$('[data-k=body]',P),s=a.value.lastIndexOf('\n',a.selectionStart-1)+1,m=b.dataset.m,line=a.value.slice(s),cur=line.match(/^[#>-] /);a.setRangeText(cur&&cur[0]===m?'':m,s,s+(cur?2:0),'end');a.dispatchEvent(new Event('input'));a.focus()});
    $$('[data-img]',P).forEach(x=>x.onchange=async()=>{const f=x.files[0];if(!f)return;try{o[x.dataset.img]=await photo(f,k==='partners'?600:1400);live();re()}catch(e){toast(e.message)}});
    $$('[data-noimg]',P).forEach(x=>x.onclick=()=>{o[x.dataset.noimg]='';live();re()});
    $$('[data-x]',P).forEach(x=>x.onclick=()=>{const a=x.dataset.x,L=S.data[k];
      if(a==='ok')return close();
      if(a==='go')return finish().then(()=>{const u=F.open(o);/^https?:/.test(u)?window.open(u,'_blank','noopener'):go(u)});
      if(a==='off'){o.pub=o.pub==='Үгүй'?'Тийм':'Үгүй';moved=true;close();toast(o.pub==='Үгүй'?'Нуулаа. Нийтэлсний дараа хүмүүст харагдахгүй.':'Одоо харагдана.');return}
      if(a==='del'){onClose=null;clearTimeout(t);undo.push({d:before,n:label()});L.splice(o._i,1);P.hidden=true;done(label()+' (устгав)');toast('Устгалаа.','Буцаах',ACT.undo);return}
      const n=o._i+(a==='up'?-1:1);if(n<0||n>=L.length)return;let m=n;if(k==='team')while(L[m]&&L[m].g!==o.g)m+=a==='up'?-1:1;if(!L[m])return;const z=o._i;[L[z],L[m]]=[L[m],L[z]];moved=true;draw();mark()});
  };
  const re=()=>{const s=P.scrollTop,d=$$('details',P).map(x=>x.open);$('.zc',P).innerHTML=form();$$('details',P).forEach((x,n)=>x.open=d[n]);bind();P.scrollTop=s};
  const finish=async()=>{clearTimeout(t);onClose=null;P.hidden=true;$$('.zs-now').forEach(x=>x.classList.remove('zs-now'));if(moved&&J(S.data)!==before){undo.push({d:before,n:label()});done(label())}await saving};
  open(fresh?'Шинэ '+F.n.toLowerCase():F.n,form(),()=>{bind();mark()});onClose=finish;
  if(fresh){const x=$('[data-k]',P);x.focus();x.select&&x.select()}
}
function add(k,g){const F=FORM[k],o=F.nw(g),before=J(S.data);F.add==='push'?S.data[k].push(o):S.data[k].unshift(o);draw();undo.push({d:before,n:'шинэ '+F.n.toLowerCase()});if(k==='works'||k==='articles'){const all=$('#cats button');all&&all.click()}save();item(k,o._i,true);setTimeout(()=>$('.zs-now')?.scrollIntoView({block:'center',behavior:'smooth'}),60)}

/* ---------- Бичвэр засах ---------- */
const keyOf=n=>norm((N.orig.get(n)||{}).t??n.data);
function text(n,el){
  const k=keyOf(n),a=el.closest('a[href]'),m0=S.data.texts_mn[k],e0=S.data.texts[k],before=J(S.data);let t=0,own=false;
  const same=[];{const w=document.createTreeWalker(document.body,4);let x;while(x=w.nextNode())if(!x.parentElement.closest('.zs,[data-e]')&&keyOf(x)===k)same.push(x)}
  const en0=e0||N.D[k]||'';
  open('Бичвэр',`${field(['mn','Монгол',k.length>60?'area':''],m0??k)}<details><summary>Англи хувилбар</summary><p class="zn">Хоосон үлдээвэл нийтлэх үед өөрөө орчуулна.</p>${field(['en','Англи',k.length>60?'area':''],en0)}</details>${same.length>1?`<p class="zn">Энэ бичвэр хуудсанд ${same.length} газар байгаа, бүгд хамт солигдоно.</p>`:''}<footer><button type="button" class="zy" data-x="ok">Болсон</button>${a?'<button type="button" data-x="go">Холбоосоор очих</button>':''}${m0!==undefined||e0!==undefined?'<button type="button" data-x="old">Анхны бичвэр</button>':''}</footer>`,()=>{
    const mn=$('[data-k=mn]',P),en=$('[data-k=en]',P);
    mn.oninput=()=>{const v=mn.value.trim();if(v&&v!==k){S.data.texts_mn[k]=v;if(!own){delete S.data.texts[k];en.value=''}}else{delete S.data.texts_mn[k];if(!own){if(e0!==undefined)S.data.texts[k]=e0;else delete S.data.texts[k];en.value=en0}}clearTimeout(t);t=setTimeout(draw,120)};
    en.oninput=()=>{own=true;const v=en.value.trim();if(v&&v!==N.D[k])S.data.texts[k]=v;else if(!v)delete S.data.texts[k]};
    $('[data-x=ok]',P).onclick=()=>close();
    const g=$('[data-x=go]',P);if(g)g.onclick=async()=>{const h=a.getAttribute('href');await fin();/^(https?|mailto|tel):/.test(h)?window.open(h,'_blank','noopener'):h[0]==='#'?location.hash=h:go(h)};
    const o=$('[data-x=old]',P);if(o)o.onclick=()=>{delete S.data.texts_mn[k];delete S.data.texts[k];close()};
    mn.focus();mn.select();
  });
  el.classList.add('zs-now');
  const fin=async()=>{clearTimeout(t);onClose=null;P.hidden=true;$$('.zs-now').forEach(x=>x.classList.remove('zs-now'));if(J(S.data)!==before){undo.push({d:before,n:'бичвэр'});done('бичвэр')}await saving};onClose=fin;
}
function image(im){
  const k=im.dataset.o||im.getAttribute('src'),before=J(S.data);
  open('Зураг',`<div class="zi"><div><img src="${esc(im.src)}" alt=""><label class="zbtn">Зураг солих<input type="file" accept="image/*"></label></div></div><footer><button type="button" class="zy" data-x="ok">Болсон</button>${S.data.imgs[k]?'<button type="button" data-x="old">Анхны зураг</button>':''}</footer>`,()=>{
    $('input',P).onchange=async e=>{try{S.data.imgs[k]=await photo(e.target.files[0]);draw();image(im)}catch(x){toast(x.message)}};
    $('[data-x=ok]',P).onclick=()=>close();const o=$('[data-x=old]',P);if(o)o.onclick=()=>{delete S.data.imgs[k];close()}});
  onClose=()=>{P.hidden=true;if(J(S.data)!==before){undo.push({d:before,n:'зураг'});done('зураг')}};
}

/* ---------- Дарахад юу засахыг олно ---------- */
const PASS='.zs,input,textarea,select,summary,.seg button,.fold,#nmore,#all,.dd>button,[data-lang],#a11y,#a11yBtn,.mb,#dots,#stop,.grab,#tabMore,.back,.chip:not([data-e]),.stepper,video,iframe';
const at=e=>{let n=null;if(document.caretPositionFromPoint){const p=document.caretPositionFromPoint(e.clientX,e.clientY);n=p&&p.offsetNode}else if(document.caretRangeFromPoint){const r=document.caretRangeFromPoint(e.clientX,e.clientY);n=r&&r.startContainer}
  if(n&&n.nodeType===3&&n.data.trim()&&e.target.contains(n)){const r=document.createRange();r.selectNode(n);if([...r.getClientRects()].some(b=>e.clientX>=b.left-6&&e.clientX<=b.right+6&&e.clientY>=b.top-6&&e.clientY<=b.bottom+6))return n}
  const own=[...e.target.childNodes].find(x=>x.nodeType===3&&x.data.trim());if(own)return own;
  const a=e.target.closest('a,button');if(a){const w=document.createTreeWalker(a,4);let x;while(x=w.nextNode())if(x.data.trim()&&x.parentElement.offsetParent)return x}return null};
document.addEventListener('click',e=>{
  if(!S||view||e.target.closest(PASS))return;
  e.preventDefault();e.stopPropagation();
  const it=e.target.closest('[data-e]');if(it){const [k,i]=it.dataset.e.split(':');close();return item(k,+i)}
  if(e.target.closest('#pay')){close();return donate()}
  const im=e.target.closest('img');if(im&&!im.closest('.foot,.head,.hy,picture,.story')&&im.getAttribute('src')&&!/line-(black|white)/.test(im.src)){close();return image(im)}
  if(e.target.closest('[data-eps]'))return toast('Подкастын тоо өөрөө тоологдоно.');
  const n=at(e);if(n){close();text(n,n.parentElement)}else close();
},true);
document.addEventListener('submit',e=>{if(S&&!view&&!e.target.closest('.zs')){e.preventDefault();e.stopPropagation()}},true);

/* ---------- Цэс ---------- */
function menu(){
  open('Цэс',`<nav class="zm"><button type="button" data-g="inbox">Ирсэн бүртгэл, захиалга${shine?`<i>${shine} шинэ</i>`:''}</button><button type="button" data-g="speed">Хөдөлгөөний хурд</button><button type="button" data-g="price">Судалгааны үнэ</button><button type="button" data-g="names">Дээд цэсний нэрс</button><button type="button" data-g="donate">Хандивын данс</button><button type="button" data-g="hist">Өмнөх хувилбар</button><button type="button" data-g="out">Гарах</button></nav>`,()=>$$('[data-g]',P).forEach(b=>b.onclick=()=>({inbox,speed,price,names,donate,hist,out})[b.dataset.g]()));
}
/* нэг объектыг шууд засах жижиг маягт */
function simple(h,html,name,apply,after){const before=J(S.data);open(h,html+'<footer><button type="button" class="zy" data-x="ok">Болсон</button></footer>',()=>{$$('[data-k]',P).forEach(x=>x.oninput=()=>{apply(x);draw()});$('[data-x=ok]',P).onclick=()=>close();after&&after(before)});onClose=()=>{P.hidden=true;if(J(S.data)!==before){undo.push({d:before,n:name});done(name)}}}
function donate(){const d=S.data.donate=S.data.donate||{};simple('Хандивын данс',field(['bank','Банк'],d.bank)+field(['account','Дансны дугаар'],d.account)+field(['accountName','Хүлээн авагч'],d.accountName)+field(['qpayImage','QPay QR зураг','img'],d.qpayImage)+'<p class="zn">Нийтлэхээс өмнө дансны дугаараа дахин шалгаарай.</p>','хандивын данс',x=>d[x.dataset.k]=x.value.trim(),()=>{const i=$('[data-img]',P);i.onchange=async()=>{try{d.qpayImage=await photo(i.files[0],700);draw();donate()}catch(e){toast(e.message)}};const r=$('[data-noimg]',P);if(r)r.onclick=()=>{d.qpayImage='';draw();donate()}})}
const SP=[['hero','Нүүрний зураг солигдох',2,12,.5,'.home'],['leaf','Нүүрний навчис найгах',0,3,.25,'.home'],['vine','Тоонуудын ургамал ургах',0,3,.25,'#vine'],['blob','87%-ийн бөөрөнхий',0,3,.25,'.fact1'],['flow','Хамтрагчдын лого урсах',0,3,.25,'#flow'],['stem','Бидний түүх ургах',0,3,.25,'#stem']];
const spl=(k,v)=>k==='hero'?String(v).replace('.',',')+' секунд тутамд':v==0?'Хөдөлгөөнгүй':v==1?'Энгийн':v<1?`${String(+(1/v).toFixed(1)).replace('.',',')} дахин удаан`:`${String(v).replace('.',',')} дахин хурдан`;
function play(k){const [,,,,,q]=SP.find(x=>x[0]===k),el=$(q);if(!el)return;el.scrollIntoView({block:'center',behavior:'smooth'});if(k==='vine'||k==='stem'){el.classList.remove('grew','pre');if(N.sp(k)>0){el.classList.add('pre');void el.offsetWidth;setTimeout(()=>{el.classList.add('grew');N.pace(el,k)},350)}}}
function speed(){const v=S.data.speed=S.data.speed||{};simple('Хөдөлгөөний хурд',SP.map(([k,l,a,b,c,q])=>{const x=v[k]??(k==='hero'?5.2:1),on=!!$(q);return `<label class="zg"><span>${l}</span><output>${spl(k,x)}</output><input type="range" data-k="${k}" min="${a}" max="${b}" step="${c}" value="${x}" aria-valuetext="${spl(k,x)}">${on&&k!=='hero'?`<button type="button" class="zl" data-p="${k}">Үзэх</button>`:on?'':`<small>${k==='stem'?'«Бидний тухай»':'Нүүр'} хуудсан дээр харагдана</small>`}</label>`}).join(''),'хөдөлгөөний хурд',x=>{v[x.dataset.k]=+x.value;const t=spl(x.dataset.k,+x.value);x.previousElementSibling.textContent=t;x.setAttribute('aria-valuetext',t)},()=>{$$('[data-p]',P).forEach(b=>b.onclick=e=>{e.preventDefault();play(b.dataset.p)});$$('[type=range]',P).forEach(x=>x.onchange=()=>{if(/vine|stem/.test(x.dataset.k))play(x.dataset.k)})})}
async function price(){const l=await fetch('assets/rates.json').then(r=>r.json()).catch(()=>({})),R=S.data.rates,U=S.data.bus,pct=v=>typeof v==='number'&&v>0&&v<1;
  simple('Судалгааны үнэ',`<p class="zn">Хувийг 12% биш, 12 гэж бичнэ.</p>${Object.keys(R).map(k=>field(['r:'+k,(l[k]||k)+(pct(R[k])?', %':''),'num'],pct(R[k])?Math.round(R[k]*1e4)/100:R[k])).join('')}<details><summary>Автобусны үнэ, хоёр тал, ₮</summary>${Object.keys(U).map(k=>field(['b:'+k,k,'num'],U[k])).join('')}</details>`,'судалгааны үнэ',x=>{const [t,k]=[x.dataset.k[0],x.dataset.k.slice(2)],n=x.value===''?null:+x.value;if(t==='b')U[k]=n;else if(n!==null&&!isNaN(n))R[k]=x._p??(x._p=pct(R[k]))?n/100:n},()=>$$('[data-k^="r:"]',P).forEach(x=>{x._p=pct(R[x.dataset.k.slice(2)]);x.step='any'}))}
function names(){const l=[],w=document.createTreeWalker($('.head .links'),4);let x;while(x=w.nextNode())if(x.data.trim()){const k=keyOf(x);if(!l.includes(k))l.push(k)}
  simple('Дээд цэсний нэрс',l.map((k,i)=>field([String(i),k],S.data.texts_mn[k]??k)).join(''),'цэсний нэр',y=>{const k=l[y.dataset.k],v=y.value.trim();delete S.data.texts[k];if(v&&v!==k)S.data.texts_mn[k]=v;else delete S.data.texts_mn[k]})}
async function inbox(tab='event'){
  if(DEMO)return open('Ирсэн бүртгэл, захиалга','<p class="zn">Энэ бол туршилтын хувилбар. Backend холбосны дараа эвентийн бүртгэл, судалгаа ба сургалтын захиалга, хамтын ажиллагааны хүсэлт энд орж ирнэ.</p>');
  open('Ирсэн','<p class="zn">Ачаалж байна…</p>');const r=await call({do:'inbox'});if(!r.ok)return open('Ирсэн',`<p class="zn">${WHY[r.why]||WHY.net}</p>`);
  const show=t=>{const g=r.list[t],H=g.head,c=H.indexOf('Төлөв'),ix=n=>H.indexOf(n)+1;
    open('Ирсэн',`<div class="zq">${Object.entries(r.list).map(([k,v])=>`<button type="button" data-t="${k}" aria-pressed="${k===t}">${esc(v.ner)} ${v.mor.length}</button>`).join('')}</div>${g.mor.map(m=>{const mail=m[ix('Имэйл')],st=c<0?'':m[c+1]||'Шинэ';return `<article class="${st==='Шинэ'?'nw':''}"><p class="zn">${esc(m[1])}${st?' · '+esc(st):''}</p><h3>${esc(m[ix('Нэр')]||mail)}</h3>${H.map((h,i)=>/^(Огноо|Төлөв|Нэр|Эвентийн код|Хэл)$/.test(h)||!m[i+1]?'':`<p><b>${esc(h)}</b> ${esc(m[i+1])}</p>`).join('')}<p class="za">${/^\S+@\S+$/.test(mail)?`<a href="mailto:${esc(encodeURIComponent(mail).replace('%40','@'))}">Имэйл бичих</a>`:''}${c<0?'':`<button type="button" class="zl" data-r="${m[0]}" data-w="${esc(m[1])}" data-v="${st==='Шинэ'?'Хариулсан':'Шинэ'}">${st==='Шинэ'?'Хариулсан болгох':'Шинэ болгох'}</button>`}</p></article>`}).join('')||'<p class="zn">Одоохондоо хоосон байна.</p>'}`,()=>{
      $$('[data-t]',P).forEach(b=>b.onclick=()=>show(b.dataset.t));
      $$('[data-r]',P).forEach(b=>b.onclick=async()=>{b.disabled=true;const q=await call({do:'tuluv',tab:t,row:b.dataset.r,was:b.dataset.w,val:b.dataset.v});if(!q.ok){toast(q.why==='zoruu'?'Жагсаалт өөрчлөгдсөн байна. Дахин нээгээрэй.':WHY.net);return}shine=q.shine;bar();g.mor.find(m=>m[0]==b.dataset.r)[c+1]=b.dataset.v;const s=P.scrollTop;show(t);P.scrollTop=s})})};show(tab)}
async function hist(){
  if(DEMO)return open('Өмнөх хувилбар','<p class="zn">Нийтэлсэн хувилбар бүр GitHub дээр хадгалагдана. Backend холбосны дараа эндээс сэргээнэ.</p><footer><button type="button" data-x="reset">Туршилтын засварыг арилгах</button></footer>',()=>$('[data-x=reset]',P).onclick=async()=>{await DB.del();location.reload()});
  open('Өмнөх хувилбар','<p class="zn">Ачаалж байна…</p>');const r=await call({do:'tuuh'});if(!r.ok)return open('Өмнөх хувилбар',`<p class="zn">${esc(r.msg||WHY[r.why]||WHY.net)}</p>`);
  open('Өмнөх хувилбар',`<p class="zn">Сэргээсний дараа үзээд, зөв бол «Нийтлэх» дарна.</p>${r.list.map((h,i)=>`<article><p class="zn">${esc(h.tsag)}</p><p>${esc(h.yu)}</p>${i?`<button type="button" class="zl" data-h="${esc(h.ref)}">Сэргээх</button>`:'<p class="zn">Одоогийнх</p>'}</article>`).join('')}`,()=>$$('[data-h]',P).forEach(b=>b.onclick=async()=>{b.disabled=true;const q=await call({do:'huuchin',ref:b.dataset.h});if(!q.ok)return toast(WHY.net);step('хувилбар сэргээсэн');S.data=q.data;fill();close();done('өмнөх хувилбар сэргээсэн');toast('Сэргээлээ. Хараад «Нийтлэх» дарна.')}));
}
async function out(){await saving;SS.set('ndyp-edit',null);SS.set('ndyp-t',null);location.href=here}

/* ---------- Нийтлэх ---------- */
async function publish(){
  close();if(!dirty())return;
  if(DEMO)return open('Нийтлэх',`<p>Энэ бол туршилтын хувилбар тул засвар зөвхөн таны хөтөч дээр харагдана.</p><p class="zn">GitHub, backend хоёрыг холбосны дараа энэ товч бүх хүнд нийтэлнэ.</p><footer><button type="button" class="zy" data-x="ok">Ойлголоо</button></footer>`,()=>$('[data-x=ok]',P).onclick=()=>close());
  const b=$('[data-a=pub]',B);b.disabled=true;b.textContent='Нийтэлж байна…';
  const s=J(S.data),zurag=Object.entries(S.imgs).filter(([k,v])=>!v.pub&&s.includes(k)).map(([path,v])=>({path,b64:v.b64}));
  const r=await call({do:'niitleh',data:S.data,base:S.base,sha:S.sha,zurag,yu:S.log.join(', ')});
  if(r.ok){S.data=r.data;S.base=copy(r.data);S.sha=r.sha;S.log=[];undo=[];zurag.forEach(z=>S.imgs[z.path].pub=1);fill();draw();await save();toast('Нийтэллээ. Бүх хүнд хэдэн минутын дараа харагдана.');return}
  bar();
  if(r.why==='zoruu'){
    const ks=[...new Set([...Object.keys(r.data),...Object.keys(S.data)])],E=(a,c)=>J(a??null)===J(c??null),bad=[];
    const m={};ks.forEach(k=>{const me=!E(S.data[k],S.base[k]),he=!E(r.data[k],S.base[k]);m[k]=me?S.data[k]:r.data[k];if(me&&he&&!E(S.data[k],r.data[k]))bad.push(k)});
    const take=()=>{S.data=copy(m);S.base=r.data;S.sha=r.sha;fill();draw();save();publish()};
    if(!bad.length)return take();
    const nm={texts:'Бичвэр (англи)',texts_mn:'Бичвэр',imgs:'Зураг',rates:'Үнэ',bus:'Автобусны үнэ',speed:'Хурд',donate:'Данс'};
    return open('Хоёр хүн зэрэг зассан байна',`<p>Таныг засаж байх хооронд өөр хүн энэ хэсгийг нийтэлжээ: <b>${bad.map(k=>FORM[k]?.n||nm[k]||k).join(', ')}</b>.</p><footer><button type="button" class="zy" data-x="me">Минийхийг үлдээх</button><button type="button" data-x="he">Түүнийхийг авах</button></footer>`,()=>{$('[data-x=me]',P).onclick=()=>{P.hidden=true;take()};$('[data-x=he]',P).onclick=()=>{bad.forEach(k=>m[k]=r.data[k]);P.hidden=true;take()}});
  }
  open('Нийтэлж чадсангүй',`<p>${esc(r.msg||WHY[r.why]||WHY.net)}</p><p class="zn">Засвар тань алдагдаагүй, энд хадгалагдсан байгаа.</p>`);
}

/* ---------- Нэвтрэх, эхлэх ---------- */
const fill=()=>{for(const k of ['texts','texts_mn','imgs','speed','donate'])S.data[k]=S.data[k]||{};KEYS.forEach(k=>S.data[k]=S.data[k]||[]);S.base=S.base||copy(S.data);S.imgs=S.imgs||{};S.log=S.log||[];
  Object.entries(S.imgs).forEach(([k,v])=>{if(v.pub&&Date.now()-v.t>864e5)delete S.imgs[k]});imgsOn()};
function login(msg){return new Promise(y=>{const d=document.createElement('dialog');d.className='zlog';d.innerHTML=`<form><h2>Сайтаа засах</h2>${msg?`<p>${esc(msg)}</p>`:''}<label><span>Нууц үг</span><input type="password" autocomplete="current-password" required></label><p class="ze" role="alert"></p><footer><button class="zy">Нэвтрэх</button><button type="button" data-x="no">Болих</button></footer></form>`;root.append(d);d.showModal();
  d.oncancel=e=>e.preventDefault();$('[data-x=no]',d).onclick=()=>{SS.set('ndyp-edit',null);location.href=here};
  $('form',d).onsubmit=async e=>{e.preventDefault();e.stopPropagation();const b=$('.zy',d);b.disabled=true;b.textContent='Түр хүлээнэ үү…';const r=await call({do:'login',pass:$('input',d).value});b.disabled=false;b.textContent='Нэвтрэх';if(r.ok){SS.set('ndyp-t',r.token);d.remove();y()}else{$('.ze',d).textContent=WHY[r.why]||WHY.net;$('input',d).select()}}})}
if(location.hash==='#zasah')history.replaceState(null,'',location.pathname+location.search);
document.documentElement.classList.add('zs-in');
const old=await DB.get();let first=false;
if(DEMO)S=old&&old.demo?old:{data:copy(window.NDYP_DATA)};
else{
  if(!SS.get('ndyp-t')){await login();first=true}
  if(old&&!old.demo&&!first)S=old;                                    // хуудас солиход серверээс асуухгүй, шууд нээнэ
  else{const r=await call({do:'get'});if(!r.ok){open('Холбогдсонгүй',`<p>${esc(r.msg||WHY[r.why]||WHY.net)}</p><footer><button type="button" class="zy" onclick="location.reload()">Дахин оролдох</button></footer>`);return}
    shine=r.shine;const keep=old&&!old.demo&&J(old.data)!==J(old.base);S=keep?old:{data:r.data,base:copy(r.data),sha:r.sha,imgs:old&&!old.demo?old.imgs:{}};if(keep)setTimeout(()=>toast('Өмнө нь нийтлээгүй үлдээсэн засвар тань байна.'),500)}
}
fill();document.documentElement.classList.add('zs-on');draw();save();
(ADD[here]||[]).forEach(([q,k,g])=>{const e=$(q);if(!e)return;const b=document.createElement('button');b.type='button';b.className='zadd';b.textContent='+ '+({team:'Хүн',works:'Ажил'}[k]||FORM[k].n)+' нэмэх';b.onclick=x=>{x.stopPropagation();close();add(k,g)};const w=document.createElement('div');w.className='zs zw';w.append(b);e.before(w)});
if(!DEMO&&!first)call({do:'get'}).then(r=>{if(r.ok){shine=r.shine;bar();if(r.sha!==S.sha&&!dirty()){S.data=r.data;S.base=copy(r.data);S.sha=r.sha;fill();if(P.hidden)draw();save()}}});
if(!SS.get('ndyp-hint')){SS.set('ndyp-hint','1');setTimeout(()=>toast('Засах зүйл дээрээ дарна уу.'),700)}
})();
