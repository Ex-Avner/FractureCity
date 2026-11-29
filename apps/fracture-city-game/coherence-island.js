/* Coherence Island · 0.114
   The bounded map of the single-player build, Fracture City: Coherence.

   One island about 1.3 km from north to south. Common Ground is the hub.
     North   Mount Oredor, the ascent that gives Sight.
     Core    The Church of Omnism, with a new bell tower beside it (Hearing).
     South   The Schools: four wings round a courtyard and a clock tower (Rewind).
   The edge is the Fracture: the city shears apart, then a wall of riven stone
   and a curtain of light. Nothing exists beyond it.

   On only with ?coherence, localStorage fc-build=coherence, or
   window.FC_BUILD='coherence' (the Steam shell sets this). Never online.
   The shape is fixed, not seeded: every player gets the same island.
   Shift+M opens the island map. */
(function(){'use strict';
if(typeof THREE==='undefined'||typeof State==='undefined'||typeof Chunk==='undefined'||typeof shDefBlock!=='function')return;
const Q=new URLSearchParams(location.search);
let stored=false;try{stored=localStorage.getItem('fc-build')==='coherence';}catch{}
const ON=!Q.has('online')&&(Q.has('coherence')||stored||window.FC_BUILD==='coherence');
const I=window.FCCoherence={version:'0.114.0',on:ON};
if(!ON)return;

// ─── Shape ───────────────────────────────────────────────────────────────
//  A signed distance field: negative inside, positive outside, in metres.
const CORE={x:100,z:10,r:310},SOUTH={x:80,z:-385,r:150};
const NORTH={x0:-190,x1:190,z0:250,z1:765,round:70};
const RIM=16,WALL=3,CURTAIN=3.5,C0={x:90,z:40};
function hash2(x,z){let h=Math.imul(x|0,374761393)^Math.imul(z|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}
const hash3=(x,y,z)=>hash2(x*31+y*977,z*17-y*131);
function vnoise(x,z){const xi=Math.floor(x),zi=Math.floor(z),fx=x-xi,fz=z-zi,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
 const a=hash2(xi,zi),b=hash2(xi+1,zi),c=hash2(xi,zi+1),d=hash2(xi+1,zi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
function sdBox(x,z,B){const cx=(B.x0+B.x1)/2,cz=(B.z0+B.z1)/2,hx=(B.x1-B.x0)/2-B.round,hz=(B.z1-B.z0)/2-B.round;
 const qx=Math.abs(x-cx)-hx,qz=Math.abs(z-cz)-hz;return Math.hypot(Math.max(qx,0),Math.max(qz,0))+Math.min(Math.max(qx,qz),0)-B.round;}
const coreSd=(x,z)=>Math.hypot(x-CORE.x,z-CORE.z)-CORE.r;
function sd(x,z){
 const s=smin(smin(coreSd(x,z),sdBox(x,z,NORTH),90),Math.hypot(x-SOUTH.x,z-SOUTH.z)-SOUTH.r,80);
 return s+(vnoise(x/70+11,z/70-3)-.5)*26+(vnoise(x/21-7,z/21+5)-.5)*9;
}
const vein=(x,y,z)=>Math.abs(vnoise(x/6+y/11,z/6-y/9)-.5)<.035;

// ─── Blocks 210-219 ──────────────────────────────────────────────────────
const BK={};
[['riven','riven stone',0x1b1a24,false,.18,1],['fissure','fissure light',0x9ad8ff,true,.03,1],['shard','fracture shard',0x3a3650,false,.1,1],
 ['bronze','bell bronze',0x9a6a34,false,.08,0],['stone','school stone',0xcfc4ad,false,.12,0],['slate','school slate',0x50555f,false,.1,0],
 ['clock','clock face',0xfff0c8,true,.02,0],['lamp','promenade lamp',0xffd59a,true,.02,0],['lawn','school lawn',0x5d7a44,false,.22,0],['pave','school paving',0xa59f92,false,.1,0]
].forEach(([k,name,color,emit,grain,fixed],i)=>{
 BK[k]=shDefBlock(210+i,{name,solid:true,emit,color,grain});
 try{MATERIALS[BK[k]]={label:name.replace(/\b\w/g,c=>c.toUpperCase()),cls:emit?'signal':'stone',hardness:fixed?Infinity:1.6,drop:BK[k],yield:fixed?0:1,value:2,
  desc:fixed?'Part of the Fracture. It does not break.':'Built for the island.'};}catch{}
});
const AIR=typeof B_AIR==='number'?B_AIR:0,GLASS=typeof B_GLASS==='number'?B_GLASS:9,LIT=typeof B_WIN_LIT==='number'?B_WIN_LIT:4,DARK=typeof B_WIN_DARK==='number'?B_WIN_DARK:5,SOIL=typeof B_SOIL==='number'?B_SOIL:13;

// ─── Chunk classes ───────────────────────────────────────────────────────
const CH=new Map();
function info(cx,cz){const k=cx+','+cz;let r=CH.get(k);if(r)return r;
 const a=new Float32Array(VOX_W*VOX_W);let mn=Infinity,mx=-Infinity;
 for(let lz=0;lz<VOX_W;lz++)for(let lx=0;lx<VOX_W;lx++){const v=sd(cx*VOX_W+lx+.5,cz*VOX_W+lz+.5);a[lz*VOX_W+lx]=v;if(v<mn)mn=v;if(v>mx)mx=v;}
 r={min:mn,max:mx,sd:a};if(CH.size>6000)CH.clear();CH.set(k,r);return r;}
const outside=(cx,cz)=>info(cx,cz).min>=WALL;
function schoolChunk(cx,cz){const x=cx*VOX_W+12,z=cz*VOX_W+12;return Math.hypot(x-SOUTH.x,z-SOUTH.z)<SOUTH.r+30&&coreSd(x,z)>0;}
const BELL={key:'2,1',x0:50,x1:70,z0:26,z1:46,tx:57,tz:33,w:6};

const base=window.Wilds?.districts?.SCRUB||{};
const FRACTURE={...base,name:'THE FRACTURE',biome:'fracture',bgColor:0x0a0912,accentColor:0x9ad8ff,description:'THE FRACTURE · Where the city stops agreeing with itself.'};
const SCHOOLS={...base,name:'THE SCHOOLS',biome:'schools',bgColor:0x8a8676,accentColor:0x8fe3ff,description:'THE SCHOOLS · Clocks, corridors, and the same lesson every hour.'};
const prevDistrict=window.districtForChunk;
window.districtForChunk=function(cx,cz){if(outside(cx,cz))return FRACTURE;if(schoolChunk(cx,cz))return SCHOOLS;return prevDistrict(cx,cz);};
try{MAP_TINT['THE FRACTURE']='#06050c';MAP_TINT['THE SCHOOLS']='#55624c';}catch{}

function flags(c,name){c._wild=name;c._coherence=name;c.__cityFitted=1;c._parked=true;c._eased=true;c._wildEased=true;c._wildLooted=true;c.landmark=c.landmark||'coherence-'+name;}
const where=o=>{const p=o?.position||o?.mesh?.position||o;return p&&typeof p.x==='number'&&typeof p.z==='number'?p:null;};
// Remove generated things that now stand in empty air or inside a new build.
function prune(c,test){
 for(const name of['parkedCars','terminals','lights','steamVents']){const arr=c[name];if(!Array.isArray(arr))continue;
  c[name]=arr.filter(o=>{const p=where(o);if(!p||!test(p.x,p.z))return true;try{o.mesh?.parent?.remove(o.mesh);o.parent?.remove?.(o);}catch{}return false;});}
 c.collisionAABBs=c.collisionAABBs.filter(b=>!(b&&typeof b.minX==='number'&&test((b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2)));
 for(const ch of[...c.group.children]){if(ch.isInstancedMesh||ch.userData?.keep)continue;if(test(ch.position.x,ch.position.z))c.group.remove(ch);}
}

// ─── Generation ──────────────────────────────────────────────────────────
const generate=Chunk.prototype.generate;
Chunk.prototype.generate=function(){
 const inf=info(this.cx,this.cz);
 if(inf.min>=WALL){flags(this,'fracture');return;}
 if(schoolChunk(this.cx,this.cz)){flags(this,'schools');try{campus(this);}catch(e){console.warn('[coherence] campus',e);}}
 else{generate.apply(this,arguments);if(this.key===BELL.key){try{belltower(this);}catch(e){console.warn('[coherence] bell tower',e);}}}
 if(inf.max>=-RIM){try{fracture(this,inf);}catch(e){console.warn('[coherence] fracture',e);}}
};
// Edits load after generation. The edge is enforced again so nothing builds past it.
const applyEdits=Chunk.prototype.applyEdits;
Chunk.prototype.applyEdits=function(){const r=applyEdits.apply(this,arguments);const inf=info(this.cx,this.cz);if(inf.max>=0)try{seal(this,inf);}catch{}return r;};

function wallTop(x,z){return Math.min(VOX_H-1,Math.floor(24+vnoise(x/9,z/9)*22+vnoise(x/31+4,z/31)*14));}
function seal(c,inf){
 for(let lz=0;lz<VOX_W;lz++)for(let lx=0;lx<VOX_W;lx++){const s=inf.sd[lz*VOX_W+lx];if(s<0)continue;const x=c.originX+lx,z=c.originZ+lz;
  if(s>=WALL){for(let y=0;y<VOX_H;y++)c.vSet(lx,y,lz,AIR);continue;}
  const h=wallTop(x,z);for(let y=0;y<VOX_H;y++)c.vSet(lx,y,lz,y<h?(vein(x,y,z)?BK.fissure:BK.riven):AIR);}
}
function fracture(c,inf){
 seal(c,inf);
 for(let lz=0;lz<VOX_W;lz++)for(let lx=0;lx<VOX_W;lx++){const s=inf.sd[lz*VOX_W+lx];if(s<-RIM||s>=0)continue;
  const x=c.originX+lx,z=c.originZ+lz,t=(s+RIM)/RIM;
  // The city shears: the nearer the wall, the less of each building survives.
  for(let y=2;y<VOX_H;y++)if(c.vGet(lx,y,lz)!==AIR&&hash3(x,y,z)<t*t*.95)c.vSet(lx,y,lz,AIR);
  if(t>.8)for(let y=2;y<VOX_H;y++)c.vSet(lx,y,lz,AIR);
  const g=c.vGet(lx,1,lz)!==AIR?1:0;
  if(vein(x,g,z)&&t>.25||hash2(x*3,z*5)<t*.18)c.vSet(lx,g,lz,BK.fissure);else if(t>.45&&hash2(x,z)<.6)c.vSet(lx,g,lz,BK.riven);
  if(t>.35&&t<.8&&hash2(x*7+1,z*7-3)<.05*t){const y0=6+Math.floor(hash2(x,z*3)*30),n=1+Math.floor(hash2(z,x)*3);for(let y=y0;y<y0+n;y++)c.vSet(lx,y,lz,BK.shard);}
 }
 prune(c,(x,z)=>sd(x,z)>=-RIM*.8);
}

// The Schools. Four wings round a courtyard, a clock tower in the middle,
// a promenade north to the city. Corridors repeat on purpose.
const WINGS=[{x0:48,x1:112,z0:-365,z1:-353,axis:'x',yard:'lo'},{x0:48,x1:112,z0:-417,z1:-405,axis:'x',yard:'hi'},
 {x0:48,x1:60,z0:-405,z1:-365,axis:'z',yard:'hi'},{x0:100,x1:112,z0:-405,z1:-365,axis:'z',yard:'lo'}];
const TOWER={x0:76,x1:84,z0:-389,z1:-381,top:62};
const GATE={x0:76,x1:84};
const PROM={x0:77,x1:84,z0:-353,z1:-280};
function wingBlock(W,x,y,z){
 const along=W.axis==='x',u=along?x-W.x0:z-W.z0,len=along?W.x1-W.x0:W.z1-W.z0;
 const across=along?z-W.z0:x-W.x0,depth=along?W.z1-W.z0:W.x1-W.x0,a=W.yard==='lo'?across:depth-1-across;
 if(W===WINGS[0]&&x>=GATE.x0&&x<GATE.x1&&y>=2&&y<=7)return AIR;
 if(y<=1)return y===0?SOIL:BK.pave;
 if(y>=17)return(a===0||a===depth-1||u===0||u===len-1)&&y===17&&(u+a)%2===0?BK.slate:AIR;
 if(y===16)return BK.slate;
 if(y===8)return BK.slate;
 const outer=a===0||a===depth-1||u===0||u===len-1;
 if(y>=9){if(outer&&(a===0||a===depth-1)&&u%4>0&&u%4<3&&y>=10&&y<=13)return hash2(u,y+a)<.55?LIT:DARK;return BK.stone;}
 if(outer){
  if(a===0&&u%16>=7&&u%16<=8&&y<=4)return AIR;
  if((a===0||a===depth-1)&&u%4>0&&u%4<3&&y>=3&&y<=5&&u>1&&u<len-2)return GLASS;
  return y===2||y===7?BK.slate:BK.stone;
 }
 if(a<=3)return AIR;
 if(a===4)return u%8>=3&&u%8<=4&&y<=4?AIR:BK.stone;
 if(u%8===0)return BK.stone;
 return AIR;
}
function towerBlock(x,y,z){
 const T=TOWER,lx=x-T.x0,lz=z-T.z0,edge=lx===0||lz===0||lx===7||lz===7;
 if(y<=1)return y===0?SOIL:BK.slate;
 if(y<=55){
  if(lz===7&&lx>=3&&lx<=4&&y<=4)return AIR;
  if(y>=46&&y<=51&&edge){const f=lx===0||lx===7?lz:lx;if(f>=2&&f<=5)return y>=47&&y<=50?BK.clock:BK.bronze;}
  if((lx===0||lx===7)&&(lz===0||lz===7))return BK.slate;
  return y%9===0?BK.slate:BK.stone;
 }
 const inset=y<=57?1:y<=59?2:y<=61?3:-1;
 if(inset<0)return y===62&&lx>=3&&lx<=4&&lz>=3&&lz<=4?BK.lamp:AIR;
 return lx>=inset&&lx<=7-inset&&lz>=inset&&lz<=7-inset?(y%2?BK.bronze:BK.slate):AIR;
}
function campus(c){
 for(let lz=0;lz<VOX_W;lz++)for(let lx=0;lx<VOX_W;lx++){
  const x=c.originX+lx,z=c.originZ+lz;
  const W=WINGS.find(w=>x>=w.x0&&x<w.x1&&z>=w.z0&&z<w.z1);
  if(W){for(let y=0;y<=17;y++){const id=wingBlock(W,x,y,z);if(id!==AIR)c.vSet(lx,y,lz,id);}continue;}
  if(x>=TOWER.x0&&x<TOWER.x1&&z>=TOWER.z0&&z<TOWER.z1){for(let y=0;y<=TOWER.top;y++){const id=towerBlock(x,y,z);if(id!==AIR)c.vSet(lx,y,lz,id);}continue;}
  const yard=x>=60&&x<100&&z>=-405&&z<-365,prom=x>=PROM.x0&&x<PROM.x1&&z>=PROM.z0&&z<PROM.z1;
  const path=yard&&(Math.abs(x+.5-80)<3.5||Math.abs(z+.5+385)<3.5||Math.abs(x-60)<3||Math.abs(x-99)<3||Math.abs(z+405)<3||Math.abs(z+366)<3);
  c.vSet(lx,0,lz,SOIL);c.vSet(lx,1,lz,prom||path?BK.pave:BK.lawn);
  // Lamps along the promenade, every eight metres, both sides.
  if((x===PROM.x0-1||x===PROM.x1)&&z>=PROM.z0&&z<PROM.z1&&((z%8)+8)%8===0){for(let y=2;y<=4;y++)c.vSet(lx,y,lz,BK.slate);c.vSet(lx,5,lz,BK.lamp);}
  // Hedges round the lawns, broken where the paths cross.
  if(yard&&!path&&(x===63||x===96||z===-402||z===-369))c.vSet(lx,2,lz,typeof B_LEAF==='number'?B_LEAF:BK.lawn);
 }
}
// The Church's bell tower, in the plaza west of the octagon.
function belltower(c){
 const B=BELL;prune(c,(x,z)=>x>=B.x0-1&&x<B.x1+1&&z>=B.z0-1&&z<B.z1+1);
 for(let lz=0;lz<VOX_W;lz++)for(let lx=0;lx<VOX_W;lx++){
  const x=c.originX+lx,z=c.originZ+lz;if(x<B.x0||x>=B.x1||z<B.z0||z>=B.z1)continue;
  for(let y=0;y<VOX_H;y++)c.vSet(lx,y,lz,AIR);
  const tx=x-B.tx,tz=z-B.tz,inT=tx>=0&&tx<B.w&&tz>=0&&tz<B.w,ring=Math.max(Math.abs(x+.5-60),Math.abs(z+.5-36));
  c.vSet(lx,0,lz,SOIL);c.vSet(lx,1,lz,ring>9?BK.slate:BK.pave);
  if(!inT)continue;
  const edge=tx===0||tz===0||tx===B.w-1||tz===B.w-1,corner=(tx===0||tx===B.w-1)&&(tz===0||tz===B.w-1),mid=tx>=2&&tx<=3&&tz>=2&&tz<=3;
  for(let y=2;y<=62;y++){let id=AIR;
   if(y<=41){id=tx===B.w-1&&tz>=2&&tz<=3&&y<=4?AIR:(y%8===0||corner?BK.bronze:BK.stone);}
   else if(y===42||y===51)id=BK.bronze;
   else if(y<=50){if(corner)id=BK.stone;else if(y===49&&mid)id=BK.bronze;else if(y>=45&&y<=47&&mid)id=BK.bronze;else if(y===44&&!edge)id=BK.bronze;}
   else if(y<=55){const k=y-51;id=tx>=k&&tx<=B.w-1-k&&tz>=k&&tz<=B.w-1-k?BK.stone:AIR;}
   else if(y<=61)id=mid?BK.bronze:AIR;
   else id=mid?BK.lamp:AIR;
   if(id!==AIR)c.vSet(lx,y,lz,id);}
 }
}

// ─── Seen from anywhere ──────────────────────────────────────────────────
//  Chunks stream about 100 m round the player, so far landmarks need stand-ins.
const SITES=[
 {id:'hub',name:'Common Ground',sub:'The hub',x:178.5,z:36,color:0xc9e7d6,map:'#c9e7d6'},
 {id:'oredor',name:'Mount Oredor',sub:'Sight',x:.5,z:303,color:0xf0bf62,map:'#f0bf62',beam:false},
 {id:'church',side:'left',name:'The Bell Tower',sub:'Hearing · Church of Omnism',x:60,z:36,top:62,w:6,color:0xffc070,map:'#ffc070',keys:['2,1']},
 {id:'schools',name:'The Schools',sub:'Rewind',x:80,z:-385,top:62,w:8,color:0x8fe3ff,map:'#8fe3ff',keys:['3,-17','3,-16']},
 {id:'jail',side:'left',drop:22,name:'Custody House',sub:'Where getting caught takes you',x:47,z:-24,color:0xb0b4c0,map:'#9aa0ad',beam:false},
];
I.sites=SITES;
let built=false,ring=null,curtain=null,proxies=[],beams=[];
function outline(){
 if(ring)return ring;const N=720,out=[];
 for(let i=0;i<N;i++){const a=i/N*Math.PI*2,dx=Math.cos(a),dz=Math.sin(a);let last=0;
  for(let t=0;t<1300;t+=6)if(sd(C0.x+dx*t,C0.z+dz*t)<CURTAIN)last=t;
  let lo=last,hi=last+6;for(let k=0;k<10;k++){const m=(lo+hi)/2;if(sd(C0.x+dx*m,C0.z+dz*m)<CURTAIN)lo=m;else hi=m;}
  out.push({x:C0.x+dx*lo,z:C0.z+dz*lo});}
 return ring=out;
}
const VS=`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS=`uniform float uTime;varying vec2 vU;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){float u=vU.x,y=vU.y;
 float w=sin(u*.031+sin(y*.045+u*.011)*2.6+uTime*.04);float crack=smoothstep(.06,.0,abs(w))*(.55+.45*h(floor(vec2(u*.2,y*.1))));
 float w2=sin(u*.13-y*.07+sin(u*.02)*4.);crack+=smoothstep(.03,.0,abs(w2))*.5*step(.5,h(floor(vec2(u*.05,y*.03))));
 float fade=1.-smoothstep(.15,1.,y/140.);float base=.75*fade;
 vec3 col=mix(vec3(.035,.03,.06),vec3(.55,.85,1.),clamp(crack,0.,1.));col+=vec3(.15,.25,.4)*exp(-y*.06);
 gl_FragColor=vec4(col,clamp(base+crack*fade,0.,1.));}`;
function build(){
 if(built||!State.scene)return;built=true;
 const pts=outline(),H=140,pos=[],uv=[],idx=[];let len=0;
 for(let i=0;i<=pts.length;i++){const p=pts[i%pts.length],q=pts[(i+pts.length-1)%pts.length];if(i)len+=Math.hypot(p.x-q.x,p.z-q.z);
  pos.push(p.x,-2,p.z,p.x,H,p.z);uv.push(len,0,len,H);if(i){const b=i*2;idx.push(b-2,b-1,b,b-1,b+1,b);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 curtain=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{uTime:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}));
 curtain.name='coherence-fracture-curtain';curtain.frustumCulled=false;curtain.renderOrder=-1;
 curtain.onBeforeRender=()=>{curtain.material.uniforms.uTime.value=performance.now()/1000;};
 State.scene.add(curtain);
 for(const s of SITES){
  if(s.top){const m=new THREE.Group();m.name='coherence-proxy-'+s.id;
   const body=new THREE.Mesh(new THREE.BoxGeometry(s.w,s.top-2,s.w),new THREE.MeshLambertMaterial({color:s.id==='church'?0xc9bfa8:0xcfc4ad}));body.position.set(s.x,2+(s.top-2)/2,s.z);m.add(body);
   const glow=new THREE.Mesh(new THREE.BoxGeometry(s.w+.1,3,s.w+.1),new THREE.MeshBasicMaterial({color:s.color}));glow.position.set(s.x,s.id==='church'?46:49,s.z);m.add(glow);
   State.scene.add(m);proxies.push({s,m});}
  if(s.top&&s.beam!==false){const b=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,260,10,1,true),new THREE.MeshBasicMaterial({color:s.color,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
   b.position.set(s.x,s.top+130,s.z);b.name='coherence-beam-'+s.id;State.scene.add(b);beams.push(b);}
 }
}

// ─── Staying on the island ───────────────────────────────────────────────
let warned=0,greeted=false;
function home(x,z){const dx=C0.x-x,dz=C0.z-z,d=Math.hypot(dx,dz)||1;for(let t=0;t<d;t+=2){const px=x+dx/d*t,pz=z+dz/d*t;if(sd(px,pz)<-RIM-4)return{x:px,z:pz};}return{x:C0.x,z:C0.z};}
function tick(){
 if(!State.scene||!State.citySeed||!State.chunkMap?.size)return;
 build();
 for(const{s,m}of proxies)m.visible=!s.keys.every(k=>State.chunkMap.has(k));
 if(!greeted){greeted=true;toast('Coherence: the island. Shift+M opens the map.','info');}
 if(window.FCWorldStudio?.god||window.FCWorldStudio?.flying||State.ui?.inCar)return;
 const p=Player.position,s=sd(p.x,p.z);
 if(s>=WALL-.5||p.y<-30){const h=home(p.x,p.z),y=typeof shSurfaceY==='function'?shSurfaceY(h.x,h.z):2;
  Player.position.set(h.x,y+Player.height+.2,h.z);Player.velocity?.set?.(0,0,0);
  if(performance.now()-warned>4000){warned=performance.now();toast('The city does not go further.','warn');}}
}
setInterval(()=>{try{tick();}catch(e){if(!tick.w){tick.w=1;console.warn('[coherence]',e);}}},120);

// ─── The island map (Shift+M) ────────────────────────────────────────────
let panel=null,cv=null,open=false,timer=0;
function ensurePanel(){if(panel)return;panel=document.createElement('div');panel.id='coherence-map';
 panel.style.cssText='position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(5,4,10,.72);z-index:9000;font-family:Georgia,serif;color:#e8e2d4';
 panel.innerHTML='<div style="text-align:center"><div style="letter-spacing:.3em;font-size:13px;opacity:.8;margin-bottom:8px">FRACTURE CITY · COHERENCE</div><canvas width="640" height="760" style="max-height:82vh;max-width:92vw"></canvas><div style="font-size:12px;opacity:.6;margin-top:6px">Shift+M or Esc to close</div></div>';
 document.body.appendChild(panel);cv=panel.querySelector('canvas');}
function drawMap(){
 if(!cv)return;const g=cv.getContext('2d'),W=cv.width,H=cv.height,pts=outline();
 let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;for(const p of pts){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);}
 const pad=40,sc=Math.min((W-pad*2)/(x1-x0),(H-pad*2)/(z1-z0));
 // North (+z) is up on the page, so screen y runs against world z.
 const X=x=>W/2+(x-(x0+x1)/2)*sc,Y=z=>H/2-(z-(z0+z1)/2)*sc;
 g.clearRect(0,0,W,H);g.fillStyle='#0b0a12';g.fillRect(0,0,W,H);
 g.beginPath();pts.forEach((p,i)=>i?g.lineTo(X(p.x),Y(p.z)):g.moveTo(X(p.x),Y(p.z)));g.closePath();
 g.fillStyle='#24212c';g.fill();g.lineWidth=3;g.strokeStyle='#9ad8ff';g.shadowColor='#9ad8ff';g.shadowBlur=12;g.stroke();g.shadowBlur=0;
 g.fillStyle='rgba(240,191,98,.12)';g.fillRect(X(-144),Y(720),288*sc,432*sc);
 g.fillStyle='rgba(143,227,255,.10)';g.fillRect(X(48),Y(-353),64*sc,64*sc);
 const hub=SITES[0];g.strokeStyle='rgba(232,226,212,.28)';g.lineWidth=2;g.setLineDash([5,6]);
 for(const s of SITES.slice(1,4)){g.beginPath();g.moveTo(X(hub.x),Y(hub.z));g.lineTo(X(s.x),Y(s.z));g.stroke();}g.setLineDash([]);
 for(const s of SITES){const sx=X(s.x),sy=Y(s.z);g.fillStyle=s.map;g.beginPath();
  if(s.id==='hub'){g.arc(sx,sy,9,0,Math.PI*2);}else{g.moveTo(sx,sy-9);g.lineTo(sx+8,sy);g.lineTo(sx,sy+9);g.lineTo(sx-8,sy);g.closePath();}g.fill();
  const L=s.side==='left',tx=L?sx-14:sx+14,ty=sy+(s.drop||0);g.font='bold 15px Georgia';g.textAlign=L?'right':'left';g.fillText(s.name,tx,ty+1);g.font='italic 12px Georgia';g.fillStyle='rgba(232,226,212,.7)';g.fillText(s.sub,tx,ty+16);}
 g.font='italic 13px Georgia';g.fillStyle='#9ad8ff';g.textAlign='center';g.fillText('The Fracture',X(x1)-60,Y(z0)+18);
 const p=Player.position,yaw=Player.yaw||0,px=X(p.x),py=Y(p.z),fx=-Math.sin(yaw),fz=-Math.cos(yaw);
 g.save();g.translate(px,py);g.rotate(Math.atan2(fx,fz));g.fillStyle='#fff';g.beginPath();g.moveTo(0,-11);g.lineTo(7,8);g.lineTo(0,4);g.lineTo(-7,8);g.closePath();g.fill();g.restore();
 g.textAlign='left';g.font='12px Georgia';g.fillStyle='rgba(232,226,212,.55)';g.fillText('N ↑   '+Math.round((z1-z0))+' m north to south',16,H-16);
}
function setMap(v){ensurePanel();open=v;panel.style.display=v?'flex':'none';clearInterval(timer);if(v){drawMap();timer=setInterval(drawMap,250);}}
document.addEventListener('keydown',e=>{
 if(e.code==='KeyM'&&e.shiftKey&&!e.repeat&&!e.ctrlKey&&!e.metaKey){e.preventDefault();setMap(!open);}
 else if(open&&e.code==='Escape')setMap(false);
},true);

I.sd=sd;I.outline=outline;I.toggleMap=()=>setMap(!open);
I.debug={info,schoolChunk,outside,BLOCKS:BK,
 goto(x,z){const y=typeof shSurfaceY==='function'?shSurfaceY(x,z):2;Player.position.set(x,y+Player.height+.2,z);Player.velocity?.set?.(0,0,0);},
 stats(){const pts=outline();let a=0;for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];a+=p.x*q.z-q.x*p.z;}return{area:Math.round(Math.abs(a)/2),points:pts.length,curtain:!!curtain,proxies:proxies.length};}};
})();
