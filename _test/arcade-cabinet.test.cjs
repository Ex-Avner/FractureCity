// Arcade cabinets: every cabinet opens with E, the game has the keyboard at once, the city stops drawing
// behind it, Esc twice leaves from inside the game, and the city comes back.
const {chromium}=require('playwright'),{serve,LAUNCH_ARGS}=require('./lib/harness'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const site=await serve(path.resolve(__dirname,'..')),b=await chromium.launch({channel:'chrome',args:LAUNCH_ARGS});try{
 const p=await b.newPage({viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>{errors.push(e.message.slice(0,160));console.log('PAGEERROR',(e.stack||'').split('\n').slice(0,4).join(' | '));});
 await p.goto(site.origin+'/apps/fracture-city-game/index.html');await p.waitForFunction(()=>window.OwnBlock&&window.FCCampusArcades&&window.FCArcadeShell,null,{timeout:120000});
 await p.evaluate(()=>{HD.locked=true;HD.setTier('perf',true);OwnBlock.start()});await p.waitForFunction(()=>OwnBlock.ready&&!document.getElementById('fc-load-status'),null,{timeout:120000});
 await p.evaluate(()=>shBuildChunk('8,0'));
 assert.equal(await p.evaluate(()=>getComputedStyle(document.getElementById('arcade-open')).display),'none','no dead Present Palm button on the web');
 for(const slug of await p.evaluate(()=>FCCampusArcades.games.map(g=>g.slug))){
  await p.evaluate(s=>{const g=FCCampusArcades.games.find(g=>g.slug===s);Player.position.set(g.x+g.fx*1.5,Player.height+1,g.z+g.fz*1.5);Player.velocity.set(0,0,0);},slug);await p.waitForTimeout(300);
  await p.keyboard.press('KeyE');
  await p.waitForFunction(s=>{const f=document.getElementById('arcade-frame');return f.src.includes('/'+s+'/')&&f.contentDocument?.readyState==='complete'&&f.contentDocument.body?.children.length},slug,{timeout:20000});
  await p.waitForTimeout(1500);
  const st=await p.evaluate(()=>new Promise(res=>{const f=document.getElementById('arcade-frame'),w=f.contentWindow;let n=0;const t0=performance.now(),s0=FCArcadeShell.skipped;w.__k=0;w.addEventListener('keydown',()=>w.__k++,true);
   const tick=()=>{n++;if(performance.now()-t0<1500)w.requestAnimationFrame(tick);else res({fps:Math.round(n/1.5),focus:document.activeElement?.id,cityFrames:FCArcadeShell.skipped-s0,canvas:State.renderer.domElement.style.visibility});};w.requestAnimationFrame(tick);}));
  await p.keyboard.press('ArrowLeft');st.keys=await p.evaluate(()=>document.getElementById('arcade-frame').contentWindow.__k);
  await p.keyboard.press('Escape');await p.waitForTimeout(150);st.oneEsc=await p.evaluate(()=>State.ui.inArcade);await p.keyboard.press('Escape');await p.waitForTimeout(300);
  st.left=await p.evaluate(()=>!State.ui.inArcade&&State.renderer.domElement.style.visibility==='');
  if(!st.left)await p.evaluate(()=>shExitCabinet());
  console.log(slug,JSON.stringify(st));
  assert.equal(st.focus,'arcade-frame',slug+': game has focus');assert.ok(st.keys>0,slug+': keys reach the game');assert.ok(st.cityFrames>0&&st.canvas==='hidden',slug+': city stops drawing');
  assert.equal(st.oneEsc,true,slug+': one Esc stays');assert.ok(st.left,slug+': Esc twice leaves and the city returns');assert.ok(st.fps>=40,slug+': smooth in the cabinet');
 }
 assert.deepEqual(errors,[]);console.log('PASS arcade cabinets');
}finally{await b.close();site.close()}})().catch(e=>{console.error(e);process.exitCode=1});
