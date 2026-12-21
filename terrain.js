/* Chapter footprints are world coordinates. A gap has no floor collider.
   Small fixtures and the original collision surfaces lead into each crossing. */
const FLAT_SPILL=[585,671];
const CROSSINGS=[
 {gaps:[[1980,2060,'water']],ledges:[[1998,14,44,'stone','oneway']]},
 {gaps:[[2240,2424,'drain']],ledges:[]},
 {gaps:[[2520,2600,'drain']],ledges:[[2559,19,52,'planks','oneway']]},
 {gaps:[],ledges:[]},
 {gaps:[[1585,1872,'workbench']],ledges:[[1680,24,97,'brick','bridge']]},
 {gaps:[[1955,2049,'drain']],ledges:[[2013,19,56,'weight','oneway']]},
 {gaps:[[1620,1764,'stage']],ledges:[[1674,22,48,'stagebox','oneway']]},
 {gaps:[[1908,1994,'laundry']],ledges:[[1943,20,48,'laundry','oneway']]},
 {gaps:[[435,509,'water'],[2361,2445,'water']],ledges:[[471,16,31,'log','oneway'],[2398,18,43,'log','oneway']]},
 {gaps:[[1743,1818,'workbench'],[2174,2253,'water']],ledges:[[1778,19,48,'planks','oneway'],[2191,19,45,'stone','oneway']]}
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
 p.ballLift=false;p.rebound=0;p.sideBall=null;
 resetRalph(bank);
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

function drawFlatSpill(){
 const [left,right]=FLAT_SPILL;
 const x=left-renderCam,width=right-left;
 if(x>W||x+width<0) return;
 const edge=[0,4,9,13,23,34,47,58,69,79,86];
 const depth=[0,5,8,10,12,11,14,14,10,6,0];
 ctx.beginPath();
 ctx.moveTo(x,FLOOR+5);
 for(let i=0;i<edge.length;i++) ctx.lineTo(x+edge[i],FLOOR+5+depth[i]);
 for(let i=edge.length-1;i>=0;i--) ctx.lineTo(x+edge[i],FLOOR+5-depth[i]*.42);
 ctx.closePath();
 ctx.fillStyle='#514763';
 ctx.fill();
 for(let i=1;i<edge.length-1;i++){
  const px=x+edge[i],y=FLOOR+7+(i*7)%8;
  rect(px,y,6,1,'#82738b');
  rect(px+2,y+1,2,1,'#b2a5b1');
 }
}
const CUT_MATERIAL={
 water:['#415242','#706b54','#466f75','#325663'],
 drain:['#543f3b','#a88361','#734e43','#402f35'],
 cables:['#413548','#ba8f78','#684a5c','#352b3d'],
 workbench:['#543e37','#bd956e','#755343','#48373b'],
 stage:['#52363b','#b97c56','#6c4744','#3f3037'],
 laundry:['#504259','#9d7890','#70566a','#463b50']
};
function drawCrossings(){
 if(idx===1) drawFlatSpill();
 if(idx===8) drawParkPuddles();
 for(const [left,right,type] of world.gaps){
  const x=left-renderCam,width=right-left;
  if(x>W+4||x+width<-4) continue;
  const wet=type==='water', [wall,edge,base,deep]=CUT_MATERIAL[type];
  rect(x,FLOOR,width,H-FLOOR,deep);
  const fillAt=FLOOR+(wet?11:16);
  if(wet){
   // Water visible behind its cross-section forms a natural oval shoreline.
   ctx.fillStyle='#668e855c';
   ctx.beginPath();ctx.ellipse(x+width/2,FLOOR-2,width*.51,11,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#557e79';
   ctx.beginPath();ctx.ellipse(x+width/2,FLOOR-1,width*.47,7,0,0,Math.PI*2);ctx.fill();
   for(let i=0;i<5;i++) rect(x+12+i*(width-23)/5,FLOOR-4+i%2,7,1,'#c1c8a97c');
  }
  rect(x,fillAt,width,H-fillAt,base);
  for(let d=0;d<20;d+=3){
   const p=d%5, size=wet?7+p:Math.max(3,6-Math.floor(d/5));
   rect(x,FLOOR+d,size,3,wall);
   rect(x+width-size,FLOOR+d,size,3,wall);
   rect(x+size-2,FLOOR+d,2,1,edge);
   rect(x+width-size,FLOOR+d,2,1,edge);
  }
  rect(x-5,FLOOR,5,2,edge);rect(x+width,FLOOR,5,2,edge);
  if(wet){
   const drift=Math.floor(t*13)%11;
   for(let dx=9;dx<width-12;dx+=12){
    const y=fillAt+(dx+drift)%14;
    rect(x+dx,y,7,1,'#9cb5a0a6');
    rect(x+dx+3,y+6,9,1,'#d1d9bc78');
    rect(x+dx+1,y+14,6,1,'#284c54');
   }
   for(const at of [x+5,x+width-5]){
    for(let a=0;a<3;a++) line(at,FLOOR+10,at-3+a*3,FLOOR-2-a,'#7c9060',1.5);
   }
  }else if(type==='cables'){
   for(let i=0;i<3;i++){
    const color=['#ac7562','#8f80a6','#6e8692'][i];
    line(x+5,fillAt+i*4,x+width*.54,fillAt+6+i*2,color,2);
    line(x+width*.54,fillAt+6+i*2,x+width-6,fillAt+i*3,color,2);
   }
  }else{
   for(let dx=8;dx<width-5;dx+=9){
    const y=fillAt+(dx*7)%16;
    rect(x+dx,y,4+dx%5,2,edge);
    rect(x+dx+1,y+2,4,2,wall);
   }
  }
 }
}

const PARK_PUDDLES=[[1094,1176],[2678,2737]];
function parkPuddleAt(x){return PARK_PUDDLES.some(([left,right])=>x>left&&x<right);}
function drawParkPuddles(){
 for(const [left,right] of PARK_PUDDLES){
  const x=left-renderCam,width=right-left;
  if(x>W||x+width<0) continue;
  const edge=[0,.07,.17,.29,.44,.62,.76,.88,.95,1];
  const rim=[1,4,7,6,8,9,7,7,4,1];
  ctx.beginPath();ctx.moveTo(x,FLOOR);
  edge.forEach((offset,i)=>ctx.lineTo(x+offset*width,FLOOR+rim[i]));
  [...edge].reverse().forEach((offset,j)=>ctx.lineTo(x+offset*width,FLOOR-rim[rim.length-1-j]*.73));
  ctx.closePath();ctx.fillStyle='#5f7766';ctx.fill();
  ctx.save();ctx.clip();
  rect(x,FLOOR-2,width,8,'#648d87');
  for(let n=0;n<7;n++){const offset=n*13%67;rect(x+offset,FLOOR+(n%4)-3,6+n%4,1,'#d9e1b797');}
  ctx.restore();
 }
}
