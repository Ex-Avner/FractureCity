// Breaking Ned: an autopilot flies past the moving towers; collisions match what is drawn; pause; restart.
const {chromium}=require('playwright'),{serve,LAUNCH_ARGS}=require('./lib/harness'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const site=await serve(path.resolve(__dirname,'..')),b=await chromium.launch({channel:'chrome',args:LAUNCH_ARGS});try{
 for(const vp of [{width:1280,height:720},{width:390,height:844}]){
 const p=await b.newPage({viewport:vp}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(site.origin+'/apps/breaking-ned/index.html');await p.waitForTimeout(800);
 await p.click('#goBtn');await p.keyboard.press('Space');
 const run=await p.evaluate(()=>new Promise(res=>{let maxScore=0,moving=0,ghost=0;const t0=performance.now();
  const iv=setInterval(()=>{
   if(state==='play'){const t=towers.find(t=>t.x+t.w>ned.x-18);if(t){const gy=t.gyNow??t.gy;if(t.move)moving++;const target=gy+t.g*.6;if(ned.y>target&&ned.vy>-80)flap();
     // Would the drawn picture call this a crash? It must agree with the game.
     if(ned.x+14>t.x-6&&ned.x-14<t.x+t.w+6){const drawn=t.gy+(t.move?Math.sin(T*1.6+t.ph)*t.move:0);if((ned.y-14<drawn||ned.y+14>drawn+t.g)!==(ned.y-14<gy||ned.y+14>gy+t.g))ghost++;}}
    else if(ned.y>H*.5)flap();}
   maxScore=Math.max(maxScore,score);
   if(state!=='play'&&state!=='ready'||performance.now()-t0>45000){clearInterval(iv);res({maxScore,moving,ghost,state});}
  },16);}));
 console.log(vp.width,'run',JSON.stringify(run));assert.equal(run.ghost,0,'collision matches the drawing');assert.ok(run.maxScore>=12,'autopilot clears towers');
 // Pause holds the world still.
 if(state=await p.evaluate(()=>state),true){}
 await p.evaluate(()=>{start();state='play';});await p.keyboard.press('KeyP');const y0=await p.evaluate(()=>ned.y);await p.waitForTimeout(500);const y1=await p.evaluate(()=>[ned.y,paused]);
 assert.equal(y1[1],true);assert.equal(y1[0],y0,'paused: Ned does not fall');await p.keyboard.press('KeyP');
 // Crash on purpose: the paper shows, a held Space does not skip it, then restart works.
 await p.evaluate(()=>{die();});await p.waitForFunction(()=>state==='over',null,{timeout:5000});await p.keyboard.press('Space');
 assert.equal(await p.evaluate(()=>state),'over','paper is not skipped instantly');await p.waitForTimeout(800);await p.keyboard.press('Space');
 assert.equal(await p.evaluate(()=>state),'ready','restart');
 await p.screenshot({path:path.join(__dirname,'out','breaking-ned-'+vp.width+'.png')});
 assert.deepEqual(errors,[]);await p.close();}
 console.log('PASS breaking ned');
}finally{await b.close();site.close()}})().catch(e=>{console.error(e);process.exitCode=1});
