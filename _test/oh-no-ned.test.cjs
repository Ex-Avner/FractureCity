// Oh No Ned: every level is winnable. A greedy shot search replays each level deterministically
// and must clear all the trash with the ammo given. Also: a real drag from the sling flies.
const {chromium}=require('playwright'),{serve,LAUNCH_ARGS}=require('./lib/harness'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const site=await serve(path.resolve(__dirname,'..')),b=await chromium.launch({channel:'chrome',args:LAUNCH_ARGS});try{
 const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(site.origin+'/apps/oh-no-ned/index.html');await p.waitForTimeout(800);

 // A real drag: the shot must leave the sling.
 await p.click('#lvl1');await p.waitForTimeout(3400);
 const sx=await p.evaluate(()=>{const r=cv.getBoundingClientRect();return [r.left+(SX-camX)*r.width/VW, r.top+SY*r.height/VH]});
 await p.mouse.move(sx[0],sx[1]);await p.mouse.down();await p.mouse.move(sx[0]-120,sx[1]+70,{steps:8});await p.mouse.up();await p.waitForTimeout(700);
 const flew=await p.evaluate(()=>shots[0]?Math.round(shots[0].position.x):null);console.log('real drag: shot at x',flew);assert.ok(flew>400,'the shot flies');
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 for(let lv=0;lv<6;lv++){let r;for(let attempt=0;attempt<3;attempt++){
r=await p.evaluate(async lv=>{const R0=Math.random;
  const play=async plan=>{Math.random=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7);loadLevel(lv);for(let k=0;k<160;k++){update(1/60);await null;}
   for(const [a,m,ab] of plan){let g=0;while(state!=='aim'&&state!=='done'&&g++<400){update(1/60);await null;}if(state==='done')break;
    pull={x:-Math.cos(a)*m,y:Math.sin(a)*m};press={x:0,y:0};wreckedAtTurn=wrecked;launch();press=null;let k=0;
    while(state==='fly'&&k++<700){update(1/60);await null;if(ab&&k===ab)ability();}let j=0;while(state!=='aim'&&state!=='done'&&j++<400){update(1/60);await null;}}
   const tr=objs.filter(o=>o.kind==='trash');return{won:state==='done'&&!tr.length,left:tr.length,hp:tr.reduce((s,o)=>s+Math.max(0,o.hp),0)};};
  const n=LEVELS[lv].ammo.length,plan=[];const t0=performance.now();
  for(let k=0;k<n;k++){let best=null;
   for(let c=0;c<90;c++){Math.random=R0;const cand=[.08+Math.random()*1.15,70+Math.random()*80,Math.random()<.5?0:20+Math.floor(Math.random()*60)];const o=await play([...plan,cand]);Math.random=R0;const sc=o.won?-1e9:o.left*1000+o.hp;if(!best||sc<best.sc)best={sc,cand,o};if(o.won)break;}
   plan.push(best.cand);if(best.o.won)return{lv,won:true,shots:plan.length,of:n,plan:plan.map(x=>x.map(v=>+v.toFixed(2))),ms:Math.round(performance.now()-t0)};}
  const o=await play(plan);return{lv,won:o.won,left:o.left,of:n,plan:plan.map(x=>x.map(v=>+v.toFixed(2))),ms:Math.round(performance.now()-t0)};
 },lv);
if(r.won)break;}
  console.log(JSON.stringify(r));assert.ok(r.won,'level '+(lv+1)+' is winnable');}
 assert.deepEqual(errors,[]);console.log('PASS oh no ned');

}finally{await b.close();site.close()}})().catch(e=>{console.error(e);process.exitCode=1});
