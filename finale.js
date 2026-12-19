/* Shared boss geometry drives both the attack hit boxes and the rendered telegraphs. */
const BOSS_NOTICE = [
 'Watch the ground. Jump over his swoop.',
 'Dodge the falling sweets. Zoomies beat the wind.',
 'He’s getting away! Use Zoomies, then bark.'
];
const SWEET_LANES=[-157,-65,27,-110,-11];
const NO_FALLING_SWEETS=Object.freeze([]);
const BOSS_PHASE_TIMES=[null,[1.5,2.8,2.5],[1.35,4.25,2.8],[1.25,2.24,2.55]];
const BOSS_ASSIST_TIMES=[null,[1.5,2.8,4.5],[1.35,4.25,4.5],[1.25,2.24,4.2]];

function takeHit(from, message) {
 if(p.inv>0||state!=='play'||dialog) return false;
 markBossDamage();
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

function markBossDamage(){
 if(boss?.introduced&&!boss.dead&&boss.cleanAttempt){
  boss.cleanAttempt=false;
  saveProgress();
 }
}

function bossDurations() {
 return (assist?BOSS_ASSIST_TIMES:BOSS_PHASE_TIMES)[boss.hp];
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
 const sinceAttack=boss.phase===1?boss.time:boss.time-bossDurations()[0];
 for(let i=0;i<boss.sweets.length;i++){
  const sweet=boss.sweets[i], elapsed=sinceAttack-i*.59;
  sweet.y=42+elapsed*175;
  sweet.active=boss.phase===1&&elapsed>=0&&elapsed<1.05;
  sweet.warning=elapsed>=-.64&&elapsed<0;
 }
 return boss.sweets;
}

// A warning precedes each crosswind. It only moves Jake on dry arena sand.
function kingGust() {
 if(!boss?.introduced||boss.dead||boss.hp!==2||boss.phase!==1) return 0;
 const beat=boss.time%1.85;
 if(beat<.51) return -1;
 if(beat>=1.16) return 0;
 return Math.sin((beat-.51)*Math.PI/.65);
}

const COAST_GATE_X=1904;
const ARENA_ENTRY_OFFSET=222, ARENA_REAR_OFFSET=250, ARENA_RESPAWN_OFFSET=229;

function coastGate(){
 return boss&&!gate.done?routeBarrier('coast-gate',COAST_GATE_X,['coast-gate','TO THE BEACH']):null;
}
function arenaRear(){
 return boss?.introduced&&!boss.toyTaken
  ?routeBarrier('beach-rear',boss.x-ARENA_REAR_OFFSET,['coast-gate','BEACH ARENA'],-1):null;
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
   const distance=Math.abs(p.x-toy.x);
   if(distance<30 && Math.abs(p.y-12-toy.y)<30) recoverStrawberry();
   else if(distance<55&&p.ground&&toy.y>FLOOR-24&&p.dash<=0&&!boss.sniffedToy){
    boss.sniffedToy=true;
    framePose='sniff';poseTime=.26;
    sfx('sniff');
   }
  }
  return false;
 }
 if(!boss.introduced){
  if(p.x<boss.x-ARENA_ENTRY_OFFSET) return false;
  boss.introduced=true;
  boss.cleanAttempt=true;
  recordKingReveal();
  dialogueBubble=null;
  toastTimer=0;
  $('toast').classList.remove('show');
  setCheckpoint(boss.x-ARENA_RESPAWN_OFFSET);
  saveProgress();
  sfx('gull');
  sfx('squeak');
  openDialogue(BOSS_INTRO,()=>{
   speak('Sandie','Mind yourself, Jake!');
   saveProgress();
  });
  return true;
 }
 const durations=bossDurations();
 const previousGust=kingGust();
 boss.time+=dt;
 if(boss.time>=durations[boss.phase]){
  boss.phase=(boss.phase+1)%3;
  boss.time=0;
  boss.hit=false;
  if(boss.phase===1) sfx('boss');
  if(boss.hp===2&&boss.phase===2) sfx('treat');
 }
 const gust=kingGust();
 if(gust>0){
  if(previousGust<=0) sfx('wing-gust');
  if(!p.inv&&p.dash<=0&&p.x>boss.x-213)
   p.x=Math.max(boss.x-213,p.x-gust*(p.ground?27:38)*dt);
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
 sfx('king-hit');
 if(!boss.hp){
  boss.dead=true;
  boss.defeatedAt=levelTime;
  boss.toyOrigin=king.x;
  boss.toyTaken=false;
  earnTrophy('get-off-my-strawberry');
  if(boss.cleanAttempt) earnTrophy('flawless-fur');
  notify('Catch the strawberry!');
 } else {
  boss.struckAt=levelTime;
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
 framePose='toy';poseTime=.95;
 sfx('squeak');
 speak('Jake','Mine.');
 puff(p.x,p.y-17,'#f9d791',17);
 setCheckpoint(boss.x+165);
 saveProgress();
}
