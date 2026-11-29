/* Shared bounds for city decoration. Existing work is retained, not migrated. */
(function(root){'use strict';
const terrace={x0:149,x1:163,y0:2,y1:9,z0:5,z1:19};
const studio=p=>({x0:p.x+1,x1:p.x+p.w-1,y0:1,y1:Math.min(25,p.height+1),z0:p.z+1,z1:p.z+p.d-1});
function bounds(o){
 // Same XYZ Euler convention and unit geometry as CityArt. Conservative
 // bounds for curved shapes keep an entire piece inside its assigned space.
 const [x,y,z]=o.r.map(v=>v*Math.PI/180),a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);
 const m=[[c*e,-c*f,d],[a*f+b*e*d,a*e-b*f*d,-b*c],[b*f-a*e*d,b*e+a*f*d,a*c]];
 const h=o.s.map(v=>v*.5);if(['sign','mural'].includes(o.kind))h[2]*=.03;if(o.kind==='ring')h[2]*=.28;
 const r=m.map(row=>row.reduce((s,v,i)=>s+Math.abs(v)*h[i],0));return {min:o.p.map((v,i)=>v-r[i]),max:o.p.map((v,i)=>v+r[i])};
}
function within(o,b){const q=bounds(o);return ['x','y','z'].every((k,i)=>q.min[i]>=b[k+'0']-.001&&q.max[i]<=b[k+'1']+.001)}
function sameTransform(a,b){return a&&a.kind===b.kind&&['p','s','r'].every(k=>JSON.stringify(a[k])===JSON.stringify(b[k]))}
function allowed(before,after,plot,extra=[]){const old=new Map(before.map(o=>[o.id,o])),zones=[terrace,...(plot?[studio(plot)]:[]),...extra];return after.every(o=>sameTransform(old.get(o.id),o)||zones.some(z=>within(o,z)))}
const api={terrace,studio,bounds,within,allowed};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.FCCityEditRules=api;
})(typeof globalThis!=='undefined'?globalThis:this);
