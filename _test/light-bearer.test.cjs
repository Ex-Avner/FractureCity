// The Light Bearer: Space alone (always the first choice) reaches the ending, and every path through clicking does too.
const {chromium}=require('playwright'),{serve,LAUNCH_ARGS}=require('./lib/harness'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const site=await serve(path.resolve(__dirname,'..')),b=await chromium.launch({channel:'chrome',args:LAUNCH_ARGS});try{
 for(const pickLast of [false,true]){
 const p=await b.newPage({viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(site.origin+'/apps/light-bearer/index.html');await p.waitForTimeout(800);
 await p.keyboard.press('Space');await p.waitForTimeout(300);let done=false,steps=0;
 for(;steps<220&&!done;steps++){
  if(pickLast)await p.evaluate(()=>{const c=State.choices||[];if(c.length)c[c.length-1].act();});else await p.keyboard.press('Space');
  await p.waitForTimeout(260);
  done=await p.evaluate(()=>State.done);
 }
 await p.screenshot({path:path.join(__dirname,'out','light-bearer-'+(pickLast?'last':'first')+'.png')});
 console.log(pickLast?'last choices':'first choices','steps',steps,'ended',done);assert.ok(done,'reaches an ending');
 assert.deepEqual(errors,[]);await p.close();}
 console.log('PASS light bearer');
}finally{await b.close();site.close()}})().catch(e=>{console.error(e);process.exitCode=1});
