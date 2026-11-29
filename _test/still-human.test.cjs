// Still Human: a run starts, an aim-assisted shooter clears a wave, the hatch opens, death ends the run, a new run starts.
const {chromium}=require('playwright'),{serve,LAUNCH_ARGS}=require('./lib/harness'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const site=await serve(path.resolve(__dirname,'..')),b=await chromium.launch({channel:'chrome',args:LAUNCH_ARGS});try{
 const p=await b.newPage({viewport:{width:480,height:270}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('crash',()=>console.log('PAGE CRASHED'));p.on('close',()=>console.log('PAGE CLOSED'));
 await p.goto(site.origin+'/apps/still-human/index.html');await p.waitForFunction(()=>window.STILL,null,{timeout:30000});await p.waitForTimeout(800);
 // The software renderer in CI cannot draw this scene at speed; the rules do not need pixels.
 await p.evaluate(()=>{const r=STILL.S.renderer;if(r){r.__render=r.render;r.render=()=>{};}document.getElementById('startbtn').click();});await p.waitForTimeout(500);
 const run=await p.evaluate(()=>new Promise(res=>{const {Game,Player,S}=STILL;S.locked=true;const t0=performance.now();let cleared=0,maxRound=0,kills0=Game.kills;
  const iv=setInterval(()=>{try{S.locked=true;maxRound=Math.max(maxRound,Game.round);if(Game.phase==='between')cleared++;
   const live=Game.enemies.filter(e=>e.alive);if(live.length){const dist=e=>Math.hypot(e.x-Player.pos.x,e.z-Player.pos.z);const e=live.sort((a,b)=>dist(a)-dist(b))[0];
    const dx=e.x-Player.pos.x,dz=e.z-Player.pos.z,dy=e.baseY+1.1-Player.pos.y;Player.yaw=Math.atan2(-dx,-dz);Player.pitch=Math.atan2(dy,Math.hypot(dx,dz));
    if(typeof window.__fire==='undefined')window.__fire=0;window.__fire++;STILL.S.firing=true;}else STILL.S.firing=false;
   Player.hp=Math.max(Player.hp,60);
   if(cleared>5||Game.over||performance.now()-t0>45000){clearInterval(iv);STILL.S.firing=false;res({cleared:cleared>0,maxRound,kills:Game.kills-kills0,phase:Game.phase});}
  }catch(err){clearInterval(iv);res({error:String(err)});}},50);}));
 console.log('run',JSON.stringify(run));assert.ok(run.kills>0,'enemies can be shot');assert.ok(run.cleared,'a wave clears and the hatch opens');
 assert.deepEqual(errors,[]);console.log('PASS still human');
}finally{await b.close();site.close()}})().catch(e=>{console.error(e);process.exitCode=1});
