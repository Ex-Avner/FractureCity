/* Arcade cabinets · 0.115
   When a cabinet is open, the game gets the machine.
   - The city stops drawing behind the cabinet. The overlay is opaque, so every
     city frame was wasted GPU time taken from the game.
   - The game has keyboard focus the moment it loads. No click needed.
   - Esc twice leaves from inside a game. The first Esc still reaches the game,
     so games that pause on Esc keep working.
   - Palm Radio fades out while you play (city-media.js) and returns after.
   - "Open in Present Palm" only shows inside the desktop shell, where it works. */
(function(){'use strict';
if(typeof State==='undefined')return;
const $=id=>document.getElementById(id);
const frame=$('arcade-frame'),overlay=$('arcade-overlay');
if(!frame||!overlay)return;
const A=window.FCArcadeShell={version:'0.115.0',drawCity:false,skipped:0,focusCount:0};
const showing=()=>!!(State.ui&&State.ui.inArcade&&overlay.classList.contains('show'));
const wild=()=>!!(window.SHW_WILD&&window.SHW_WILD.mounted);

// ─── The city stops drawing ──────────────────────────────────────────────
let patched=null;
function patch(){
 const r=State.renderer;if(!r||patched===r)return;patched=r;
 const render=r.render;
 r.render=function(){if(showing()&&!wild()&&!A.drawCity){A.skipped++;return;}return render.apply(this,arguments);};
}
// The city canvas carries a CSS filter (sodium-noir.js). Even unchanged, the
// browser recomposites a filtered full-screen canvas under the cabinet every
// frame: Bad Weather fell to 2 fps in a software compositor. Hide it.
function veil(){
 const c=State.renderer&&State.renderer.domElement;if(!c)return;
 const want=showing()&&!wild()&&!A.drawCity?'hidden':'';
 if(c.style.visibility!==want)c.style.visibility=want;
}
A.veil=veil;
setInterval(()=>{patch();veil();},250);patch();

// ─── Focus ───────────────────────────────────────────────────────────────
function focusGame(){
 if(!showing())return;
 try{frame.focus({preventScroll:true});frame.contentWindow&&frame.contentWindow.focus();A.focusCount++;}catch(e){}
}
A.focus=focusGame;

// ─── Esc twice to leave ──────────────────────────────────────────────────
let hint=null,hintT=0,lastEsc=0;
function ensureHint(){
 if(hint)return hint;
 hint=document.createElement('div');hint.id='arcade-esc-hint';
 hint.style.cssText='position:absolute;left:50%;top:14px;transform:translateX(-50%);z-index:3;padding:7px 14px;border-radius:999px;'+
  'background:rgba(8,4,15,.88);border:1px solid rgba(255,255,255,.22);color:#efeaff;font:600 11px/1 "SF Mono",ui-monospace,monospace;'+
  'letter-spacing:2px;text-transform:uppercase;opacity:0;transition:opacity .18s;pointer-events:none';
 hint.textContent='Esc again to leave';($('arcade-stage')||overlay).appendChild(hint);return hint;
}
function flash(text){const h=ensureHint();h.textContent=text;h.style.opacity='1';clearTimeout(hintT);hintT=setTimeout(()=>{h.style.opacity='0';},1500);}
function onGameKey(e){
 if(e.key!=='Escape'||!showing())return;
 const now=performance.now();
 if(now-lastEsc<1500){lastEsc=0;e.preventDefault();e.stopImmediatePropagation();leave();return;}
 lastEsc=now;flash('Esc again to leave');
}
function leave(){try{(window.shExitCabinet||function(){})();}catch(e){console.warn('[arcade]',e);}}
function hook(){
 let w=null;try{w=frame.contentWindow;if(!w||!frame.contentDocument||frame.contentDocument.URL==='about:blank')return;}catch(e){return;}
 if(w.__fcCabinet)return;w.__fcCabinet=true;
 w.addEventListener('keydown',onGameKey,true);
 // A game that reads its own size once at boot gets one more chance now that
 // the cabinet has its final layout.
 setTimeout(()=>{try{w.dispatchEvent(new Event('resize'));}catch(e){}},60);
}
frame.addEventListener('load',()=>{if(!showing())return;hook();focusGame();setTimeout(focusGame,250);});
const stage=$('arcade-stage');
if(stage)stage.addEventListener('pointerdown',()=>setTimeout(focusGame,0));

// ─── Open / leave ────────────────────────────────────────────────────────
const inShell=()=>!!(window.fracture&&window.fracture.shell===true);
function dress(){
 const open=$('arcade-open');if(open&&!inShell())open.style.display='none';
 const exit=$('arcade-exit');if(exit&&!exit.dataset.dressed){exit.dataset.dressed='1';exit.title='Leave cabinet (Esc twice)';exit.textContent='Leave cabinet · Esc Esc';}
}
const prevPlay=window.shPlayCabinet;
if(typeof prevPlay==='function'){
 window.shPlayCabinet=function(){lastEsc=0;const r=prevPlay.apply(this,arguments);dress();veil();setTimeout(focusGame,50);return r;};
}
const prevExit=window.shExitCabinet;
if(typeof prevExit==='function'){
 window.shExitCabinet=function(){lastEsc=0;if(hint)hint.style.opacity='0';const r=prevExit.apply(this,arguments);veil();
  try{frame.blur();document.activeElement&&document.activeElement.blur&&document.activeElement.blur();window.focus();}catch(e){}
  State.keys&&State.keys.clear&&State.keys.clear();return r;};
}
dress();
})();
