// The subject pages: chapter list, notes, practice tabs. <body data-subject="..."> says which subject of the catalog to show. Needs marked, settings.js, catalog.js, app.js and practice.js.
{
const SUBJ=document.body.dataset.subject,CAT=CATALOG[SUBJ],WORD=CAT.word,LV=CAT.levels,M=Object.fromEntries(Object.entries(LV).map(([t,l])=>[t,l.chapters]));
const label={t1:'Tingkatan 1',t2:'Tingkatan 2',t3:'Tingkatan 3'};
const $=id=>document.getElementById(id);
const {esc,pc,bar}=F3;
let cur=null;

function parse(){
  const w=/^#(t\d)-final-tulis$/.exec(location.hash);
  if(w)return{t:w[1],n:0,m:'final2'};
  const f=/^#(t\d)-final$/.exec(location.hash);
  if(f&&LV[f[1]]?.final)return{t:f[1],n:0,m:'final'};
  const m=/^#(t\d)-bab(\d+)(?:-(mcq|tulis))?$/.exec(location.hash);
  if(m&&M[m[1]]?.some(c=>c.n==m[2]))return{t:m[1],n:+m[2],m:m[3]||'nota'};
  return{t:'t1',n:1,m:'nota'};
}
function drawList(t,n,m){
  $('legend').textContent=F3.vip?'每章进度：读完笔记 20%，圈圈题 40%，简答题 40%。':'每章进度：读完笔记占三分之一，圈圈题占三分之二。';
  const row=(href,on,no,title,p,txt,cls='')=>`<li class="${cls}"><a href="#${href}"${on?' aria-current="page"':''}><span class="no">${no}</span><span>${esc(title)}<span class="pg">${bar(p,title)}<span>${txt}</span></span></span></a></li>`;
  const all=M[t].map(c=>{const p=F3.chapter(SUBJ,t,c).pct;return row(`${t}-bab${c.n}${m==='mcq'||m==='tulis'?'-'+m:''}`,c.n===n,c.n,c.title,p,pc(p)+'%')});
  if(LV[t].final){const r=F3.get('fin',`${SUBJ}-${t}`,'r'),s=r?.s||0;all.push(row(t+'-final',m==='final','F',`Final ${label[t]} 圈圈题考卷`,s/40*100,r?.v||s?`最高 ${s}/40`:'还没考','fin'))}
  if(LV[t].final)all.push(row(t+'-final-tulis',m==='final2','W',`Final ${label[t]} 写作考卷`,0,'等待格式公布','fin'));
  $('list').innerHTML=all.join('');
  const lp=F3.level(SUBJ,t),sp=F3.subject(SUBJ);
  $('over').innerHTML=`<div><span>${label[t]}</span><span>${pc(lp)}%</span></div>${bar(lp,label[t]+' 进度')}<div><span>${CAT.name} 全科</span><span>${pc(sp)}%</span></div>${bar(sp,CAT.name+' 全科进度')}`;
  for(const b of document.querySelectorAll('.tabs button'))b.setAttribute('aria-pressed',b.dataset.t===t);
}
function drawModes(t,n,m){
  const c=M[t].find(c=>c.n===n);
  $('modes').hidden=!c;if(!c)return;
  const p=F3.chapter(SUBJ,t,c);
  $('modes').innerHTML=[['','nota','笔记',p.read?'读完了':'还没标读完'],['-mcq','mcq','圈圈题',`${p.mcq} / ${p.mcqAll}`],['-tulis','tulis','简答题',F3.vip?`${p.wr} / ${p.wrAll}`:'VIP']].map(([h,k,w,sm])=>`<a href="${k==='tulis'&&!F3.vip?`vip.html#${SUBJ}-`:'#'}${t}-bab${n}${h}"${k===m?' aria-current="page"':''}>${w}<small>${sm}</small></a>`).join('');
}
function drawRead(t,n){
  const box=$('endread');if(!box)return;
  const on=!!F3.get('read',`${SUBJ}-${t}-${n}`,'n')?.v;
  box.innerHTML=`<p>${on?'这章笔记读完了。':'读完这章了吗？'}</p><div class="acts"><button type="button" class="${on?'btn2':'btn1'}" id="readbtn">${on?'取消标记':'标记读完'}</button><a class="${on?'btn1':'btn2'}" href="#${t}-bab${n}-mcq">做这章的圈圈题</a></div>`;
  $('readbtn').onclick=()=>{F3.put('read',`${SUBJ}-${t}-${n}`,'n',{v:on?0:1});$('readbtn')?.focus()};
}
function decorate(doc){
  // wrap tables
  for(const t of doc.querySelectorAll('table')){const w=document.createElement('div');w.className='tw';t.replaceWith(w);w.appendChild(t)}
  // callout boxes: paragraph starting with ⭐ / ⚠ / 💡 plus the list or table right after it
  const kinds=[['⭐','tip'],['⚠','warn'],['💡','idea']];
  for(const p of [...doc.querySelectorAll(':scope > p')]){
    const tx=p.textContent.trim();
    const k=kinds.find(([e])=>tx.startsWith(e));
    if(!k)continue;
    const box=document.createElement('div');box.className='box '+k[1];
    p.before(box);box.appendChild(p);
    let nx=box.nextElementSibling;
    while(nx&&/^(UL|OL)$/.test(nx.tagName)||nx&&nx.classList.contains('tw')&&k[1]==='tip'){const after=nx.nextElementSibling;box.appendChild(nx);nx=after}
  }
  // highlight (sila semak ...)
  const walker=document.createTreeWalker(doc,NodeFilter.SHOW_TEXT);
  const hits=[];
  while(walker.nextNode()){if(/sila semak/i.test(walker.currentNode.nodeValue))hits.push(walker.currentNode)}
  for(const node of hits){
    const el=node.parentElement;
    const target=(el.tagName==='EM'&&/^\(?\s*sila semak/i.test(el.textContent.trim()))?el:null;
    if(target){const mk=document.createElement('mark');mk.className='semak';mk.textContent='待核对';mk.title=target.textContent;target.replaceWith(mk);continue}
    const parts=node.nodeValue.split(/(\(\s*sila semak[^)]*\))/i);
    if(parts.length<2)continue;
    const frag=document.createDocumentFragment();
    for(const s of parts){if(/^\(\s*sila semak/i.test(s)){const mk=document.createElement('mark');mk.className='semak';mk.textContent='待核对';mk.title=s;frag.appendChild(mk)}else frag.appendChild(document.createTextNode(s))}
    node.replaceWith(frag);
  }
  // section ids + toc
  const hs=[...doc.querySelectorAll('h2')];
  hs.forEach((h,i)=>h.id='s'+(i+1));
  $('toc').innerHTML=hs.map((h,i)=>`<a href="#${esc(location.hash.slice(1))}" data-s="s${i+1}">${esc(h.textContent.replace(/（.*$/,'').replace(/\s+[\u4e00-\u9fff].*$/,'').slice(0,28))}</a>`).join('');
}
const LOCK={
  paid:['解锁普通版就能看','普通版 RM9.90,可以用到你考完 Form 3 大考,包括五科全部章节的笔记、圈圈题和 final 圈圈题考卷。'+FREE_UNTIL_TEXT+'或之前注册的账号才是免费的。'],
  vip:['简答题是 VIP 内容','VIP RM29.90,可以用到你考完 Form 3 大考。每章的简答题写完马上对参考答案和解释,另外还有浓缩笔记、模拟考卷、完整 PDF 和每周小考。'],
  format:['Final 写作考卷 · 等待教育局公布格式','考试局还没公布 MPT G3 写作卷的作答格式。格式一公布,我会照真实考卷的题型和分数做一份完整的写作考卷,附参考答案和评分重点。完整考卷和参考答案是 VIP 内容。']
};
const lockBox=k=>`<div class="lockbox"><h2>${LOCK[k][0]}</h2><p>${LOCK[k][1]}</p><div class="acts"><a class="btn1" href="vip.html${k==='paid'?'#biasa':'#vip'}">${k==='paid'?'怎么解锁普通版':'看 VIP 有什么'}</a><a class="btn2" href="vip.html#free">${FREE_UNTIL_TEXT}前注册是免费的</a></div></div>`;
const failed=(e,what)=>`<p class="state">${e.message==='404'?'这部分的内容正在准备，请晚一点再回来看。':what+'暂时打不开，请重新整理页面。'}</p>`;
let locked=false;
async function show(){
  const {t,n,m}=parse();
  const key=t+n+m;
  drawList(t,n,m);drawModes(t,n,m);
  document.body.classList.remove('open');$('menu').setAttribute('aria-expanded','false');
  if(cur===key)return;cur=key;locked=false;
  const list=M[t],i=list.findIndex(c=>c.n===n),c=list[i];
  const finalName=m==='final2'?'Final 写作考卷':'Final 圈圈题考卷';
  $('meta').innerHTML=`<span class="chip">${label[t]} · ${c?`${WORD} ${n}`:'Final'}</span>${m==='nota'?'':`<b>${esc(c?c.title:finalName)}</b>`}`;
  $('toc').innerHTML='';$('toc').hidden=m!=='nota';$('pager').innerHTML='';
  // a fresh element for every view, so handlers from the last one cannot linger
  const old=$('prac'),prac=old.cloneNode(false);old.replaceWith(prac);
  $('doc').innerHTML=m==='nota'?'<p class="state">笔记加载中…</p>':'';
  window.scrollTo(0,0);
  if(m!=='nota'){
    prac.innerHTML='<p class="state">题目加载中…</p>';
    if(m==='final2'){locked=true;prac.innerHTML=lockBox('format');return}
    const back=location.hash.slice(1)||'t1-bab1-mcq',ctx=m==='final'?{t,n,back,key:`${SUBJ}-${t}`,ch:`${SUBJ}-${t}-final`}:{t,n,back,key:`${SUBJ}-${t}-${n}`,ch:`${SUBJ}-${t}-${n}`};
    try{await Practice[{mcq:'mcq',tulis:'typed',final:'final'}[m]](prac,ctx)}
    catch(e){if(cur!==key)return;locked=!!e.lock;prac.innerHTML=e.lock?lockBox(e.lock):failed(e,'题目')}
    return;
  }
  try{
    const {md}=await F3.content(`${SUBJ}-${t}-${n}`);
    if(cur!==key)return;
    $('doc').innerHTML=marked.parse(md);
    const h1=$('doc').querySelector('h1');if(h1)h1.textContent=`${WORD} ${n} ${c.title}`;
    decorate($('doc'));
    prac.innerHTML='<div class="endread" id="endread"></div>';drawRead(t,n);
    if(goSec){const h=[...$('doc').querySelectorAll('h2,h3')].find(h=>h.textContent.trim().match(/^[\d.]*\d/)?.[0]===goSec);goSec='';h?.scrollIntoView()}
  }catch(e){if(cur!==key)return;locked=!!e.lock;$('doc').innerHTML=e.lock?lockBox(e.lock):failed(e,'这一章')}
  const pv=list[i-1],nx=list[i+1];
  $('pager').innerHTML=(pv?`<a href="#${t}-bab${pv.n}"><small>上一章</small><b>${WORD} ${pv.n}</b> ${esc(pv.title)}</a>`:'')+(nx?`<a class="nx" href="#${t}-bab${nx.n}"><small>下一章</small><b>${WORD} ${nx.n}</b> ${esc(nx.title)}</a>`:'');
}
// "看 1.2 笔记" in a question opens the notes at that section
let goSec='';
document.addEventListener('click',e=>{const a=e.target.closest('a[data-sec]');if(a)goSec=a.dataset.sec});
let who='false';
F3.onChange(()=>{
  const {t,n,m}=parse();drawList(t,n,m);drawModes(t,n,m);drawRead(t,n);
  const id=(F3.user?.id||'')+F3.vip;if(id!==who){who=id;if(m!=='nota'||locked){cur=null;show()}} // other records, and locked parts may open or close
});
$('toc').addEventListener('click',e=>{const a=e.target.closest('a[data-s]');if(!a)return;e.preventDefault();document.getElementById(a.dataset.s)?.scrollIntoView({behavior:'smooth'})});
for(const b of document.querySelectorAll('.tabs button'))b.addEventListener('click',()=>{location.hash=`${b.dataset.t}-bab1`});
$('list').addEventListener('click',e=>{if(e.target.closest('a[aria-current]')){document.body.classList.remove('open');$('menu').setAttribute('aria-expanded','false')}});
$('menu').addEventListener('click',()=>{const o=document.body.classList.toggle('open');$('menu').setAttribute('aria-expanded',o)});
addEventListener('hashchange',show);
show();
}
