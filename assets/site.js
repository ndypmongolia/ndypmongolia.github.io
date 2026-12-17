/* NDYP сайтын нийтлэг код: хэл, хүртээмж, агуулга харуулах, маягт илгээх. Засах горим нь edit.js-д. */
(function(){
const CFG=window.NDYP_CONFIG||{}, root=document.documentElement;
const EDIT=(()=>{try{if(location.hash==='#zasah'||/\/zasah(\.html)?$/.test(location.pathname))sessionStorage.setItem('ndyp-edit','1');return sessionStorage.getItem('ndyp-edit')==='1'}catch(e){return location.hash==='#zasah'}})();
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=u=>/^(https?:\/\/|[\w./-]+$)/i.test(String(u||''))?String(u):'';
/* Drive-ийн «Share» холбоосыг зураг болгож харуулна */
const IM={};   // засах горимд: хараахан нийтлээгүй зураг
const pic=u=>{u=String(u||'').trim();if(IM[u])return IM[u];const m=u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*?id=)([\w-]{20,})/);return m?'https://drive.google.com/thumbnail?id='+m[1]+'&sz=w1200':link(u)};

/* ---------- 1. ХЭЛ ---------- */
let lang=root.lang==='en'?'en':'mn', D={}, M={}, orig=new WeakMap(), set=new WeakMap();
const norm=s=>s.replace(/\s+/g,' ').trim(), NUM=/\d+(?:[.,:]\d+)*/g;
function tr(s){                              // монгол бичвэр -> англи
  const k=norm(s); if(!k||!/[А-Яа-яЁёӨөҮү]/.test(k))return null;
  let v=D[k];
  if(v===undefined){const n=k.match(NUM)||[],p=D[k.replace(NUM,'#')];if(p!==undefined){let i=0;v=p.replace(/#(\d)?/g,(_,j)=>n[j?j-1:i++]??'')}}
  return v?s.match(/^\s*/)[0]+v+s.match(/\s*$/)[0]:null;
}
function one(n,key,cur,put){
  const o=orig.get(n)||{}, w=set.get(n)||{};
  if(o[key]===undefined||cur!==w[key])o[key]=cur;           // код шинэ монгол бичвэр тавьсан
  const own=key==='t'&&n.parentElement?.closest('[data-en]');
  let v=o[key];const nm=M[norm(o[key])];                      // засах горимоос солисон бичвэр
  if(lang==='en'){ if(own&&own.childNodes.length===1)v=own.dataset.en||o[key]; else v=(nm&&D[norm(o[key])])||tr(o[key])||nm||o[key]; }
  else if(nm)v=o[key].match(/^\s*/)[0]+nm+o[key].match(/\s*$/)[0];
  orig.set(n,o);w[key]=v;set.set(n,w);if(cur!==v)put(v);
}
function walk(el){
  if(EDIT&&(el.nodeType===1?el:el.parentElement)?.closest('.zs'))return;
  if(el.nodeType===3){if(!/^(SCRIPT|STYLE|TEXTAREA)$/.test(el.parentElement?.nodeName||''))one(el,'t',el.data,v=>{el.data=v});return}
  if(el.nodeType!==1||/^(SCRIPT|STYLE)$/.test(el.nodeName)||/^i-(mn|en|x)$/.test(el.className))return;
  for(const a of ['alt','placeholder','aria-label','title'])if(el.hasAttribute(a))one(el,a,el.getAttribute(a),v=>el.setAttribute(a,v));
  el.childNodes.forEach(walk);
}
const L=(mn,en)=>en?`<span data-en="${esc(en)}">${esc(mn)}</span>`:esc(mn);   // Sheet-ээс ирсэн хос бичвэр
const obs=new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='characterData')walk(m.target);else if(m.type==='attributes')walk(m.target);else m.addedNodes.forEach(walk)}));
async function setLang(l){
  lang=l;root.lang=l;ls.set('ndyp-lang',l==='en'?'en':null);
  if(l==='en'&&!window.NDYP_EN)await new Promise(r=>{const s=document.createElement('script');s.src='data/en.js';s.onload=s.onerror=r;document.head.append(s)});
  Object.assign(D,window.NDYP_EN||{});pairs(DATA);Object.assign(D,DATA.texts||{});
  walk(document.body);const t=$('title');t.childNodes.forEach(walk);
  $$('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===l));
  root.classList.remove('wait');
}

/* ---------- 2. ХҮРТЭЭМЖ ---------- */
function access(){
  const p=$('#a11y'),b=$('#a11yBtn'),r=$('#a11yS');
  const put=(k,v)=>{if(v)root.dataset[k]=v;else delete root.dataset[k];ls.set('ndyp-'+k,v||null);show()};
  const size=v=>{v=+v;root.style.fontSize=v!==100?v+'%':'';ls.set('ndyp-size',v!==100?String(v):null);show()};
  const show=()=>{const v=parseInt(root.style.fontSize)||100;r.value=v;r.style.setProperty('--p',(v-80)/.6+'%');$('#a11yV').textContent=v+'%';r.setAttribute('aria-valuetext',v+'%');
    $$('[data-set]',p).forEach(x=>x.setAttribute('aria-pressed',(root.dataset.color||'')===x.dataset.set.split(':')[1]));
    $$('[data-tog]',p).forEach(x=>x.setAttribute('aria-checked',root.dataset[x.dataset.tog]==='on'))};
  const tog=o=>{p.classList.toggle('open',o);b.setAttribute('aria-expanded',o)};
  r.oninput=()=>size(r.value);
  $$('[data-set]',p).forEach(x=>x.onclick=()=>put('color',x.dataset.set.split(':')[1]));
  $$('[data-tog]',p).forEach(x=>x.onclick=()=>put(x.dataset.tog,root.dataset[x.dataset.tog]==='on'?'':'on'));
  $('#a11yReset').onclick=()=>{size(100);['color','read','links'].forEach(k=>put(k,''))};
  b.onclick=()=>{const o=!p.classList.contains('open');tog(o);if(o)setTimeout(()=>r.focus({preventScroll:true}),60)};
  document.addEventListener('click',e=>{if(!e.target.closest('#a11y,#a11yBtn'))tog(false)});
  p.addEventListener('focusout',e=>{if(e.relatedTarget&&!e.relatedTarget.closest('#a11y,#a11yBtn'))tog(false)});
  document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(p.classList.contains('open')){tog(false);b.focus()}const d=$('.ddp:not([hidden])');if(d){d.hidden=true;const x=d.previousElementSibling;x.setAttribute('aria-expanded',false);x.focus()}});
  show();
}

/* ---------- 3. АГУУЛГА: data/content.js дотор бэлэн байгаа тул хүлээх зүйл алга ---------- */
const KEYS=['events','works','articles','courses','episodes','partners','docs','news','team'],subs=[];
const seen=d=>{const o={...d};KEYS.forEach(k=>o[k]=(d[k]||[]).filter(x=>x.pub!=='Үгүй'));return o};   // нуусныг гаргахгүй
let DATA=EDIT?window.NDYP_DATA||{}:seen(window.NDYP_DATA||{});Object.assign(M,DATA.texts_mn);
const ed=o=>o&&o._k?` data-e="${o._k}:${o._i}"${o.pub==='Үгүй'?' data-off':''}`:'';
const pairs=d=>(d.articles||[]).forEach(a=>{if(a.title_en)D[norm(a.title+', NDYP')]=a.title_en+', NDYP'})||KEYS.forEach(l=>(d[l]||[]).forEach(o=>Object.keys(o).forEach(k=>{const e=o[k+'_en'];if(e&&o[k]&&!String(o[k]).includes('\n'))D[norm(String(o[k]))]=e})));
function onData(f){subs.push(f);f(DATA);moved()}
/* зураг солих: {хуучин зам: шинэ зам} */
const imgs=()=>{const m=DATA.imgs||{};$$('img[src]').forEach(x=>{if(x.closest('#uurs'))return;const k=x.dataset.o||x.getAttribute('src');if(m[k]){x.dataset.o=k;x.src=pic(m[k])}else if(x.dataset.o&&k===x.dataset.o&&pic(k)!==x.getAttribute('src'))x.src=k})};
/* хөдөлгөөний хурд: 1 = энгийн, 2 = хоёр дахин хурдан, 0 = хөдөлгөөнгүй */
const sp=k=>{const v=(DATA.speed||{})[k];return v===undefined||v===''||isNaN(v)?1:+v};
const pace=(el,k)=>el&&el.getAnimations&&el.getAnimations({subtree:true}).forEach(a=>{a.playbackRate=sp(k)});
const moved=()=>requestAnimationFrame(()=>{[['#flow','flow'],['.fact1','blob'],['.home','leaf']].forEach(([q,k])=>$$(q).forEach(e=>pace(e,k)));if($('#vine.grew'))pace($('#vine'),'vine')});
const heroes=()=>{const m=DATA.imgs||{};$$('#uurs picture').forEach(p=>{const i=$('img',p),k=p.dataset.k||(p.dataset.k=i.dataset.src||i.getAttribute('src'));if(m[k]){p._h=p._h||p.innerHTML;const u=esc(pic(m[k]));if(p.dataset.own!==m[k]){p.dataset.own=m[k];p.innerHTML=`<img src="${u}" alt="">`}}else if(p._h){p.innerHTML=p._h.replace(/ data-(src|srcset)=/g,' $1=');delete p.dataset.own;p._h=''}})};
function put(d){DATA=d;Object.keys(M).forEach(k=>delete M[k]);Object.assign(M,d.texts_mn);pairs(d);Object.assign(D,d.texts);subs.forEach(f=>f(d));walk(document.body);imgs();heroes();moved()}
onData(d=>{const n=(d.episodes||[]).length;if(n)$$('[data-eps]').forEach(x=>x.textContent=n)});
/* зөвхөн эвентийн суудлын тоог backend-ээс асууна. Хариу удсан ч хуудас гацахгүй. */
async function refresh(){
  if(!CFG.apiUrl||EDIT||!(DATA.events||[]).some(e=>e.seats&&endAt(e)>Date.now())||!$('#next'))return;
  try{const r=await (await fetch(CFG.apiUrl)).json();if(!r.ok)return;DATA.events.forEach(e=>{if(e.seats)e.left=Math.max(0,e.seats-(r.too[e.id]||0))});subs.forEach(f=>f(DATA));if(lang==='en')walk(document.body)}catch(e){}
}
(DATA.events||[]).forEach(e=>{if(e.seats&&e.left===undefined)e.left=+e.seats});

/* ---------- 4. МАЯГТ ---------- */
/* Буцаах утга: {ok:true} | {ok:false, why:'demo'|'full'|'dup'|'closed'|'net'} */
async function send(form,fields){
  if(!CFG.apiUrl)return {ok:false,why:'demo'};
  try{const r=await fetch(CFG.apiUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...fields,form,lang})});return await r.json()}
  catch(e){return {ok:false,why:'net'}}
}
const WHY={demo:'Туршилтын хувилбар тул илгээгдээгүй. Backend холбосны дараа ажиллана.',net:'Илгээж чадсангүй. Интернэтээ шалгаад дахин оролдох эсвэл ndyp.mongolia@gmail.com руу бичнэ үү.',full:'Уучлаарай, суудал дүүрсэн байна.',dup:'Энэ имэйлээр аль хэдийн бүртгүүлсэн байна.',closed:'Энэ эвентийн бүртгэл хаагдсан байна.'};
function check(f){
  let first=null;$$('.e',f).forEach(x=>x.remove());
  $$('[required]',f).forEach(i=>{const bad=i.type==='checkbox'?!i.checked:!i.value.trim()||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value.trim()));
    i.classList.toggle('bad',bad);i.setAttribute('aria-invalid',bad);
    if(bad){const m=document.createElement('span');m.className='e';m.id=i.id+'_e';m.textContent=i.type==='checkbox'?'Зөвшөөрснөө тэмдэглэнэ үү':i.type==='email'?'Имэйл хаягаа шалгана уу':'Энэ хэсгийг бөглөнө үү';i.setAttribute('aria-describedby',m.id);i.closest('label').append(m);first=first||i}
    else i.removeAttribute('aria-describedby')});
  if(first)first.focus();return !first;
}
function say(f,ok,text){let m=$('.msg',f);if(!m){m=document.createElement('p');m.className='msg';f.append(m)}m.className='msg '+(ok?'ok':'no');m.setAttribute('role',ok?'status':'alert');m.textContent=text;return m}
function wire(id,name,done,extra){
  const f=$(id);if(!f)return;f.noValidate=true;
  f.addEventListener('submit',async e=>{e.preventDefault();$('.msg',f)?.remove();if(!check(f))return;
    const b=$('[type=submit]',f);b.disabled=true;
    const v=Object.fromEntries($$('input,select,textarea',f).filter(i=>i.name).map(i=>[i.name,i.type==='checkbox'?i.checked:i.value.trim()]));
    const r=await send(name,{...v,...(extra?extra():{})});b.disabled=false;
    if(r.ok){f.reset();say(f,true,typeof done==='function'?done(r):done)}else say(f,false,WHY[r.why]||WHY.net);
  });
}

/* ---------- 5. ЭВЕНТ ---------- */
const WD=['ням','даваа','мягмар','лхагва','пүрэв','баасан','бямба'];
const dOf=e=>{const m=String(e.date||'').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);return m?m.slice(1).map(Number):null};
const endAt=e=>{const d=dOf(e);if(!d)return 0;const t=(String(e.end||'').match(/(\d{1,2}):(\d\d)/)||[0,23,59]).slice(1).map(Number);return Date.UTC(d[0],d[1]-1,d[2],t[0]-8,t[1])};
function when(e){const d=dOf(e);if(!d)return '';const u=new Date(Date.UTC(...[d[0],d[1]-1,d[2]])),t=[e.start,e.end].filter(Boolean).join('–');
  return L(`${d[0]} оны ${d[1]}-р сарын ${d[2]}, ${WD[u.getUTCDay()]}${t?', '+t:''}`,u.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})+(t?', '+t:''))}
const split=ev=>{const n=Date.now(),a=(ev||[]).filter(dOf);return{next:a.filter(e=>endAt(e)>=n).sort((x,y)=>endAt(x)-endAt(y)),past:a.filter(e=>endAt(e)<n).sort((x,y)=>endAt(y)-endAt(x))}};
const poster=e=>pic(e.img)?`<img class="poster" src="${esc(pic(e.img))}" alt="${esc(e.title)}" loading="lazy">`
  :`<div class="poster auto" aria-hidden="true"><img src="assets/img/line-white.svg" alt=""><strong>${L(e.title,e.title_en)}</strong><span>${when(e)}</span></div>`;
const seat=e=>{if(e.seats===''||e.seats==null)return '';const t=Math.max(0,e.seats-e.left);return `<div class="seat">${t?`<i aria-hidden="true"><u style="width:${Math.min(100,Math.max(4,t/e.seats*100))}%"></u></i>`:''}<p>${e.left>0?`Үлдсэн суудал: ${+e.left}`:'Суудал дүүрсэн'}</p></div>`};
/* Google Calendar-т нэмэх холбоос (Улаанбаатарын цагаар) */
const cal=e=>{const d=dOf(e),t=x=>(String(x||'').match(/(\d{1,2}):(\d\d)/)||[]).slice(1),a=t(e.start),b=t(e.end);if(!d||!a.length)return '';const p=n=>String(n).padStart(2,'0'),z=(h,m)=>d[0]+p(d[1])+p(d[2])+'T'+p(h)+m+'00',en=lang==='en';
  const q=new URLSearchParams({action:'TEMPLATE',text:(en&&e.title_en)||e.title,dates:z(...a)+'/'+(b.length?z(...b):z(Math.min(23,+a[0]+1),a[1])),ctz:'Asia/Ulaanbaatar',location:(en&&e.place_en)||e.place||''});return `<a class="cal" href="https://calendar.google.com/calendar/render?${esc(q)}" target="_blank" rel="noopener"><b>Календарьт нэмэх</b></a>`};
const evUrl=e=>'event.html#'+encodeURIComponent(e.id);
const fact=(k,v)=>v?`<div><dt>${k}</dt><dd>${v}</dd></div>`:'';
const bigEvent=(e,btn,past)=>`<div class="ev"${ed(e)}><div>${poster(e)}</div><div><p class="soft"><b>${past?'Болж өнгөрсөн':'Дараагийн эвент'}</b></p><h2>${L(e.title,e.title_en)}</h2><dl class="facts">${fact('Хэзээ',when(e))}${fact('Хаана',L(e.place,e.place_en))}${fact('Төлбөр',L(e.fee,e.fee_en))}${fact('Хүртээмж',L(e.access,e.access_en))}</dl><p>${L(e.desc,e.desc_en)}</p>${past?'':seat(e)+btn+cal(e)}</div></div>`;

/* ---------- 5б. НИЙТЛЭЛ ---------- */
const arts=d=>(d.articles||[]).map((a,i)=>[a,i]).sort((x,y)=>String(y[0].date).localeCompare(String(x[0].date))||x[1]-y[1]).map(x=>x[0]);
const day=a=>{const d=dOf(a);return d?L(`${d[0]} оны ${d[1]}-р сарын ${d[2]}`,new Date(Date.UTC(d[0],d[1]-1,d[2])).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})):''};
const mins=a=>Math.max(1,Math.ceil(String(a.body||'').split(/\s+/).length/130));
const artMeta=a=>[L(a.author,a.author_en),day(a),`<span>${mins(a)} минут уншина</span>`].filter(Boolean).join('<i aria-hidden="true"></i>');
/* гадаад мэдээ: эх сайт руу нь гарна */
/* гадаад мэдээ: товч агуулгатай бол манай сайтад, үгүй бол эх нийтлэлийг нь Google орчуулгаар шууд нээнэ */
const nkey=a=>'m-'+(String(a.link||'').replace(/[?#].*$/,'').replace(/\/+$/,'').split('/').pop().replace(/\.\w+$/,'').replace(/[^\w-]/g,'')||'0');
const mnUrl=u=>'https://translate.google.com/translate?sl=en&tl=mn&hl=mn&u='+encodeURIComponent(u);
document.addEventListener('click',e=>{const a=e.target.closest?.('a[data-o]');if(a&&lang==='en')a.href=a.dataset.o},true);
const newsRow=a=>{const u=link(a.link),own=a.body||a.short;return `<li${ed(a)}><a ${own?`href="niitlel.html#${nkey(a)}"`:`href="${esc(mnUrl(u))}" data-o="${esc(u)}" target="_blank" rel="noopener"`}><span class="ct">${esc(a.src)}</span><span class="tt"><b>${L(a.title,a.title_en)}</b>${a.short?`<span class="soft">${L(a.short,a.short_en)}</span>`:own?'':'<span class="soft i-mn">Google-ийн орчуулгаар нээгдэнэ</span>'}</span><span class="soft sm${own?'':' out'}">${day(a)}</span></a></li>`};
const artRow=a=>`<li${ed(a)}><a href="niitlel.html#${encodeURIComponent(a.id)}"><span class="ct">${esc(a.cat)}</span><span class="tt"><b>${L(a.title,a.title_en)}</b><span class="soft">${L(a.short,a.short_en)}</span></span><span class="soft sm">${mins(a)} минут</span>${pic(a.img)?`<img class="ath" src="${esc(pic(a.img))}" alt="" loading="lazy">`:''}</a></li>`;

const title=t=>{document.title=t;$('title').childNodes.forEach(walk)};
/* подкастын зураг: эхлээд сайтын хуулбар, байхгүй бол (шинэ дугаар) YouTube-ээс */
const yt=u=>(String(u||'').match(/(?:v=|youtu\.be\/|shorts\/|live\/)([\w-]{11})/)||[])[1];
document.addEventListener('error',e=>{const i=e.target;if(i.dataset&&i.dataset.yt&&!i.dataset.t){i.dataset.t=1;i.src='https://i.ytimg.com/vi/'+i.dataset.yt+'/mqdefault.jpg'}else if(i.dataset&&i.dataset.yt)i.classList.add('none')},true);
const ep=e=>{const v=yt(e.url);return `<li${ed(e)}><a href="${esc(link(e.url))}"><span class="th">${v?`<img src="assets/img/ep/${v}.webp" data-yt="${v}" alt="" width="320" height="180" loading="lazy" decoding="async">`:''}</span><b>${esc(e.n)}</b><span class="t">${L(e.title,e.title_en)}</span><span class="sm">${esc(e.len)}</span></a></li>`};
const th=e=>{const v=yt(e.url);return v?`<img src="assets/img/ep/${v}.webp" data-yt="${v}" alt="" width="320" height="180" loading="lazy" decoding="async">`:''};
/* ажлын жижиг карт, эвентийн огнооны хавтан */
const nb=t=>String(t||'').replace(/(\d)-р/g,'$1\u2011р');   // «4-р» мөр дамжихгүй
const wk=(w,i)=>`<button class="wk"${ed(w)} type="button" data-i="${i}" aria-haspopup="dialog">${pic(w.img)?`<img src="${esc(pic(w.img))}" alt="" loading="lazy">`:`<span class="tile">${w.num?`<b>${esc(w.num)}</b><span>${L(w.numl,w.numl_en)}</span>`:'<img src="assets/img/line-black.svg" alt="">'}</span>`}<span class="inf"><b>${L(nb(w.title),w.title_en)}</b><span class="soft">${L(nb(w.when),w.when_en)}</span><span class="tx">${L(w.short,w.short_en)}</span><span class="go1">Дэлгэрэнгүй</span></span></button>`;
/* нэг ажлын дэлгэрэнгүй: нүүр болон «Бидний ажил»-д ижил цонх */
const MK=/\*\*.+?\*\*|\[[^\]]+\]\([^)\s]+\)/,IMGL=/^!\[(.*?)\]\(([^)\s]+)\)$/;
const fmt=s=>esc(s).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(m,t,u)=>link(u.replace(/&amp;/g,'&'))||/^(mailto:|#)/.test(u)?`<a href="${u}"${/^http/.test(u)?' target="_blank" rel="noopener"':''}>${t}</a>`:t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const inl=(x,y)=>MK.test(x)||MK.test(y||'')?(y?`<span class="i-mn">${fmt(x)}</span><span class="i-en">${fmt(y)}</span>`:`<span class="i-x">${fmt(x)}</span>`):L(x,y);
const prose=(mn,en)=>{const f=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean),a=f(mn),b=f(en),same=a.length===b.length,G={'# ':['<h2>','</h2>'],'- ':['<li>','</li>'],'> ':['<p class="pull">','</p>']};let o='',ul=false;
 a.forEach((x,i)=>{const y=same?b[i]:'',m=x.match(IMGL),g=m?0:G[x.slice(0,2)],li=g&&x[0]==='-',c=z=>g?z.replace(/^[#>-] ?/,'').trim():z;if(ul&&!li){o+='</ul>';ul=false}if(li&&!ul){o+='<ul>';ul=true}
  if(m){const u=pic(m[2]),e=(y.match(IMGL)||[])[1];if(u)o+=`<figure><img src="${esc(u)}" alt="${esc(m[1])}" loading="lazy">${m[1]?`<figcaption>${L(m[1],e)}</figcaption>`:''}</figure>`}
  else o+=(g?g[0]:'<p>')+inl(c(x),y?c(y):'')+(g?g[1]:'</p>')});return o+(ul?'</ul>':'')};
const gal=v=>{const l=String(v||'').split('\n').map(pic).filter(Boolean);return l.length?`<div class="gal">${l.map(u=>`<img src="${esc(u)}" alt="" loading="lazy">`).join('')}</div>`:''};
const det=(mn,en)=>{const a=String(mn||'').split('\n'),b=String(en||'').split('\n');let o='',ul=false;a.forEach((x,i)=>{x=x.trim();if(!x)return;const y=(b[i]||'').trim();if(x.endsWith(':')){o+=(ul?'</ul>':'')+`<p><b>${L(x.slice(0,-1),y.replace(/:$/,''))}</b></p>`;ul=false}else{o+=(ul?'':'<ul>')+`<li>${L(x,y)}</li>`;ul=true}});return o+(ul?'</ul>':'')};
function work(w,b){
  let d=$('#wd');if(!d){document.body.insertAdjacentHTML('beforeend','<dialog class="wd" id="wd" aria-labelledby="wdT"><button type="button" class="x" aria-label="Хаах"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button><div class="in"></div></dialog>');d=$('#wd');$('.x',d).onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()}}
  $('.in',d).innerHTML=`${pic(w.img)?`<img src="${esc(pic(w.img))}" alt="">`:''}<h2 id="wdT">${L(w.title,w.title_en)}</h2><p>${L(w.short,w.short_en)}</p><dl class="facts">${fact('Хэзээ',L(w.when,w.when_en))}${fact('Оролцогч',L(w.who,w.who_en))}${fact('Хамтрагч',L(w.partner,w.partner_en))}</dl>${w.more?`<div class="det">${det(w.more,w.more_en)}</div>`:''}${gal(w.photos)}${link(w.link)?`<a class="btn" href="${esc(link(w.link))}">${L(w.linkt||'Дэлгэрэнгүй унших',w.linkt?w.linkt_en:'')}</a>`:''}`;
  if(lang==='en')walk(d);d.onclose=()=>b&&b.focus({preventScroll:true});d.showModal();$('.in',d).scrollTop=0}
const tile=e=>{const d=dOf(e);return d?`<b>${d[2]}</b><span>${L(d[1]+'-р сар',new Date(Date.UTC(2000,d[1]-1,1)).toLocaleDateString('en-GB',{month:'long',timeZone:'UTC'}))}</span>`:''};
/* ---------- 5в. БАГ ---------- */
const lines=(a,b)=>{const f=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean),m=f(a),e=f(b);return m.map((x,i)=>`<span class="cvl">${L(x.replace(/–(?=\d)/g,'–\u2060'),e.length===m.length?e[i].replace(/–(?=\d)/g,'–\u2060'):'')}</span>`).join('')};
const cv=o=>(o.edu||o.exp)?`<span class="cv">${o.edu?`<span class="cvh">Боловсрол</span>${lines(o.edu,o.edu_en)}`:''}${o.exp?`<span class="cvh">Туршлага</span>${lines(o.exp,o.exp_en)}`:''}</span>`:'';
const person=o=>{const c=cv(o),t=`<b>${L(o.name,o.name_en)}</b><span class="rl">${L(o.role,o.role_en)}</span>${o.short?`<span class="xp">${L(o.short,o.short_en)}</span>`:''}`,im=pic(o.img),b=im?`<img src="${esc(im)}" alt="" loading="lazy"${/^[\d%. ]+$/.test(o.pos||'')?` style="object-position:${o.pos}"`:''}>${t}`:`<span class="frt">${t}</span>`,k=im?'per':'mem';
  return `<li${ed(o)}>${c?`<button type="button" class="${k}" data-flip aria-expanded="false">${b}${c}</button>`:`<div class="${k}">${b}</div>`}</li>`};
window.NDYP={nkey,mnUrl,day,EDIT,IM,M,D,KEYS,put,ed,person,sp,pace,orig,norm,get data(){return DATA},newsRow,th,wk,work,evUrl,walk,prose,gal,tile,ep,title,arts,artMeta,artRow,CFG,$,$$,esc,L,link,pic,onData,send,check,say,wire,WHY,split,when,poster,bigEvent,seat,fact,get lang(){return lang}};

/* ---------- 6. АСААХ ---------- */
document.addEventListener('DOMContentLoaded',()=>{
  const m=$('.mb'),n=$('.links');
  const menu=o=>{n.classList.toggle('open',o);m.setAttribute('aria-expanded',o);m.textContent=o?'Хаах':'Цэс'};m.onclick=()=>menu(!n.classList.contains('open'));
  n.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&n.classList.contains('open')&&!$('.ddp:not([hidden])')){menu(false);m.focus()}});
  const dds=$$('.dd').map(x=>[$('button',x),$('.ddp',x)]),set1=(d,p,o)=>{p.hidden=!o;d.setAttribute('aria-expanded',o)};
  dds.forEach(([d,p])=>d.onclick=()=>{const o=p.hidden;dds.forEach(x=>set1(...x,false));set1(d,p,o)});
  document.addEventListener('click',e=>{if(!e.target.closest('.dd')||e.target.closest('.ddp a'))dds.forEach(x=>set1(...x,false))});
  /* утсан дээр: үнэ харагдахгүй байх үед доор нь жижиг мөрөөр дагана */
  const pr=$('.price'),ps=pr&&$('strong',pr);
  if(ps){const b=document.createElement('a');b.className='bar';b.href='#'+(pr.id=pr.id||'une');b.innerHTML='<span>Ойролцоо үнэ</span><b></b>';const go=$('#quote');if(go){b.href='#quote';b.insertAdjacentHTML('beforeend','<em>Илгээх</em>')}document.body.append(b);
    const t=()=>{const v=ps.textContent.trim();$('b',b).textContent=v&&!/₮/.test(v)?v+' сая ₮':v};new MutationObserver(t).observe(ps,{childList:true,characterData:true,subtree:true});t();
    const z=pr.parentElement,see=()=>{const a=z.getBoundingClientRect(),c=pr.getBoundingClientRect(),h=innerHeight,on=a.height>0&&a.top<h*.6&&c.top>h-40;b.classList.toggle('on',on);b.tabIndex=on?0:-1;b.setAttribute('aria-hidden',!on)};addEventListener('scroll',see,{passive:true});addEventListener('resize',see);document.addEventListener('click',()=>setTimeout(see,50));see()}
  /* багийн карт: дарахад боловсрол, туршлага */
  document.addEventListener('click',e=>{const b=e.target.closest('[data-flip]');$$('[data-flip][aria-expanded=true]').forEach(x=>x!==b&&x.setAttribute('aria-expanded',false));if(b)b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')!=='true')});
  /* нүүрний тоо өсөж гарна */
  const nm=$('#vine');if(nm&&!EDIT&&sp('vine')>0&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&!nm.classList.add('pre'))new IntersectionObserver((en,o)=>{if(!en[0].isIntersecting)return;o.disconnect();nm.classList.add('grew');pace(nm,'vine');const vs=sp('vine');$$('b',nm).forEach((b,i)=>{const end=b.textContent,n=parseInt(end),t0=performance.now()+(900+i*900)/vs;const f=t=>{const k=Math.max(0,Math.min(1,(t-t0)*vs/1800));b.textContent=k<1?Math.round(n*(1-Math.pow(1-k,3)))+end.replace(/^\d+/,''):end;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})},{threshold:.4}).observe(nm);
  /* утсан дээр урт хэсгүүд хумигдаж, гарчиг дээр нь дарахад нээгдэнэ */
  const mq=matchMedia('(max-width:40em)'),folds=$$('[data-fold]');
  const open=(s,o)=>{s.classList.toggle('shut',!o);$('.fold',s)?.setAttribute('aria-expanded',o)};
  const fit=()=>folds.forEach(s=>{const h=$('h2',s),b=$('.fold',h);const on=mq.matches||s.dataset.fold==='all';if(on&&!b){const x=document.createElement('button');x.type='button';x.className='fold';x.append(...h.childNodes);h.append(x);x.onclick=()=>open(s,s.classList.contains('shut'));open(s,location.hash&&s.matches(location.hash))}else if(!on&&b){h.append(...b.childNodes);b.remove();s.classList.remove('shut')}});
  fit();mq.addEventListener('change',fit);addEventListener('hashchange',()=>folds.forEach(s=>{if(location.hash&&s.matches(location.hash))open(s,true)}));
  /* утасны апп маягийн цэс */
  const sh=$('#sheet'),mo=$('#tabMore');
  if(sh&&sh.showModal){
    const shut=()=>{if(!sh.open||sh.classList.contains('out'))return;sh.classList.add('out');setTimeout(()=>{sh.classList.remove('out');sh.style.translate='';sh.close()},matchMedia('(prefers-reduced-motion:reduce)').matches?0:220)};
    mo.onclick=()=>{sh.showModal();$('.in',sh).scrollTop=0};$('.grab',sh).onclick=shut;
    sh.addEventListener('cancel',e=>{e.preventDefault();shut()});
    sh.addEventListener('click',e=>{if(e.target===sh||e.target.closest('a'))shut()});
    let y0=null,dy=0;sh.addEventListener('touchstart',e=>{y0=$('.in',sh).scrollTop>0&&!e.target.closest('.grab')?null:e.touches[0].clientY;dy=0},{passive:true});
    sh.addEventListener('touchmove',e=>{if(y0===null)return;dy=Math.max(0,e.touches[0].clientY-y0);sh.style.transition='none';sh.style.translate='0 '+dy+'px'},{passive:true});
    sh.addEventListener('touchend',()=>{sh.style.transition='';if(dy>90)shut();else sh.style.translate='';y0=null});
    let ask=null;const ib=$('#inst'),it=$('#instT');addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
    if(matchMedia('(display-mode:standalone)').matches||navigator.standalone)ib.hidden=true;
    ib.onclick=()=>{if(ask){ask.prompt();ask=null}else{it.textContent=/iPhone|iPad/.test(navigator.userAgent)?'Safari дээр: Хуваалцах товч → Нүүр дэлгэцэнд нэмэх':'Chrome дээр: ⋮ цэс → Апп суулгах';it.hidden=false;it.scrollIntoView({block:'nearest'})}};
  }
  /* том гарчиг дээш гүйхэд нэр нь дээд мөрөнд гарна */
  const tl=$('.ttl'),hd=$('.head');let h1=null;
  const seeT=()=>{h1=$$('main h1').find(x=>x.offsetParent);const on=!!h1&&!h1.closest('.home')&&h1.getBoundingClientRect().bottom<hd.offsetHeight+4;hd.classList.toggle('tt',on);if(on){const v=h1.dataset.t||h1.textContent;if(tl.dataset.k!==v){tl.dataset.k=v;tl.textContent=v}}};
  addEventListener('scroll',seeT,{passive:true});seeT();
  access();wire('#nl','newsletter','Бүртгэлээ. Шинэ мэдээ гарахад имэйлээр мэдэгдэнэ.');
  $$('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
  setTimeout(()=>{obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['alt','placeholder','aria-label','title']});setLang(lang);imgs();heroes();moved();refresh();
    if(EDIT){const c=document.createElement('link');c.rel='stylesheet';c.href='assets/edit.css';document.head.append(c);const s=document.createElement('script');s.src='assets/edit.js';document.body.append(s)}},0);
});
if(Object.keys(M).length)walk(document.body);
})();
