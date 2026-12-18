/* The Library Arcade. Reads catalogue.json (written by _build/build-gallery.py)
   and renders five rooms by hash: lobby, arcade, stacks, school, newsroom.
   No dependencies, no outside requests. The library card lives in localStorage. */
(function(){'use strict';
const BASE='/apps/library-arcade/';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WINGS=[
 {id:'arcade',glyph:'◈',line:'Cabinets you can play now'},
 {id:'library',glyph:'▤',line:'Seventy thousand books, searchable'},
 {id:'stacks',glyph:'❦',line:'The book, read in the building'},
 {id:'theater',glyph:'◐',line:'Now showing: the premiere'},
 {id:'school',glyph:'△',line:'Free College, graded by the city'},
 {id:'newsroom',glyph:'◉',line:'The world, then FCN'},
 {id:'goodnews',glyph:'☀',line:'Only things that went right'}];
let cat=null,wire=null;

/* ◆ Library card */
const CARD_KEY='fc-library-card-v1';
function card(){try{return Object.assign({wings:{},plays:{},read:{}},JSON.parse(localStorage.getItem(CARD_KEY)||'{}'))}catch{return{wings:{},plays:{},read:{}}}}
function stamp(kind,id){const c=card();if(c[kind][id])return;c[kind][id]=Date.now();try{localStorage.setItem(CARD_KEY,JSON.stringify(c))}catch{}}
function rank(c){const n=Object.keys(c.wings).length+Object.keys(c.plays).length+Object.keys(c.read).length;return n>=16?'Keeper':n>=9?'Reader':n>=4?'Regular':'Visitor'}

/* ◆ Pieces */
const divider=t=>`<div class="divider">${esc(t)}</div>`;
const head=(w)=>`<div class="wing-head"><h1>${esc(w.name)}</h1><p>${esc(w.plaque)}</p></div>`;
function screen(c){return `<div class="screen">${c.icon?`<img src="${esc(c.icon)}" alt="" loading="lazy">`:`<span class="mono">${esc(c.name.replace(/[^A-Za-z ]/g,'').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join(''))}</span>`}</div>`}
function cabinet(c,verb='Play'){const played=card().plays[c.slug];return `<article class="card">${screen(c)}<h3>${esc(c.name)}</h3><p>${esc(c.blurb)}</p><div class="tags">${(c.tags||[]).map(t=>`<span>${esc(t)}</span>`).join('')}</div><div class="row"><button class="btn solid" data-play="${esc(c.slug)}">${esc(verb)}</button>${played?'<span class="tags"><span>Stamped</span></span>':''}</div></article>`}
const find=slug=>{for(const w of cat.wings)for(const c of w.cards)if(c.slug===slug)return c;return null};
const wing=id=>cat.wings.find(w=>w.id===id);

/* ◆ Rooms */
function lobby(){
 const h=cat.headline,c=card();
 const doors=WINGS.map(d=>{const w=wing(d.id);if(!w)return'';return `<a class="door" href="#${d.id}"><span class="glyph">${d.glyph}</span><b>${esc(w.name.replace(/^The /,''))}</b><span>${esc(d.line)}</span>${c.wings[d.id]?'<span class="stamp">◆ Visited</span>':''}</a>`}).join('');
 const stamps=WINGS.map(d=>`<span class="${c.wings[d.id]?'got':''}">${esc(d.id)}</span>`).join('');
 const plays=Object.keys(c.plays).length,reads=Object.keys(c.read).length;
 return `
 ${holiday()}
 ${h?`<section class="headline"><div class="screen">${h.icon?`<img src="${esc(h.icon)}" alt="">`:''}</div><div><span class="eyebrow">Headline exhibit · v${esc(h.version)}</span><h2>${esc(h.name)}</h2><p>${esc(h.blurb)}</p><div class="row"><a class="btn solid" href="${esc(h.href)}">${esc(h.label)}</a><a class="btn" href="${esc(h.join_href)}">${esc(h.join_label)}</a></div></div></section>`:''}
 ${divider('The wings')}
 <nav class="wings" aria-label="Wings of the building">${doors}</nav>
 ${recentRow()}
 ${divider('Your library card')}
 <section class="libcard"><div class="seal">${esc(rank(c)[0])}<small>${esc(rank(c))}</small></div><div><b>Library card of this device.</b><div class="stamps">${stamps}</div><span class="empty">${plays} cabinet${plays===1?'':'s'} played · ${reads} reading${reads===1?'':'s'} finished. Visit every wing, play, and read to move from Visitor to Keeper.</span></div></section>`}

function arcade(){const w=wing('arcade');
 const off=(cat.offline||[]).filter(Boolean).map(o=>`<div class="placard"><b>${esc(o.name)}</b><span>${esc(o.blurb)}</span><em>Desktop only · Present Palm</em></div>`).join('');
 return head(w)+divider('Cabinets')+`<div class="grid">${w.cards.map(c=>cabinet(c)).join('')}</div>`+(off?divider('In the back room')+`<div class="placards">${off}</div>`:'')}

function stacks(){const w=wing('stacks'),b=cat.book,open=new Set(b.excerpts.map(e=>e.chapter));const c=card();
 const ex=b.excerpts.map((e,i)=>`<button class="btn${c.read['ch'+e.chapter]?'':' solid'}" data-read="${i}">${esc(e.chapter+'. '+e.title.toLowerCase().replace(/\b\w/g,m=>m.toUpperCase()))}${c.read['ch'+e.chapter]?' ◆':''}</button>`).join('');
 const buy=b.buy_url?`<a class="btn solid" href="${esc(b.buy_url)}" target="_blank" rel="noopener">${esc(b.buy_label)}</a>`:'';
 return head(w)+divider('The book')+`<section class="book"><div class="cover"><span class="a">${esc(b.author)}</span><span class="t">${esc(b.title)}</span><span class="s">${esc(b.subtitle)}</span></div><div><p>Thirty-two chapters, from the Light Bearer's fall through the apartments, the factory, the tower and the bureau, back to the water. The Stacks hold the openings: ${esc(b.share)}. The rest lives in the book.</p><ol class="toc">${b.chapters.map((t,i)=>`<li class="${open.has(i+1)?'open':''}">${esc((i+1)+'. '+t)}</li>`).join('')}</ol><div class="row">${ex}${buy}</div></div></section><div id="reader-slot"></div>`
 +divider('Play the first chapter')+`<div class="grid">${w.cards.map(c=>cabinet(c,'Open the storybook')).join('')}</div>`
 +((w.placards||[]).length?divider('Also in the Stacks')+`<div class="placards">${w.placards.map(p=>`<div class="placard"><b>${esc(p.title)}</b><span>${esc(p.text)}</span></div>`).join('')}</div>`:'')}

function readExcerpt(i){const e=cat.book.excerpts[i],slot=$('#reader-slot');if(!e||!slot)return;
 slot.innerHTML=`${divider('Reading room')}<article class="reader" tabindex="-1"><h3>${esc(e.title)}</h3><div class="rs">${esc(e.subtitle)}</div><div class="rn">${esc(e.note)}</div>${e.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}${e.complete?'<div class="end">◆ ◆ ◆</div>':`<div class="cut">The chapter continues in the book.${cat.book.buy_url?` <a href="${esc(cat.book.buy_url)}" target="_blank" rel="noopener">${esc(cat.book.buy_label)}</a>`:''}</div>`}</article>`;
 const art=slot.querySelector('.reader');art.focus({preventScroll:true});art.scrollIntoView({behavior:'smooth',block:'start'});
 const done=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){stamp('read','ch'+e.chapter);done.disconnect()}});done.observe(art.lastElementChild)}

function school(){const w=wing('school');
 const courses=(w.courses||[]).map(c=>{const open=c.status==='open';return `<article class="course ${open?'':'preparing'}"><div class="code">${esc(c.id)}</div><div><h3>${esc(c.title||c.id)}</h3><p>${esc(c.text||'')}</p>${c.units?`<ol>${c.units.map(u=>`<li>${esc(u)}</li>`).join('')}</ol>`:''}</div><div>${open?`<a class="btn solid" href="${esc(c.href)}">Enroll</a>`:'<span class="state">In preparation</span>'}</div></article>`}).join('');
 return head(w)+divider('Course catalogue')+courses+divider('Placement')+`<div class="grid">${w.cards.map(c=>cabinet(c,'Take the assessment')).join('')}</div>`}

/* ◆ Cabinet */
const cab=$('#cabinet'),frame=$('#cab-frame');let lastFocus=null;
function play(slug){const c=find(slug);if(!c)return;stamp('plays',slug);lastFocus=document.activeElement;$('#cab-name').textContent=c.name;$('#cab-full').href=c.href;frame.src=c.href;cab.hidden=false;document.body.style.overflow='hidden';radioPause();snowStop();setTimeout(()=>frame.focus(),50)}
function closeCab(){if(cab.hidden)return;frame.src='about:blank';cab.hidden=true;document.body.style.overflow='';render();snowStart();lastFocus?.focus?.()}
$('#cab-close').onclick=closeCab;
addEventListener('keydown',e=>{if(e.key==='Escape'&&!cab.hidden)closeCab()});

/* ◆ House radio: the owner's own tracks, served by the city at /media/music/ */
let tracks=[],ti=0;const au=$('#radio-audio');
function radioPause(){if(!au.paused){au.pause();$('#radio-play').textContent='▶'}}
function radioLoad(i){ti=(i+tracks.length)%tracks.length;au.src='/media/music/'+tracks[ti].file;$('#radio-title').textContent=tracks[ti].title}
$('#radio-play').onclick=()=>{if(!tracks.length)return;if(!au.src)radioLoad(Math.floor(Math.random()*tracks.length));if(au.paused){au.play().catch(()=>{});$('#radio-play').textContent='❚❚'}else radioPause()};
$('#radio-next').onclick=()=>{if(!tracks.length)return;radioLoad(ti+1);au.play().catch(()=>{});$('#radio-play').textContent='❚❚'};
au.onended=()=>{radioLoad(ti+1);au.play().catch(()=>{})};
fetch('/media/music/playlist.json').then(r=>r.ok?r.json():null).then(p=>{tracks=(p?.tracks||[]).filter(t=>/^\d{2}\.mp3$/.test(t.file));if(tracks.length)$('#radio').hidden=false}).catch(()=>{});

/* ◆ The Library: the whole Gutenberg catalogue through the city's own API.
   Routes: #library, #library/search/<terms>, #library/book/<id>[/<chapter>] */
const LIB={shelf:null,cache:{},pos:'fc-library-pos-v1'};
try{LIB.cache=JSON.parse(sessionStorage.getItem('fc-library-search-v1')||'{}')}catch{}
async function libSearch(q){q=String(q).trim().slice(0,120);if(LIB.cache[q])return LIB.cache[q];
 const r=await fetch(wing('library').search+'?q='+encodeURIComponent(q)+'&lang=en',{credentials:'same-origin'});
 if(!r.ok)throw Error(r.status===429?'The library is busy. Wait a minute and try again.':'The catalogue did not answer.');
 const d=await r.json();if(!d.ready)throw Error(d.error||'The full catalogue is still loading. Try again shortly.');
 LIB.cache[q]=d;try{sessionStorage.setItem('fc-library-search-v1',JSON.stringify(LIB.cache))}catch{}return d}
const spine=(b,i)=>{const hue=(b.id*47)%360;return `<a class="spine" href="#library/book/${+b.id}" style="--h:${hue}"><b>${esc(b.title)}</b><span>${esc(b.author||'Anonymous')}</span></a>`};
function shelfRow(s,key){return `<section class="lshelf"><div class="lshelf-head"><h3>${esc(s.name)}</h3>${s.note?`<span>${esc(s.note)}</span>`:''}${s.q?`<a href="#library/search/${encodeURIComponent(s.q)}">See all</a>`:''}</div><div class="spines" data-shelf="${esc(key)}" data-q="${esc(s.q||'')}">${s.books?s.books.map(spine).join(''):'<span class="empty">Pulling books…</span>'}</div></section>`}
function libraryRoom(sub){const w=wing('library');
 if(sub[0]==='book'&&sub[1])return `<div id="reader-room"><p class="loading">◆ Fetching the book ◆</p></div>`;
 const q=sub[0]==='search'?decodeURIComponent(sub.slice(1).join('/')):'';
 const form=`<form class="lsearch" role="search" id="lsearch"><input type="search" name="q" value="${esc(q)}" placeholder="Search seventy thousand books by title, author or subject" aria-label="Search the library" autocomplete="off"><button class="btn solid">Search</button></form>`;
 if(q)return head(w)+form+`<div id="lresults"><p class="empty">Searching…</p></div>`;
 const g=(list,pre)=>list.map((s,i)=>shelfRow(s,pre+i)).join('');
 return head(w)+form
  +divider('The starter shelf')+'<p class="lnote">Bundled with the city. Opens instantly.</p><div id="starter"><p class="empty">Loading…</p></div>'
  +divider('By genre')+g(w.shelves,'g')
  +divider(w.retellings.name)+`<p class="lnote">${esc(w.retellings.note)}</p>`+g(w.retellings.shelves,'r')
  +divider(w.open.name)+`<p class="lnote">${esc(w.open.note)}</p>`+g(w.open.shelves,'o')}
async function libraryAfter(sub){const w=wing('library'),f=$('#lsearch');
 if(f)f.onsubmit=e=>{e.preventDefault();const v=f.q.value.trim();if(v)location.hash='#library/search/'+encodeURIComponent(v)};
 if(sub[0]==='book')return readBook(+sub[1],+(sub[2]||0)||null);
 if(sub[0]==='search'){const el=$('#lresults');try{const d=await libSearch(decodeURIComponent(sub.slice(1).join('/')));el.innerHTML=d.results.length?`<p class="lnote">${d.total.toLocaleString()} match${d.total===1?'':'es'}${d.total>d.results.length?', showing the first '+d.results.length:''}.</p><div class="spines wrap">${d.results.map(spine).join('')}</div>`:'<p class="empty">Nothing on the shelves by that name. Try an author or a single word.</p>'}catch(e){el.innerHTML=`<p class="empty">${esc(e.message)}</p>`}return}
 try{if(!LIB.shelf){const r=await fetch(w.starter);LIB.shelf=r.ok?await r.json():{shelves:[]}}
  $('#starter').innerHTML=LIB.shelf.shelves.map((s,i)=>shelfRow(s,'s'+i)).join('')}catch{$('#starter').innerHTML='<p class="empty">The starter shelf is in the city build.</p>'}
 const rows=[...document.querySelectorAll('.spines[data-q]')].filter(x=>x.dataset.q);
 const io=new IntersectionObserver(es=>{for(const e of es){if(!e.isIntersecting)continue;io.unobserve(e.target);const el=e.target;
  libSearch(el.dataset.q).then(d=>{el.innerHTML=d.results.slice(0,14).map(spine).join('')||'<span class="empty">Empty shelf.</span>'}).catch(err=>{el.innerHTML=`<span class="empty">${esc(err.message)}</span>`})}},{rootMargin:'200px'});
 rows.forEach(r=>io.observe(r))}
function savedPos(){try{return JSON.parse(localStorage.getItem(LIB.pos)||'{}')}catch{return{}}}
async function readBook(id,ch){const room=$('#reader-room');let b;
 try{const r=await fetch(wing('library').book+id,{credentials:'same-origin'});b=await r.json();if(!r.ok)throw Error(b.error||'That book could not be fetched.')}
 catch(e){room.innerHTML=`<p class="empty">${esc(e.message)} <a href="#library">Back to the Library</a></p>`;return}
 const pos=savedPos();if(ch===null)ch=pos[id]?.ch||0;ch=Math.max(0,Math.min(b.chapters.length-1,ch));
 pos[id]={ch,title:b.title,author:b.author,t:Date.now()};try{localStorage.setItem(LIB.pos,JSON.stringify(pos))}catch{}
 if(ch===b.chapters.length-1)stamp('read','pg'+id);
 const c=b.chapters[ch],nav=`<div class="rnav"><a class="btn" href="#library/book/${id}/${ch-1}" ${ch?'':'aria-disabled="true"'}>◂ Previous</a><select id="rch" aria-label="Chapter">${b.chapters.map((x,i)=>`<option value="${i}"${i===ch?' selected':''}>${esc(x.title||'Part '+(i+1))}</option>`).join('')}</select><a class="btn" href="#library/book/${id}/${ch+1}" ${ch<b.chapters.length-1?'':'aria-disabled="true"'}>Next ▸</a></div>`;
 document.title=b.title+' · The Library Arcade';
 room.innerHTML=`<p class="lback"><a href="#library">◂ The Library</a></p><div class="wing-head"><h1>${esc(b.title)}</h1><p>${esc(b.author||'')}${b.translator?' · translated by '+esc(b.translator):''}</p></div>${nav}<article class="reader"><h3>${esc(c.title||'')}</h3><div class="rn">${ch+1} of ${b.chapters.length}${b.words?' · '+(+b.words).toLocaleString()+' words in the book':''}</div>${c.paras.map(p=>`<p>${esc(p)}</p>`).join('')}${ch===b.chapters.length-1?'<div class="end">◆ ◆ ◆</div>':''}</article>${nav}<p class="lsource">${esc(b.rights||'Public domain in the USA.')} Source: <a href="${esc(/^https:\/\/www\.gutenberg\.org\//.test(b.source||'')?b.source:'https://www.gutenberg.org/ebooks/'+id)}" target="_blank" rel="noopener">Project Gutenberg #${id}</a>.</p>`;
 room.querySelectorAll('#rch').forEach(s=>s.onchange=()=>{location.hash='#library/book/'+id+'/'+s.value})}
function recentRow(){const p=savedPos(),list=Object.entries(p).sort((a,b)=>b[1].t-a[1].t).slice(0,6);if(!list.length)return'';
 return divider('Keep reading')+`<div class="spines">${list.map(([id,v])=>`<a class="spine" href="#library/book/${+id}" style="--h:${(id*47)%360}"><b>${esc(v.title)}</b><span>${esc(v.author||'')} · ch. ${v.ch+1}</span></a>`).join('')}</div>`}

/* ◆ Newsroom and Good News: one wire, split by kind. */
const NED=['Ned has questions.','Ned is reading this one twice.','Ned would like a word.','Ned has seen this before.','Ned is not allowed to comment.','Ned is taking notes.'];
const GOOD=['Something went right today.','Pass it on.','Proof the day is not all one thing.','Read this one slowly.'];
let wireAt=0;
async function getWire(){if(wire&&Date.now()-wireAt<300000)return wire;const r=await fetch(wing('newsroom').wire,{credentials:'same-origin'});if(!r.ok)throw Error(r.status);wire=await r.json();wireAt=Date.now();return wire}
function safeUrl(u){try{const x=new URL(u);return /^https?:$/.test(x.protocol)?x.href:''}catch{return''}}
function ago(t){if(!t)return'';const m=Math.round((Date.now()-t)/60000);if(m<1)return'just now';if(m<60)return m+' min ago';const h=Math.round(m/60);if(h<24)return h+' hr ago';const d=Math.round(h/24);return d===1?'yesterday':d+' days ago'}
const today=()=>new Date().toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'});
function story(it,cls,aside){const u=safeUrl(it.url);if(!u)return'';return `<article class="${cls}"><span class="kicker">${esc(it.source)}${it.topic&&it.topic!=='Good news'?' · '+esc(it.topic):''}</span><h3><a href="${esc(u)}" target="_blank" rel="noopener nofollow">${esc(it.title)}</a></h3><span class="meta">${esc(ago(it.published))}${aside?` · <em>${esc(aside)}</em>`:''}</span></article>`}
function ticker(items){const t=items.slice(0,12).map(i=>`<span>◆ ${esc(i.title)}</span>`).join('');return `<div class="ticker" aria-hidden="true"><div class="track">${t}${t}</div></div>`}
function newsroom(){const w=wing('newsroom');
 return `<div class="paper"><div class="dateline"><span>${esc(today())}</span><span class="live">● On the wire</span><span>Fracture City Edition</span></div>
 <div class="masthead"><b>The Outside Wire</b><span>Real news from outside the city · read by Ned Newsman</span></div>
 <div id="front"><p class="empty">Pulling the wire…</p></div></div>
 ${divider('FCN · The back studio')}<p class="lnote">Fracture City News. Ned's own broadcasts, played as cabinets.</p><div class="grid">${w.cards.map(c=>cabinet(c,'Go live')).join('')}</div><div id="wire-credits"></div>`}
async function loadNews(){const el=$('#front');if(!el)return;
 try{const d=await getWire();const items=(d.items||[]).filter(i=>i.kind!=='good'&&safeUrl(i.url));
  if(!items.length){el.innerHTML='<p class="empty">The wire is quiet. The outlets have not answered yet.</p>';return}
  const wireFirst=[...items.filter(i=>i.kind==='wire'),...items.filter(i=>i.kind!=='wire')];
  const lead=wireFirst[0],seconds=wireFirst.slice(1,5),used=new Set([lead,...seconds]);
  const topics={};for(const i of items){if(used.has(i))continue;(topics[i.topic||'More']??=[]).push(i)}
  const cols=Object.entries(topics).sort((a,b)=>b[1][0].published-a[1][0].published).slice(0,6);
  el.innerHTML=ticker(items)+`<section class="front"><div class="leadcol">${story(lead,'lead',NED[0])}</div><div class="seconds">${seconds.map((s,i)=>story(s,'second',i===1?NED[1+i%4]:'')).join('')}</div></section>
  <section class="columns">${cols.map(([t,list])=>`<div class="col"><h4>${esc(t)}</h4>${list.slice(0,4).map(s=>story(s,'brief','')).join('')}</div>`).join('')}</section>`;
  credits(items)}
 catch{el.innerHTML='<p class="empty">The wire runs only on the online building. Open the Library Arcade from the Fracture City server to read it.</p>'}}
function credits(items){const c=$('#wire-credits');if(!c||!items.length)return;
 const names=[...new Set(items.map(x=>x.source))];c.innerHTML=`<p class="lsource">Headlines link to their publishers: ${names.map(esc).join(' · ')}. Each story belongs to its outlet.</p>`}
function goodnews(){const w=wing('goodnews');
 return `<div class="sunrise" aria-hidden="true"></div><div class="wing-head good"><h1>${esc(w.name)}</h1><p>${esc(w.plaque)}</p></div><div id="goodfront"><p class="empty">Gathering good things…</p></div><div id="wire-credits"></div>`}
async function loadGood(){const el=$('#goodfront');if(!el)return;
 try{const d=await getWire();const items=(d.items||[]).filter(i=>i.kind==='good'&&safeUrl(i.url));
  if(!items.length){el.innerHTML='<p class="empty">No good news has come in yet. Check back in a little while.</p>';return}
  const [lead,...rest]=items;
  el.innerHTML=`<section class="goodlead">${story(lead,'lead',GOOD[new Date().getDate()%GOOD.length])}</section><section class="goodgrid">${rest.slice(0,15).map((s,i)=>story(s,'goodcard c'+(i%4),'')).join('')}</section>`;
  credits(items)}
 catch{el.innerHTML='<p class="empty">Good news arrives only on the online building. Open the Library Arcade from the Fracture City server.</p>'}}

/* ◆ Season: Christmas runs from the catalogue's from/to (MM-DD, wraps the new year).
   ?season=xmas forces it for testing; ?season=off hides it. */
function inSeason(){const s=cat&&cat.seasonal;if(!s)return false;const q=new URLSearchParams(location.search).get('season');if(q==='xmas')return true;if(q==='off')return false;
 const d=new Date(),md=String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');return s.from<=s.to?(md>=s.from&&md<=s.to):(md>=s.from||md<=s.to)}
function holiday(){const s=cat.seasonal;if(!s||!document.body.classList.contains('xmas'))return'';
 return `<section class="holiday"><div class="bulbs" aria-hidden="true">${'<i></i>'.repeat(26)}</div><div class="hol-screen"><img src="${esc(s.icon)}" alt=""><span class="hol-snow" aria-hidden="true"></span></div><div class="hol-copy"><span class="eyebrow">${esc(s.eyebrow)}</span><h2>${esc(s.name)}</h2><p>${esc(s.blurb)}</p><div class="row"><button class="btn solid" data-play="${esc(s.slug)}">${esc(s.label)}</button><span class="hol-best" id="hol-best"></span></div></div></section>`}
function holidayBest(){const el=$('#hol-best');if(!el)return;try{const b=+JSON.parse(localStorage.getItem('lightsleigh_best')||'0');if(b)el.textContent='Your best on this device: '+b.toLocaleString()}catch{}}
let snowOn=true;try{snowOn=localStorage.getItem('fc-snow')!=='off'}catch{}
const snowCv=document.createElement('canvas');snowCv.className='snowfall';snowCv.setAttribute('aria-hidden','true');
let flakes=[],snowRaf=0;
function snowStart(){if(snowRaf||!snowOn||!document.body.classList.contains('xmas')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if(!snowCv.isConnected)document.body.appendChild(snowCv);snowCv.hidden=false;
 const fitS=()=>{snowCv.width=innerWidth;snowCv.height=innerHeight;const n=Math.min(110,Math.round(innerWidth*innerHeight/14000));flakes=Array.from({length:n},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*2.2+.6,s:Math.random()*.6+.3,w:Math.random()*6}))};
 fitS();addEventListener('resize',fitS);const g=snowCv.getContext('2d');let last=performance.now();
 const tick=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;g.clearRect(0,0,snowCv.width,snowCv.height);g.fillStyle='rgba(255,255,255,.8)';
  for(const f of flakes){f.y+=f.s*40*dt;f.x+=Math.sin(now/1500+f.w)*12*dt;if(f.y>snowCv.height+4){f.y=-4;f.x=Math.random()*snowCv.width}g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill()}
  if(snowRaf)snowRaf=requestAnimationFrame(tick)};
 snowRaf=requestAnimationFrame(tick)}
function snowStop(){if(snowRaf)cancelAnimationFrame(snowRaf);snowRaf=0;snowCv.hidden=true}
function seasonSetup(){if(!inSeason())return;document.body.classList.add('xmas');
 const eb=$('.marquee .eyebrow');if(eb&&cat.seasonal.greeting)eb.textContent=cat.seasonal.greeting;
 const b=document.createElement('button');b.className='snowtoggle';b.type='button';const lab=()=>b.textContent='❄ Snow: '+(snowOn?'on':'off');lab();
 b.onclick=()=>{snowOn=!snowOn;try{localStorage.setItem('fc-snow',snowOn?'on':'off')}catch{}lab();snowOn?snowStart():snowStop()};
 $('.foot').prepend(b);snowStart()}

/* ◆ The Theater: one premiere screen with curtains. House lights dim while the film plays. */
function theater(){const w=wing('theater'),f=w.premiere;
 return head(w)+`<section class="theater"><div class="marquee-sign"><span>${esc(f.kicker)}</span><b>${esc(f.title)}</b>${f.runtime?`<em>${esc(f.runtime)}</em>`:''}</div>
 <div class="screen-wrap" style="--ratio:${esc(f.ratio||'16 / 9')}"><video id="film" preload="metadata" playsinline controls poster="${esc(f.poster)}" src="${esc(f.src)}"></video>
 <div class="curtain left" aria-hidden="true"></div><div class="curtain right" aria-hidden="true"></div>
 <button class="raise" id="raise" type="button"><span>▶</span>Raise the curtain</button></div>
 <div class="program">${f.credits?`<p class="credits">${esc(f.credits)}</p>`:''}${f.logline?`<p>${esc(f.logline)}</p>`:''}<p class="lnote" style="margin:0">Best with sound. Full screen is in the player's corner.</p></div></section>`}
function theaterAfter(){const v=$('#film'),b=$('#raise'),wrap=document.querySelector('.screen-wrap');if(!v)return;
 const lights=on=>document.body.classList.toggle('lights-down',on);
 b.onclick=()=>{wrap.classList.add('open');b.hidden=true;radioPause();snowStop();stamp('read','film:'+wing('theater').premiere.title);v.play().catch(()=>{})};
 v.addEventListener('play',()=>{wrap.classList.add('open');b.hidden=true;lights(true)});
 v.addEventListener('pause',()=>lights(false));v.addEventListener('ended',()=>{lights(false);wrap.classList.remove('open');b.hidden=false;b.lastChild.textContent='Watch again'});}
/* ◆ Router */
const ROOMS={lobby,arcade,stacks,theater,school,newsroom,goodnews,library:()=>libraryRoom(SUB)};let SUB=[];
function render(){const parts=(location.hash.slice(1)||'lobby').split('/'),id=parts[0];SUB=parts.slice(1);const room=ROOMS[id]?id:'lobby';
 if(room!=='lobby')stamp('wings',room);
 document.querySelectorAll('.doors a').forEach(a=>a.classList.toggle('on',a.dataset.wing===room));
 const hall=$('#hall');hall.innerHTML=ROOMS[room]();
 document.title=(room==='lobby'?'':(wing(room)?.name||'')+' · ')+'The Library Arcade · Fracture City';
 holidayBest(); if(room==='theater')theaterAfter(); else document.body.classList.remove('lights-down'); if(room==='newsroom')loadNews();if(room==='goodnews')loadGood();if(room==='library')libraryAfter(SUB)}
document.addEventListener('click',e=>{const p=e.target.closest('[data-play]');if(p){play(p.dataset.play);return}const r=e.target.closest('[data-read]');if(r)readExcerpt(+r.dataset.read)});
addEventListener('hashchange',()=>{render();$('#hall').focus({preventScroll:true});const top=$('#hall').offsetTop-70;if(scrollY>top)scrollTo({top,behavior:'smooth'})});
fetch(BASE+'catalogue.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(c=>{cat=c;seasonSetup();render()}).catch(()=>{$('#hall').innerHTML='<p class="loading">The catalogue did not load. Run python3 _build/build-gallery.py and reload.</p>'});
})();
