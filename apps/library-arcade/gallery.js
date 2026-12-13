/* The Library Arcade. Reads catalogue.json (written by _build/build-gallery.py)
   and renders five rooms by hash: lobby, arcade, stacks, school, newsroom.
   No dependencies, no outside requests. The library card lives in localStorage. */
(function(){'use strict';
const BASE='/apps/library-arcade/';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WINGS=[
 {id:'arcade',glyph:'◈',line:'Cabinets you can play now'},
 {id:'stacks',glyph:'❦',line:'The book, read in the building'},
 {id:'school',glyph:'△',line:'Free College, graded by the city'},
 {id:'newsroom',glyph:'◉',line:'FCN and the outside wire'}];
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
 ${h?`<section class="headline"><div class="screen">${h.icon?`<img src="${esc(h.icon)}" alt="">`:''}</div><div><span class="eyebrow">Headline exhibit · v${esc(h.version)}</span><h2>${esc(h.name)}</h2><p>${esc(h.blurb)}</p><div class="row"><a class="btn solid" href="${esc(h.href)}">${esc(h.label)}</a><a class="btn" href="${esc(h.join_href)}">${esc(h.join_label)}</a></div></div></section>`:''}
 ${divider('The wings')}
 <nav class="wings" aria-label="Wings of the building">${doors}</nav>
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

function newsroom(){const w=wing('newsroom');
 return head(w)+`<div class="masthead"><b>Fracture City News</b><span>Ned Newsman · anchor · since the mirror cracked</span></div><section class="news"><div><div class="divider">FCN cabinets</div><div class="grid">${w.cards.map(c=>cabinet(c,'Go live')).join('')}</div></div><div><div class="divider">The outside wire</div><ul class="wire" id="wire"><li class="empty">Pulling the wire…</li></ul></div></section>`}

const NED=['Ned has questions.','Ned is reading this one twice.','Ned says this is real, probably.','Ned would like a word.','Ned has seen this before.','Ned is not allowed to comment.'];
async function loadWire(){const el=$('#wire');if(!el)return;const src=wing('newsroom').wire;
 try{if(!wire){const r=await fetch(src,{credentials:'same-origin'});if(!r.ok)throw Error(r.status);wire=await r.json()}
  const items=(wire.items||[]).slice(0,14);
  if(!items.length){el.innerHTML='<li class="empty">The wire is quiet. The outlets have not answered yet.</li>';return}
  el.innerHTML=items.map((it,i)=>{let host='';try{const u=new URL(it.url);if(!/^https?:$/.test(u.protocol))return'';host=u.href}catch{return''}const d=it.published?new Date(it.published):null;return `<li><a href="${esc(host)}" target="_blank" rel="noopener nofollow">${esc(it.title)}</a><small>${esc(it.source||'')}${it.topic?' · '+esc(it.topic):''}${d&&!isNaN(d)?' · '+esc(d.toLocaleDateString()):''}${i%4===0?` · <span class="nedsays">${esc(NED[(i/4)%NED.length|0])}</span>`:''}</small></li>`}).join('')}
 catch{el.innerHTML='<li class="empty">The wire runs only on the online building. Open the Library Arcade from the Fracture City server to read it.</li>'}}

/* ◆ Cabinet */
const cab=$('#cabinet'),frame=$('#cab-frame');let lastFocus=null;
function play(slug){const c=find(slug);if(!c)return;stamp('plays',slug);lastFocus=document.activeElement;$('#cab-name').textContent=c.name;$('#cab-full').href=c.href;frame.src=c.href;cab.hidden=false;document.body.style.overflow='hidden';radioPause();setTimeout(()=>frame.focus(),50)}
function closeCab(){if(cab.hidden)return;frame.src='about:blank';cab.hidden=true;document.body.style.overflow='';render();lastFocus?.focus?.()}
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

/* ◆ Router */
const ROOMS={lobby,arcade,stacks,school,newsroom};
function render(){const id=(location.hash.slice(1)||'lobby');const room=ROOMS[id]?id:'lobby';
 if(room!=='lobby')stamp('wings',room);
 document.querySelectorAll('.doors a').forEach(a=>a.classList.toggle('on',a.dataset.wing===room));
 const hall=$('#hall');hall.innerHTML=ROOMS[room]();
 document.title=(room==='lobby'?'':(wing(room)?.name||'')+' · ')+'The Library Arcade · Fracture City';
 if(room==='newsroom')loadWire()}
document.addEventListener('click',e=>{const p=e.target.closest('[data-play]');if(p){play(p.dataset.play);return}const r=e.target.closest('[data-read]');if(r)readExcerpt(+r.dataset.read)});
addEventListener('hashchange',()=>{render();$('#hall').focus({preventScroll:true});scrollTo({top:$('.doors').offsetTop-10,behavior:'smooth'})});
fetch(BASE+'catalogue.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(c=>{cat=c;render()}).catch(()=>{$('#hall').innerHTML='<p class="loading">The catalogue did not load. Run python3 _build/build-gallery.py and reload.</p>'});
})();
