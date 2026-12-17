/* Chapter footprints are world coordinates. A gap has no floor collider.
   Small fixtures and the original collision surfaces lead into each crossing. */
const CROSSINGS=[
 {gaps:[[1980,2060,'water']],ledges:[[2020,14,44,'crate','oneway']]},
 {gaps:[[585,671,'spill']],ledges:[[626,22,51,'box','oneway']]},
 {gaps:[[2520,2600,'drain']],ledges:[[2559,19,52,'tyre','oneway']]},
 {gaps:[[2110,2265,'cables']],ledges:[[2140,24,58,'stagebox','oneway'],[2226,29,55,'speaker','oneway']]},
 {gaps:[[1585,1872,'workbench']],ledges:[[1728,22,26,'brick','bridge']]},
 {gaps:[[1955,2049,'drain']],ledges:[[2013,19,56,'weight','oneway']]},
 {gaps:[[1620,1764,'stage']],ledges:[[1674,22,48,'stagebox','oneway']]},
 {gaps:[[1908,1994,'laundry']],ledges:[[1943,20,48,'laundry','oneway']]},
 {gaps:[[435,509,'water'],[2361,2445,'water']],ledges:[[471,16,31,'log','oneway'],[2398,18,43,'log','oneway']]},
 {gaps:[[1743,1818,'workbench'],[2174,2253,'water']],ledges:[[1778,19,48,'crate','oneway'],[2210,19,45,'crate','oneway']]}
];

function gapAt(x, margin=0){
 return world.gaps.find(([a,b])=>x>a-margin&&x<b+margin);
}

function clearGround(x,margin=14){
 return !gapAt(x,margin)&&!world.platforms.some(q=>!q.floating&&!q.gone&&
   x>q.baseX-margin&&x<q.baseX+q.w+margin)&&
   !world.hazards.some(h=>Math.abs(x-h.base)<62||
     h.stun<=levelTime&&Math.abs(x-h.x)<36);
}

function updateHazard(h,dt){
 if(h.stun>levelTime) return;
 const previousX=h.x;
 if(h.behavior==='chase'){
  if(!gate.done||p.x<=h.base-116||world.stops.has('garden')) return;
  h.alertAt??=levelTime;
  if(levelTime-h.alertAt<.32&&Math.abs(p.x-h.x)>22) return;
  h.x+=clamp(p.x-h.x,-104*dt,104*dt);
 }else{
  h.patrolAt=(h.patrolAt??levelTime)+dt;
  h.x=h.base+Math.sin(h.patrolAt*1.8+h.phase)*34;
 }
 const crossing=gapAt(h.x,11);
 if(crossing) h.x=previousX<=crossing[0]?crossing[0]-11:crossing[1]+11;
 if(Math.abs(h.x-previousX)>.015) h.face=Math.sign(h.x-previousX);
}

function recoverFall(gap){
 markBossDamage();
 const fromRight=p.fallBank===gap[1];
 const direction=fromRight?1:-1;
 const edge=fromRight?gap[1]:gap[0];
 const fallX=p.x;
 const wet=waterCrossing(gap[2]);
 // A miss costs one heart even during a damage flash. One recovery
 // teleport per fall keeps the player from losing several hearts in water.
 if(p.health<=1){
  resetPlayer();
  if(wet) sfx('splash');
  return;
 }
 let bank=checkpoint;
 for(let distance=20;distance<=118;distance+=7){
  const candidate=edge+direction*distance;
  if(candidate>=14&&candidate<=world.length-15&&clearGround(candidate)){
   bank=candidate;
   break;
  }
 }
 clearInput();
 Object.assign(p,{x:bank,y:FLOOR,vx:0,vy:0,ground:true,coyote:0,inv:1.25,
  health:p.health-1,dash:0,support:null,fallBank:null,bounceAt:-Infinity});
 if(ralph){ralph.x=Math.max(0,bank-48);ralph.y=FLOOR;}
 cam=clamp(bank-156,0,world.length-W);
 snapRender();
 sfx(wet?'splash':'hurt');
 puff(fallX,FLOOR+9,wet?'#a1ccd4':'#c5a38c',8);
 puff(bank,FLOOR-4,'#e5cdb3',5);
 notify(wet?'Back on dry ground · Hold Jump to cross':'Back on the ledge · Hold Jump to cross');
 hud();
}

function waterCrossing(type){
 return type==='water'||type==='spill';
}

function leavePawprint(material){
 if(p.support||gapAt(p.x,10)||reducedMotion()) return;
 const tracks=world.tracks??=[];
 while(tracks.length&&(tracks[0].until<t||tracks.length>=12)) tracks.shift();
 tracks.push({x:p.x-p.face*9,face:p.face,back:tracks.length%2,
  until:t+1.55,shade:material==='sand'?'#875b47':'#52553c'});
}

function drawPawprints(){
 if(reducedMotion()) return;
 for(const track of world.tracks??[]){
  const x=track.x-renderCam;
  if(track.until<=t||x<-6||x>W+6) continue;
  const y=FLOOR+(track.back?1.5:3.5), s=track.face;
  ctx.globalAlpha=Math.min(.42,(track.until-t)*.5);
  rect(x-1,y,2,1.5,track.shade);
  rect(x+s*1.5,y-.5,.75,.75,track.shade);
  rect(x+s*2,y+.5,.75,.75,track.shade);
  rect(x+s*1.5,y+1.5,.75,.75,track.shade);
 }
 ctx.globalAlpha=1;
}

// The cut carries through the visible floor lane. Its banks and the launch
// marks share the same edges as the collision, including on approach from the right.
function drawCrossings(){
 for(const [left,right,type] of world.gaps){
  const x=left-renderCam, width=right-left;
  if(x>W+4||x+width<-4) continue;
  const wet=waterCrossing(type);
  const trim=wet?'#719aa4':type==='cables'?'#8d7396':'#a17a69';
  const dark=wet?'#253b51':'#302533';
  const rim=FLOOR-GROUND_DEPTH+2;
  rect(x,rim,width,H-rim,dark);
  rect(x,rim,width,2,wet?'#4a636f':'#604a50');
  rect(x+3,FLOOR+11,width-6,H-FLOOR-11,wet?'#35586d':'#3e2f3b');
  rect(x,FLOOR-1,3,23,trim);
  rect(x+width-3,FLOOR-1,3,23,trim);
  rect(x+3,FLOOR+2,2,15,'#261f2b8a');
  rect(x+width-5,FLOOR+2,2,15,'#261f2b8a');
  rect(x-8,FLOOR-1,8,2,'#e8b370');
  rect(x+width,FLOOR-1,8,2,'#e8b370');
  if(wet){
   const scroll=Math.floor(t*19)%18;
   for(let dx=7;dx<width-11;dx+=13){
    const y=FLOOR+12+(dx+scroll)%14;
    rect(x+dx,y,7,1,trim);
    rect(x+dx+2,y+8,6,1,'#476d80');
   }
  }else if(type==='cables'){
   line(x+5,FLOOR+17,x+width-8,FLOOR+30,'#695474',2);
   line(x+6,FLOOR+30,x+width-8,FLOOR+20,'#b1875f',2);
  }else{
   line(x+7,FLOOR+26,x+width-9,FLOOR+26,'#684d52');
  }
  const onLeft=renderX<=left, onRight=renderX>=right;
  if((onLeft||onRight)&&Math.min(Math.abs(renderX-left),Math.abs(right-renderX))<112){
   const sign=onLeft?1:-1;
   const tip=onLeft?x:x+width;
   line(tip-sign*22,FLOOR-15,tip-sign*13,FLOOR-24,'#ffe7ae',2);
   line(tip-sign*13,FLOOR-24,tip-sign*5,FLOOR-15,'#ffe7ae',2);
  }
 }
}
