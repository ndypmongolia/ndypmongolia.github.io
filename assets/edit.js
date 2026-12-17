/* NDYP: сайт дээрээ засах горим. Зөвхөн /zasah.html-ээр орсон хүнд ачаалагдана. */
(async()=>{
const N=window.NDYP,{$,$$,esc,KEYS,norm,IM,CFG}=N,API=CFG.apiUrl||'',DEMO=!API;
const SS={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}}};
/* нэвтрэлт энэ хөтөч дээр 6 цаг хүчинтэй, «Гарах» дарахад арилна */
const LS={get(){try{return localStorage.getItem('ndyp-t')}catch(e){return SS.get('ndyp-t')}},set(v){try{v===null?localStorage.removeItem('ndyp-t'):localStorage.setItem('ndyp-t',v)}catch(e){SS.set('ndyp-t',v)}}};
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
const draw=()=>{tag();N.put(S.data);badges();bar()};
const step=n=>{undo.push({d:J(S.data),n});if(undo.length>40)undo.shift()};
const done=n=>{if(n&&!S.log.includes(n))S.log.push(n);draw();save();if(dash)paint();if(dirty()&&!SS.get('ndyp-told')){SS.set('ndyp-told','1');toast('Хадгаллаа. Хүмүүст харагдахын тулд «Нийтлэх» дарна.')}};

/* ---------- Сервер ---------- */
async function call(o){
  const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:J({form:'zasah',token:LS.get(),...o})}).then(x=>x.json()).catch(()=>({ok:false,why:'net'}));
  if(r.why==='token'&&o.do!=='login'){LS.set(null);await login('Нэвтэрсэн хугацаа дууссан байна. Дахин нэвтэрнэ үү. Засвар тань хэвээрээ.');return call(o)}
  return r;
}
const WHY={net:'Интернэт эсвэл серверт холбогдсонгүй. Засвар тань энд хадгалагдсан, дахин оролдоорой.',pass:'Нууц үг буруу байна.',tugj:'Олон удаа буруу оруулсан тул 15 минут хүлээнэ үү.',aldaa:'Болсонгүй.'};

/* ---------- Бүрхүүл: доод мөр, хажуугийн цонх ---------- */
const root=document.createElement('div');root.className='zs';root.innerHTML='<section class="zd" hidden aria-label="Самбар"></section><div class="zb" role="toolbar" aria-label="Засах горим"></div><aside class="zp" hidden tabindex="-1"></aside><div class="zt" role="status"></div>';document.body.append(root);
const B=$('.zb',root),P=$('.zp',root),T=$('.zt',root),DB_=$('.zd',root);let tt=0,view=false,shine=0,onClose=null,dash='';
const toast=(m,act,f)=>{T.innerHTML=`<span>${esc(m)}</span>${act?`<button type="button">${esc(act)}</button>`:''}`;T.classList.add('on');if(act)$('button',T).onclick=()=>{T.classList.remove('on');f()};clearTimeout(tt);tt=setTimeout(()=>T.classList.remove('on'),act?7000:4200)};
const PAGES=[['index.html','Нүүр'],['ajil.html','Бидний ажил'],['podlogy.html','Podlogy Podcast'],['ur-dun.html','Үр дүн, баримт'],['zahialga.html','Судалгаа, сургалт захиалах'],['tootsoo.html','Үнэ тооцоолуур'],['niitlel.html','Нийтлэл, мэдээ'],['event.html','Эвент'],['tuhai.html','Бидний тухай, баг'],['negdeh.html','Бидэнтэй нэгдэх'],['handiv.html','Хандив'],['tuslamj.html','Тусламж']];
const here=(location.pathname.split('/').pop()||'index.html').replace(/^(\w[\w-]*)$/,'$1.html'),HOME=here==='zasah.html';   // zasah.html = самбар
const go=async u=>{await saving;location.href=u};
function bar(){
  const d=dirty(),U=`<button type="button" data-a="undo" aria-label="Буцаах" title="Сүүлийн засварыг буцаах"${undo.length?'':' disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6L4 11l5 5M4 11h10a6 6 0 0 1 0 12h-2" transform="translate(0 -3)"/></svg></button>`,Q=`<button type="button" class="zy" data-a="pub"${d?'':' disabled'}>Нийтлэх${d&&S.log.length?` (${S.log.length})`:''}</button>`;
  B.innerHTML=dash?`<button type="button" data-a="site">Сайтаа засах</button>${U}${Q}`
   :`<button type="button" data-a="dash">Самбар${shine?`<i>${shine}</i>`:''}</button><select aria-label="Хуудас сонгох">${PAGES.map(([h,t])=>`<option value="${h}"${h===here?' selected':''}>${t}</option>`).join('')}</select>${U}<button type="button" data-a="view" aria-pressed="${view}">${view?'Засах':'Үзэх'}</button>${Q}`;
  const x=$('select',B);if(x)x.onchange=e=>go(e.target.value);
}
B.onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(a)ACT[a]()};
const ACT={undo(){const u=undo.pop();if(!u)return;S.data=JSON.parse(u.d);close(true);draw();save();toast('Буцаалаа: '+u.n)},
 view(){view=!view;document.documentElement.classList.toggle('zs-on',!view);close();bar()},dash:()=>{close();go('zasah.html')},site:()=>{close();go('index.html')},pub:publish};
function open(h,html,f,wide){T.classList.remove('on');if(onClose){const g=onClose;onClose=null;g()}P.innerHTML=`<header><h2>${esc(h)}</h2><button type="button" class="zx" aria-label="Хаах">×</button></header><div class="zc">${html}</div>`;P.hidden=false;P.classList.toggle('wide',!!wide);P.scrollTop=0;$('.zx',P).onclick=()=>close();if(f)f(P);P.focus({preventScroll:true})}
function close(quiet){if(onClose){const g=onClose;onClose=null;if(!quiet)g()}P.hidden=true;$$('.zs-now').forEach(x=>x.classList.remove('zs-now'))}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S){if(!P.hidden)close()}if((e.ctrlKey||e.metaKey)&&e.key==='z'&&!/INPUT|TEXTAREA/.test(document.activeElement.nodeName)&&!document.activeElement.isContentEditable&&undo.length){e.preventDefault();ACT.undo()}});

/* ---------- Талбарууд: [код, нэр, төрөл, сонголт] ---------- */
const YN=v=>v.map(x=>[x,x]);
const FORM={
 events:{n:'Эвент',a:[['img','Постер, зураг (4:5)','img'],['title','Нэр'],['date','Өдөр','date'],['start','Эхлэх','time'],['end','Дуусах','time'],['place','Байршил'],['desc','Тайлбар','area']],b:[['photos','Нэмэлт зургууд','imgs'],['seats','Суудлын тоо (хоосон бол хязгааргүй)','num'],['type','Төрөл','sel',YN(['Уулзалт','Лекц','Сургалт','Бусад'])],['fee','Төлбөр'],['access','Хүртээмж']],en:['title','place','desc','fee','access'],nw:()=>({id:id(),title:'Шинэ эвент',date:day(14),start:'14:00',end:'16:00',place:'',type:'Уулзалт',fee:'Үнэгүй',desc:'',img:'',photos:'',seats:'',access:''}),add:'push'},
 works:{n:'Ажил',a:[['img','Постер, зураг (4:5)','img'],['title','Нэр'],['when','Хэзээ'],['short','Товч','area'],['more','Дэлгэрэнгүй (мөр бүр нэг цэг, : төгссөн мөр дэд гарчиг)','area'],['photos','Нэмэлт зургууд','imgs']],b:[['sec','Хэсэг','sel',YN(['Хөтөлбөр','Судалгаа','Уулзалт'])],['status','Байдал','sel',YN(['Хийсэн','Хийж байгаа'])],['who','Оролцогч'],['partner','Хамтрагч'],['num','Зураггүй бол том тоо'],['numl','Тооны тайлбар'],['link','Холбоос','url'],['linkt','Холбоосын нэр'],['home','«Бидний түүх»-эд хэддүгээрт (том нь дээрээ)','num']],en:['title','when','short','more','who','partner','numl','linkt'],nw:()=>({sec:'Уулзалт',title:'Шинэ ажил',status:'Хийсэн',short:'',more:'',when:'',who:'',partner:'',img:'',photos:'',num:'',numl:'',link:'',linkt:'',home:''}),mv:1},
 articles:{n:'Нийтлэл',wide:1,a:[['img','Нүүр зураг','img'],['title','Гарчиг'],['short','Товч тайлбар','area'],['body','Бичвэр','body']],b:[['cat','Ангилал','list'],['date','Огноо','date'],['author','Зохиогч'],['src','Эх сурвалж','area'],['link','Эх сурвалжийн холбоос','url']],en:['title','short','body','author','src'],nw:()=>({id:id(),cat:'Мэргэжил',title:'Шинэ нийтлэл',date:day(0),author:'NDYP баг',author_en:'NDYP team',short:'',body:'',src:'',link:'',img:''}),open:o=>'niitlel.html#'+encodeURIComponent(o.id)},
 news:{n:'Гадаад мэдээ',wide:1,a:[['title','Гарчиг'],['body','Товч агуулга (хоосон бол эх нийтлэл нь шууд орчуулгаараа нээгдэнэ)','body'],['link','Эх холбоос','url']],b:[['title_en','Эх гарчиг (англи)'],['short','Нэг өгүүлбэр','area'],['short_en','Товч (англи)','area'],['src','Эх сурвалж'],['date','Огноо','date']],en:['body'],nw:()=>({title:'Шинэ мэдээ',body:'',title_en:'',short:'',short_en:'',src:'',date:day(0),link:''}),open:o=>o.body||o.short?'niitlel.html#'+N.nkey(o):o.link},
 episodes:{n:'Подкаст',a:[['title','Нэр'],['url','YouTube холбоос','url'],['n','Дугаар','num'],['len','Урт, жишээ нь 58:21']],b:[['topic','Сэдэв','sel',YN(['Сэтгэцийн эмгэг','Стресс, сэтгэл санаа','Харилцаа, хайр','Хувь хүн, хөгжил','Нийгэм','Судалгаа, мэргэжил'])],['guest','Зочин']],en:['title'],nw:()=>({n:Math.max(0,...S.data.episodes.map(x=>+x.n||0))+1,title:'Шинэ дугаар',topic:'Нийгэм',len:'',guest:'',url:''}),open:o=>o.url},
 docs:{n:'Баримт',a:[['title','Нэр'],['desc','Товч','area'],['link','PDF-ийн холбоос','url']],b:[['type','Төрөл'],['year','Он']],en:['title','desc','type'],nw:()=>({title:'Шинэ баримт',type:'Тайлан',year:day(0).slice(0,4),desc:'',link:''}),mv:1,open:o=>o.link},
 partners:{n:'Хамтрагч',a:[['logo','Лого','img'],['title','Нэр'],['bg','Дэвсгэр','sel',YN(['Цагаан','Хар'])]],en:['title'],nw:()=>({title:'Шинэ хамтрагч',logo:'',bg:'Цагаан',url:''}),add:'push',mv:1},
 courses:{n:'Сургалт',a:[['title','Нэр'],['len','Хугацаа'],['desc','Тайлбар','area']],b:[['for','Хэнд','area'],['outline','Хөтөлбөр (мөр бүр нэг сэдэв)','area']],en:['title','len','desc','for','outline'],nw:()=>({id:id(),title:'Шинэ сургалт',desc:'',len:'',format:'',for:'',outline:''}),add:'push',mv:1},
 team:{n:'Хүн',a:[['img','Зураг','img'],['name','Нэр'],['role','Үүрэг'],['short','Товч туршлага'],['edu','Боловсрол (мөр бүрт нэг)','area'],['exp','Туршлага (мөр бүрт нэг)','area']],b:[['g','Хэсэг','sel',YN(['Үүсгэн байгуулагч','Удирдах зөвлөл','Баг'])]],en:['name','role','short','edu','exp'],nw:g=>({g,name:'Шинэ хүн',role:'',short:'',edu:'',exp:'',img:'',pos:''}),add:'push',mv:1}};
const id=()=>'n'+Math.random().toString(36).slice(2,10),day=n=>{const d=new Date(Date.now()+n*864e5);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const ADD={'event.html':[['#next','events']],'ajil.html':[['#wks','works']],'niitlel.html':[['#arts','articles'],['#news','news']],'podlogy.html':[['#eps','episodes']],'ur-dun.html':[['#docs','docs']],'zahialga.html':[['#courses','courses']],'tuhai.html':[['#p1','team','Үүсгэн байгуулагч'],['#p2','team','Удирдах зөвлөл'],['#p3','team','Баг']],'index.html':[['#flow','partners']]};

const val=v=>v===undefined||v===null?'':String(v);
function field([k,l,t,o],v,x=''){
  const i=`id="zf_${k}" data-k="${k}"`;v=val(v);
  if(t==='body')return `<div class="zw2"><span>${esc(l)}</span><div class="zr" role="toolbar" aria-label="Бичвэрийн хэлбэр"><label class="zbtn zy">Зураг оруулах<input type="file" accept="image/*" multiple data-inl></label><button type="button" data-f="p">Энгийн</button><button type="button" data-f="h2">Дэд гарчиг</button><button type="button" data-f="b"><b>Тод</b></button><button type="button" data-f="ul">Жагсаалт</button><button type="button" data-f="q">Онцлох</button><button type="button" data-f="a">Холбоос</button></div><form class="zlk" hidden><input type="text" inputmode="url" placeholder="https://…" aria-label="Холбоосын хаяг"><button class="zbtn">Тавих</button><button type="button" class="zl" data-nolk>Холбоосыг авах</button></form><div class="zed" contenteditable="true" role="textbox" aria-multiline="true" aria-label="${esc(l)}" data-ph="Энд бичнэ. Зургаа чирж тавьж болно.">${rich(v)}</div></div>`;
  if(t==='area')return `<label><span>${esc(l)}</span><textarea ${i} rows="3"${x}>${esc(v)}</textarea></label>`;
  if(t==='imgs')return `<div class="zi"><span>${esc(l)}</span><div class="zgr">${v.split('\n').filter(Boolean).map((u,n)=>`<figure><img src="${esc(N.pic(u))}" alt=""><button type="button" data-rmi="${n}" aria-label="Зургийг авах">×</button></figure>`).join('')}<label class="zdrop sm" data-drop="${k}"><b>+ Зураг</b><input type="file" accept="image/*" multiple data-imgs="${k}"></label></div></div>`;
  if(t==='sel')return `<label><span>${esc(l)}</span><select ${i}>${(o.some(y=>y[0]===v)?o:[[v,v||'Сонгох'],...o]).map(([a,b])=>`<option value="${esc(a)}"${a===v?' selected':''}>${esc(b)}</option>`).join('')}</select></label>`;
  if(t==='img'){const u=N.pic(v);return `<div class="zi"><span>${esc(l)}</span>${u?`<div class="zhas" data-drop="${k}"><img src="${esc(u)}" alt=""><div><label class="zbtn">Солих<input type="file" accept="image/*" data-img="${k}"></label><button type="button" class="zl" data-noimg="${k}">Зургийг авах</button></div></div>`:`<label class="zdrop" data-drop="${k}"><b>+ Зураг оруулах</b><small>Дарж сонгох, эсвэл энд чирж тавина</small><input type="file" accept="image/*" data-img="${k}"></label>`}</div>`}
  const ty={date:'date',time:'time',num:'number',url:'url'}[t]||'text';
  return `<label><span>${esc(l)}</span><input ${i} type="${ty}"${t==='num'?' inputmode="numeric" min="0"':''}${t==='list'?' list="zl_cat"':''} value="${esc(v)}"${x}></label>`;
}
/* зургийг багасгаж ноорогт нэмнэ */
async function photo(f,max=1400){
  const u=URL.createObjectURL(f),im=new Image();await new Promise((y,n)=>{im.onload=y;im.onerror=()=>n(Error('Зургийг нээж чадсангүй. JPG эсвэл PNG сонгоорой.'));im.src=u});
  const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
  const g=c.getContext('2d');g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
  let clear=false;if(/png|svg|webp/.test(f.type)){const d=g.getImageData(0,0,c.width,c.height).data;for(let q=3;q<d.length;q+=4*97)if(d[q]<250){clear=true;break}}
  let b=clear?c.toDataURL('image/webp',.88):c.toDataURL('image/jpeg',.86),ext=b.startsWith('data:image/webp')?'webp':b.startsWith('data:image/png')?'png':'jpg';
  const p=`assets/up/${day(0).replace(/-/g,'')}-${Math.random().toString(36).slice(2,8)}.${ext}`;S.imgs[p]={b64:b.split(',')[1],t:Date.now()};imgsOn();return p;
}

/* ---------- Бичвэр засагч: мөр бүр нэг хэсэг. # дэд гарчиг, - жагсаалт, > онцлох, ![тайлбар](зураг), **тод**, [нэр](холбоос) ---------- */
const IMGL=/^!\[(.*?)\]\(([^)\s]+)\)$/;
const inm=t=>esc(t).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,'<a href="$2">$1</a>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const fig=(u,c='')=>`<figure contenteditable="false" data-src="${esc(u)}"><img src="${esc(N.pic(u))}" alt=""><div><input type="text" placeholder="Зургийн тайлбар (заавал биш)" aria-label="Зургийн тайлбар" value="${esc(c)}"><button type="button" class="zl" data-rmf>Авах</button></div></figure>`;
const rich=v=>{let o='',ul=0;String(v||'').split('\n').map(x=>x.trim()).filter(Boolean).forEach(x=>{const m=x.match(IMGL),k=m?'':x.slice(0,2),t=x.slice(2).trim();if(ul&&k!=='- '){o+='</ul>';ul=0}if(k==='- '&&!ul){o+='<ul>';ul=1}o+=m?fig(m[2],m[1]):k==='- '?`<li>${inm(t)}</li>`:k==='# '?`<h2>${inm(t)}</h2>`:k==='> '?`<blockquote>${inm(t)}</blockquote>`:`<p>${inm(x)}</p>`});return (ul?o+'</ul>':o)||'<p><br></p>'};
const plain=ed=>{const out=[],BL=/^(P|DIV|H[1-6]|UL|OL|LI|BLOCKQUOTE|FIGURE|SECTION|ARTICLE|TABLE|TBODY|TR|TD)$/;
 const txt=n=>n.nodeType===3?n.data.replace(/[\s\u200b]+/g,' '):n.nodeType!==1||/^(STYLE|SCRIPT)$/.test(n.nodeName)?'':n.nodeName==='BR'?'\n':(t=>{const c=t.trim();if(!c)return t;if(/^(B|STRONG)$/.test(n.nodeName))return t.replace(c,()=>c.includes('\n')?c:`**${c}**`);if(n.nodeName==='A'&&n.getAttribute('href'))return t.replace(c,()=>`[${c.replace(/[\[\]]/g,'')}](${n.getAttribute('href').trim().replace(/[()\s]/g,encodeURIComponent)})`);return t})([...n.childNodes].map(txt).join(''));
 const put=(t,p='')=>t.split('\n').map(x=>(p==='# '?x.replace(/\*\*/g,''):x).replace(/ +/g,' ').replace(/\*{4}/g,'').trim()).filter(Boolean).forEach(x=>out.push(p+x));
 const eat=n=>{let run='';const fl=p=>{if(run.trim())put(run,p);run=''};const P0=/^H[1-6]$/.test(n.nodeName)?'# ':n.nodeName==='LI'?'- ':n.nodeName==='BLOCKQUOTE'?'> ':'';
  if(n.nodeName==='FIGURE'){if(n.dataset.src)out.push(`![${($('input',n)?.value||'').replace(/[\[\]\n]/g,' ').trim()}](${n.dataset.src})`);return}
  n.childNodes.forEach(c=>{if(c.nodeType===1&&BL.test(c.nodeName)){fl(P0);eat(c)}else run+=txt(c)});fl(P0)};eat(ed);return out.join('\n')};
/* монгол талд зөвхөн зураг нэмэгдсэн бол англи орчуулгыг хэвээр нь үлдээж, зургийг ижил газар нь тавина */
const follow=(was,now,en)=>{const sp=v=>String(v||'').split('\n').map(x=>x.trim()).filter(Boolean),no=l=>l.filter(x=>!IMGL.test(x)),w=no(sp(was)),n=sp(now),e=no(sp(en));if(!e.length||J(w)!==J(no(n))||e.length!==w.length)return null;let i=0;return n.map(x=>IMGL.test(x)?x:e[i++]).join('\n')};
function editor(box,input){
  const ed=$('.zed',box),lk=$('.zlk',box);let rng=null;const keep=()=>{const s=getSelection();if(s.rangeCount&&ed.contains(s.anchorNode))rng=s.getRangeAt(0).cloneRange()},back=()=>{ed.focus({preventScroll:true});if(rng){const s=getSelection();s.removeAllRanges();s.addRange(rng)}};
  const X=(c,v)=>{document.execCommand('styleWithCSS',false,false);document.execCommand(c,false,v)},ch=()=>{if(!ed.firstElementChild)ed.innerHTML='<p><br></p>';input(plain(ed))};
  const top=()=>{let n=getSelection().anchorNode;if(!n||!ed.contains(n))return ed.lastElementChild;while(n&&n.parentNode!==ed)n=n.parentNode;return n};
  const isIn=q=>{const n=getSelection().anchorNode,e=n&&(n.nodeType===1?n:n.parentElement)?.closest(q);return e&&ed.contains(e)?e:null};
  const show=()=>{const on={h2:'h2',q:'blockquote',ul:'li',b:'b,strong',a:'a'};$$('[data-f]',box).forEach(b=>b.setAttribute('aria-pressed',!!(on[b.dataset.f]&&isIn(on[b.dataset.f]))))};
  document.execCommand('defaultParagraphSeparator',false,'p');
  $$('[data-f]',box).forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{const f=b.dataset.f;if(!ed.contains(getSelection().anchorNode))back();keep();
    if(f==='b')X('bold');else if(f==='ul')X('insertUnorderedList');else if(f==='a'){lk.hidden=!lk.hidden;if(!lk.hidden){$('input',lk).value=isIn('a')?.getAttribute('href')||'';$('input',lk).focus()}return}
    else{if(isIn('li'))X('insertUnorderedList');const t={h2:'h2',q:'blockquote'}[f];X('formatBlock',t&&!isIn(t)?t:'p');if(!t&&isIn('blockquote'))X('outdent')}
    ch();show()}});
  lk.onsubmit=e=>{e.preventDefault();e.stopPropagation();let u=$('input',lk).value.trim();if(!u)return;if(/^[\w.+-]+@[\w.-]+$/.test(u))u='mailto:'+u;else if(!/^(https?:|mailto:|#)/.test(u)&&!/^[\w-]+\.html/.test(u))u='https://'+u;back();const a=isIn('a');if(a)a.setAttribute('href',u);else if(getSelection().isCollapsed)X('insertHTML',`<a href="${esc(u)}">${esc(u.replace(/^(https?:\/\/|mailto:)/,''))}</a>`);else X('createLink',u);lk.hidden=true;ch();show()};
  $('[data-nolk]',lk).onclick=()=>{back();const a=isIn('a');if(a)a.replaceWith(...a.childNodes);lk.hidden=true;ch()};
  const pics=async(fs,at)=>{let r=at||top();for(const f of fs){if(!/^image\//.test(f.type))continue;try{const u=await photo(f),d=document.createElement('div');d.innerHTML=fig(u);const g=d.firstChild;if(r&&ed.contains(r)){if(r.nodeName==='P'&&!r.textContent.trim()&&!$('img',r))r.replaceWith(g);else r.after(g)}else ed.append(g);r=g}catch(e){toast(e.message)}}if(r&&!r.nextElementSibling){const p=document.createElement('p');p.innerHTML='<br>';r.after(p)}ch();r&&r.scrollIntoView({block:'nearest',behavior:'smooth'})};
  $('[data-inl]',box).onchange=e=>{const f=[...e.target.files];e.target.value='';pics(f,rng&&(()=>{let n=rng.startContainer;while(n&&n.parentNode!==ed)n=n.parentNode;return n})())};
  ed.oninput=e=>{keep();ch()};ed.onkeyup=ed.onmouseup=()=>{keep();show()};
  ed.onclick=e=>{const b=e.target.closest('[data-rmf]');if(b){b.closest('figure').remove();ch()}else if(e.target.closest('a'))e.preventDefault()};
  ed.onpaste=e=>{if(e.target.closest('figure'))return;const d=e.clipboardData,f=[...d.files].filter(x=>/^image\//.test(x.type));e.preventDefault();e.stopPropagation();if(f.length&&!d.getData('text/plain'))return pics(f);
    const t=d.getData('text/plain').replace(/\r/g,'');if(!/\n/.test(t))return void X('insertText',t);
    X('insertHTML',t.split(/\n+/).map(x=>x.trim()).filter(Boolean).map(x=>/^[•·▪●–-]\s+/.test(x)?`<ul><li>${esc(x.replace(/^\S+\s+/,''))}</li></ul>`:`<p>${esc(x)}</p>`).join(''));ch()};
  ed.ondragover=e=>{if([...e.dataTransfer.types].includes('Files')){e.preventDefault();ed.classList.add('over')}};ed.ondragleave=()=>ed.classList.remove('over');
  ed.ondrop=e=>{ed.classList.remove('over');const f=[...e.dataTransfer.files];if(!f.length)return;e.preventDefault();e.stopPropagation();let n=e.target;while(n&&n.parentNode!==ed)n=n.parentNode;pics(f,n&&n!==ed?n:null)};
}

/* ---------- Карт засах ---------- */
function item(k,i,fresh){
  const F=FORM[k],o=S.data[k][i];if(!o)return;const before=J(S.data),own=new Set();let moved=fresh;
  const label=()=>F.n+': '+(o.title||o.name||'');
  const form=()=>{
    const en=(F.en||[]).map(f=>{const d=[...F.a,...(F.b||[])].find(x=>x[0]===f);return field([f+'_en',d[1].replace(/ \(.*/,''),d[2]==='body'?'area':d[2]],o[f+'_en'])}).join('');
    const link=F.open&&F.open(o);
    return `${F.a.map(f=>field(f,o[f[0]])).join('')}${F.b?`<details><summary>Нэмэлт</summary>${F.b.map(f=>field(f,o[f[0]])).join('')}</details>`:''}${en?`<details><summary>Англи хувилбар</summary><p class="zn">Хоосон үлдээвэл нийтлэх үед өөрөө орчуулна.</p>${en}</details>`:''}<datalist id="zl_cat">${[...new Set(S.data.articles.map(a=>a.cat))].map(c=>`<option value="${esc(c)}">`).join('')}</datalist>
    <footer><button type="button" class="zy" data-x="ok">Болсон</button>${link?`<button type="button" data-x="go">Нээж үзэх</button>`:''}${F.mv?'<button type="button" data-x="up" aria-label="Өмнө нь тавих">↑</button><button type="button" data-x="dn" aria-label="Ард нь тавих">↓</button>':''}<button type="button" data-x="off">${o.pub==='Үгүй'?'Харуулах':'Нуух'}</button><button type="button" class="zdel" data-x="del">Устгах</button></footer>`};
  const mark=()=>{$$('.zs-now').forEach(x=>x.classList.remove('zs-now'));$$(`[data-e="${k}:${o._i}"]`).forEach(x=>x.classList.add('zs-now'))};
  let t=0;const live=()=>{moved=true;clearTimeout(t);t=setTimeout(()=>{draw();mark()},140)};
  const bind=()=>{
    const set=(f,v)=>{if(String(o[f]??'')===v)return;const was=o[f];o[f]=v;
      if(f.endsWith('_en'))own.add(f);else if((F.en||[]).includes(f)&&!own.has(f+'_en')){const z=f==='body'?follow(was,v,o.body_en):null;if(z!==null)o[f+'_en']=z;else delete o[f+'_en'];const e=$(`[data-k="${f}_en"]`,P);if(e)e.value=z||''}live()};
    $$('[data-k]',P).forEach(x=>x.oninput=()=>set(x.dataset.k,x.value));
    const ed=$('.zw2',P);if(ed)editor(ed,v=>set('body',v));
    const mx=k==='partners'?600:1400,one=async(f,x)=>{if(!x)return;try{o[f]=await photo(x,mx);live();re()}catch(e){toast(e.message)}},many=async(f,xs)=>{const l=String(o[f]||'').split('\n').filter(Boolean);for(const x of xs)try{l.push(await photo(x))}catch(e){toast(e.message)}o[f]=l.join('\n');live();re()};
    $$('[data-img]',P).forEach(x=>x.onchange=()=>one(x.dataset.img,x.files[0]));
    $$('[data-imgs]',P).forEach(x=>x.onchange=()=>many(x.dataset.imgs,[...x.files]));
    $$('[data-rmi]',P).forEach(x=>x.onclick=()=>{const f=$('[data-imgs]',P).dataset.imgs;o[f]=String(o[f]).split('\n').filter(Boolean).filter((_,n)=>n!=x.dataset.rmi).join('\n');live();re()});
    $$('[data-drop]',P).forEach(x=>{x.ondragover=e=>{e.preventDefault();x.classList.add('over')};x.ondragleave=()=>x.classList.remove('over');x.ondrop=e=>{e.preventDefault();x.classList.remove('over');const l=[...e.dataTransfer.files].filter(q=>/^image\//.test(q.type));if(!l.length)return;$('[data-imgs]',x)?many(x.dataset.drop,l):one(x.dataset.drop,l[0])}});
    $$('[data-noimg]',P).forEach(x=>x.onclick=()=>{o[x.dataset.noimg]='';live();re()});
    $$('[data-x]',P).forEach(x=>x.onclick=()=>{const a=x.dataset.x,L=S.data[k];
      if(a==='ok')return close();
      if(a==='go')return finish().then(()=>{const u=F.open(o);/^https?:/.test(u)?window.open(u,'_blank','noopener'):go(u)});
      if(a==='off'){o.pub=o.pub==='Үгүй'?'Тийм':'Үгүй';moved=true;close();toast(o.pub==='Үгүй'?'Нуулаа. Нийтэлсний дараа хүмүүст харагдахгүй.':'Одоо харагдана.');return}
      if(a==='del'){onClose=null;clearTimeout(t);undo.push({d:before,n:label()});L.splice(o._i,1);P.hidden=true;done(label()+' (устгав)');toast('Устгалаа.','Буцаах',ACT.undo);return}
      const n=o._i+(a==='up'?-1:1);if(n<0||n>=L.length)return;let m=n;if(k==='team')while(L[m]&&L[m].g!==o.g)m+=a==='up'?-1:1;if(!L[m])return;const z=o._i;[L[z],L[m]]=[L[m],L[z]];moved=true;draw();mark()});
  };
  const re=()=>{const s=P.scrollTop,d=$$('details',P).map(x=>x.open);$('.zc',P).innerHTML=form();$$('details',P).forEach((x,n)=>x.open=d[n]);bind();P.scrollTop=s};P.onpaste=e=>{const f=[...e.clipboardData.files].find(x=>/^image\//.test(x.type)),i=F.a.find(x=>x[2]==='img');if(f&&i&&!e.target.closest('.zed')){e.preventDefault();photo(f,k==='partners'?600:1400).then(u=>{o[i[0]]=u;live();re()}).catch(x=>toast(x.message))}};
  const finish=async()=>{clearTimeout(t);onClose=null;P.onpaste=null;P.hidden=true;$$('.zs-now').forEach(x=>x.classList.remove('zs-now'));if(moved&&J(S.data)!==before){undo.push({d:before,n:label()});done(label())}await saving};
  open(fresh?'Шинэ '+F.n.toLowerCase():F.n,form(),()=>{bind();mark()},F.wide);onClose=finish;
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
  if(e.target.closest('#uurs')){close();return hero()}
  if(e.target.closest('#pay')){close();return donate()}
  const im=e.target.closest('img');if(im&&!im.closest('.foot,.head,.hy,picture,.story')&&im.getAttribute('src')&&!/line-(black|white)/.test(im.src)){close();return image(im)}
  if(e.target.closest('[data-eps]'))return toast('Подкастын тоо өөрөө тоологдоно.');
  const n=at(e);if(n){close();text(n,n.parentElement)}else close();
},true);
document.addEventListener('submit',e=>{if(S&&!view&&!e.target.closest('.zs')){e.preventDefault();e.stopPropagation()}},true);

/* ---------- Карт бүр дээрх зургийн товч ---------- */
const picOf=k=>(FORM[k]?.a.find(x=>x[2]==='img')||[])[0];
function pick(f,multi){const i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=!!multi;i.onchange=()=>i.files.length&&f([...i.files]);i.style.display='none';root.append(i);i.click();setTimeout(()=>i.remove(),6e4)}
function badges(){const seen=new Set();$$('.zpic').forEach(x=>x.remove());$$('[data-e]').forEach(h=>{const [k,i]=h.dataset.e.split(':'),f=picOf(k),o=S.data[k]?.[+i];if(!f||!o||seen.has(h.dataset.e)||h.closest('.flow [aria-hidden]'))return;seen.add(h.dataset.e);const has=!!N.pic(o[f]),b=document.createElement('span');b.className='zs zpic'+(has?' has':'');b.tabIndex=0;b.setAttribute('role','button');b.textContent=has?'Зураг солих':'+ Зураг';
  const run=e=>{e.preventDefault();e.stopPropagation();pick(async l=>{try{step('зураг');o[f]=await photo(l[0],k==='partners'?600:1400);done(FORM[k].n+': '+(o.title||o.name||'')+' (зураг)')}catch(x){toast(x.message)}})};b.onclick=run;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')run(e)};h.append(b)})}
function hero(){
  if(here!=='index.html'){SS.set('ndyp-do','hero');return go('index.html')}const before=J(S.data),im=()=>$$('#uurs picture').map(p=>({k:p.dataset.k||$('img',p).dataset.src||$('img',p).getAttribute('src'),u:$('img',p).getAttribute('src')||$('img',p).dataset.src}));
  const show=()=>{const s=P.scrollTop;open('Нүүрний зургууд',`<p class="zn">Дэвсгэргүй (PNG) өргөн зураг хамгийн гоё харагдана. Canva-аас «Transparent background» сонгож татна.</p>${im().map((x,n)=>`<div class="zi"><span>${n+1}-р зураг</span><div class="zhas hr"><img src="${esc(S.data.imgs[x.k]?N.pic(S.data.imgs[x.k]):x.k)}" alt=""><div><label class="zbtn">Солих<input type="file" accept="image/*" data-h="${esc(x.k)}"></label>${S.data.imgs[x.k]?`<button type="button" class="zl" data-o="${esc(x.k)}">Анхны зураг</button>`:''}</div></div></div>`).join('')}<footer><button type="button" class="zy" data-x="ok">Болсон</button></footer>`,()=>{
    $$('[data-h]',P).forEach(x=>x.onchange=async()=>{try{const u=await photo(x.files[0],2000);S.data.imgs[x.dataset.h]=u;draw();onClose=null;show()}catch(e){toast(e.message)}});
    $$('[data-o]',P).forEach(x=>x.onclick=()=>{delete S.data.imgs[x.dataset.o];draw();onClose=null;show()});$('[data-x=ok]',P).onclick=()=>close()});P.scrollTop=s;
   onClose=()=>{P.hidden=true;if(J(S.data)!==before){undo.push({d:before,n:'нүүрний зураг'});done('нүүрний зураг')}}};show()}
const DO={hero,speed:()=>speed()};

/* ---------- САМБАР: бүртгэл, захиалга, агуулга, тохиргоо ---------- */
let IN=null,inAt=0,Q={q:'',ev:'',st:'',k:'articles'};
const TABS=[['toim','Тойм'],['event','Бүртгэл'],['order','Захиалга'],['partner','Хамтын ажиллагаа'],['newsletter','Мэдээ авагчид'],['aguulga','Агуулга'],['tohirgoo','Тохиргоо']];
const nowT=()=>new Date(Date.now()+288e5).toISOString().slice(0,16).replace('T',' ');   // УБ-ын цаг
const sampleIn=()=>{const ev=S.data.events[0]||{},d=n=>new Date(Date.now()+288e5-n*36e5).toISOString().slice(0,16).replace('T',' '),T={event:['Шинэ','Баталсан','Ирсэн','Цуцалсан'],o:['Шинэ','Ярилцаж байгаа','Тохирсон','Дууссан','Цуцалсан']};
  return {event:{head:['Огноо','Эвент','Нэр','Имэйл','Утас','Хэн','Сургууль, ажил','Хэрэгтэй дэмжлэг','Төлөв','Эвентийн код'],tuluv:T.event,mor:[1,2,3,4,5].map(n=>[n+1,d(n*7),ev.title||'Жишээ эвент','Жишээ '+n,`jishee${n}@example.mn`,'',n%2?'Оюутан':'Сэтгэл судлаач','',n===3?'Тэргэнцэртэй орох боломж':'',n<3?'Шинэ':'Баталсан',ev.id||'x'])},
   order:{head:['Огноо','Төлөв','Төрөл','Сонголт','Ойролцоо үнэ','Нэр','Байгууллага','Имэйл','Утас','Санаа'],tuluv:T.o,mor:[[2,d(20),'Шинэ','Судалгаа','Асуулга, Улаанбаатар, 400','14.0–19.0 сая ₮','Жишээ захиалагч','Жишээ байгууллага','zahialga@example.mn','','Залуусын сэтгэл ханамжийн судалгаа']]},
   partner:{head:['Огноо','Төлөв','Хэлбэр','Байгууллага','Нэр','Имэйл','Санал'],tuluv:T.o,mor:[]},newsletter:{head:['Огноо','Имэйл','Хэл'],tuluv:[],mor:[[2,d(30),'unshigch@example.mn','mn']]}}};
async function loadIn(force){if(IN&&!force&&Date.now()-inAt<6e4)return;if(DEMO){IN=IN||{list:sampleIn()};inAt=Date.now();return}const r=await call({do:'inbox'});if(r.ok){IN=r;inAt=Date.now();cntShine()}else IN={err:r.msg||WHY[r.why]||WHY.net}}
const G=t=>{const g=IN.list[t],H=g.head,c=H.indexOf('Төлөв');return {...g,H,c,v:(m,n)=>{const i=H.indexOf(n);return i<0?'':m[i+1]||''},st:m=>c<0?'':m[c+1]||'Шинэ'}};
const cntShine=()=>{shine=['event','order','partner'].reduce((n,t)=>{const g=G(t);return n+g.mor.filter(m=>g.st(m)==='Шинэ').length},0)};
const newN=t=>{if(!IN?.list||!IN.list[t]||t==='newsletter')return 0;const g=G(t);return g.mor.filter(m=>g.st(m)==='Шинэ').length};
async function showDash(t){dash=t||dash||'toim';SS.set('ndyp-dash',dash);DB_.hidden=false;document.documentElement.classList.add('zs-d');bar();paint();DB_.scrollTop=0;if(/aguulga|tohirgoo/.test(dash)&&IN)return;await loadIn();if(dash){paint();bar()}}
const prog=(n,s)=>s?`<span class="zpr" role="img" aria-label="${s} суудлаас ${n}"><i style="width:${Math.min(100,n/s*100)}%"></i></span>`:'';
const cnt=e=>{if(!IN?.list)return 0;const g=G('event');return g.mor.filter(m=>g.v(m,'Эвентийн код')===e.id&&g.st(m)!=='Цуцалсан').length};
const open_=e=>{const d=e.date+' '+(e.end||'23:59');return d>=nowT()};
const sel=(t,m,g)=>g.c<0||!g.tuluv.length?'':`<select data-st="${m[0]}" data-w="${esc(m[1])}" aria-label="Төлөв" class="zst${g.st(m)==='Шинэ'?' nw':''}">${[...new Set([...g.tuluv,g.st(m)])].map(x=>`<option${x===g.st(m)?' selected':''}>${esc(x)}</option>`).join('')}</select>`;
const COL={event:['Нэр','Эвент','Имэйл','Утас','Хэн'],order:['Нэр','Төрөл','Байгууллага','Ойролцоо үнэ','Имэйл'],partner:['Нэр','Байгууллага','Хэлбэр','Имэйл'],newsletter:['Имэйл','Хэл']};
const rows=t=>{const g=G(t),q=Q.q.toLowerCase();return g.mor.filter(m=>(!q||m.slice(1).join(' ').toLowerCase().includes(q))&&(!Q.st||g.st(m)===Q.st)&&(t!=='event'||!Q.ev||g.v(m,'Эвентийн код')===Q.ev))};
const LIST=[['articles','Нийтлэл'],['events','Эвент'],['works','Ажил'],['team','Хүмүүс'],['episodes','Подкаст'],['courses','Сургалт'],['partners','Хамтрагч'],['docs','Баримт'],['news','Гадаад мэдээ']];
const sub=(k,o)=>({articles:[o.cat,o.date],events:[o.date,o.place],works:[o.sec,o.when],team:[o.g,o.role],episodes:[o.n&&'№'+o.n,o.topic],courses:[o.len],partners:[],docs:[o.type,o.year],news:[o.src,o.date]}[k]||[]).filter(Boolean).map(esc).join(', ');
const V={
 toim(){if(!IN)return '<p class="zn">Ачаалж байна…</p>';if(IN.err)return bad();const g=['event','order','partner','newsletter'].map(G),up=S.data.events.filter(e=>e.pub!=='Үгүй'&&open_(e)).sort((a,b)=>a.date<b.date?-1:1),last=['event','order','partner'].flatMap(t=>{const x=G(t);return x.mor.slice(0,8).map(m=>({t,m,x}))}).sort((a,b)=>a.m[1]<b.m[1]?1:-1).slice(0,7);
  return `<div class="zk">${[['event','Бүртгэл'],['order','Захиалга'],['partner','Хамтын ажиллагаа'],['newsletter','Мэдээ авагч']].map(([t,l],i)=>`<button type="button" data-t="${t}"><strong>${g[i].niit??g[i].mor.length}</strong><span>${l}</span>${newN(t)?`<em>${newN(t)} шинэ</em>`:''}</button>`).join('')}</div>
  <div class="zadds"><button type="button" data-add="articles">+ Нийтлэл бичих</button><button type="button" data-add="events">+ Эвент зарлах</button><button type="button" data-add="works">+ Хийсэн ажил нэмэх</button></div>
  <div class="z2"><section><h3>Удахгүй болох эвент</h3>${up.map(e=>`<button type="button" class="zev" data-ev="${esc(e.id)}"><b>${esc(e.title)}</b><span>${esc(e.date)} ${esc(e.start||'')}</span>${prog(cnt(e),+e.seats)}<span>${cnt(e)}${+e.seats?' / '+(+e.seats)+' суудал':' хүн бүртгүүлсэн'}</span></button>`).join('')||'<p class="zn">Зарласан эвент алга.</p>'}</section>
  <section><h3>Сүүлд ирсэн</h3>${last.map(({t,m,x})=>`<button type="button" class="zev" data-row="${t}:${m[0]}"><b>${esc(x.v(m,'Нэр')||x.v(m,'Имэйл'))}${x.st(m)==='Шинэ'?'<em>Шинэ</em>':''}</b><span>${esc(x.v(m,'Эвент')||x.v(m,'Төрөл')||x.v(m,'Хэлбэр'))}</span><span>${esc(m[1])}</span></button>`).join('')||'<p class="zn">Одоохондоо хоосон байна. Сайтаас ирсэн бүртгэл, захиалга энд гарна.</p>'}</section></div>`},
 aguulga(){const k=Q.k,q=Q.q.toLowerCase(),L=S.data[k].map((o,i)=>[o,i]).filter(([o])=>!q||J(o).toLowerCase().includes(q)),f=picOf(k);
  return `<div class="zq">${LIST.map(([a,b])=>`<button type="button" data-kk="${a}" aria-pressed="${a===k}">${b} ${S.data[a].length}</button>`).join('')}</div><div class="zf"><input type="search" data-q placeholder="Хайх" aria-label="Хайх" value="${esc(Q.q)}"><button type="button" class="zbtn zy" data-add="${k}">+ ${esc(FORM[k].n)} нэмэх</button></div>
  <ul class="zls">${L.slice(0,80).map(([o,i])=>`<li><button type="button" data-it="${k}:${i}">${f?(N.pic(o[f])?`<img src="${esc(N.pic(o[f]))}" alt="" loading="lazy">`:'<i>Зураггүй</i>'):''}<span><b>${esc(o.title||o.name||'')}</b><small>${sub(k,o)}</small></span>${o.pub==='Үгүй'?'<em>Нуусан</em>':''}<u>Засах</u></button></li>`).join('')||'<li><p class="zn">Олдсонгүй.</p></li>'}</ul>${L.length>80?'<p class="zn">Эхний 80-ыг харуулав. Бусдыг нь хайж олно.</p>':''}`},
 tohirgoo(){return `<div class="zset">${[['hero','Нүүрний зургууд','Нүүр хуудасны солигддог гурван зураг'],['speed','Хөдөлгөөний хурд','Зураг солигдох, навч найгах, лого урсах'],['price','Судалгааны үнэ','Тооцоолуурын нэгж үнэ'],['donate','Хандивын данс','Банк, дансны дугаар, QPay QR'],['names','Дээд цэсний нэрс','Бидний ажил, Хамтрах, Нийтлэл…'],['hist','Өмнөх хувилбар','Буруу засвар нийтэлсэн бол сэргээнэ'],['sheet','Google хүснэгт нээх','Бүх бүртгэл, захиалга хадгалагддаг газар'],['out','Гарах','Засах горимоос гарна']].map(([g,a,b])=>`<button type="button" data-g="${g}"><b>${a}</b><span>${b}</span></button>`).join('')}</div><p class="zn">Сайтын бичвэр, гарчгийг засах бол «Сайтаа засах» дараад, засах зүйл дээрээ шууд дарна.</p>`}};
const bad=()=>`<p>${esc(IN.err)}</p><button type="button" class="zbtn" data-re>Дахин ачаалах</button>`;
const tbl=t=>{if(!IN)return '<p class="zn">Ачаалж байна…</p>';if(IN.err)return bad();const g=G(t),R=rows(t),e=t==='event'&&S.data.events.find(x=>x.id===Q.ev),evs=t==='event'?[...new Map(g.mor.map(m=>[g.v(m,'Эвентийн код'),g.v(m,'Эвент')]))]:[];
if(!g.mor.length)return `<p class="zn">Одоохондоо хоосон байна. Сайтаас ирмэгц энд гарна${t==='order'||t==='partner'?', бас ndyp.mongolia@gmail.com руу мэдэгдэл очно':''}.</p>`;
  return `<div class="zf"><input type="search" data-q placeholder="Нэр, имэйл, утсаар хайх" aria-label="Хайх" value="${esc(Q.q)}">${evs.length?`<select data-evs aria-label="Эвент"><option value="">Бүх эвент</option>${evs.map(([i,n])=>`<option value="${esc(i)}"${i===Q.ev?' selected':''}>${esc(n)}</option>`).join('')}</select>`:''}${g.tuluv.length?`<select data-sts aria-label="Төлөвөөр"><option value="">Бүх төлөв</option>${g.tuluv.map(x=>`<option${x===Q.st?' selected':''}>${x}</option>`).join('')}</select>`:''}<button type="button" class="zbtn" data-mails>Имэйлүүдийг хуулах</button><button type="button" class="zbtn" data-csv>Excel татах</button></div>
  ${e?`<p class="zsum"><b>${cnt(e)}${+e.seats?' / '+(+e.seats):''}</b> ${+e.seats?'суудал дүүрсэн':'хүн бүртгүүлсэн'}${prog(cnt(e),+e.seats)}</p>`:''}<p class="zn" role="status">${R.length} мөр</p>
  <table class="ztb"><thead><tr>${COL[t].map(x=>`<th>${x}</th>`).join('')}<th>Огноо</th>${g.tuluv.length?'<th>Төлөв</th>':''}</tr></thead><tbody>${R.slice(0,300).map(m=>`<tr data-row="${t}:${m[0]}" tabindex="0">${COL[t].map((x,i)=>`<td${i?'':' class="n"'}>${esc(g.v(m,x))}</td>`).join('')}<td>${esc(m[1])}</td>${g.tuluv.length?`<td>${sel(t,m,g)}</td>`:''}</tr>`).join('')}</tbody></table>${R.length>300?'<p class="zn">Эхний 300 мөрийг харуулав. «Excel татах» бүгдийг татна.</p>':''}`};
async function status(t,row,was,val,x){const g=IN.list[t],m=g.mor.find(z=>z[0]==row),c=g.head.indexOf('Төлөв')+1,old=m[c];m[c]=val;if(DEMO){cntShine();paint();bar();return}x.disabled=true;const q=await call({do:'tuluv',tab:t,row,was,val});if(q.ok){shine=q.shine;paint();bar();toast('Төлөв: '+val)}else{m[c]=old;toast(q.why==='zoruu'?'Хүснэгт өөрчлөгдсөн байна. Дахин ачааллаа.':WHY[q.why]||WHY.net);await loadIn(true);paint()}}
function detail(t,row){const g=G(t),m=g.mor.find(z=>z[0]==row);if(!m)return;const mail=g.v(m,'Имэйл'),ph=g.v(m,'Утас'),okm=/^\S+@\S+$/.test(mail);
  open(g.v(m,'Нэр')||mail,`<dl class="zdl">${g.H.map((h,i)=>/^(Нэр|Төлөв|Эвентийн код)$/.test(h)||!m[i+1]?'':`<div><dt>${esc(h)}</dt><dd>${esc(m[i+1])}</dd></div>`).join('')}</dl>${g.tuluv.length?`<label><span>Төлөв</span>${sel(t,m,g)}</label>`:''}<footer>${okm?`<a class="zbtn zy" href="mailto:${esc(encodeURIComponent(mail).replace('%40','@'))}">Имэйл бичих</a>`:''}${/^[\d+ ()-]{6,}$/.test(ph)?`<a class="zbtn" href="tel:${esc(ph.replace(/[^\d+]/g,''))}">Залгах</a>`:''}</footer>`,()=>{const x=$('[data-st]',P);if(x)x.onchange=()=>status(t,x.dataset.st,x.dataset.w,x.value,x)})}
const csv=t=>{const g=G(t),c=v=>{v=String(v??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'},b=new Blob(['\ufeff'+[g.H,...rows(t).map(m=>m.slice(1))].map(x=>x.map(c).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`NDYP-${t}-${day(0)}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)};
function paint(){
  if(!dash)return;const f=document.activeElement,fq=f&&f.matches&&f.matches('.zd [data-q]')?[f.selectionStart]:null,tt=TABS.find(x=>x[0]===dash)[1];
  DB_.innerHTML=`<nav aria-label="Самбарын хэсгүүд"><b><img src="assets/img/favicon.png" alt="" width="30" height="30">NDYP самбар</b>${TABS.map(([k,n])=>`<button type="button" data-t="${k}"${k===dash?' aria-current="page"':''}>${n}${newN(k)?`<i>${newN(k)}</i>`:''}</button>`).join('')}<button type="button" class="zgo" data-site>Сайтаа засах</button></nav><div class="zmain"><header><h2>${tt}</h2>${DEMO&&!/aguulga|tohirgoo/.test(dash)?'<span class="zn">Жишээ мэдээлэл</span>':''}</header>${(V[dash]||(()=>tbl(dash)))()}</div>`;
  const cu=$('[aria-current]',DB_),nv=cu.parentElement;if(nv.scrollWidth>nv.clientWidth)nv.scrollLeft=cu.offsetLeft-nv.clientWidth/2+cu.offsetWidth/2;
  if(fq){const i=$('[data-q]',DB_);if(i){i.focus();i.setSelectionRange(fq[0],fq[0])}}
}
DB_.oninput=e=>{if(e.target.matches('[data-q]')){Q.q=e.target.value;paint()}};
DB_.onchange=e=>{const x=e.target;if(x.matches('[data-evs]')){Q.ev=x.value;paint()}else if(x.matches('[data-sts]')){Q.st=x.value;paint()}else if(x.matches('[data-st]'))status(dash,x.dataset.st,x.dataset.w,x.value,x)};
DB_.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('tr[data-row]'))e.target.click()};
DB_.onclick=e=>{const b=e.target.closest('button,tr[data-row]');if(!b||e.target.closest('select,a'))return;const d=b.dataset;
  if('site' in d)return ACT.site();if(d.t){Q={...Q,q:'',ev:'',st:''};close();showDash(d.t)}else if(d.ev){Q={...Q,q:'',st:'',ev:cnt({id:d.ev})?d.ev:''};showDash('event')}else if(d.kk){Q.k=d.kk;Q.q='';paint()}
  else if(d.add){if(dash==='toim')Q.k=d.add;close();add(d.add,d.add==='team'?'Баг':undefined)}else if(d.it){close();const [k,i]=d.it.split(':');item(k,+i)}else if(d.row){const [t,i]=d.row.split(':');close();detail(t,i)}
  else if('re' in d){IN=null;paint();loadIn(true).then(()=>{paint();bar()})}
  else if('mails' in d){const g=G(dash),l=[...new Set(rows(dash).filter(m=>g.st(m)!=='Цуцалсан').map(m=>g.v(m,'Имэйл')).filter(Boolean))];navigator.clipboard.writeText(l.join(', ')).then(()=>toast(l.length+' имэйл хууллаа. Gmail-ийн Bcc нүдэнд буулгаарай.'),()=>open('Имэйлүүд',`<textarea readonly rows="10">${esc(l.join(', '))}</textarea>`))}
  else if('csv' in d)csv(dash);
  else if(d.g)({hero,speed:()=>{if(here==='index.html')speed();else{SS.set('ndyp-do','speed');go('index.html')}},price,donate,names,hist,out,sheet:()=>DEMO?toast('Backend холбосны дараа нээгдэнэ.'):IN?.url?window.open(IN.url,'_blank','noopener'):loadIn(true).then(()=>IN?.url&&window.open(IN.url,'_blank','noopener'))})[d.g]()};

/* нэг объектыг шууд засах жижиг маягт */
function simple(h,html,name,apply,after){const before=J(S.data);open(h,html+'<footer><button type="button" class="zy" data-x="ok">Болсон</button></footer>',()=>{$$('[data-k]',P).forEach(x=>x.oninput=()=>{apply(x);draw()});$('[data-x=ok]',P).onclick=()=>close();after&&after(before)});onClose=()=>{P.hidden=true;if(J(S.data)!==before){undo.push({d:before,n:name});done(name)}}}
function donate(){const d=S.data.donate=S.data.donate||{};simple('Хандивын данс',field(['bank','Банк'],d.bank)+field(['account','Дансны дугаар'],d.account)+field(['accountName','Хүлээн авагч'],d.accountName)+field(['qpayImage','QPay QR зураг','img'],d.qpayImage)+'<p class="zn">Нийтлэхээс өмнө дансны дугаараа дахин шалгаарай.</p>','хандивын данс',x=>d[x.dataset.k]=x.value.trim(),()=>{const i=$('[data-img]',P);i.onchange=async()=>{try{d.qpayImage=await photo(i.files[0],700);draw();donate()}catch(e){toast(e.message)}};const r=$('[data-noimg]',P);if(r)r.onclick=()=>{d.qpayImage='';draw();donate()}})}
const SP=[['hero','Нүүрний зураг солигдох',2,12,.5,'.home'],['leaf','Нүүрний навчис найгах',0,3,.25,'.home'],['vine','Тоонуудын ургамал ургах',0,3,.25,'#vine'],['blob','87%-ийн бөөрөнхий',0,3,.25,'.fact1'],['flow','Хамтрагчдын лого урсах',0,3,.25,'#flow'],['stem','Бидний түүх ургах',0,3,.25,'#stem']];
const spl=(k,v)=>k==='hero'?String(v).replace('.',',')+' секунд тутамд':v==0?'Хөдөлгөөнгүй':v==1?'Энгийн':v<1?`${String(+(1/v).toFixed(1)).replace('.',',')} дахин удаан`:`${String(v).replace('.',',')} дахин хурдан`;
function play(k){const [,,,,,q]=SP.find(x=>x[0]===k),el=$(q);if(!el)return;el.scrollIntoView({block:'center',behavior:'smooth'});if(k==='vine'||k==='stem'){el.classList.remove('grew','pre');if(N.sp(k)>0){el.classList.add('pre');void el.offsetWidth;setTimeout(()=>{el.classList.add('grew');N.pace(el,k)},350)}}}
function speed(){const v=S.data.speed=S.data.speed||{};simple('Хөдөлгөөний хурд',SP.map(([k,l,a,b,c,q])=>{const x=v[k]??(k==='hero'?4:1),on=!!$(q);return `<label class="zg"><span>${l}</span><output>${spl(k,x)}</output><input type="range" data-k="${k}" min="${a}" max="${b}" step="${c}" value="${x}" aria-valuetext="${spl(k,x)}">${on&&k!=='hero'?`<button type="button" class="zl" data-p="${k}">Үзэх</button>`:on?'':`<small>${k==='stem'?'«Бидний тухай»':'Нүүр'} хуудсан дээр харагдана</small>`}</label>`}).join(''),'хөдөлгөөний хурд',x=>{v[x.dataset.k]=+x.value;const t=spl(x.dataset.k,+x.value);x.previousElementSibling.textContent=t;x.setAttribute('aria-valuetext',t)},()=>{$$('[data-p]',P).forEach(b=>b.onclick=e=>{e.preventDefault();play(b.dataset.p)});$$('[type=range]',P).forEach(x=>x.onchange=()=>{if(/vine|stem/.test(x.dataset.k))play(x.dataset.k)})})}
async function price(){const l=await fetch('assets/rates.json').then(r=>r.json()).catch(()=>({})),R=S.data.rates,U=S.data.bus,pct=v=>typeof v==='number'&&v>0&&v<1;
  simple('Судалгааны үнэ',`<p class="zn">Хувийг 12% биш, 12 гэж бичнэ.</p>${Object.keys(R).map(k=>field(['r:'+k,(l[k]||k)+(pct(R[k])?', %':''),'num'],pct(R[k])?Math.round(R[k]*1e4)/100:R[k])).join('')}<details><summary>Автобусны үнэ, хоёр тал, ₮</summary>${Object.keys(U).map(k=>field(['b:'+k,k,'num'],U[k])).join('')}</details>`,'судалгааны үнэ',x=>{const [t,k]=[x.dataset.k[0],x.dataset.k.slice(2)],n=x.value===''?null:+x.value;if(t==='b')U[k]=n;else if(n!==null&&!isNaN(n))R[k]=x._p??(x._p=pct(R[k]))?n/100:n},()=>$$('[data-k^="r:"]',P).forEach(x=>{x._p=pct(R[x.dataset.k.slice(2)]);x.step='any'}))}
function names(){const l=[],w=document.createTreeWalker($('.head .links'),4);let x;while(x=w.nextNode())if(x.data.trim()){const k=keyOf(x);if(!l.includes(k))l.push(k)}
  simple('Дээд цэсний нэрс',l.map((k,i)=>field([String(i),k],S.data.texts_mn[k]??k)).join(''),'цэсний нэр',y=>{const k=l[y.dataset.k],v=y.value.trim();delete S.data.texts[k];if(v&&v!==k)S.data.texts_mn[k]=v;else delete S.data.texts_mn[k]})}
async function hist(){
  if(DEMO)return open('Өмнөх хувилбар','<p class="zn">Нийтэлсэн хувилбар бүр GitHub дээр хадгалагдана. Backend холбосны дараа эндээс сэргээнэ.</p><footer><button type="button" data-x="reset">Туршилтын засварыг арилгах</button></footer>',()=>$('[data-x=reset]',P).onclick=async()=>{await DB.del();location.reload()});
  open('Өмнөх хувилбар','<p class="zn">Ачаалж байна…</p>');const r=await call({do:'tuuh'});if(!r.ok)return open('Өмнөх хувилбар',`<p class="zn">${esc(r.msg||WHY[r.why]||WHY.net)}</p>`);
  open('Өмнөх хувилбар',`<p class="zn">Сэргээсний дараа үзээд, зөв бол «Нийтлэх» дарна.</p>${r.list.map((h,i)=>`<article><p class="zn">${esc(h.tsag)}</p><p>${esc(h.yu)}</p>${i?`<button type="button" class="zl" data-h="${esc(h.ref)}">Сэргээх</button>`:'<p class="zn">Одоогийнх</p>'}</article>`).join('')}`,()=>$$('[data-h]',P).forEach(b=>b.onclick=async()=>{b.disabled=true;const q=await call({do:'huuchin',ref:b.dataset.h});if(!q.ok)return toast(WHY.net);step('хувилбар сэргээсэн');S.data=q.data;fill();close();done('өмнөх хувилбар сэргээсэн');toast('Сэргээлээ. Хараад «Нийтлэх» дарна.')}));
}
async function out(){await saving;SS.set('ndyp-edit',null);LS.set(null);location.href='index.html'}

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
function login(msg){return new Promise(y=>{const d=document.createElement('dialog');d.className='zlog';d.innerHTML=`<form><h2>${HOME?'NDYP самбар':'Сайтаа засах'}</h2>${msg?`<p>${esc(msg)}</p>`:''}<label><span>Нууц үг</span><input type="password" autocomplete="current-password" required></label><p class="ze" role="alert"></p><footer><button class="zy">Нэвтрэх</button><button type="button" data-x="no">Болих</button></footer></form>`;root.append(d);d.showModal();
  d.oncancel=e=>e.preventDefault();$('[data-x=no]',d).onclick=()=>{SS.set('ndyp-edit',null);location.href=HOME?'index.html':here};
  $('form',d).onsubmit=async e=>{e.preventDefault();e.stopPropagation();const b=$('.zy',d);b.disabled=true;b.textContent='Түр хүлээнэ үү…';const r=await call({do:'login',pass:$('input',d).value});b.disabled=false;b.textContent='Нэвтрэх';if(r.ok){LS.set(r.token);d.remove();y()}else{$('.ze',d).textContent=WHY[r.why]||WHY.net;$('input',d).select()}}})}
if(location.hash==='#zasah')history.replaceState(null,'',location.pathname+location.search);
document.documentElement.classList.add('zs-in');
const old=await DB.get();let first=false;
if(DEMO)S=old&&old.demo?old:{data:copy(window.NDYP_DATA)};
else{
  if(!LS.get()){await login();first=true}
  if(old&&!old.demo&&!first)S=old;                                    // хуудас солиход серверээс асуухгүй, шууд нээнэ
  else{const r=await call({do:'get'});if(!r.ok){open('Холбогдсонгүй',`<p>${esc(r.msg||WHY[r.why]||WHY.net)}</p><footer><button type="button" class="zy" onclick="location.reload()">Дахин оролдох</button></footer>`);return}
    shine=r.shine;const keep=old&&!old.demo&&J(old.data)!==J(old.base);S=keep?old:{data:r.data,base:copy(r.data),sha:r.sha,imgs:old&&!old.demo?old.imgs:{}};if(keep)setTimeout(()=>toast('Өмнө нь нийтлээгүй үлдээсэн засвар тань байна.'),500)}
}
fill();document.documentElement.classList.add('zs-on');draw();save();
(ADD[here]||[]).forEach(([q,k,g])=>{const e=$(q);if(!e)return;const b=document.createElement('button');b.type='button';b.className='zadd';b.textContent='+ '+({team:'Хүн',works:'Ажил'}[k]||FORM[k].n)+' нэмэх';b.onclick=x=>{x.stopPropagation();close();add(k,g)};const w=document.createElement('div');w.className='zs zw';w.append(b);e.before(w)});
if(!DEMO&&!first)call({do:'get'}).then(r=>{if(r.ok){shine=r.shine;bar();if(dash)paint();if(r.sha!==S.sha&&!dirty()){S.data=r.data;S.base=copy(r.data);S.sha=r.sha;fill();if(P.hidden)draw();save()}}});
const todo=SS.get('ndyp-do');SS.set('ndyp-do',null);
if(todo&&DO[todo])setTimeout(DO[todo],300);else if(HOME)showDash(SS.get('ndyp-dash')||'toim');
if(!HOME&&!SS.get('ndyp-hint')){SS.set('ndyp-hint','1');setTimeout(()=>toast('Засах зүйл дээрээ дарна уу. Буцах бол «Самбар».'),700)}
})();
