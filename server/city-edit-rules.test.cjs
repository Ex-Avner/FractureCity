const {test}=require('node:test'),assert=require('node:assert/strict'),R=require('../apps/fracture-city-game/city-edit-rules.js');
const piece=(p=[155,3,12],s=[1,1,1],r=[0,0,0])=>({id:'a',kind:'box',p,s,r,finish:'matte',color:'#abcdef'});
test('decoration bounds include rotation, size, vertical range and assigned studio',()=>{
 assert.ok(R.allowed([],[piece()]));assert.equal(R.allowed([],[piece([167,3,24])]),false);
 assert.equal(R.allowed([],[piece([149.5,3,12],[2,1,2],[0,45,0])]),false);
 assert.equal(R.allowed([],[piece([155,10,12])]),false);
 const plot={x:194,z:50,w:20,d:20,height:24};assert.ok(R.allowed([],[piece([200,2,60])],plot));assert.equal(R.allowed([],[piece([194.5,2,60])],plot),false);assert.equal(R.allowed([],[piece([224,2,60])],plot),false);
});
test('legacy artwork remains, recolours and removals work; additions and moves do not bypass bounds',()=>{
 const old=piece([0,3,0]);assert.ok(R.allowed([old],[{...old,color:'#ffffff'}]));assert.ok(R.allowed([old],[]));assert.equal(R.allowed([old],[{...old,p:[1,3,0]}]),false);assert.equal(R.allowed([old],[{...old,s:[2,2,2]}]),false);assert.ok(R.allowed([old],[piece()]));
});
