// Fractured Mirror: waves advance under an evasive autopilot, pause holds, death and restart.
const {chromium}=require('playwright'),{serve,LAUNCH_ARGS}=require('./lib/harness'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const site=await serve(path.resolve(__dirname,'..')),b=await chromium.launch({channel:'chrome',args:LAUNCH_ARGS});try{
 for(const vp of [{width:1280,height:720},{width:390,height:844}]){
 const p=await b.newPage({viewport:vp}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(site.origin+'/apps/fractured-mirror/index.html');await p.waitForTimeout(800);await p.click('#playBtn');
 const run=await p.evaluate(()=>new Promise(res=>{const t0=performance.now();let maxWave=0,minLives=lives;
  const iv=setInterval(()=>{maxWave=Math.max(maxWave,wave);minLives=Math.min(minLives,lives);
   if(state!=='play'||performance.now()-t0>25000){clearInterval(iv);for(const k in keys)keys[k]=false;res({maxWave,lives:minLives,score,state});return;}
   // Hunt: run a loop round the nearest shard (not crystals: those need both sides).
   const tgt=enemies.filter(e=>e.spawn<=0&&e.type!=='crystal').sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];
   if(tgt){if(window.__hunt!==tgt){window.__hunt=tgt;window.__a=Math.atan2(P.y-tgt.y,P.x-tgt.x);}const r=Math.max(46,tgt.r+30);for(let k=0;k<3;k++){window.__a+=.4;movePlayer(tgt.x+Math.cos(__a)*r,tgt.y+Math.sin(__a)*r);}}
  },16);}));
 console.log(vp.width,'run',JSON.stringify(run));assert.ok(run.score>0,'loops break shards');
 if(await p.evaluate(()=>state)!=='play')await p.evaluate(()=>start());
 await p.keyboard.press('KeyP');const t0=await p.evaluate(()=>[T,paused]);await p.waitForTimeout(400);const t1=await p.evaluate(()=>T);
 assert.equal(t0[1],true);assert.equal(t1,t0[0],'paused holds time');await p.keyboard.press('KeyP');
 await p.evaluate(()=>{P.inv=0;lives=1;hurt();});await p.waitForFunction(()=>state!=='play',null,{timeout:6000});await p.waitForTimeout(1500);
 await p.screenshot({path:path.join(__dirname,'out','fractured-mirror-'+vp.width+'.png')});
 await p.evaluate(()=>start());assert.equal(await p.evaluate(()=>[state,lives].join()),'play,3','restart');
 assert.deepEqual(errors,[]);await p.close();}
 console.log('PASS fractured mirror');
}finally{await b.close();site.close()}})().catch(e=>{console.error(e);process.exitCode=1});
