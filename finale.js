/* Shared boss geometry drives both the attack hit boxes and the rendered telegraphs. */
const BOSS_NOTICE = [
 'Watch the ground. Jump over his swoop.',
 'Keep moving. Dodge the falling sweets.',
 'He’s getting away! Use Zoomies, then bark.'
];
const SWEET_LANES=[-157,-65,27,-110,-11];
const NO_FALLING_SWEETS=Object.freeze([]);

function takeHit(from, message) {
 if(p.inv>0||state!=='play'||dialog) return false;
 p.health--;
 if(!p.health){
  resetPlayer();
  return true;
 }
 p.inv=1.35;
 p.dash=0;
 p.vx=p.x<from?-125:125;
 p.vy=-115;
 p.ground=false;
 p.support=null;
 p.coyote=0;
 framePose='land';poseTime=.32;
 if(options.screenShake) shake=.16;
 sfx('hurt');
 puff(p.x,p.y-15,'#f39385',7);
 notify(message);
 hud();
 return false;
}

function bossDurations() {
 return boss.hp===3?[1.25,2.24,assist?4.2:2.55]:
  boss.hp===2?[1.35,4.25,assist?4.5:2.8]:[1.5,2.8,assist?4.5:2.5];
}

function kingPosition() {
 if(boss.dead) return {x:boss.x+195,y:FLOOR,pose:'defeated'};
 if(boss.phase===2) return {x:boss.hp===1?boss.x+210:boss.x-36,y:FLOOR-2,pose:'stunned'};
 if(boss.phase===0) return {x:boss.hp===1?boss.x-22:boss.x,y:154,pose:'taunt'};
 if(boss.hp===1) {
  const progress=Math.min(1,boss.time/2.3);
  return {x:boss.x-22+232*progress,y:130+81*progress,pose:'glide'};
 }
 if(boss.hp===2) return {x:boss.x+Math.sin(boss.time*3)*84,y:129+Math.sin(boss.time*4)*13,pose:'hover'};
 const pass=Math.floor(boss.time/1.12);
 const fraction=(boss.time%1.12)/1.12;
 const progress=pass%2?1-fraction:fraction;
 return {x:boss.x+55-275*progress,y:FLOOR-9-Math.abs(progress-.55)*35,pose:'dive'};
}

function fallingSweets() {
 if(boss.hp!==2||boss.phase===2) return NO_FALLING_SWEETS;
 boss.sweets??=SWEET_LANES.map(offset=>({x:boss.x+offset,y:42,active:false,warning:false}));
 boss.sweets.forEach((sweet,i)=>{
  const elapsed=boss.phase===1?boss.time-i*.59:-1;
  sweet.y=42+elapsed*175;
  sweet.active=elapsed>=0&&elapsed<1.05;
  sweet.warning=elapsed>=-.64&&elapsed<0;
 });
 return boss.sweets;
}

function updateEncounter(dt) {
 if(!boss||!gate.done) return false;
 if(boss.dead){
  if(boss.caughtAt!==undefined&&!boss.secondSqueak&&levelTime-boss.caughtAt>.42){
   boss.secondSqueak=true;
   sfx('squeak');
  }
  if(!boss.toyTaken){
   const toy=fallenToy();
   if(Math.abs(p.x-toy.x)<30 && Math.abs(p.y-12-toy.y)<30) recoverStrawberry();
  }
  return false;
 }
 if(p.x<boss.x-222) return false;
 if(!boss.introduced){
  boss.introduced=true;
  dialogueBubble=null;
  toastTimer=0;
  $('toast').classList.remove('show');
  setCheckpoint(boss.x-238);
  saveProgress();
  openDialogue(BOSS_INTRO,()=>{
   speak('Sandie','Mind yourself, Jake!');
   saveProgress();
  });
  return true;
 }
 const durations=bossDurations();
 boss.time+=dt;
 if(boss.time>=durations[boss.phase]){
  boss.phase=(boss.phase+1)%3;
  boss.time=0;
  boss.hit=false;
  if(boss.phase===1) sfx('boss');
  if(boss.hp===2&&boss.phase===2) sfx('treat');
 }
 const king=kingPosition();
 if(boss.hp===3&&boss.phase===1&&boss.time>=1.12&&!boss.returnPass){
  boss.returnPass=true;
  boss.hit=false;
 } else if(boss.phase!==1) boss.returnPass=false;
 if(boss.hp===3&&boss.phase===1&&!boss.hit&&p.inv===0&&Math.abs(p.x-king.x)<27&&p.y>king.y-19){
  boss.hit=true;
  return takeHit(king.x,'Jump when the King swoops.');
 }
 for(const sweet of fallingSweets()){
  if(sweet.active&&Math.abs(p.x-sweet.x)<18&&sweet.y>=p.y-p.h-6&&sweet.y<=p.y){
   return takeHit(sweet.x,'Move away from the marked drop zones.');
  }
 }
 return false;
}

function barkAtKing() {
 if(!boss?.introduced || boss.dead) return false;
 const king=kingPosition();
 const range=boss.hp===1?82:156;
 if(Math.abs(p.x-king.x)>range) return false;
 if(boss.phase!==2 && !(boss.hp===1&&boss.phase===1&&boss.time>1.35)) return false;
 if(boss.hp<=2) openRoute(routeObstruction());
 boss.hp--;
 Object.assign(boss,{phase:0,time:0,hit:false});
 p.inv=Math.max(p.inv,.7);
 puff(king.x,king.y-21,'#ffde8a',15);
 sfx('gate');
 if(!boss.hp){
  boss.dead=true;
  boss.defeatedAt=levelTime;
  boss.toyOrigin=king.x;
  boss.toyTaken=false;
  award('Public Enemy Number One');
  notify('Catch the strawberry!');
 } else {
  if(boss.hp===2) speak('Jake','Found that.');
  else speak('Sandie','He’s getting away!');
  notify(BOSS_NOTICE[3-boss.hp]);
  sfx(boss.hp===2?'mechanical':'remix');
 }
 hud();
 saveProgress();
 return true;
}

function fallenToy(){
 const progress=clamp((levelTime-(boss.defeatedAt??-2))/1.35,0,1);
 const origin=boss.toyOrigin??boss.x+195;
 return {x:origin+(boss.x+212-origin)*progress,y:FLOOR-6-58*Math.sin(Math.PI*progress)-52*(1-progress)};
}

function recoverStrawberry(){
 if(boss.toyTaken) return;
 boss.toyTaken=true;
 boss.caughtAt=levelTime;
 framePose='toy';poseTime=.75;
 sfx('squeak');
 speak('Jake','Mine.');
 puff(p.x,p.y-17,'#f9d791',17);
 setCheckpoint(boss.x+165);
 saveProgress();
}
