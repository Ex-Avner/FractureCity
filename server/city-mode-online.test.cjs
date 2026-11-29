const {test}=require('node:test'),assert=require('node:assert/strict'),{createServer}=require('./server.cjs');
test('server protects structures, permits legacy doors and bounded art, and retains god editing',async()=>{
 const app=createServer({dbPath:':memory:',timers:false});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+app.server.address().port,a={};
 async function post(action,data={}){const r=await fetch(base+'/api/'+action,{method:'POST',headers:{'Content-Type':'application/json',...(a.cookie?{Cookie:a.cookie}:{}),...(a.token?{Authorization:'Bearer '+a.token}:{})},body:JSON.stringify(data)});if(r.headers.get('set-cookie'))a.cookie=r.headers.get('set-cookie').split(';')[0];return{status:r.status,data:await r.json()}}
 try{await post('account/register',{username:'city_artist',password:'a sufficiently long test password'});const j=await post('join',{map:'city'});a.token=j.data.token;const room=app.rooms.get(j.data.code),p=room.players.get(j.data.id);await post('ready',{ready:true});await post('start');room.phase='live';
 const snapshot=await fetch(base+'/api/city-structures',{headers:{Authorization:'Bearer '+a.token,Cookie:a.cookie}}).then(r=>r.json()),own=snapshot.owners.find(o=>o.author===p.accountId),x=own.plot.x+3,z=own.plot.z+3;
 const cells=[{x,y:1,z,id:142},{x,y:2,z,id:142}],doors=[{x,y:1,z,id:142,open:false}];
 assert.equal((await post('city-structures',{revision:0,cells,doors})).status,403);
 // Existing world data survives the rollout; simulate an older saved doorway.
 app.store.db.prepare('UPDATE city_structures SET cells=?,doors=? WHERE room=? AND author=?').run(JSON.stringify(cells),JSON.stringify(doors),room.code,p.accountId);Object.assign(p,{x:x+1,y:1,z});
 assert.equal((await post('city-structures',{door:[x,1,z].join(',')})).status,200);
 const o={id:'sculpture',kind:'box',p:[155,3,12],s:[.5,.5,.5],r:[0,0,0],color:'#abcdef',finish:'matte'};
 assert.equal((await post('city-art',{revision:0,objects:[{...o,p:[167,3,24]}]})).status,403);
 assert.equal((await post('city-art',{revision:0,objects:[o]})).status,200);
 assert.equal((await post('city-art',{revision:1,objects:[{...o,p:[167,3,24]}]})).status,403);
 assert.equal((await post('city-art',{revision:1,objects:[{...o,p:[x+1,3,z+1]}]})).status,200);
 // Private-city owner authorization comes from the server, never client flags.
 p.god=true;p.x=x+3;assert.equal((await post('city-structures',{revision:1,cells,doors})).status,200);
 p.god=false;assert.equal((await post('city-structures',{revision:2,cells:[],doors:[]})).status,403);
 }finally{app.close()}
});
