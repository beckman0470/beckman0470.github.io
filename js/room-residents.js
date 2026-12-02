/* Scene-relative resident proportions and Mouse Mom's comic-reading routine. */
(()=>{'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const smallScreen=matchMedia('(max-width:760px)');
const baseFrame=rect=>smallScreen.matches?Math.min(rect.width*.29,rect.height*.55):rect.height*.43;
function mount(){
 document.querySelectorAll('.cdj-room-entrance .cdj-greeting[data-room]').forEach(stage=>{
  if(stage.dataset.residentsReady)return;stage.dataset.residentsReady='true';
  const scene=stage.querySelector('.greeting-scene');if(!scene)return;
  // Give touch controls their own row; animated residents cannot cover them.
  const pauseButton=stage.querySelector('.greeting-pause'),hero=stage.closest('.cdj-room-entrance'),phone=matchMedia('(max-width:760px)');
  if(pauseButton&&hero){const controls=document.createElement('div');controls.className='resident-controls';stage.after(controls);
   const placeControls=()=>{controls.hidden=!phone.matches;(phone.matches?controls:stage).append(pauseButton);};
   phone.addEventListener('change',placeControls);placeControls();
  }
  const people=[...stage.querySelectorAll('.greeting-character:not(.greeting-cat)')];
  people.forEach(person=>person.classList.add('cdj-resident'));
  if(stage.dataset.room==='living')people[0]?.classList.add('resident-stationary');
  function size(){const rect=scene.getBoundingClientRect(),h=rect.height,box=stage.getBoundingClientRect();
   people.forEach((person,index)=>{const label=person.getAttribute('aria-label')||'',foot=box.bottom-person.getBoundingClientRect().bottom;
    const role=/龍弟弟|弟弟怎麼/.test(label)?.60:/鼠姊姊|荳荳|姊姊的一天/.test(label)?.76:/兔阿嬤/.test(label)?.94:1;
    const depth=Math.min(1.06,Math.max(.84,1.05-foot/Math.max(1,h)*.24));
    // Dining Dad/Grandma are upper-body sprites behind the table, not full-body residents.
    const posture=stage.dataset.room==='dining'&&(index===0||index===2)?.60:1;
    person.style.setProperty('--resident-frame',baseFrame(rect)*role*depth*posture+'px');
   });}
  new ResizeObserver(()=>requestAnimationFrame(size)).observe(scene);requestAnimationFrame(size);
  if(stage.dataset.room==='mom'&&document.body.classList.contains('cdj-manga-reading'))comicMom(stage,scene,people[0]);
 });
 if(document.querySelector('.cdj-room-entrance')&&!document.querySelector('script[data-room-directory]')){const script=document.createElement('script');script.dataset.roomDirectory='true';script.src='/js/room-directory.js?v=20261202-2';document.body.append(script);}
}
function comicMom(stage,scene,mom){
 if(!mom)return;
 mom.classList.remove('mom-task-character','is-speaking','is-resting');mom.classList.add('comic-mom');
 mom.querySelector('.greeting-sprite').style.backgroundImage='url(/assets/greetings/v1/mom-comic-actions-v1.png)';
 stage.querySelectorAll('.room-rest-control,.mom-calendar-hit,.mom-dodo-label').forEach(e=>e.remove());
 const caption=stage.querySelector('.greeting-caption');caption.textContent='鼠媽媽正在挑漫畫；點她一下，跳上懶骨頭閱讀。';
 const beanbag=document.createElement('button');beanbag.type='button';beanbag.className='comic-beanbag';beanbag.setAttribute('aria-label','請鼠媽媽跳上懶骨頭看漫畫');stage.append(beanbag);
 let elapsed=0,last=0,seated=false,jumpAt=null,currentX=1100,currentY=720,jumpX=1100,jumpY=720;
 const states=['walk','choose','read'];
 function setState(state){if(mom.dataset.comicState===state)return;mom.dataset.comicState=state;
  const sitting=state==='seated';mom.setAttribute('aria-pressed',String(sitting));beanbag.setAttribute('aria-pressed',String(sitting));
  mom.setAttribute('aria-label',sitting?'鼠媽媽坐著看漫畫，點一下繼續挑書':'鼠媽媽挑漫畫，點一下跳上懶骨頭');
 }
 function activate(){if(jumpAt!==null)return;if(seated){seated=false;elapsed=0;setState('walk');caption.textContent='再去書架找下一本漫畫。';}else{jumpX=currentX;jumpY=currentY;jumpAt=performance.now();setState('jump');caption.textContent='帶著漫畫，跳上懶骨頭慢慢看。';}}
 mom.onclick=activate;beanbag.onclick=()=>{if(!seated)activate();};
 const pause=()=>stage.classList.contains('is-paused')||stage.classList.contains('is-offscreen')||document.hidden||reduced.matches;
 function draw(now){const dt=last?Math.min(100,now-last):0;last=now;
  if(!pause())elapsed+=dt;
  const r=scene.getBoundingClientRect(),p=stage.getBoundingClientRect(),z=Math.max(r.width/1672,r.height/941),pos=getComputedStyle(scene).backgroundPosition.split(' '),dx=r.left-p.left+(r.width-1672*z)*(parseFloat(pos[0])||50)/100,dy=r.top-p.top+(r.height-941*z)*(parseFloat(pos[1])||50)/100;
  let x=920,y=700,state='read',arc=0;
  const phase=elapsed%22000;
  // The reaching hand sits left of the sprite centre: at x=920 it meets
  // the middle bookshelf (around image x=780), rather than the adjacent wall.
  if(!seated&&jumpAt===null&&!reduced.matches){if(phase<7000){state='walk';x=1100-phase/7000*180;y=720-phase/7000*20;}else if(phase<11000){state='choose';x=920;y=700;}else if(phase<17000){state='read';x=920;y=700;}else{state='walk';x=920+(phase-17000)/5000*180;y=700+(phase-17000)/5000*20;}}
  if(jumpAt!==null){const t=reduced.matches?1:Math.min(1,(now-jumpAt)/750),ease=t*t*(3-2*t);x=jumpX+(340-jumpX)*ease;y=jumpY+(790-jumpY)*ease;arc=Math.sin(Math.PI*t)*160;if(t===1){seated=true;jumpAt=null;}state=seated?'seated':'jump';}
  if(seated){x=340;y=790;state='seated';}
  setState(state);
  // Keep all hit targets inside the visible crop on narrow screens.
  currentX=x;currentY=y;
  const frame=baseFrame(r)*(seated?.95:1),left=Math.max(frame*.5+8,Math.min(p.width-frame*.5-8,dx+x*z));
  mom.style.setProperty('left',left+'px','important');mom.style.setProperty('bottom',(p.height-dy-y*z+arc*z)+'px','important');mom.style.setProperty('--resident-frame',frame+'px');
  beanbag.style.left=Math.max(0,dx+170*z)+'px';beanbag.style.top=(dy+560*z)+'px';beanbag.style.width=Math.min(p.width*.34,380*z)+'px';beanbag.style.height=270*z+'px';
  if(stage.isConnected)requestAnimationFrame(draw);
 }
 setState(reduced.matches?'read':states[0]);requestAnimationFrame(draw);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
