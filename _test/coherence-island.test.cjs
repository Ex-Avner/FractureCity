// Coherence Island: bounded map, sealed edge, the Schools, the bell tower, the island map. Off by default.
const {chromium}=require('playwright'),{serve,LAUNCH_ARGS}=require('./lib/harness'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const site=await serve(path.resolve(__dirname,'..')),b=await chromium.launch({channel:'chrome',args:LAUNCH_ARGS});try{
 const p=await b.newPage({viewport:{width:1100,height:700}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('ERR',e.message)});
 // Off by default: the normal game is untouched.
 await p.goto(site.origin+'/apps/fracture-city-game/index.html');await p.waitForFunction(()=>window.FCCoherence&&window.OwnBlock,null,{timeout:120000});
 assert.equal(await p.evaluate(()=>FCCoherence.on),false,'off without the flag');
 await p.goto(site.origin+'/apps/fracture-city-game/index.html?coherence');await p.waitForFunction(()=>window.FCCoherence?.on&&window.OwnBlock,null,{timeout:120000});
 await p.evaluate(()=>OwnBlock.start());await p.waitForFunction(()=>OwnBlock.ready&&State.chunkMap.size>10,null,{timeout:120000});
 await p.evaluate(()=>{HD.locked=true;HD.setTier('perf',true);Peace.on=true;State.dayTime=13*60;});
 const shape=await p.evaluate(()=>{const s=FCCoherence.sd,D=FCCoherence.debug;const inside=[[0,5],[178,36],[47,-24],[102,20],[8,606],[0.5,303],[80,-385],[144,720],[-144,288],[60,36]].map(([x,z])=>+s(x,z).toFixed(1));
  const out=[[700,0],[-600,0],[0,1000],[0,-700]].map(([x,z])=>+s(x,z).toFixed(1));return{inside,out,stats:D.stats()};});
 console.log('shape',JSON.stringify(shape));assert.ok(shape.inside.every(v=>v< -10),'hub, jail, church, Oredor, the Schools all inside');assert.ok(shape.out.every(v=>v>0),'far points outside');
 assert.ok(shape.stats.area>500000&&shape.stats.area<1200000,'about a square kilometre');
 // Stand at the edge: the wall is there, beyond it nothing, and it cannot be mined.
 const edge=await p.evaluate(async()=>{const s=FCCoherence.sd;let x=90,z=40;const dx=1,dz=0;let t=0;while(s(90+t,40)<-20)t+=1;x=90+t;
  for(let cx=Math.floor((x-30)/24);cx<=Math.floor((x+40)/24);cx++)for(let cz=0;cz<=3;cz++)if(!State.chunkMap.has(cx+','+cz))shBuildChunk(cx+','+cz);
  let wall=0,air=0,beyondSolid=0,hard=0;for(let k=0;k<60;k++){const wx=x+k,v=s(wx+.5,40.5);if(v>=0&&v<3){const id=getBlock(Math.floor(wx),5,40);if(isSolid(id)){wall++;if(shMiningRate(id)===0)hard++;}}if(v>=3){air++;for(let y=0;y<64;y++)if(isSolid(getBlock(Math.floor(wx),y,40)))beyondSolid++;}}
  return{wall,hard,air,beyondSolid,district:districtForChunk(Math.floor((x+50)/24),1).name};});
 console.log('edge',JSON.stringify(edge));assert.ok(edge.wall>=1&&edge.hard===edge.wall,'riven wall, unmineable');assert.ok(edge.air>10&&edge.beyondSolid===0,'nothing beyond');assert.equal(edge.district,'THE FRACTURE');
 // Walk out past the wall: the island puts you back.
 const back=await p.evaluate(async()=>{let t=0;while(FCCoherence.sd(90+t,40)<6)t++;Player.position.set(90+t,40,40);await new Promise(r=>setTimeout(r,400));return{sd:+FCCoherence.sd(Player.position.x,Player.position.z).toFixed(1)};});
 console.log('back',JSON.stringify(back));assert.ok(back.sd< -15,'returned inside');
 // The Schools: clock tower, wings, gate, promenade.
 const school=await p.evaluate(async()=>{FCCoherence.debug.goto(80,-300);for(let cx=1;cx<=4;cx++)for(let cz=-18;cz<=-12;cz++)if(!State.chunkMap.has(cx+','+cz))shBuildChunk(cx+','+cz);await new Promise(r=>setTimeout(r,300));
  const B=FCCoherence.debug.BLOCKS;return{tower:getBlock(80,40,-385),clock:getBlock(76,48,-385),lamp:getBlock(80,62,-385),gate:[getBlock(80,3,-359),getBlock(80,8,-359)],corridor:getBlock(80,3,-363),wall:getBlock(80,3,-354),prom:shSurfaceY(80,-320),district:districtForChunk(3,-16).name,B};});
 console.log('school',JSON.stringify(school));const B=school.B;
 assert.equal(school.tower,B.stone);assert.equal(school.clock,B.clock);assert.equal(school.lamp,B.lamp);assert.deepEqual(school.gate,[0,B.slate],'gate passage under a slab');assert.equal(school.prom,2,'promenade at street level');assert.equal(school.district,'THE SCHOOLS');
 // Walk the promenade through the gate into the courtyard, physically.
 const walk=await p.evaluate(()=>{Player.mode='walk';FCCoherence.debug.goto(80.5,-330);Player.yaw=0;const z0=Player.position.z;for(let i=0;i<60*9;i++){State.keys.clear();State.keys.add('w');updateWalkInput(1/60);updateWalkPhysics(1/60);}State.keys.clear();return{z0,z:+Player.position.z.toFixed(1),x:+Player.position.x.toFixed(1)};});
 console.log('walk',JSON.stringify(walk));assert.ok(walk.z< -366,'walked through the gate into the courtyard');
 // The bell tower beside the church.
 const bell=await p.evaluate(async()=>{FCCoherence.debug.goto(55,30);for(let cx=1;cx<=3;cx++)for(let cz=0;cz<=2;cz++)if(!State.chunkMap.has(cx+','+cz))shBuildChunk(cx+','+cz);await new Promise(r=>setTimeout(r,300));
  return{shaft:getBlock(60,20,35),bell:getBlock(59,46,35),open:getBlock(58,47,34),lamp:getBlock(59,62,35),plaza:shSurfaceY(52,28)};});
 console.log('bell',JSON.stringify(bell));assert.notEqual(bell.shaft,0);assert.equal(bell.bell,B.bronze);assert.equal(bell.open,0,'open belfry');assert.equal(bell.lamp,B.lamp);assert.equal(bell.plaza,2);
 // Far stand-ins show when their chunks are unloaded; the curtain exists.
 await p.evaluate(()=>FCCoherence.debug.goto(178,36));await p.waitForTimeout(1500);
 const far=await p.evaluate(()=>({curtain:!!State.scene.getObjectByName('coherence-fracture-curtain'),school:State.scene.getObjectByName('coherence-proxy-schools')?.visible,loaded:['3,-17','3,-16'].every(k=>State.chunkMap.has(k)),beams:['church','schools'].map(k=>!!State.scene.getObjectByName('coherence-beam-'+k))}));
 console.log('far',JSON.stringify(far));assert.ok(far.curtain);assert.equal(far.school,!far.loaded,'stand-in shows exactly when the real tower is not loaded');assert.deepEqual(far.beams,[true,true]);
 // Island map.
 await p.keyboard.press('Shift+KeyM');await p.waitForTimeout(400);const map=await p.evaluate(()=>getComputedStyle(document.getElementById('coherence-map')).display);
 await p.locator('#coherence-map canvas').screenshot({path:path.join(__dirname,'out','coherence-map.png')});
 await p.keyboard.press('Escape');assert.equal(map,'flex');
 // Views for the eye.
 for(const [name,x,y,z,yaw,pitch] of [['edge',0,0,0,0,0],["school",80.5,8,-310,0,-.05],['bell',40,10,20,-2.3,.15],['hub',170,30,10,-.9,.05]]){
  await p.evaluate(([name,x,y,z,yaw,pitch])=>{if(name==='edge'){let t=0;while(FCCoherence.sd(90+t,40)<-14)t++;x=90+t-10;z=40;y=shSurfaceY(x,z)+6;yaw=-Math.PI/2;pitch=.1;}
   for(let cx=Math.floor(x/24)-3;cx<=Math.floor(x/24)+3;cx++)for(let cz=Math.floor(z/24)-3;cz<=Math.floor(z/24)+3;cz++)if(!State.chunkMap.has(cx+','+cz))shBuildChunk(cx+','+cz);
   Player.position.set(x,y,z);Player.yaw=yaw;Player.pitch=pitch;window.__cam=[x,y,z,x-Math.sin(yaw)*50,y+Math.sin(pitch)*50,z-Math.cos(yaw)*50];},[name,x,y,z,yaw,pitch]);
  await p.waitForTimeout(2500);await p.evaluate(()=>{const c=State.camera,a=__cam;c.position.set(a[0],a[1],a[2]);c.lookAt(a[3],a[4],a[5]);c.far=Math.max(c.far,3000);c.updateProjectionMatrix();State.renderer.render(State.scene,c);State.renderer.domElement.dataset.cohCapture='1';const s=document.createElement('style');s.id='capture-only';s.textContent='body *{visibility:hidden!important}canvas[data-coh-capture]{visibility:visible!important}';document.head.append(s)});await p.screenshot({path:path.join(__dirname,'out','coherence-'+name+'.png')});await p.evaluate(()=>document.getElementById('capture-only').remove());}
 assert.deepEqual(errors,[]);console.log('PASS coherence island');
}finally{await b.close();site.close()}})().catch(e=>{console.error(e);process.exitCode=1});
