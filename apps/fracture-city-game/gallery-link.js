/* Library Arcade deep links. /city/?college opens Free College once the city
   is ready: after the intro, outside dialogue, minigames and cabinets.
   Gives up quietly after two minutes. Additive; touches nothing else. */
(function(){'use strict';
const q=new URLSearchParams(location.search);if(!q.has('college'))return;
const t0=Date.now();
const ready=()=>{const S=typeof State!=='undefined'?State:null;return window.FCCollege&&window.OwnBlock?.ready&&S&&!S.ui.inIntro&&!S.ui.inDialogue&&!S.ui.inMiniGame&&!S.ui.inArcade};
const tick=setInterval(()=>{if(ready()){clearInterval(tick);window.FCCollege.open();const u=new URL(location.href);u.searchParams.delete('college');history.replaceState(null,'',u)}else if(Date.now()-t0>120000)clearInterval(tick)},500);
})();
