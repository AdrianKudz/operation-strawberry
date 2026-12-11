/* Foreground sprites, authored walkable surfaces, and scene animation. */
const SURFACES={
 sofa:['prop_sofa',.42,1.06], cushion:['set_cushion',.14,1.05], pillow:['set_pillow',.14,1.04],
 iron:['prop_ironing_board',.30,1.08], book:['set_books',.13,1.01], box:['set_carton',.10,.96],
 crate:['set_crate',.09,1], junk:['set_roadcase',.10,1],
 tv:['prop_tv_cabinet',.57,.98], tyre:['set_tyres',.10,.94], cone:['set_cone',.17,.68],
 keyboard:['prop_keyboard',.06,1], brick:['prop_bricks',.16,.92],
 controller:['set_roadcase',.10,1], ball:['prop_exercise_ball',.05,.64],
 weight:['prop_weights',.17,.97], stagebox:['set_roadcase',.10,1], log:['set_log',.15,1],
 laundry:['prop_laundry',.32,.78], speaker:['prop_speaker',.03,.39],
 treadmill:['prop_treadmill',.77,.95]
};
const STACKABLE=new Set(['box','crate','junk','stagebox','controller']);
const CAST_X=[
 [84,124,166,54],[91,134],[128],[115],[90,150],[124],[96,171],[106,158],
 [94,149,0,1536,1590,1800],[95,2920,0]
];
const FLOOR_GUIDE=[
 [105, 'Move right', 'A / D or ← / →', 'Use the direction buttons to move'],
 [175, 'Hold Jump to clear the sofa', 'Space / W / ↑', 'Hold Jump to clear the sofa'],
 [1000, 'Bark to find the van keys', 'E', 'Tap Bark near the van keys'],
 [1230, 'Zoom past the vacuum', 'Shift', 'Tap Zoomies to zip past the vacuum']
];
function arrangedPlatform(layout,theme) {
 const [x,h,w,kind,behavior,elev]=layout;
 const y=FLOOR-(elev||h);
 let [key,anchor,span]=SURFACES[kind]||[];
 if(kind==='bench') [key,anchor,span]=[theme==='gym'?'set_gym_bench':'set_bench',.13,1];
 if(kind==='shelf') [key,anchor,span]=behavior==='splash'?['set_pool',.24,1.05]
  :behavior==='fan'?['set_roadcase',.75,.94]:['set_crate',.07,1.04];
 if(kind==='cushion'&&theme==='beach') key='set_mattress';
 if(kind==='cushion'&&theme==='house'&&x>800) [key,anchor,span]=['prop_laundry',.25,.65];
 const half=w/2;
 // The narrow contact patch of balls/cones and the gaps beside laundry are
 // deliberately separate from the decorative art bounds.
 const inset=kind==='ball'?w*.22:kind==='cone'?w*.24:kind==='laundry'?w*.12:
  kind==='cushion'&&key==='prop_laundry'?w*.18:0;
 const slope=kind==='ramp';
 return {x:x+inset,y,w:w-2*inset,h,kind,behavior,baseX:x+inset,baseY:y,
  visualWidth:w*(span??1),artOffset:half-inset,key,anchor,slope,gone:false,
  floating:['oneway','move','bridge','splash'].includes(behavior)||slope};
}
function topOf(q,x){
 if(q.slope) return q.y + (FLOOR-q.y)*(1-clamp((x-q.x)/(q.w*.73),0,1));
 if(q.behavior==='splash') return FLOOR-2;
 return q.y;
}
function shadow(x,y,w,alpha=1){
 if(x<-90||x>W+90) return;
 ctx.globalAlpha=alpha;
 rect(x-w/2+3,y-3,Math.max(1,w-6),5,'#29213348');
 rect(x-w/2,y-2,w,3,'#33233331');
 ctx.globalAlpha=1;
}
function ramp(q,x) {
 const y=q.y,w=q.w,crest=Math.round(w*.73);
 ctx.fillStyle='#52353d';
 ctx.beginPath();ctx.moveTo(Math.round(x),FLOOR);
 ctx.lineTo(Math.round(x)+crest,y);ctx.lineTo(Math.round(x+w),y);
 ctx.lineTo(Math.round(x+w),FLOOR);ctx.closePath();ctx.fill();
 for(let dx=5;dx<w;dx+=11){
  const top=topOf(q,q.x+dx);
  rect(x+dx,top+2,5,FLOOR-top-3,'#9b6546');
  rect(x+dx+4,top+3,2,FLOOR-top-4,'#663f3d');
 }
 line(x,FLOOR-1,x+crest,y+1,'#ddaa6b',3);
 line(x+crest,y+1,x+w-1,y+1,'#eec285',3);
 line(x+5,FLOOR-4,x+w-2,FLOOR-4,'#8c5d46',2);
 if(q.behavior==='boost') for(let i=0;i<3;i++) {
  line(x+crest+4+i*5,y+3,x+crest+7+i*5,y+5,'#f6da83');
 }
}
function platform(q){
 const x=q.x-renderCam, cx=x+q.artOffset, y=topOf(q,q.x+q.w/2);
 if(q.slope){ramp(q,x);return;}
 if(q.kind==='shelf'&&q.behavior==='oneway'){
  const alloy=world.theme==='bike';
  rect(x,y+3,q.w,6,alloy?'#544b56':'#584034');
  rect(x,y,q.w,3,alloy?'#c4a7a1':'#c89768');
  for(const at of [x+7,x+q.w-13]){
   line(at,y+5,at+8,y+20,alloy?'#7b737b':'#7b5151',4);
   rect(at-1,y+5,3,3,'#d4ad83');
  }
  if(alloy){
   for(const at of [x+7,x+q.w-8]) rect(at,y+12,4,FLOOR-y-12,'#73636b');
  }
  return;
 }
 if(q.behavior==='bridge'&&!gate.done) return;
 if(!q.key) return;
 if(q.behavior==='splash'){
  proportional(q.key,cx,FLOOR+5,q.visualWidth);
  return;
 }
 const image=imgs[q.key];
 if(!image?.naturalWidth) return;
 const width=q.visualWidth;
 const height=width*image.naturalHeight/image.naturalWidth;
 const compression=p.support===q&&landing>0&&['sofa','cushion','pillow'].includes(q.kind) ? 1-landing*.35 : 1;
 if(!q.floating||q.behavior==='bridge') shadow(cx,FLOOR,width*.85,.8);
 if(q.kind==='speaker') {
  const quantity=q.w>71?3:2;
  for(let i=0;i<quantity;i++){
   const left=x+i*q.w/quantity+2, boxW=q.w/quantity-4;
   const boxH=boxW*image.naturalHeight/image.naturalWidth;
   paintArt(q.key,left,y-boxH*.04,boxW,boxH);
   if(q.behavior==='beat'&&Math.sin(levelTime*6)>.1) rect(left+3,y+5,3,2,'#ffdb87');
  }
 } else if(q.behavior==='bridge') {
  const rise=FLOOR-y;
  rect(x,y+3,q.w,6,'#9e553f');
  rect(x,y,q.w,4,'#f2af52');
  if(q.behavior==='bridge'){
   const image=imgs.prop_bridge;
   if(image?.naturalWidth) {
    ctx.save();ctx.beginPath();ctx.rect(x,y+4,q.w,Math.max(0,FLOOR-y-3));ctx.clip();
    proportional('prop_bridge',cx,FLOOR+1,q.w+8);
    ctx.restore();
   }
  }
  for(let dx=2;dx<q.w;dx+=13){
   rect(x+dx,y+1,5,2,'#ffda80');
   rect(x+dx,y+10,5,rise-10,'#815570');
   for(let dy=13;dy<rise-5;dy+=9) rect(x+dx+1,y+dy,3,2,'#d699a3');
  }
 } else if(STACKABLE.has(q.kind)&&!q.floating){
  const depth=FLOOR-y;
  const maxWidth=(depth+1)/(1-q.anchor)*image.naturalWidth/image.naturalHeight;
  const n=Math.max(1,Math.ceil(width/maxWidth));
  const cell=(width-(n-1)*1)/n;
  const h=cell*image.naturalHeight/image.naturalWidth;
  for(let i=0;i<n;i++){
   const left=cx-width/2+i*(cell+1);
   const bottom=y+h*(1-q.anchor);
   if(bottom<FLOOR-3) rect(left+3,bottom,cell-6,FLOOR-bottom,'#584451');
   paintArt(q.key,left,y-h*q.anchor,cell,h);
  }
 } else {
  const top=y-height*q.anchor, drawH=height*compression, drawW=width*compression;
  if(q.behavior==='move') {
   rect(x-4,y+height*(1-q.anchor)+2,q.w+9,3,'#6c535d');
   rect(x+6,y+height*(1-q.anchor)+1,q.w-12,1,'#bd9b74');
  }
  if(q.crumble&&levelTime+0.3>q.crumble) ctx.globalAlpha=.75+(Math.sin(t*25)+1)*.12;
  paintArt(q.key,cx-drawW/2,top,drawW,drawH);
  if(q.kind==='tv'&&world.props.some(o=>o.name==='Television'&&o.hit)){
   const sx=cx+width*.08,sy=top+height*.22;
   line(sx-10,sy-7,sx,sy,'#e5c9b0');
   line(sx,sy,sx+7,sy+8,'#e5c9b0');
   line(sx,sy,sx+8,sy-4,'#e5c9b0');
  }
  ctx.globalAlpha=1;
 }
}
function stageClutter(o){
 if(o.name==='Television'||o.name==='Lexus paintwork') return;
 const x=o.x-renderCam;
 if(x<-100||x>W+100) return;
 if(o.hit){
  if(o.name==='Lexus paintwork') return;
  for(let i=0;i<6;i++) rect(x-13+i*5,FLOOR-2-i%3*2,3,2,['#9c6c55','#d3a780','#685360'][i%3]);
  return;
 }
 const rules={
  'Dining table decoration':['prop_table',43], 'Flower vase':['set_plant',23],
  'Bookshelf contents':['prop_bookshelf',31], Television:['prop_tv_cabinet',46],
  'Lexus paintwork':['set_lexus',95],'Pillow':['set_cushion',29],
  'Paul’s toolbox':['prop_toolbox',39]
 };
 const [key,width]=rules[o.name]||['set_plant',18];
 shadow(x,FLOOR,width*.85);
 proportional(key,x,FLOOR,width);
}
function person(name,x,y,s=1,speaking=false,riding=false,face=1) {
 if(x<-66||x>W+66) return;
 const actor=APPROVED_CAST[name.toLowerCase()];
 if(!actor) return;
 if(riding){
  // Preserve the helmeted Yamaha sequence until a seated cel is available.
  proportional('npc_josh',x,y-Math.floor(levelTime*10)%2,25);
  return;
 }
 const base=actor.poses.sit??actor.poses.idle??actor.poses.pose_1;
 const key=name==='Franklin'&&ball?.v>60 ? actor.poses.kick : base;
 const scale=.64*s;
 if(!imgs[key]?.naturalWidth) return;
 shadow(x,y,actor.height*.28*s,.7);
 paintArt(key,x-64*scale,y-actor.ground*scale,128*scale,128*scale,face<0);
 if(name==='Katie'&&idx===4) proportional('set_books',x+face*9,y-actor.height*scale*.42,15);
 if(name==='Emma'&&(openingBeat()===1||openingBeat()===4)){
  const hand=x+face*8;
  rect(hand-2,y-30,5,7,'#aa3d48');
  rect(hand-2,y-30,5,1,'#e0c4a5');
  rect(hand-1,y-27,3,1,'#f8e7d3');
 }
 if(speaking&&Math.floor(t*3)%2===1) rect(x+face*21*scale,y-actor.height*scale,2,2,'#f8d894');
}
function strawberry(x,y,s=1){
 proportional('prop_strawberry',x,y+9*s,20*s);
}
function gull(x,y,pose,carry=false,king=false){
 const key=king?'gull_king_'+pose:'set_gull_'+pose;
 const width=king?(pose==='defeated'?70:57):36;
 const flip=king&&pose!=='defeated';
 proportional(key,x,y,width,{flip});
 if(carry) strawberry(x+(flip?-1:1)*width*.39,y-(king?13:13),king?.72:.53);
}
function tinyBone(x,y) {
 rect(x-5,y-2,10,4,'#be8e62');
 rect(x-7,y-4,4,4,'#f5dfb1');rect(x-7,y+1,4,4,'#f5dfb1');
 rect(x+3,y-4,4,4,'#f5dfb1');rect(x+3,y+1,4,4,'#f5dfb1');
 rect(x-3,y-2,6,1,'#f8e5b7');
}
function dog(x,y,frame,face=1,alpha=1){
 const image=imgs[frame];
 if(!image?.naturalWidth) return;
 const scale=frame.startsWith('ralph')?1:1.26;
 ctx.globalAlpha=alpha;
 proportional(frame,x,y,image.naturalWidth*scale,{flip:face<0});
 ctx.globalAlpha=1;
}
function jake() {
 const opening=openingBeat();
 const x=opening>=0&&opening<5?204:renderX-renderCam, y=renderY;
 const speed=Math.abs(p.vx);
 const moving=speed>11;
 let frame='idle'+Math.floor(t*2)%2;
 if(moving) frame='run'+Math.floor(t*(speed<90?7:13))%4;
 if(p.ground&&moving&&p.vx*p.face<0) frame='land';
 if(!p.ground) frame=p.vy<-110?'jump1':p.vy<25?'jump0':'jump2';
 if(landing>.06&&p.ground) frame='land';
 if(!moving&&p.ground&&!dialog&&Math.abs(gate.x-p.x)<85&&!gate.done&&Math.floor(t)%5===2) frame='sniff';
 if(p.bark>0) frame='bark';
 if(opening>=0&&opening<5) frame='sleep';
 if(opening===5||opening===6) frame=sceneTime<.3?'jump0':'idle1';
 if(boss?.dead&&boss.defeatedAt&&levelTime-boss.defeatedAt<.75) frame='jump1';
 else if(boss?.dead) frame='toy';
 if(framePose) frame=framePose;
 if(state==='ending'||state==='end') frame='sleep';
 shadow(x,p.support?y:FLOOR,27,Math.max(.2,1-(FLOOR-y)/60));
 if(p.dash>0) for(let i=3;i>=1;i--){
  dog(x-p.face*i*11,y,frame,p.face,.09*(4-i));
  line(x-p.face*(9+i*9),y-7-i*4,x-p.face*(24+i*8),y-7-i*4,'#f9e2aa8a');
 }
 dog(x,y,frame,p.face,p.inv>0&&Math.floor(t*12)%2?.65:1);
 if(p.bark>0){
  const bx=x+p.face*24;
  line(bx,y-21,bx+p.face*11,y-24,'#f9db89',2);
  line(bx,y-15,bx+p.face*14,y-13,'#f9db89',2);
 }
}
function hazardSprite(h){
 const x=h.x-renderCam;
 if(x<-55||x>W+55) return;
 shadow(x,FLOOR,27,.8);
 if(h.stun>levelTime){
  text('✦',x,FLOOR-42,'#ffe3a1',9,'center');
  ctx.globalAlpha=.65;
 }
 if(h.kind==='vacuum') proportional('prop_vacuum',x,FLOOR,33,{flip:p.x<h.x});
 else if(h.kind==='squirrel'){
  rect(x-11,FLOOR-8,18,7,'#83513c');rect(x+2,FLOOR-15,9,10,'#b5794b');
  rect(x-13,FLOOR-22,5,17,'#a26749');rect(x+8,FLOOR-12,2,2,'#422c31');
 } else {
  rect(x-13,FLOOR-12,25,10,'#44384b');rect(x-9,FLOOR-15,18,11,'#75778a');
  rect(x-6,FLOOR-10,15,3,h.kind==='robot'?'#e1bc6f':'#b3a9e6');
  rect(x-10,FLOOR-3,5,3,'#332932');rect(x+5,FLOOR-3,5,3,'#332932');
  if(h.kind==='robot') rect(x-2,FLOOR-21,3,6,'#e6b175');
 }
 ctx.globalAlpha=1;
}
function motorcycle() {
 const x=raceX-renderCam;
 if(x<-78||x>W+78) return;
 shadow(x,FLOOR,55,.8);
 const lift=Math.max(0,Math.sin(levelTime*4))*3;
 person('Josh',x-4,FLOOR-23-lift,.83,false,true);
 proportional('prop_yamaha',x,FLOOR-lift,64);
 for(const wheel of [x-23,x+22]){
  const angle=levelTime*30,wy=FLOOR-9-lift;
  const dx=Math.cos(angle)*4,dy=Math.sin(angle)*4;
  line(wheel-dx,wy-dy,wheel+dx,wy+dy,'#c6b9aa93');
 }
 for(let i=0;i<3;i++) line(x-30-i*8,FLOOR-5-i*3,x-38-i*10,FLOOR-5-i*3,'#f1d0a15f');
}
function castAndScenes() {
 const speaker=dialog?.lines[dialog.i][0];
 const speakingActor=world.npcs.find(actor=>actor.name===speaker);
 const opening=openingBeat();
 for(const actor of world.npcs){
  if(idx===2&&actor.name==='Josh'&&!dialog) continue;
  if(actor.name==='Sandie'&&opening>=0&&opening<5) continue;
  const listener=actor===speakingActor?renderX:speakingActor?.x??renderX;
  let x=actor.x-renderCam;
  if(opening>=0&&actor.name==='Grandma') x=247;
  if(opening===5&&actor.name==='Sandie'){
   x=15+32*clamp(sceneTime*2.3,0,1);
  }
  person(actor.name,x,FLOOR,1,actor.name===speaker,false,listener<x+renderCam?-1:1);
 }
 if(idx===0){
  if(opening>=0&&opening<5){
   strawberry(219,FLOOR-6,.62);
   for(let i=0;i<3;i++){
    const rise=(sceneTime*12+i*4)%12;
    rect(227+i*4,135-rise,2,2,'#fff4d280');
   }
  } else if(opening===5||opening===6) strawberry(138,FLOOR-7,.64);
  else if(opening<0&&p.x<340){
   feather(306-renderCam,191);
  }
  proportional('prop_transit',world.length-122-renderCam,FLOOR,126,{flip:true});
 }
 if(idx===1){
  const car=world.props.find(o=>o.name==='Lexus paintwork');
  const x=car.x-renderCam;
  if(x>-90&&x<W+90){
   shadow(x,FLOOR,145,.8);
   proportional('set_lexus',x,FLOOR,153);
   if(car.hit) line(x+12,FLOOR-22,x+29,FLOOR-23,'#d7af96');
  }
 }
 if(idx>0&&idx<9&&Math.abs(p.x-gate.x)<215){
  const x=gate.x+127-renderCam;
  if(idx===2||idx===8) gull(x+Math.sin(t*1.4)*23,100+Math.sin(t*2.3)*7,[0,1,2,1][Math.floor(t*12)%4],true);
  else feather(x,173+Math.sin(t*1.8)*3);
 }
 if(idx===5&&secrets.has('Absolute Unit')&&Math.abs(p.x-880)<120){
  const mx=880-renderCam;
  if(mx>-30&&mx<W+30){
   proportional('set_mirror_jake',mx,FLOOR-72,53);
   text('✦',mx+28,FLOOR-112,'#ffdc8e',12,'center');
   text('ABSOLUTE UNIT',mx,FLOOR-58,'#ffe4ad',7,'center');
  }
 }
}
function feather(x,y) {
 line(x-7,y+7,x+5,y-6,'#b6978d');
 line(x-4,y+3,x+6,y-7,'#fff0d5',3);
 line(x-2,y+1,x+7,y-3,'#fff7e5');
}
function openingBeat() {
 return idx===0&&dialog?.lines===world.intro?dialog.i:-1;
}
function drawOpeningExterior(beat) {
 const art=imgs.scenery_street;
 if(art?.naturalWidth) ctx.drawImage(art,16,0,W,H,0,0,W,H);
 else rect(0,0,W,H,'#8ea8a4');
 const lift=clamp(sceneTime*1.15,0,1);
 const flap=[0,1,2,1][Math.floor(sceneTime*12)%4];
 if(beat===7){
  strawberry(154,198,.61);
  gull(345-lift*204,102+lift*98,lift>.94?1:flap);
 } else if(beat===8){
  gull(141+lift*243,200-lift*116,flap,true);
 } else {
  gull(384+lift*150,84-lift*34,flap,true);
 }
 const chase=beat===8?Math.min(1,sceneTime*2)*40:0;
 dog(92+chase,203,beat===7?'idle1':beat===8?'run'+Math.floor(sceneTime*11)%4:'land');
 if(beat===9){
  rect(0,74,W,69,'#382632e8');
  rect(0,74,W,1,'#dbb272');
  rect(0,142,W,1,'#dbb272');
  text('OPERATION STRAWBERRY',W/2,107,'#ffe1a1',22,'center');
  text('A completely proportionate response.',W/2,127,'#fae0bd',9,'center');
 }
}
function goalAndClues() {
 for(const clue of clues){
  const x=clue.x-renderCam,y=clue.y+Math.sin(t*4+clue.x)*3;
  if(clue.taken||x<-15||x>W+15) continue;
  rect(x-8,y-8,16,16,'#edba5668');
  if(world.theme==='brick') proportional('prop_bricks',x,y+6,15);
  else {rect(x-7,y-6,14,12,'#584765');text('♫',x,y+4,'#ffd994',11,'center');}
 }
 const gx=gate.x-renderCam;
 if(!gate.done&&gx>-45&&gx<W+45&&gate.kind!=='football') {
  shadow(gx,FLOOR,29);
  if(idx===0) {
   rect(gx-9,FLOOR-14,10,8,'#92724b');rect(gx-8,FLOOR-15,8,6,'#ffd58b');
   rect(gx,FLOOR-12,12,2,'#f8c764');rect(gx+7,FLOOR-10,2,4,'#f8c764');
  } else if(idx===3) proportional('prop_microphone',gx,FLOOR,23);
  else if(idx===9){
   rect(gx-11,FLOOR-18,8,15,'#38323a');rect(gx+2,FLOOR-18,8,15,'#38323a');
   rect(gx-9,FLOOR-17,16,5,'#758086');rect(gx-8,FLOOR-16,14,1,'#a0b7b4');
  } else if(idx===7) {
   line(gx-9,FLOOR-4,gx+8,FLOOR-18,'#fff0df',3);
   line(gx-7,FLOOR-8,gx+9,FLOOR-16,'#bba6b9');
  } else proportional(idx===4?'prop_bricks':idx===6?'prop_microphone':'set_roadcase',gx,FLOOR,27);
  const y=FLOOR-65+Math.sin(t*4)*3;
  text('◆',gx,y+12,'#ffda8b',10,'center');
  const label=gate.kind==='dash'?'ZOOMIES':gate.kind==='dance'?'DANCE':'BARK / USE';
  rect(gx-33,y-10,66,14,'#3f2936e6');
  rect(gx-33,y-10,66,1,'#d2a878');
  text(label,gx,y,'#fff0c5',7,'center');
 }
 if(ball){
  const x=ball.x-renderCam,gx=ball.goal-renderCam;
  shadow(x,FLOOR,15);
  proportional('prop_football',x,FLOOR,15);
  if(gx>-10&&gx<W+55){
   for(let j=1;j<8;j++) line(gx-5-j*5,FLOOR-50,gx-5-j*5,FLOOR-3,'#dbe2b880');
   for(let j=1;j<7;j++) line(gx-43,FLOOR-7*j,gx,FLOOR-7*j,'#dbe2b8a0');
   rect(gx-45,FLOOR-51,45,3,'#fff2cb');
   rect(gx-47,FLOOR-51,3,40,'#b8bea7');
   rect(gx,FLOOR-51,4,51,'#fff2cb');
  }
 }
}
function bossScene(){
 if(!boss) return;
 const x=boss.x-renderCam;
 if(boss.dead) {
  const since=levelTime-(boss.defeatedAt??-2);
  if(since<1.9) gull(x+Math.max(0,since-.9)*54,FLOOR,'defeated',false,true);
  if(since<.75){
   const progress=since/.75;
   strawberry(x+(renderX-renderCam-x)*progress,FLOOR-34-Math.sin(progress*Math.PI)*43,1);
  }
  return;
 }
 if(x<-100||x>W+200) return;
 const diving=boss.phase===1, stunned=boss.phase===2;
 let bx=x,baseY=174;
 let pose=Math.floor(t*6)%2?'hop':'idle';
 if(diving){
  bx=x-155+Math.sin(boss.time/.95*Math.PI)*155;
  baseY=FLOOR-6;pose='dive';
 } else if(stunned){
  baseY=FLOOR-1;pose='stunned';
 }
 shadow(bx,FLOOR,45,diving||stunned?.76:.29);
 gull(bx,baseY,pose,true,true);
 if(stunned) text('BARK NOW!',bx,baseY-75,'#fff3bd',10,'center');
 else if(boss.introduced&&!diving) text('GET READY TO JUMP',bx,baseY-65,'#fff3bd',8,'center');
 if(boss.hp<3&&boss.phase===0&&boss.introduced){
  const dx=x-130+Math.sin(boss.time*2)*45,dy=45+boss.time*150;
  rect(dx-4,dy,9,7,boss.hp===2?'#d4a768':'#e68988');
  rect(dx-3,dy+1,7,1,'#f8dba4');
 }
 if(boss.introduced){
  rect(178,48,124,12,'#332b3beb');
  for(let i=0;i<boss.hp;i++) rect(184+i*39,52,34,4,'#e6a087');
 }
}
function drawDoorway(x,label) {
 rect(x-19,FLOOR-81,38,81,'#825c4f');
 rect(x-15,FLOOR-77,30,77,'#4c3943');
 rect(x-12,FLOOR-76,24,76,'#3c2e3a');
 rect(x-25,FLOOR-94,50,12,'#553943');
 text(label,x,FLOOR-86,'#ffde99',7,'center');
}
function drawOutdoorExit(x,label){
 const y=FLOOR-12;
 shadow(x+2,FLOOR,36);
 line(x-11,y+1,x+14,y+1,'#fbe2a8',2);
 line(x+9,y-4,x+14,y+1,'#fbe2a8',2);
 line(x+9,y+6,x+14,y+1,'#fbe2a8',2);
 rect(x-19,y-18,39,13,'#3d3039e6');
 text(label,x,y-9,'#ffe4ae',7,'center');
}
function draw() {
 if(state==='menu'){
  const art=imgs.title_scene;
  if(art?.naturalWidth){
   const width=Math.round(art.naturalHeight*W/H);
   ctx.drawImage(art,Math.round((art.naturalWidth-width)/2),0,width,art.naturalHeight,0,0,W,H);
  } else rect(0,0,W,H,'#3b2938');
  return;
 }
 if(!world) return;
 const opening=openingBeat();
 ctx.save();
 if(opening>=0){
  // Keep feet, toy and streetscape visible above the dialogue panel.
  rect(0,0,W,H,'#382632');
  ctx.translate(0,-23);
 }
 if(opening>=7&&opening<=9){
  drawOpeningExterior(opening);
  ctx.restore();
  return;
 }
 if(shake>0&&options.screenShake) ctx.translate(Math.round(Math.sin(t*90)*2),0);
 scenery();
 if(idx===9&&Math.abs(COAST_START-renderCam-W/2)<W/2+40){
  drawDoorway(COAST_START-renderCam,'SEAFRONT →');
 }
 castAndScenes();
 for(const q of world.platforms){
  if(!q.gone&&q.x-renderCam>-160&&q.x-renderCam<W+160) platform(q);
 }
 if(idx===2&&!dialog) motorcycle();
 for(const item of world.items){
  const x=item.x-renderCam;
  if(!item.taken&&x>-15&&x<W+15) tinyBone(x,item.y+Math.sin(t*3+item.x)*2);
 }
 for(const prop of world.props) stageClutter(prop);
 const [sx,sy,secret]=world.secret;
 if(sx-renderCam>0&&sx-renderCam<W&&!secrets.has(secret)&&![1,3,5,6,7,8].includes(idx))
  text('✦',sx-renderCam,FLOOR-sy-11+Math.sin(t*4)*3,'#ffdb92',12,'center');
 for(const h of world.hazards) hazardSprite(h);
 goalAndClues();
 if(ralph){
  const rx=ralph.x-renderCam;
  shadow(rx,FLOOR,25,.65);
  dog(rx,ralph.y,Math.abs(p.vx)>15?'ralph_run'+Math.floor(t*11)%4:'ralph_idle0',p.face);
 }
 bossScene();
 jake();
 renderParticles();
 const exit=world.length-62-renderCam;
 if(exit>-21&&exit<W+44&&(!boss||boss.dead)){
  if(idx===0||idx===1||idx===2||idx===8||idx===9) drawOutdoorExit(exit,idx===9?'HOME':'ONWARD');
  else drawDoorway(exit,'EXIT →');
 }
 if(dialogueBubble&&dialogueBubble.until>t&&!dialog){
  const words=dialogueBubble.name+': '+dialogueBubble.line;
  const width=Math.min(468,Math.max(135,words.length*5));
  rect((W-width)/2,67,width,17,'#432e3de8');
  rect((W-width)/2,67,width,1,'#d8a774');
  text(words,W/2,78,'#fff1d2',8,'center');
 }
 rect(0,0,W,2,'#432c3e');
 rect(0,0,W*clamp(p.x/world.length,0,1),2,'#eab968');
 ctx.restore();
}
