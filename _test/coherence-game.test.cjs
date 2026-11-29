// Coherence: menu to play, the player runs and jumps, pause/resume, steady speed regardless of screen refresh.
const {chromium}=require('playwright'),{serve,LAUNCH_ARGS}=require('./lib/harness'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const site=await serve(path.resolve(__dirname,'..')),b=await chromium.launch({channel:'chrome',args:LAUNCH_ARGS});try{
 const p=await b.newPage({viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(site.origin+'/apps/coherence-game/index.html');await p.waitForTimeout(1200);
 await p.evaluate(()=>document.getElementById('btn-enter').click());await p.waitForTimeout(400);
 await p.evaluate(()=>document.getElementById('btn-begin').click());
 // Prelude / intro screens: advance until play.
 for(let i=0;i<40;i++){const ph=await p.evaluate(()=>phase);if(ph==='playing')break;await p.keyboard.press('Enter');await p.keyboard.press('Space');await p.waitForTimeout(400);}
 const ph=await p.evaluate(()=>phase);console.log('phase',ph);assert.equal(ph,'playing','reaches play');
 const x0=await p.evaluate(()=>PL.x);await p.keyboard.down('KeyD');for(let i=0;i<6;i++){await p.keyboard.press('KeyW');await p.waitForTimeout(300);}await p.keyboard.up('KeyD');
 const x1=await p.evaluate(()=>PL.x);console.log('moved',Math.round(x1-x0));assert.ok(x1-x0>40,'the player runs');
 // 120 Hz: twice the frames must not mean twice the game steps. Count logic ticks per second.
 const ticks=async hz=>p.evaluate(async hz=>{const real=window.requestAnimationFrame;if(hz===120)window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),1000/120);
   const orig=window.tickShake;let n=0;window.tickShake=function(){n++;return orig.apply(this,arguments);};await new Promise(r=>setTimeout(r,1000));window.tickShake=orig;window.requestAnimationFrame=real;return n;},hz);
 const t60=await ticks(60),t120=await ticks(120);console.log('logic steps per second: 60 Hz',t60,'120 Hz',t120);
 assert.ok(t120<=Math.max(t60*1.5,66),'no double speed on fast screens: at most sixty steps a second');
 await p.keyboard.press('Escape');await p.waitForTimeout(300);const paused=await p.evaluate(()=>phase);console.log('after Esc',paused);assert.equal(paused,'paused');
 await p.evaluate(()=>document.getElementById('btn-resume').click());await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>phase),'playing');
 await p.screenshot({path:path.join(__dirname,'out','coherence-game.png')});
 assert.deepEqual(errors,[]);console.log('PASS coherence game');
}finally{await b.close();site.close()}})().catch(e=>{console.error(e);process.exitCode=1});
