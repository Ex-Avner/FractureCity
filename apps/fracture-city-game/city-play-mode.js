/* Structural tools belong to separately saved Creative cities or authorized
 * god mode. Decoration still uses the existing art, inventory and save paths. */
(function(){'use strict';
const online=()=>new URLSearchParams(location.search).has('online')||!!window.FCCityOnline?.ready;
const canBuild=()=>!!window.FCWorldStudio?.god||(!online()&&!!window.OwnBlock?.ready&&OwnBlock.state.creative===true);
const plot=()=>online()?window.FCStructures?.mine?.plot:null;
let noticeAt=-Infinity;
function explain(){if(performance.now()-noticeAt>2000){noticeAt=performance.now();toast('City streets stay intact. Furnish your studio or make art on the garden terrace. Block tools are in Creative Sandbox.','info')}return false}
function artAllowed(before,after){if(canBuild()||FCCityEditRules.allowed(before,after,plot(),online()?[]:[{x0:8,x1:17,y0:3,y1:7,z0:7,z1:17}]))return true;toast('Keep the whole piece inside the garden art terrace or your studio, clear of the entrance. Existing work can still be recoloured or removed.','info');return false}
window.FCCityPlay={canBuild,artAllowed,plot,explain,get creative(){return !online()&&OwnBlock.ready&&OwnBlock.state.creative===true}};
// The quarry chapter previously required demolishing twelve city blocks.
// Keep its objective ID so completed saves remain complete; new players
// survey the existing site, then use its existing inspection interaction.
const quarry=CAMPAIGN.find(c=>c.id==='quarry'),stone=quarry?.objectives.find(o=>o.id==='stone');
if(stone)Object.assign(stone,{kind:'reach',count:1,x:26.4,z:12,r:4,text:'Survey Clara’s proposed store at Lot 09'});
const toggle=toggleConstructMode;
window.toggleConstructMode=function(){const r=toggle.apply(this,arguments);if(State.ui.construct&&!canBuild()){
 CityBuild.enabled=false;CityArt.enabled=true;
 const slot=FCInv.slots.findIndex(s=>s?.startsWith('f:'));if(slot>=0)FCInv.select(slot);
 }return r};
for(const name of ['placeBlock','shBeginMine']){const inner=window[name];window[name]=function(){if(!canBuild()&&!(State.ui.construct&&CityArt.enabled&&!CityBuild.enabled))return explain();return inner.apply(this,arguments)}}
const breakOld=breakBlock;window.breakBlock=function(){if(!canBuild())return false;return breakOld.apply(this,arguments)};
const undo=FCBuildDock.undo;FCBuildDock.undo=function(){if(!canBuild()&&!CityArt.enabled)return explain();return undo.apply(this,arguments)};
const css=document.createElement('style');css.textContent='body.fc-city-play #city-art-menu [data-action="structure"],body.fc-city-play #city-art-menu [data-action="supplies"]{display:none!important}';document.head.append(css);
let last=null;setInterval(()=>{const locked=!canBuild();document.body.classList.toggle('fc-city-play',locked);if(last!==locked){last=locked;if(locked&&State.ui.construct&&!CityArt.enabled){shStopMine();toggleConstructMode();}}},250);
})();
