// Bad Weather: all twelve levels can be passed within budget, and a real build-and-watch round finishes.
const {chromium}=require('playwright'),{serve,LAUNCH_ARGS}=require('./lib/harness'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const site=await serve(path.resolve(__dirname,'..')),b=await chromium.launch({channel:'chrome',args:LAUNCH_ARGS});try{
 const p=await b.newPage({viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(site.origin+'/apps/bad-weather/index.html');await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{const out=[];for(let lv=0;lv<LEVELS.length;lv++){let best=-1;const t0=performance.now();
   while(best<60&&performance.now()-t0<5000){loadLevel(lv);const land=cols.map((c,i)=>c.kind==='land'?i:-1).filter(i=>i>=0),items=KIND[L.kind].items;let g=0;
    while(pop()<L.target&&g++<60){tool='house';place(land[Math.floor(Math.random()*land.length)]);}if(pop()<L.target)continue;
    g=0;while(g++<80){const it=items[Math.floor(Math.random()*items.length)];if(cash<ITEMS[it].cost)continue;tool=it;place(land[Math.floor(Math.random()*land.length)]);}
    if(cash<0)return{lv,overspent:cash};const s=resolve(cols,L);best=Math.max(best,s.total?Math.round(s.safe/s.total*100):0);}
   out.push(best);}return out;});
 console.log('best % per level',JSON.stringify(r));assert.ok(r.every(v=>v>=60),'every level passable');
 // A real round on level 1: build to the target, press Let It Hit, see the report.
 await p.evaluate(()=>{toMenu();});await p.click('#lvl1');
 await p.evaluate(()=>{const land=cols.map((c,i)=>c.kind==='land'?i:-1).filter(i=>i>=0).reverse();let k=0;while(pop()<L.target){tool='house';place(land[k++]);}});
 await p.click('#goBtn');await p.waitForFunction(()=>!document.getElementById('report').hidden,null,{timeout:40000});
 console.log('report',await p.evaluate(()=>document.getElementById('rPct').textContent));
 assert.deepEqual(errors,[]);console.log('PASS bad weather');
}finally{await b.close();site.close()}})().catch(e=>{console.error(e);process.exitCode=1});
