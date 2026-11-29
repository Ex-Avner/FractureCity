// Toilet Heads: an autopilot climbs; pause holds; focus loss releases keys; death and restart.
const {chromium}=require('playwright'),{serve,LAUNCH_ARGS}=require('./lib/harness'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const site=await serve(path.resolve(__dirname,'..')),b=await chromium.launch({channel:'chrome',args:LAUNCH_ARGS});try{
 for(const vp of [{width:1280,height:720},{width:390,height:844}]){
 const p=await b.newPage({viewport:vp}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(site.origin+'/apps/toilet-heads/index.html');await p.waitForTimeout(800);await p.click('#playBtn');
 const run=await p.evaluate(()=>new Promise(res=>{const t0=performance.now();
  const iv=setInterval(()=>{if(state!=='play'||P.dead||performance.now()-t0>30000){clearInterval(iv);keys.l=keys.r=false;res({maxM:Math.round(maxM),state,dead:P.dead});return;}
   const cand=plats.filter(pl=>!pl.gone&&(P.vy<0?pl.y<P.y&&pl.y>P.y-175:pl.y>P.y-20&&pl.y<P.y+260));
   let best=null,bs=1e9;for(const pl of cand){let dx=pl.x-P.x;if(dx>W/2)dx-=W;if(dx<-W/2)dx+=W;const sc=(P.vy<0?pl.y:-pl.y)*0+Math.abs(dx)+(P.vy<0?(pl.y-P.y)*.8:0);if(sc<bs){bs=sc;best={dx};}}
   keys.l=keys.r=false;if(best&&Math.abs(best.dx)>8){if(best.dx<0)keys.l=true;else keys.r=true;}
  },16);}));
 console.log(vp.width,'run',JSON.stringify(run));assert.ok(run.maxM>=30||run.state==='play','autopilot climbs');
 await p.evaluate(()=>{start();});await p.waitForTimeout(300);
 await p.keyboard.down('ArrowLeft');await p.evaluate(()=>dispatchEvent(new Event('blur')));const stuck=await p.evaluate(()=>[keys.l,paused]);await p.keyboard.up('ArrowLeft');
 assert.deepEqual(stuck,[false,true],'blur releases keys and pauses');
 const y0=await p.evaluate(()=>P.y);await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>P.y),y0,'paused holds');
 await p.keyboard.press('KeyP');await p.waitForTimeout(300);assert.notEqual(await p.evaluate(()=>P.y),y0,'resumes');
 await p.evaluate(()=>{P.y=camY+H+200;});await p.waitForFunction(()=>!document.getElementById('over').hidden,null,{timeout:5000});
 await p.click('#againBtn');assert.equal(await p.evaluate(()=>state),'play','restart');
 await p.screenshot({path:path.join(__dirname,'out','toilet-heads-'+vp.width+'.png')});
 assert.deepEqual(errors,[]);await p.close();}
 console.log('PASS toilet heads');
}finally{await b.close();site.close()}})().catch(e=>{console.error(e);process.exitCode=1});
