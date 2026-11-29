/* Live residents inside the actual main-game engine. Arena combat remains separate. */
(function(){'use strict';
const code=new URLSearchParams(location.search).get('online');
if(!location.pathname.startsWith('/city/')||!code||! /^[A-F0-9]{10}$/.test(code))return;
window.FC_ONLINE_SEED='fc-online-makers-v1';
let session,room,ready=false,connected=false,closed=false,seq=0,busy=false,starting=false,abort,prior=0,lastChat='',lastSnapshot=0,reconnectPause=null,respawning=false,attempts=0,retry=null;
//  Residents' looks: sent once, fetched when the room's look counter changes.
let looks={},lookRev=-1,lookBusy=false,looksVersion=0;
let lastPose=null,lastPoseAt=0,poseRetryAt=0;const poseStats={sent:0,skipped:0,rtt:0};
async function fetchLooks(rev){if(lookBusy||!session)return;lookBusy=true;try{const res=await fetch('/api/city-looks',{headers:{Authorization:'Bearer '+session.token},signal:AbortSignal.timeout(8000)});if(res.ok){const out=await res.json();looks=out.looks||{};lookRev=out.rev;looksVersion++}}catch(e){}finally{lookBusy=false}}
async function sendLook(){if(!session||!window.FCWardrobe)return;try{await api('city-look',{look:FCWardrobe.current})}catch(e){}}
const peers=new Map(),panel=document.createElement('aside');panel.id='city-online';
const style=document.createElement('style');style.textContent='#city-online{position:fixed;right:12px;top:12px;z-index:99990;max-width:min(340px,94vw);padding:10px;background:#101b25ed;color:#e4decf;border:1px solid #668184;border-radius:9px;font:13px/1.5 system-ui}#city-online summary{cursor:pointer}#city-online button,#city-online input{font:inherit;padding:7px;background:#20333f;color:#fff;border:1px solid #73868b;border-radius:5px}#city-online form{display:flex;gap:5px}#city-online input{min-width:0;flex:1}#city-online p{margin:8px 0}#city-online-log{max-height:140px;overflow:auto;overflow-wrap:anywhere}';document.head.append(style);
panel.innerHTML='<details><summary id="city-online-status">Connecting to city…</summary><p id="city-online-note">Live residents, chat and shared artwork. Your furniture, sculptures, signs and murals save online. City structures stay intact. Furnish your studio or create on the garden art terrace. Existing buildings are preserved. NPCs and story progress remain local. PvP is opt-in outside Common Ground and the building yard. Your credits and items are kept on the server.</p><button id="city-online-plot">My studio</button> <button id="city-online-clear">Clear my furniture here</button> <button id="city-online-invite">Copy invite</button> <button id="city-online-profile">Profile</button> <button id="city-online-draft">Download art draft</button> <button id="city-online-building-draft" hidden>Download older building draft</button> <button id="city-online-leave">Leave</button><div id="city-online-log" aria-live="polite"></div><form><input maxlength="240" aria-label="Message to city" placeholder="Say something"><button>Send</button></form></details>';document.body.append(panel);
panel.querySelector('#city-online-building-draft').onclick=()=>FCStructures.exportLegacyDraft();
const status=panel.querySelector('summary'),note=panel.querySelector('p'),log=panel.querySelector('#city-online-log'),input=panel.querySelector('input');
function say(t){note.textContent=t}
//  Joining loads the room, the plot and the art: give it longer on a slow phone or network.
async function api(action,data={}){const res=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json',...(session?{Authorization:'Bearer '+session.token}:{})},body:JSON.stringify(data),signal:AbortSignal.timeout(action==='join'?25000:15000)});const out=await res.json();if(!res.ok)throw Object.assign(Error(out.error||'Connection failed'),{status:res.status});return out}
function me(){return room?.players.find(p=>p.id===session?.id)}
function freeze(){if(ready&&reconnectPause===null){reconnectPause=State.ui.paused;State.ui.paused=true;State.keys.clear()}}
function thaw(){if(reconnectPause!==null){State.ui.paused=reconnectPause;reconnectPause=null}}
function snapshot(data){lastSnapshot=performance.now();room=data;if(data.lookRev!==undefined&&data.lookRev!==lookRev)fetchLooks(data.lookRev);seq=Math.max(seq,me()?.seq||0);const label=(connected?'Online':'Reconnecting')+' · '+data.players.length+'/12 · '+(data.public?'Main Beta':data.code);if(status.textContent!==label)status.textContent=label;const text=JSON.stringify(data.chat);if(text!==lastChat){lastChat=text;log.replaceChildren();for(const m of data.chat){const row=document.createElement('p');row.textContent=m.name+': '+m.text;log.append(row)}log.scrollTop=log.scrollHeight}}
//  Art and building plots load after you arrive; a slow phone can time a load
//  out, so each is tried a few times before the error is shown.
async function again(job){for(let i=0;;i++){try{return await job()}catch(e){if(i>=3||e.status===401||e.status===403)throw e;say('Still loading the city… ('+e.message+')');await new Promise(r=>setTimeout(r,2000*(i+1)))}}}
//  A session the server let go (the phone slept, or the page was busy for minutes)
//  comes back once by itself; a second loss within two minutes, a removal or a
//  sign-in elsewhere that keeps winning stops at "Session ended".
let lastRejoin=-Infinity;
async function rejoin(){if(performance.now()-lastRejoin<120000||!FCAccounts.user)return false;lastRejoin=performance.now();status.textContent='Rejoining…';try{session=await api('join',{code});room=session.room;sessionStorage.setItem('fc-district-session',JSON.stringify({id:session.id,token:session.token,code}));seq=me()?.seq||0;const p=me();if(p){Player.position.set(p.x,(p.y??1)+Player.height,p.z);Player.velocity.set(0,0,0)}snapshot(room);sendLook();say('You were away a while. Back in the city.');stream();return true}catch(e){return false}}
async function stream(){let delay=500;while(!closed&&session){abort=new AbortController();try{const res=await fetch('/api/events',{headers:{Authorization:'Bearer '+session.token},signal:abort.signal});if(!res.ok)throw Object.assign(Error('Session ended'),{status:res.status});connected=true;lastSnapshot=performance.now();thaw();delay=500;const reader=res.body.getReader(),decoder=new TextDecoder();let buffer='';while(!closed){const {done,value}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});let cut;while((cut=buffer.indexOf('\n\n'))>=0){const event=buffer.slice(0,cut);buffer=buffer.slice(cut+2);if(event.startsWith('data: '))snapshot(JSON.parse(event.slice(6)))}}}catch(e){if(closed)return;if(e.status===401){if(await rejoin())return;closed=true;freeze();status.textContent='Session ended';say('Return to the lobby to sign in or rejoin.');return}}connected=false;freeze();status.textContent='Reconnecting · movement paused';await new Promise(r=>setTimeout(r,delay));delay=Math.min(5000,delay*2)}}
async function start(){if(starting||ready||retry||!FCAccounts.user||FCAccounts.recoveryPending)return;starting=true;let keep;try{session=await api('join',{code});keep=setInterval(()=>api('still-here').catch(()=>{}),10000);room=session.room;if(room.map!=='city'||room.phase!=='live'){location.replace('/?room='+code);return}sessionStorage.setItem('fc-district-session',JSON.stringify({id:session.id,token:session.token,code}));seq=me().seq||0;await OwnBlock.start();const p=me();Player.position.set(p.x,(p.y??1)+Player.height,p.z);Player.velocity.set(0,0,0);Player.yaw=p.yaw;Player.pitch=p.pitch;ready=true;shSetPeaceful(true);snapshot(room);sendLook();if(room.public)say('Main Beta: everyone with an account can be here. Common Ground has the listening booth and the theory library.'+(session.owner?' Owner: /remove @username or /allow @username in chat.':''));stream();const services={api,token:()=>session.token,user:()=>me().accountId,connected:()=>connected&&!closed,notice:say};await again(()=>FCCityBuild.start(services));await again(()=>FCStructures.start(services));}catch(e){
 //  A slow first load or a dropped request is retried a few times before giving up;
 //  only a real refusal (full, removed, signed out) stops at once.
 const final=e.status===401||e.status===403||e.status===404||e.status===409;attempts++;
 if(!ready&&!final&&attempts<6){status.textContent='Entering the city… (try '+(attempts+1)+')';say('The city is slow to answer. Trying again.');retry=setTimeout(()=>{retry=null;start()},Math.min(12000,1500*attempts))}
 else{status.textContent='Could not enter city';say(e.message+(final||ready?'':' Reload to try again.'))}
}finally{clearInterval(keep);starting=false}}
panel.querySelector('#city-online-invite').onclick=()=>navigator.clipboard.writeText(location.origin+(room?.public?'/?main=1':'/?room='+code)).then(()=>say('Invite copied. Friends join this same city through the lobby.')).catch(()=>say('Invite code: '+code));
panel.querySelector('#city-online-profile').onclick=()=>{document.exitPointerLock?.();FCAccounts.profile()};
panel.querySelector('#city-online-plot').onclick=()=>FCStructures.visit();
panel.querySelector('#city-online-clear').onclick=e=>CityArt.clearHere(e.currentTarget);
panel.querySelector('#city-online-draft').onclick=()=>FCCityBuild.exportDraft();
panel.querySelector('#city-online-leave').onclick=async()=>{if(FCStructures.busy){say('Wait for your structure to finish saving before leaving.');return}try{await FCCityBuild.flush()}catch(e){say(e.message+' Download your draft before leaving.');return}closed=true;abort?.abort();await api('leave').catch(()=>{});sessionStorage.removeItem('fc-district-session');location.href='/'};
panel.querySelector('details').ontoggle=e=>{if(e.target.open){document.exitPointerLock?.();State.keys.clear()}};
for(const type of ['keydown','keyup','mousedown','pointerdown'])panel.addEventListener(type,e=>{e.stopPropagation();State.keys.clear()});
input.onfocus=()=>{document.exitPointerLock?.();State.keys.clear()};panel.querySelector('form').onsubmit=async e=>{e.preventDefault();try{await api('chat',{text:input.value});input.value=''}catch(e){say(e.message)}};
setInterval(()=>{if(ready&&connected){FCCityBuild.refresh(room.artRevision).catch(e=>say(e.message));FCStructures.refresh(room.structureRevision).catch(e=>say(e.message))}},1000);
setInterval(()=>{if(connected&&performance.now()-lastSnapshot>5000){connected=false;freeze();abort?.abort();status.textContent='Reconnecting · movement paused'}},1000);
setInterval(async()=>{
 if(!ready||!connected||closed||busy||respawning||performance.now()<poseRetryAt)return;
 const pose={x:Player.position.x,y:Player.position.y-Player.height,z:Player.position.z,yaw:Player.yaw,pitch:Player.pitch},at=performance.now();
 const changed=!lastPose||['x','y','z'].some(k=>Math.abs(pose[k]-lastPose[k])>.005)||['yaw','pitch'].some(k=>Math.abs(pose[k]-lastPose[k])>.002);
 if(!changed&&at-lastPoseAt<1000){poseStats.skipped++;return;}
 busy=true;
 try{await api('city-pose',{seq:++seq,...pose});lastPose=pose;lastPoseAt=at;poseStats.sent++;poseStats.rtt=Math.round(performance.now()-at);}
 catch(e){poseRetryAt=performance.now()+1000;if(e.status===409&&me()){Player.position.set(me().x,(me().y??1)+Player.height,me().z);Player.velocity.set(0,0,0);lastPose=null;say('Position resynchronized with the server.');}else if(e.status===401){connected=false;freeze();abort?.abort();say('Session ended. Return to the lobby.')}else{say(e.message);if(!e.status){connected=false;freeze();abort?.abort()}}}
 finally{busy=false}
},100);
// Authorize the return before moving locally, so travel validation cannot snap us back.
const localRespawn=window.respawnPlayer;
window.respawnPlayer=async function(){
 if(respawning)return;
 if(!ready||!connected||closed){toast('Reconnect to the city, then return to Common Ground.','warn');return false}
 respawning=true;const button=document.getElementById('respawn-btn');if(button)button.disabled=true;
 try{
  while(busy)await new Promise(r=>setTimeout(r,25));
  const result=await api('city-respawn');seq=Math.max(seq,result.respawn.seq);
  const value=localRespawn.apply(this,arguments),p=result.respawn;
  Player.position.set(p.x,p.y+Player.height,p.z);Player.yaw=p.yaw;Player.pitch=p.pitch;Player.velocity.set(0,0,0);
  Respawn.lastPoint={x:p.x,y:p.y,z:p.z};if(me())Object.assign(me(),p);return value;
 }catch(e){toast('Could not return yet: '+e.message+' Try again.','warn');return false}
 finally{respawning=false;if(button)button.disabled=false}
};
function dispose(p){p.group.removeFromParent();FCResident.dispose(p.char)}
const peerTarget=new THREE.Vector3();
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-prior)/1000||.016);prior=now;if(!ready||!room)return;const ids=new Set();for(const p of room.players){if(p.id===session.id)continue;ids.add(p.id);let f=peers.get(p.id);const look=looks[p.id],signature=p.name+'|'+p.color+'|'+looksVersion;if(f&&f.signature!==signature){dispose(f);peers.delete(p.id);f=null}if(!f){const char=shBuildFigure(look?{...look,handle:p.name,prop:'none',auraChance:0}:{...(window.FCWardrobe?FCWardrobe.DEFAULT_LOOK:{}),coat:p.color,handle:p.name,prop:'none',auraChance:0},'online-'+p.accountId),group=new THREE.Group();group.add(char.group);char.baseY=0;group.position.set(p.x,p.y??1,p.z);State.scene.add(group);char.group.rotation.y=p.yaw+Math.PI;f={char,group,signature};peers.set(p.id,f)}if(f.group.parent!==State.scene)State.scene.add(f.group);const to=peerTarget.set(p.x,p.y??1,p.z);if(f.group.position.distanceTo(to)>12)f.group.position.copy(to);else f.group.position.lerp(to,1-Math.exp(-dt*12));const turn=Math.atan2(Math.sin(p.yaw+Math.PI-f.char.group.rotation.y),Math.cos(p.yaw+Math.PI-f.char.group.rotation.y));f.char.group.rotation.y+=turn*(1-Math.exp(-dt*16));const d=f.group.position.distanceTo(Player.position);f.group.visible=connected&&p.connected&&d<120&&p.hp>0;if(f.group.visible){shAnimateCharacter(f.char,dt,p.moving,now/1000);shUpdateNameplate(f.char,d)}}for(const [id,f]of peers)if(!ids.has(id)){dispose(f);peers.delete(id)}}requestAnimationFrame(frame);
// A shared room must not load a local save over server-owned artwork.
for(const name of ['shSlotNew','shSlotRestore']){const original=window[name];window[name]=async function(){if(ready){say('Leave this online city before opening a different save.');return false}return original.apply(this,arguments)}}
window.addEventListener('pagehide',()=>{closed=true;abort?.abort()});
window.addEventListener('fc-account-ready',start);FCAccounts.ready.then(()=>{if(FCAccounts.user)start();else{status.textContent='Sign in to join the city';FCAccounts.login()}});
window.FCCityOnline={sendLook,poseStats,request:api,async read(action){const res=await fetch('/api/'+action,{headers:{Authorization:'Bearer '+session.token},signal:AbortSignal.timeout(15000)});const out=await res.json();if(!res.ok)throw Object.assign(Error(out.error),{status:res.status});return out;},get canGod(){return !!session?.canGod},async setGod(on,home=false){if(!connected)throw Error('Reconnect before changing god mode.');const out=await api('god-mode',{on,home});snapshot(out.room);if(!on||home){const p=me();Player.position.set(p.x,p.y+Player.height,p.z);Player.velocity.set(0,0,0);}lastPose=null;return out.on;},get looks(){return looks},get ready(){return ready},get connected(){return connected},get room(){return room},get peers(){return peers},get self(){return me()}};
})();
