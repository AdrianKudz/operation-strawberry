/* Foreground sprites, authored walkable surfaces, and scene animation. */
const SURFACES={
 sofa:['def_sofa_new',.53,1.06], cushion:['set_cushion',.14,1.05], pillow:['set_pillow',.14,1.04],
 iron:['def_ironing_board',.30,1.08], book:['set_books',.13,1.01], box:['set_carton',.10,.96],
 crate:['def_crate_new',.08,1], junk:['set_roadcase',.10,1],
 tv:['prop_tv_cabinet',.57,.98], tyre:['def_tyre_stack_new',.10,.88], cone:['def_cone_new',.23,.58],
 keyboard:['prop_keyboard',.06,1], brick:['prop_bricks',.16,.92],
 controller:['set_roadcase',.10,1], ball:['prop_exercise_ball',.05,.64],
 weight:['prop_weights',.17,.97], stagebox:['def_stage_case_new',.08,1], log:['def_log_new',.19,1],
 laundry:['prop_laundry',.32,.78], speaker:['def_speaker_single_new',.03,.39],
 treadmill:['def_treadmill_new',.71,.95]
};
const STACKABLE=new Set(['box','crate','junk','stagebox','controller']);
const CARRIAGE_TRAVEL=25;
const CAST_X=[
 [84,124,166,54],[91,134],[128],[115],[90,150],[124],[96,171],[106,158],
 [94,149,0,1536,1590,1800],[95,2920,0]
];
const FLOOR_GUIDE=[
 [105, 'Move right', 'A / D or ← / →', 'Use the direction buttons to move'],
 [175, 'Hold Jump to clear the sofa', 'Space / W / ↑', 'Hold Jump to clear the sofa'],
 [1000, 'Show Paul the van keys', 'E', 'Tap Bark near Paul'],
 [1230, 'Zoom past the vacuum', 'Shift', 'Tap Zoomies to zip past the vacuum']
];
function arrangedPlatform(layout,theme) {
 const [x,h,w,kind,behavior,elev]=layout;
 const y=FLOOR-(elev||h);
 let [key,anchor,span]=SURFACES[kind]||[];
 if(kind==='bench') [key,anchor,span]=[theme==='gym'?'set_gym_bench':'set_bench',.13,1];
 if(kind==='shelf') [key,anchor,span]=behavior==='splash'?['set_pool',.24,1.05]
  :behavior==='fan'?['set_roadcase',.75,.94]:['set_crate',.07,1.04];
 if(kind==='brick'){
  if(behavior==='bridge') [key,anchor,span]=['def_brick_bridge_new',.1,1];
  else [key,anchor,span]=[['def_brick_blue_new','def_brick_red_new','def_brick_yellow_new'][Math.floor(x/200)%3],.1,1];
 }
 if(kind==='shelf'&&behavior==='oneway') [key,anchor,span]=['def_wood_ledge_new',.09,1];
 if(kind==='shelf'&&behavior==='fan') [key,anchor,span]=['def_coffee_table',.1,1];
 if(theme==='teen'&&x===350) [key,anchor,span]=['set_mattress',.12,1];
 if(theme==='beach'&&x>COAST_START&&kind==='crate') [key,anchor,span]=['def_coastal_ledge',.1,1];
 if(theme==='beach'&&kind==='log') [key,anchor,span]=['def_driftwood_new',.28,1];
 if(kind==='cushion'&&theme==='beach') key='set_mattress';
 const half=w/2;
 // The narrow contact patch of balls/cones and the gaps beside laundry are
 // deliberately separate from the decorative art bounds.
 const inset=kind==='ball'?w*.22:kind==='cone'?w*.24:kind==='laundry'?w*.12:0;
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
 shadow(x+w/2,FLOOR,w);
 ctx.fillStyle='#52353d';
 ctx.beginPath();ctx.moveTo(Math.round(x),FLOOR);
 ctx.lineTo(Math.round(x)+crest,y);ctx.lineTo(Math.round(x+w),y);
 ctx.lineTo(Math.round(x+w),FLOOR);ctx.closePath();ctx.fill();
 for(let dx=5;dx<w;dx+=11){
  const top=topOf(q,q.x+dx);
  rect(x+dx,top+2,5,FLOOR-top-3,'#9b6546');
  rect(x+dx+4,top+3,2,FLOOR-top-4,'#663f3d');
 }
 line(x,FLOOR,x+w*.73,y,'#ddaa6b',2);
 line(x+w*.73,y,x+w-1,y,'#eec285',2);
 line(x+5,FLOOR-4,x+w-2,FLOOR-4,'#8c5d46',2);
 if(q.behavior==='boost') for(let i=0;i<3;i++) {
  line(x+crest+4+i*5,y+3,x+crest+7+i*5,y+5,'#f6da83');
 }
}
function supportFoot(x,top,base,metal){
 if(base<=top) return;
 rect(x-4,top,8,base-top,metal?'#443c48':'#5a3d37');
 rect(x-3,top,2,base-top,metal?'#a18e8a':'#af7d54');
 rect(x-7,base-3,14,3,metal?'#685964':'#885e47');
}
function supportBase(x){
 return gapAt(x+renderCam)?H-7:FLOOR;
}
function platformSupports(q,cx,bottom,width){
 const metal=['speaker','treadmill','keyboard','stagebox','weight'].includes(q.kind)||q.behavior==='move';
 if(q.behavior==='move'){
  const home=q.baseX-renderCam+q.artOffset;
  const left=home-CARRIAGE_TRAVEL-width*.29,right=home+CARRIAGE_TRAVEL+width*.29;
  const rail=Math.min(FLOOR-6,bottom+3);
  supportFoot(left+4,rail,supportBase(left+4),true);
  supportFoot(right-4,rail,supportBase(right-4),true);
  rect(left,rail,right-left,5,'#4b3c46');
  rect(left,rail,right-left,1,'#bba38f');
  for(const x of [cx-width*.24,cx+width*.24]){
   rect(x-3,rail-4,7,6,'#68545a');
   rect(x-1,rail-2,4,2,'#d4b19b');
  }
  return;
 }
 const left=cx-width*.33,right=cx+width*.33;
 if(FLOOR-bottom<3&&!gapAt(cx+renderCam)) return;
 supportFoot(left,bottom-2,supportBase(left),metal);
 supportFoot(right,bottom-2,supportBase(right),metal);
}
function platform(q){
 const x=q.x-renderCam, cx=x+q.artOffset, y=topOf(q,q.x+q.w/2);
 if(q.slope){ramp(q,x);return;}
 if(q.behavior==='bridge'&&!gate.done) return;
 if(!q.key) return;
 if(q.behavior==='splash'){
  if(world.gaps.some(([a,b])=>a<q.x+q.w&&b>q.x)) return;
  proportional(q.key,cx,FLOOR+5,q.visualWidth);
  return;
 }
 const image=imgs[q.key];
 if(!image?.naturalWidth) return;
 const width=q.visualWidth;
 const height=width*image.naturalHeight/image.naturalWidth;
 const compression=p.support===q&&landing>0&&['sofa','cushion','pillow'].includes(q.kind) ? 1-landing*.35 : 1;
 if(!gapAt(q.x+q.w/2)) shadow(cx,FLOOR,width*.85,q.floating?.45:.8);
 if(q.kind==='speaker') {
  const quantity=q.w>71?3:2;
  const boxW=q.w/quantity-4;
  const boxH=boxW*image.naturalHeight/image.naturalWidth;
  platformSupports(q,cx,y+boxH*.96,width);
  for(let i=0;i<quantity;i++){
   const left=x+i*q.w/quantity+2;
   paintArt(q.key,left,y-boxH*.04,boxW,boxH);
   if(q.behavior==='beat'&&Math.sin(levelTime*6)>.1) rect(left+3,y+5,3,2,'#ffdb87');
  }
 } else if(q.behavior==='bridge') {
  platformSupports(q,cx,y+height*(1-q.anchor),width);
  paintArt(q.key,x,y-height*q.anchor,width,height);
  line(x,y,x+q.w-1,y,'#f8c477');
 } else if(STACKABLE.has(q.kind)&&!q.floating){
  const depth=FLOOR-y;
  const maxWidth=(depth+1)/(1-q.anchor)*image.naturalWidth/image.naturalHeight;
  const n=Math.max(1,Math.ceil(width/maxWidth));
  const cell=(width-(n-1)*1)/n;
  const h=cell*image.naturalHeight/image.naturalWidth;
  for(let i=0;i<n;i++){
   const left=cx-width/2+i*(cell+1);
   const bottom=y+h*(1-q.anchor);
   if(bottom<FLOOR-3){
    const remaining=FLOOR-bottom;
    if(remaining>=h*.7){
     const stackWidth=cell*Math.min(1,remaining/h);
     proportional(q.key,left+cell/2,FLOOR,stackWidth);
    }
    const base=remaining>=h*.7?FLOOR-Math.min(remaining,h)+2:FLOOR;
    if(base>bottom) {
     rect(left+2,bottom,cell-4,base-bottom,'#674c45');
     rect(left+2,bottom,cell-4,2,'#ba8e61');
     rect(left+5,base-2,cell-10,2,'#4a383a');
    }
   }
   paintArt(q.key,left,y-h*q.anchor,cell,h);
  }
 } else {
  const top=y-height*q.anchor, drawH=height*compression, drawW=width*compression;
  platformSupports(q,cx,top+drawH,drawW);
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
 if(q.behavior==='oneway'||q.behavior==='move'){
  // Short inlaid markers distinguish the actual landing span from painted scenery.
  rect(x+2,y,q.w-4,1,'#f2cf9999');
  rect(x+2,y,3,2,'#f8d399');
  rect(x+q.w-5,y,3,2,'#f8d399');
 }
}
function stageClutter(o){
 if(['Television','Lexus paintwork','Paul’s toolbox'].includes(o.name)) return;
 const x=o.x-renderCam;
 if(x<-100||x>W+100) return;
 if(o.hit){
  const settle=Math.min(1,(t-(o.hitAt??-1))/.38);
  for(let i=0;i<6;i++) {
   const y=FLOOR-2-i%3*2-13*Math.sin(Math.PI*settle)*(i%3+1)/3;
   rect(x-13+i*5+(i-2)*6*settle,y,3+i%3,2,['#9c6c55','#d3a780','#685360'][i%3]);
  }
  return;
 }
 const rules={
  'Dining table decoration':['def_coffee_table',43], 'Flower vase':['set_plant',23],
  'Bookshelf contents':['prop_bookshelf',31], Television:['prop_tv_cabinet',46],
  'Lexus paintwork':['set_lexus',95],'Pillow':['set_cushion',29],
  'Paul’s toolbox':['prop_toolbox',39]
 };
 const [key,width]=rules[o.name]||['set_plant',18];
 shadow(x,FLOOR,width*.85);
 proportional(key,x,FLOOR,width);
}
function person(name,x,y,s=1,speaking=false,face=1,movementTime=null) {
 if(x<-66||x>W+66) return;
 const actor=APPROVED_CAST[name.toLowerCase()];
 if(!actor) return;
 const base=actor.poses.sit??actor.poses.idle??actor.poses.pose_1;
 const moving=movementTime!==null&&actor.movement?.length;
 const studioHeadphones=name==='Brendan'&&idx===3;
 const binoculars=name==='Bob'&&idx===9&&dialog?.lines===gate.speech;
 const key=moving ? actor.movement[Math.floor(movementTime*10)%actor.movement.length]
   : name==='Franklin'&&ball?.v>60 ? actor.poses.kick
   : studioHeadphones ? 'brendan_headphones'
   : binoculars ? sceneTime<.18?'bob_binoculars_chest':'bob_binoculars_eyes' : base;
 const scale=.64*s;
 if(!imgs[key]?.naturalWidth) return;
 shadow(x,y,actor.height*.28*s,.7);
 const actionTime=movementTime===null?actionFrame(name):null;
 const cel=actionTime===null?null:actorActionCel(name,base,actionTime);
 if(cel) paintPixels(cel,x-64*scale,y-actor.ground*scale,128*scale,128*scale,face<0);
 else paintArt(key,x-64*scale,y-actor.ground*scale,128*scale,128*scale,face<0);
 const hand=x+face*9, waist=y-actor.height*scale*.42;
 if(name==='Paul'&&openingBeat()===3&&!cel) proportional('def_tape_measure',hand+4,waist+4,13);
 if(name==='Dave'&&idx===4&&dialog) proportional('def_brick_red_new',hand,waist+2,13);
 if(name==='George'&&idx===6&&dialog&&!cel) proportional('prop_microphone',hand+3,waist+6,12);
 if(speaking&&Math.floor(t*3)%2===1) rect(x+face*21*scale,y-actor.height*scale,2,2,'#f8d894');
}
function strawberry(x,y,s=1){
 proportional('def_plush',x,y+8*s,18*s);
}
// Beak anchors in the trimmed sprites, measured in normalized image coordinates.
const KING_BEAK={
 idle:[.91,.32],taunt:[.72,.27],hover:[.70,.25],glide:[.88,.42],
 dive:[.81,.86],stunned:[.80,.86],hit:[.60,.31]
};
function gull(x,y,pose,carry=false,king=false,width=null,face=king?-1:1){
 const key=king?'def_king_'+pose:'def_scout_'+pose;
 const img=imgs[key];
 if(!img?.naturalWidth) return;
 const size=width??(king?img.naturalWidth*.25:pose==='idle'?29:36);
 const height=size*img.naturalHeight/img.naturalWidth;
 const [u,v]=king?(KING_BEAK[pose]??KING_BEAK.idle):pose==='idle'?[.95,.39]:[.94,.68];
 const beakX=x+face*(u-.5)*size;
 proportional(key,x,y,size,{flip:face<0});
 if(carry) strawberry(beakX,y-(1-v)*height+4,king?.8:.53);
}
function dog(x,y,frame,face=1,alpha=1){
 const key=imgs[frame]?.naturalWidth?frame:'idle0';
 const image=imgs[key];
 if(!image?.naturalWidth) return;
 ctx.globalAlpha=alpha;
 proportional(key,x,y,image.naturalWidth*1.26,{flip:face<0});
 ctx.globalAlpha=1;
}
function drawRalph(x,y,pose,face=1,ground=y){
 const actor=APPROVED_CAST.ralph, scale=.83;
 if(ground!==null) shadow(x,ground,28,.65);
 paintArt(pose,x-64*scale,y-actor.ground*scale,128*scale,128*scale,face<0);
}
function jakeIdleFrame(attentive){
 const breath=t%2.25;
 if(attentive) return breath<.38?'sniff':'jake_attentive';
 if(t%4.8>4.66) return 'jake_blink';
 return breath>1.20&&breath<2.05?'jake_breathe':'jake_stand';
}
function jake() {
 const opening=openingBeat();
 const ironing=opening>=0&&opening<5;
 const greeting=opening===5||opening===6;
 const x=ironing?216:greeting?89:renderX-renderCam;
 const groundY=ironing?renderY-6:renderY;
 const catchAge=boss?.caughtAt===undefined?Infinity:levelTime-boss.caughtAt;
 const celebration=catchAge<.46&&p.ground&&!dialog?Math.sin(catchAge*Math.PI/.46)*8:0;
 const y=groundY-celebration;
 const speed=Math.abs(p.vx);
 const moving=speed>11;
 const stop=nextStop();
 const toyInSight=boss?.dead&&!boss.toyTaken&&Math.abs(fallenToy().x-p.x)<115;
 const attentive=!dialog&&(toyInSight||!gate.done&&Math.abs(gate.x-p.x)<78||
   stop&&Math.abs(stop[1]-p.x)<56&&['bark','barkTwice','touch','approach','switch'].includes(stop[2]));
 let frame=jakeIdleFrame(attentive);
 if(moving){
  const stride=p.dash>0?15:speed>=88?10.8:6.8;
  const step=Math.floor(renderX/stride)%4;
  frame=(speed>=88?'run':'jake_step')+step;
 }
 const skidding=p.ground&&moving&&p.vx*p.face<0;
 if(skidding) frame='jake_skid';
 if(world.cardio?.height>1) frame='jump1';
 if(!p.ground) frame=p.vy<-294?'land':p.vy<-110?'jump1':p.vy<25?'jump0':'jump2';
 if(landing>.06&&p.ground) frame='land';
 if(p.bark>0) frame='bark';
 if(opening>=0&&opening<5) frame='sleep';
 if(greeting) frame=sceneTime<.3?'jump0':sceneTime%1.7<.76?'jake_attentive':'jake_breathe';
 if(boss?.toyTaken&&!moving&&p.ground) frame='toy';
 if(framePose) frame=framePose;
 if(state==='ending'||state==='end') frame='sleep';
 if(celebration) frame='toy';
 if(ironing) foldedIroning(x,FLOOR);
 else if(!gapAt(renderX)||p.support) shadow(x,p.support?groundY:FLOOR,27,Math.max(.2,1-(FLOOR-y)/60));
 const crossing=y>FLOOR&&gapAt(renderX);
 if(crossing){
  ctx.save();
  ctx.beginPath();
  ctx.rect(crossing[0]-renderCam,0,crossing[1]-crossing[0],FLOOR+13);
  ctx.clip();
 }
 if(p.dash>0) for(let i=3;i>=1;i--){
  dog(x-p.face*i*11,y,frame,p.face,.09*(4-i));
  line(x-p.face*(9+i*9),y-7-i*4,x-p.face*(24+i*8),y-7-i*4,'#f9e2aa8a');
 }
 if(skidding&&!dialog){
  const drift=t*26%7;
  rect(x+p.face*(16+drift),y-2,4,1,'#d6b793a0');
  rect(x+p.face*(21+drift),y-4,2,2,'#ead4b387');
 }
 const board=world.boardAt===undefined?0:clamp((t-world.boardAt)/.69,0,1);
 dog(x,y,frame,greeting?-1:p.face,(p.inv>0&&Math.floor(t*12)%2?.65:1)*(1-board**3));
 if(boss?.toyTaken&&frame!=='toy'&&frame!=='bark'&&frame!=='sleep'){
  const muzzle=frame==='jump1'?21:22;
  proportional('def_plush',x+p.face*muzzle,y-(frame==='land'?6:12),11,{flip:p.face<0});
 }
 if(p.bark>0){
  const bx=x+p.face*24;
  line(bx,y-21,bx+p.face*11,y-24,'#f9db89',2);
  line(bx,y-15,bx+p.face*14,y-13,'#f9db89',2);
 }
 if(crossing) ctx.restore();
}
function hazardSprite(h){
 const x=h.x-renderCam;
 if(x<-55||x>W+55) return;
 shadow(x,FLOOR,27,.8);
 const stunned=h.stun>levelTime;
 if(stunned){
  const spark=Math.round(Math.sin(t*8)*5);
  text('✦',x+spark,FLOOR-34,'#ffe3a1',9,'center');
  ctx.globalAlpha=.78;
 }
 if(h.kind==='vacuum'){
  const waking=!stunned&&levelTime-(h.alertAt??-5)<.32;
  const chasing=!stunned&&h.alertAt!==undefined&&!waking;
  const face=p.x<h.x?-1:1;
  proportional('def_vacuum',x,FLOOR,33,{flip:face<0});
  if(waking) text('!',x+face*8,FLOOR-36,'#ffc088',11,'center');
  if(chasing) for(let i=0;i<3;i++){
   const drift=(levelTime*55+i*7)%22;
   rect(x-face*(13+drift),FLOOR-2-i*2,3,1,'#ecd1a682');
  }
 }
 else if(h.kind==='squirrel'){
  const frame=stunned?0:Math.floor(levelTime*11)%3;
  const hop=stunned?0:Math.round(Math.abs(Math.sin(levelTime*11))*3);
  proportional('strawberry_squirrel_'+frame,x,FLOOR-hop,34,{flip:h.face<0});
 } else if(h.kind==='wave'){
  proportional('def_amp_new',x,FLOOR,26);
  if(!stunned) {
   const out=7+Math.floor(levelTime*6)%4*4;
   line(x+10,FLOOR-14,x+out+8,FLOOR-14-out*.32,'#dfbded');
   line(x-10,FLOOR-14,x-out-8,FLOOR-14-out*.32,'#dfbded');
  }
 } else if(h.kind==='robot'){
  const frame=stunned?0:Math.floor(levelTime*10)%2;
  proportional('strawberry_robot_'+frame,x,FLOOR,35,{flip:h.face<0});
 }
 ctx.globalAlpha=1;
}
function motorcycle() {
 const x=(world.raceStart===undefined?175:raceX)-renderCam;
 if(x<-78||x>W+78) return;
 const active=world.raceStart!==undefined&&!world.rivalFinished;
 const phase=active?(levelTime-world.raceStart)*2.7:0;
 const rise=Math.sin(phase);
 const pitch=Math.max(0,(rise-.52)/.48)*.29;
 // The rear tyre stays planted because the wheelie pivots around its axle.
 const wheelX=x-20.7,wheelY=FLOOR-11.7;
 shadow(x-pitch*32,FLOOR,55-pitch*65,.8);
 ctx.save();
 ctx.translate(wheelX,wheelY);
 ctx.rotate(-pitch);
 proportional('def_yamaha',20.7,11.7,64);
 if(active){
  const rotation=raceX*.12;
  for(const [axleX,axleY] of [[0,0],[43,2.5]]){
   const dx=Math.cos(rotation)*6,dy=Math.sin(rotation)*6;
   rect(axleX+dx-1,axleY+dy,2,1,'#dac9ceae');
   rect(axleX-dx,axleY-dy,1,1,'#a5a2b7a2');
  }
 }
 // Josh leans forward as the bike rises. The hand stays on the same grip.
 const scale=.55;
 const gripX=33.7,gripY=-19.8;
 ctx.translate(gripX,gripY);
 ctx.rotate(pitch*.28);
 paintArt('def_josh_rider',12.7-23*scale-gripX,-14.3-47*scale-gripY,64*scale,70*scale);
 ctx.restore();
 if(active){
  for(let i=0;i<3;i++){
   const drift=(levelTime*58+i*7)%24;
   line(x-26-drift,FLOOR-4-i*2,x-32-drift,FLOOR-4-i*2,'#f1d0a176');
  }
  if(rise>.25&&rise<.6&&Math.cos(phase)<0){
   rect(x+18,FLOOR-2,6,1,'#ead2a17f');
   rect(x+15,FLOOR-4,2,2,'#e5c69076');
  }
 }
}
function castAndScenes() {
 const speaker=dialog?.lines[dialog.i][0];
 const speakingActor=world.npcs.find(actor=>actor.name===speaker);
 const opening=openingBeat();
 const stop=nextStop();
 const [fixture,assistant]=STOP_FIXTURES[stop?.[0]]??[];
 const fixtureInView=stop&&stop[1]-renderCam>=-90&&stop[1]-renderCam<=W+90;
 for(const actor of world.npcs){
  if(opening<0&&fixtureInView&&(actor.name===fixture||actor.name===assistant||fixture==='toolbox'&&actor.name==='Paul')) continue;
  if(idx===9&&boss.toyTaken&&actor.name==='Sandie') continue;
  if(idx===2&&actor.name==='Josh'&&!dialog) continue;
  if(actor.name==='Sandie'&&opening>=0&&opening<5) continue;
  const listener=actor===speakingActor?renderX:speakingActor?.x??renderX;
  let x=actor.x+(actor.offset??0)-renderCam;
  let movement=actor.moving?levelTime:null;
  if(opening>=0&&actor.name==='Grandma') x=275;
  if((opening===5||opening===6)&&actor.name==='Emma') x=131;
  if(opening===6&&actor.name==='Sandie') x=61;
  if(idx===6&&dance&&!dance.done){
   if(actor.name==='George') x=gate.x-72-renderCam;
   if(actor.name==='Katie') x=gate.x+68-renderCam;
  }
  if(opening===5&&actor.name==='Sandie'){
   x=15+46*clamp(sceneTime*2.3,0,1);
   if(sceneTime*2.3<1) movement=sceneTime;
  }
  person(actor.name,x,FLOOR,1,actor.name===speaker,actor.moving?Math.sign(actor.offset):listener<x+renderCam?-1:1,movement);
 }
 if(idx===0){
  if(opening>=0&&opening<5){
   ironingStation(254,FLOOR,sceneTime);
   strawberry(236,FLOOR-3,.62);
  } else if(opening===5||opening===6) strawberry(138,FLOOR-7,.64);
  else if(opening<0&&p.x<340){
   feather(306-renderCam,191);
  }
  if(renderX>1735) paintBoardingVan();
 }
 if(idx===1){
  const fan=872-renderCam;
  if(fan>-40&&fan<W+40){
   const boost=Math.max(0,1-(t-(world.fanAt??-4))/.8);
   propAt('def_fan',fan,FLOOR,27);
   for(let i=0;i<2+(boost>0?3:0);i++){
    const drift=(levelTime*(26+boost*32)+i*8)%37;
    line(fan-4+i*4,FLOOR-34-drift,fan-2+i*4,FLOOR-39-drift,'#dfd4ef90');
   }
  }
  const car=world.props.find(o=>o.name==='Lexus paintwork');
  const x=car.x-renderCam;
  if(x>-90&&x<W+90){
   shadow(x,FLOOR,145,.8);
   proportional('def_lexus',x,FLOOR,153);
   if(car.hit) line(x+12,FLOOR-22,x+29,FLOOR-23,'#d7af96');
   if(renderX>=DRIVE_START){
    const flight=clamp((levelTime-(world.lexusGullAt??levelTime))/1.45,0,1);
    if(flight<1) gull(x+24+flight*132,FLOOR-41-flight*91,flight>0?'fly':'idle',true);
    else feather(x+52,FLOOR-4);
   }
  }
 }
 if(idx>1&&idx<9&&Math.abs(p.x-gate.x)<215){
  const x=gate.x+127-renderCam;
  if(idx===2||idx===8) gull(x+Math.sin(t*1.4)*23,100+Math.sin(t*2.3)*7,Math.sin(t*12)>0?'fly':'dive',true);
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
 if(idx===1&&world.basketballUntil>levelTime){
  const sx=1198-renderCam,sy=FLOOR-41;
  rect(sx-17,sy-8,34,17,'#714255');
  line(sx-15,sy+5,sx+15,sy+5,'#e7ad6a');
  const bx=sx-12+((levelTime*35)%25);
  rect(bx,sy+3-Math.abs(Math.sin(levelTime*8))*10,3,3,'#ffa84d');
  line(sx+10,sy-5,sx+14,sy-5,'#f2dbbe',2);
 }
 if(idx===6&&(dance&&!dance.done||nextStop()?.[0]==='bow')){
  ctx.fillStyle=dance?.cue?'#ed9dd722':'#ffe3a429';
  ctx.beginPath();ctx.moveTo(135,25);ctx.lineTo(renderX-renderCam-58,FLOOR);
  ctx.lineTo(renderX-renderCam+63,FLOOR);ctx.closePath();ctx.fill();
 }
 if(idx===4&&dialog?.lines===world.intro&&dialog.i<2){
  const y=FLOOR-Math.max(0,50-sceneTime*sceneTime*115);
  proportional('def_brick_red_new',177,y,17);
 }
 if(idx===9&&renderX>COAST_START) proportional('def_barrel',2144-renderCam,FLOOR,27);
}

function ironingStation(x,ground,time){
 const art=imgs.def_ironing_board;
 if(!art?.naturalWidth) return;
 // The transparent board crop starts below the baked iron.
 ctx.drawImage(art,0,57,192,111,Math.round(x-23),ground-20,46,25);
 for(let i=0;i<3;i++){
  const rise=(time*13+i*4)%12;
  rect(x-7+i*4,ground-28-rise,2,2,'#fff4d270');
 }
}

function foldedIroning(x,ground){
 shadow(x,ground,45,.8);
 rect(x-22,ground-7,44,7,'#815c63');
 rect(x-21,ground-11,41,5,'#c4b393');
 rect(x-19,ground-10,38,1,'#f2dfb8');
 rect(x-18,ground-5,36,1,'#b88f91');
}
function feather(x,y) {
 proportional('def_feather_new',x,y+8,19);
}
function openingBeat() {
 return idx===0&&dialog&&dialog.lines===world?.intro?dialog.i:-1;
}
function drawComicPanel(name) {
 const art=imgs['comic_'+name];
 rect(0,0,W,H,'#382632');
 if(!art?.naturalWidth) return;
 const width=W-24, height=width*art.naturalHeight/art.naturalWidth;
 const x=(W-width)/2,y=(H-height)/2-12;
 const travel=1-(1-clamp(sceneTime/.9,0,1))**2;
 const scale=1+travel*.048;
 const pan=(name==='watch'?-4:4)*travel;
 rect(x-3,y-3,width+6,height+6,'#eac98b');
 ctx.save();
 ctx.beginPath();
 ctx.rect(x,y,width,height);
 ctx.clip();
 paintPixels(art,x-width*(scale-1)/2+pan,y-height*(scale-1)/2,width*scale,height*scale);
 ctx.restore();
}

function drawOpeningExterior(beat) {
 if(beat===7&&sceneTime<.7){
  rect(0,0,W,H,'#382632');
  scenePlate('house44_garden',383,.54,199);
  const advance=1-(1-clamp(sceneTime/.7,0,1))**2;
  shadow(175,199,45,.78);
  proportional('def_coffee_table',175,199,54);
  strawberry(179,179,.65);
  gull(356-160*advance,109+68*advance,advance>.94?'idle':'fly',false,false,null,-1);
  dog(108,199,'idle1');
 } else {
  drawComicPanel(beat===7?'watch':beat===8?'theft':'chase');
 }
 if(beat===9){
  const rise=10*(1-clamp(sceneTime/.23,0,1))**2;
  rect(0,74+rise,W,69,'#382632ea');
  rect(0,74+rise,W,1,'#dbb272');
  rect(0,142+rise,W,1,'#dbb272');
  text('OPERATION STRAWBERRY',W/2,107+rise,'#ffe1a1',22,'center');
  text('A completely proportionate response.',W/2,127+rise,'#fae0bd',9,'center');
 }
}

// Two staggered rows keep the full cast readable in the same shot on phones.
const BEACH_REUNION=[
 ['Grandma',31,183,.81],['Paul',77,185,.82],['Brendan',123,184,.79],
 ['Dev',169,184,.85],['George',215,183,.80],['Dave',261,183,.79],
 ['Emma',307,184,.82],['Josh',353,185,.82],['Adrian',399,183,.82],
 ['Mum',447,187,.82],['Bob',40,221,.94],['Katie',91,222,.93],
 ['Adam',133,222,.96],['Franklin',172,224,.98],['Sandie',307,223,1.02],
 ['Amaya',341,226,.94],['Louisa',384,222,.99],['Mali',435,222,1]
];
function reunionSurf(time) {
 for(let i=0;i<17;i++){
  const ripple=(time*.7+i*.37)%1;
  const x=14+(i*73)%448+ripple*6;
  const y=117+(i%4)*8+ripple*4;
  ctx.globalAlpha=.26*Math.sin(ripple*Math.PI);
  rect(x,y,5+i%6,1,i%4===0?'#ffe8ad':'#f8edeb');
 }
 ctx.globalAlpha=1;
}
function drawFinaleScene() {
 const beat=dialog.i;
 const ground=223;
 const speaker=dialog.lines[beat][0];
 rect(0,0,W,H,'#382632');
 if(beat<10){
  scenePlate('coast',215,.30,ground);
  reunionSurf(dialog.elapsed);
  const speakerX=BEACH_REUNION.find(([name])=>name===speaker)?.[1]??219;
  for(const [name,x,y,scale] of BEACH_REUNION){
   const attention=name!==speaker&&Math.abs(x-speakerX)<94?speakerX:240;
   person(name,x,y,scale,name===speaker,x<attention?1:-1);
  }
  shadow(219,ground,29,.8);
  dog(219,ground,beat===9&&sceneTime<.32?'bark':'toy');
  const ralphPose=beat===7&&sceneTime<.55?APPROVED_CAST.ralph.poses.bark:APPROVED_CAST.ralph.poses.idle;
  drawRalph(263,ground,ralphPose,-1);
 } else {
  scenePlate('house44',210,.49,ground);
  person('Grandma',205,ground,1.04,speaker==='Grandma',-1);
  person('Adrian',312,ground,1.04,speaker==='Adrian',-1);
  person('Sandie',367,ground,1.04,speaker==='Sandie',-1);
  if(beat>=14){
   ironingStation(184,ground,sceneTime);
   foldedIroning(243,ground);
   dog(243,ground-6,'sleep');
   strawberry(254,ground-11,.58);
  }else{
   dog(230,ground,'toy');
   drawInvoiceProp();
  }
 }
}

function drawInvoiceProp(){
 const entries=Object.entries(invoice);
 const rows=entries.length?entries.slice(0,3):[['No damage',0]];
 rect(22,34,165,76+rows.length*12,'#4e3741');
 rect(25,37,159,70+rows.length*12,'#f7e3be');
 text('Damage invoice',34,53,'#63383c',10);
 rows.forEach(([name,amount],i)=>{
  text(name,34,66+i*12,'#543d36',7);
  text('£'+amount,175,66+i*12,'#543d36',7,'right');
 });
 const footer=70+rows.length*12;
 if(entries.length>rows.length) text('+ '+(entries.length-rows.length)+' more on the invoice',34,footer,'#79524a',7);
 line(33,footer+6,175,footer+6,'#b88761');
 text('Puppy-eyes discount',34,footer+21,'#63383c',8);
 text('£0 due',175,footer+21,'#63383c',8,'right');
}

function drawGullGag(){
 const beat=creditsTime-CREDIT_SCENES.length*CREDIT_SECONDS;
 rect(0,0,W,H,'#332735');
 scenePlate('house44',210,.51,201);
 ctx.save();
 ctx.beginPath();
 ctx.rect(252,20,216,184);
 ctx.clip();
 scenePlate('house44_garden',383,.56,199);
 rect(252,20,216,184,'#37445a34');
 const landed=clamp(beat/.85,0,1), flee=Math.max(0,beat-1.72);
 gull(478-119*landed+flee*211,191-48*(1-landed)-flee*78,
      landed===1&&flee===0?'idle':'fly',false,false,33,flee>0?1:-1);
 ctx.restore();
 rect(248,16,224,4,'#deb080');
 rect(248,204,224,4,'#9a6652');
 rect(248,16,4,192,'#9a6652');
 rect(468,16,4,192,'#9a6652');
 foldedIroning(152,202);
 dog(152,196,'sleep');
 strawberry(172,192,.67);
 if(beat>=1.62&&beat<1.98){
  line(180,183,190,179,'#f3ca92',2);
  line(182,190,192,191,'#f3ca92',2);
 }
 if(beat>2.45) text('Thought so.',146,133,'#fff1ca',10,'center');
}

function drawKingReveal() {
 rect(0,0,W,H,'#382632');
 scenePlate('beach_arena',374,.58,208);
 const approach=clamp(dialog.elapsed/.66,0,1);
 gull(332-36*approach,170+23*approach,approach<1?'glide':'idle',true,true,101);
 dog(121,199,'idle1');
}

function drawBinocularView() {
 const art=imgs.plate_beach_arena;
 rect(0,0,W,H,'#2c2334');
 if(!art?.naturalWidth) return;
 const settle=1-(1-clamp(dialog.elapsed/.9,0,1))**2;
 const scale=1.5+settle*.47;
 const x=351-26*settle, y=125-10*settle;
 const lensY=125, lensRadius=98;
 ctx.save();
 ctx.beginPath();
 for(const center of [157,323]){
  ctx.moveTo(center+lensRadius,lensY);
  ctx.arc(center,lensY,lensRadius,0,Math.PI*2);
 }
 ctx.clip();
 paintPixels(art,x-art.naturalWidth*.943*scale,y-art.naturalHeight*.129*scale,
             art.naturalWidth*scale,art.naturalHeight*scale);
 proportional('def_plush',x-19,y+1,26);
 proportional('def_sweets',x+3,y+6,21);
 proportional('def_binoculars',x+24,y+5,24);
 proportional('def_tape_measure',x+39,y+9,14);
 proportional('strawberry_sock',x-32,y+3,17);
 gull(x-2,y-15,'idle',false,true,59,-1);
 ctx.restore();
 ctx.save();
 ctx.lineWidth=3;
 ctx.strokeStyle='#c4a173';
 ctx.beginPath();
 // Trace the two outer arcs as one silhouette so the views meet naturally.
 const join=Math.acos(83/lensRadius);
 ctx.arc(157,lensY,lensRadius,join,Math.PI*2-join);
 ctx.arc(323,lensY,lensRadius,Math.PI+join,Math.PI*3-join);
 ctx.closePath();
 ctx.stroke();
 ctx.restore();
 text('NEST ON THE HEADLAND',W/2,246,'#ead4ac',8,'center');
}

const footballFrames=new Map();
function drawFootball(){
 if(!ball) return;
 const x=ball.x-renderCam,gx=ball.goal-renderCam;
 if(gx>-10&&gx<W+85){
  proportional('def_goal_new',gx+11,FLOOR,78,{center:1});
  const settle=1-(levelTime-(world.netAt??-2))/.48;
  if(settle>0){
   const shimmer=Math.round(Math.sin(settle*19)*4*settle);
   line(gx-24,FLOOR-42,gx-12+shimmer,FLOOR-11,'#e9ead4af',1);
   line(gx-17,FLOOR-44,gx-7+shimmer,FLOOR-12,'#e9ead4af',1);
  }
 }
 if(x<-15||x>W+15) return;
 shadow(x,FLOOR,15,Math.max(.2,.72-ball.loft/100));
 const sprite=imgs.def_football_new;
 if(!sprite?.naturalWidth) return;
 const roll=Math.round((ball.roll??0)*8/Math.PI);
 const frame=(roll%16+16)%16;
 if(!footballFrames.has(frame)){
  const {canvas,g}=makePaper(20,20);
  g.translate(10,10);
  g.rotate(frame*Math.PI/8);
  g.drawImage(sprite,-7.5,-7.5,15,15);
  footballFrames.set(frame,canvas);
 }
 paintPixels(footballFrames.get(frame),x-10,FLOOR-ball.loft-17,20,20);
}
function bossScene(){
 if(!boss) return;
 const king=kingPosition(), x=king.x-renderCam;
 if(boss.dead){
  const defeatTime=levelTime-(boss.defeatedAt??-2);
  // A recovered save has no live catch time and cannot replay the departure.
  const sinceCatch=boss.caughtAt===undefined?null:levelTime-boss.caughtAt;
  if(!boss.toyTaken||sinceCatch!==null&&sinceCatch<.48){
   gull(x,FLOOR-Math.max(0,.35-defeatTime)*28,'defeated',false,true);
  } else if(sinceCatch!==null&&sinceCatch<1.68){
   const flight=(sinceCatch-.48)/1.2;
   gull(x+310*flight,FLOOR-152*flight,'glide',false,true,null,1);
  }
  if(!boss.toyTaken){
   const toy=fallenToy();
   shadow(toy.x-renderCam,FLOOR,19,Math.max(.2,1-(FLOOR-toy.y)/72));
   if(defeatTime<1.35){
    const twinkle=5+Math.floor(t*10)%4;
    line(toy.x-renderCam-twinkle,toy.y-12,toy.x-renderCam+twinkle,toy.y-12,'#ffce929c');
   }
   strawberry(toy.x-renderCam,toy.y,1);
  }
  return;
 }
 const visible=x>=-110&&x<=W+110;
 if(visible){
  shadow(x,FLOOR,43,.55);
  gull(x,king.y,boss.introduced?king.pose:'idle',true,true,null,boss.hp===1&&boss.phase===1?1:-1);
 }
 if(!boss.introduced) return;
 if(boss.hp===3&&boss.phase===0){
  const length=Math.min(247,30+boss.time*185);
  const edge=boss.x-renderCam+50;
  for(let dx=0;dx<length;dx+=22){
   const at=edge-dx;
   line(at,FLOOR-9,at-7,FLOOR-4,'#fbc188',2);
   line(at-7,FLOOR-4,at,FLOOR+1,'#fbc188',2);
  }
 }
 for(const sweet of fallingSweets()){
  const sx=sweet.x-renderCam;
  if(sx<-20||sx>W+20) continue;
  rect(sx-13,FLOOR-5,26,4,sweet.active||sweet.warning?'#ffbc85':'#f2a77675');
  if(sweet.active||sweet.warning){
   const y=FLOOR-10-Math.round(Math.sin(t*9)*3);
   line(sx-4,y-2,sx,y+2,'#fff2b4',2);
   line(sx,y+2,sx+4,y-2,'#fff2b4',2);
  }
  if(sweet.active) proportional('def_sweets',sx,sweet.y+6,19);
 }
 if(boss.phase===2){
  if(visible){
   const gleam=Math.round(Math.sin(t*8)*4);
   text('✦',x-21-gleam,king.y-31,'#ffdda0',9,'center');
   text('✦',x+19+gleam,king.y-38,'#ffdda0',7,'center');
  }
  text(x>W-26?'BARK →':x<26?'← BARK':'BARK NOW!',clamp(x,26,W-26),king.y-68,'#fff3bd',10,'center');
 }
 else if(boss.hp===1&&boss.phase===1) text('ZOOMIES →',clamp(x,32,W-32),king.y-48,'#fff3bd',9,'center');
 rect(178,53,124,12,'#332b3beb');
 for(let i=0;i<boss.hp;i++) rect(184+i*39,57,34,4,'#e6a087');
}
function drawOutdoorExit(x,label){
 shadow(x+3,FLOOR,27);
 gatePost(x+4,FLOOR-39,'#a37d56');
 sceneSign(label+' →',x+4,FLOOR-35,'#795342');
 line(x-11,FLOOR+3,x+17,FLOOR+3,'#ecd1a4',2);
 line(x+11,FLOOR-1,x+17,FLOOR+3,'#ecd1a4',2);
 line(x+11,FLOOR+7,x+17,FLOOR+3,'#ecd1a4',2);
}
function drawLocationAtmosphere(){
 if(idx===9&&renderX>=COAST_START){
  // Short offshore highlights move with the water plane behind the course.
  for(let i=0;i<13;i++){
   const drift=t*(i%3+4);
   const x=((i*107+drift-renderCam*.36)%W+W)%W;
   const y=(renderX>=BEACH_ARENA?137:146)+i%4*5;
   const width=4+i%3*5+Math.round(3*Math.sin(t*1.8+i));
   rect(x,y,width,1,i%3===0?'#ffe2b986':'#ffe9cb4f');
  }
 }else if(idx===8||idx===0&&renderX>1735){
  for(let i=0;i<5;i++){
   const x=((i*117+t*(8+i)-renderCam*.58)%W+W)%W;
   const y=135+i*10+Math.round(Math.sin(t*1.7+i)*7);
   line(x,y,x+3,y-2,i%2?'#c8ba6196':'#ad9c5891');
   rect(x+2,y-2,2,2,'#dbc48680');
  }
 }else if(idx===6){
  ctx.fillStyle='#f6b5730d';
  for(const center of [W*.25,W*.72]){
   const shift=Math.sin(t*1.4+center)*23;
   ctx.beginPath();ctx.moveTo(center,33);ctx.lineTo(center-29+shift,FLOOR-2);
   ctx.lineTo(center+38+shift,FLOOR-2);ctx.fill();
  }
 }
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
 if(creditsVisible&&creditIndex===CREDIT_SCENES.length){drawGullGag();return;}
 if(dialog?.lines===FINALE){drawFinaleScene();return;}
 if(dialog?.lines===BOSS_INTRO){drawKingReveal();return;}
 if(idx===9&&dialog?.lines===gate.speech&&dialog.i>0){drawBinocularView();return;}
 if(idx===5&&dialog?.lines===world.outro){
  rect(0,0,W,H,'#382632');
  scenePlate('street',218,.56,220);
  const flight=dialog.elapsed*110;
  if(flight<250){
   gull(271+flight,142-flight*.34,'fly',false,false);
   proportional('def_sweets',282+flight,151-flight*.34,20);
  }
  dog(161,210,'idle1');
  return;
 }
 if(idx===4&&dialog&&dialog.lines!==world.intro&&dialog.lines!==gate.speech&&dialog.lines!==world.outro&&world.stops.has('camera')){
  rect(0,0,W,H,'#382632');
  scenePlate('house44_garden',383,.62,201);
  const x=253+dialog.elapsed*82;
  if(x<W+48) gull(x,125-Math.min(dialog.elapsed*35,65),'fly',true,false);
  rect(15,15,109,15,'#3b2939');
  text('GARDEN CAMERA',70,26,'#ffe6ac',9,'center');
  return;
 }
 if(idx===0&&dialog?.lines===world.outro){drawJourney();return;}
 const opening=openingBeat();
 ctx.save();
 if(opening>=7&&opening<=9){
  drawOpeningExterior(opening);
  ctx.restore();
  return;
 }
 if(opening>=0){
  scenery();
  castAndScenes();
  jake();
  ctx.restore();
  return;
 }
 if(shake>0&&options.screenShake) ctx.translate(Math.round(Math.sin(t*90)*2),0);
 scenery();
 drawLocationAtmosphere();
 drawCrossings();
 if(idx===9&&Math.abs(COAST_START-renderCam-W/2)<W/2+40){
  drawOutdoorExit(COAST_START-renderCam,'SEAFRONT');
 }
 castAndScenes();
 for(const q of world.platforms){
  if(!q.gone&&q.x-renderCam>-160&&q.x-renderCam<W+160) platform(q);
 }
 if(idx===2&&!dialog) motorcycle();
 for(const item of world.items){
  if(!availableTreat(item)) continue;
  const q=item.support, pos=q?q.x+q.w/2:item.x;
  const x=pos-renderCam,y=q?topOf(q,pos)-4:item.y;
  if(x<-15||x>W+15) continue;
  shadow(x,y+4,13,.45);
  proportional('strawberry_treat',x,y+4,15);
 }
 for(const prop of world.props) stageClutter(prop);
 const cost=world.costFloat;
 if(cost?.until>levelTime){
  text('+£'+cost.amount,cost.x-renderCam,FLOOR-45-(1.2-(cost.until-levelTime))*15,'#ffe09b',9,'center');
 }
 drawOptionalFixtures();
 for(const h of world.hazards) hazardSprite(h);
 drawFootball();
 drawRouteBarriers();
 drawChapterStops();
 drawCardio();
 if(ralph){
  const rx=ralph.x-renderCam;
  const actor=APPROVED_CAST.ralph;
  const celebrating=levelTime-world.goalAt<1.4;
  const playing=world.ralphPlayUntil>levelTime||celebrating;
  const lead=(playing?p.x+22:p.x-48)-ralph.x;
  const pace=Math.abs(ralph.vx??lead*5);
  const greetingBark=playing&&Math.abs(lead)<42&&Math.sin(levelTime*10)>.22;
  const frame=greetingBark||celebrating&&Math.sin(levelTime*10)>.35?actor.poses.bark
   :pace>18||Math.abs(p.vx)>15||celebrating?actor.movement[Math.floor(t*9)%actor.movement.length]
   :actor.poses.idle;
  const direction=ralph.vx??lead;
  const face=Math.abs(direction)>6?Math.sign(direction):p.face;
  drawRalph(rx,ralph.y,frame,face,gapAt(ralph.x)?null:FLOOR);
  if(celebrating&&ball) text('GOAL!',clamp(ball.goal-renderCam,32,W-32),FLOOR-84,'#ffe8ab',15,'center');
 }
 bossScene();
 jake();
 renderParticles();
 const exit=world.length-62-renderCam;
 if(exit>-21&&exit<W+44&&(!boss||boss.dead)){
  const [kind,label]=EXIT_STAGING[idx];
  if(idx!==0&&kind==='road') drawOutdoorExit(exit,label);
  else if(idx!==0) drawBarrier({x:world.length-70,style:[kind,label]},1);
  if(idx===9&&boss.toyTaken) person('Sandie',exit-14,FLOOR,1,endingChoice,-1);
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
