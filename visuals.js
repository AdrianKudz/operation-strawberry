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
 [84,124,166,54],[91,134],[128],[115],[103,184],[124],[96,171],[106,158],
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
  if(FLOOR-top>12){
   rect(x+dx+.5,top+4.5,.5,FLOOR-top-10,'#c08a596d');
   rect(x+dx+2,top+5,1,1,'#503b3d');
   rect(x+dx+2,FLOOR-7,1,1,'#d9a66f');
  }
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
 rect(x-6,base-3,12,.5,metal?'#c5ad9d':'#c69666');
 if(base-top>9){
  rect(x+.5,top+4,.5,base-top-8,metal?'#776875':'#8e6244');
  rect(x-1,top+3,1.5,1.5,metal?'#ceb6a0':'#543b38');
 }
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
 const x=q.x-renderCam, cx=x+q.artOffset;
 const y=topOf(q,q.x+q.w/2)+(q.behavior==='bridge'&&idx===4?brickAssemblyDrop(q):0);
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
function person(name,x,y,s=1,speaking=false,face=1,movementTime=null,stagedPose=null) {
 if(x<-66||x>W+66) return;
 const actor=APPROVED_CAST[name.toLowerCase()];
 if(!actor) return;
 const base=actor.poses.sit??actor.poses.idle??actor.poses.pose_1;
 const moving=movementTime!==null&&actor.movement?.length;
 const studioHeadphones=name==='Brendan'&&idx===3;
 const binoculars=name==='Bob'&&idx===9&&dialog?.lines===gate.speech;
 const breathing=name==='Ian'&&!speaking&&t%2.8>1.66&&t%2.8<2.36;
 const pose=stagedPose??(moving ? actor.movement[Math.floor(movementTime*10)%actor.movement.length]
   : name==='Franklin'&&ball?.v>60 ? actor.poses.kick
   : studioHeadphones ? 'brendan_headphones'
   : binoculars ? sceneTime<.18?'bob_binoculars_chest':'bob_binoculars_eyes'
   : breathing ? 'ian_breathe' : base);
 const hd='hd_'+pose;
 const blink=(t+actor.height*.37+x*.007)%5.15>5.01;
 const mouth=speaking&&(t*3.8+actor.height*.23)%1<.52;
 const expression=pose===base&&(blink?'_blink':mouth?'_speak':'');
 const key=expression&&imgs[hd+expression]?.naturalWidth?hd+expression:imgs[hd]?.naturalWidth?hd:pose;
 const scale=.64*s;
 if(!imgs[key]?.naturalWidth) return;
 shadow(x,y,actor.height*.28*s,.7);
 const actionTime=movementTime===null?actionFrame(name):null;
 const cel=actionTime===null?null:actorActionCel(name,base,actionTime);
 if(cel) paintPixels(cel,x-64*scale,y-actor.ground*scale,128*scale,128*scale,face<0);
 else paintArt(key,x-64*scale,y-actor.ground*scale,128*scale,128*scale,face<0);
 const hand=x+face*9, waist=y-actor.height*scale*.42;
 if(name==='Paul'&&openingBeat()===3&&!cel) proportional('def_tape_measure',hand+4,waist+4,13);
 if(name==='George'&&idx===6&&dialog&&!cel) proportional('prop_microphone',hand+3,waist+6,12);
}
function strawberry(x,y,s=1){
 proportional('def_plush',x,y+8*s,18*s);
}
// Beak anchors in the trimmed sprites, measured in normalized image coordinates.
const KING_BEAK={
 idle:[.913,.32],taunt:[.88,.59],hover:[.82,.33],glide:[.81,.48],glide_down:[.935,.43],
 dive:[.945,.77],stunned:[.937,.886],hit:[.732,.406]
};
const KING_WIDTH={idle:64,taunt:75,hover:71,glide:97,glide_down:82,dive:74,stunned:83,hit:76,defeated:89};
const SCOUT_BEAK={idle:[.909,.275],fly:[.905,.731],dive:[.902,.73]};
function gull(x,y,pose,carry=false,king=false,width=null,face=king?-1:1,clock=null){
 const prefix=king?'def_king_':'def_scout_';
 const key=prefix+pose;
 const img=imgs[key];
 if(!img?.naturalWidth) return;
 const size=width??(king?KING_WIDTH[pose]:pose==='idle'?29:36);
 const height=size*img.naturalHeight/img.naturalWidth;
 const anchors=king?KING_BEAK:SCOUT_BEAK;
 const [u,v]=anchors[pose]??anchors.idle;
 const beakX=x+face*(u-.5)*size, beakY=y-(1-v)*height;
 const downstroke=king&&pose==='glide'&&clock!==null&&clock%.41>=.23;
 if(downstroke&&imgs.def_king_glide_down?.naturalWidth){
  // Match the beak between wing cels so the strawberry stays in the same grip.
  const next=imgs.def_king_glide_down;
  const alternativeSize=size*KING_WIDTH.glide_down/KING_WIDTH.glide;
  const alternativeHeight=alternativeSize*next.naturalHeight/next.naturalWidth;
  const [nextU,nextV]=KING_BEAK.glide_down;
  proportional('def_king_glide_down',beakX-face*(nextU-.5)*alternativeSize,
               beakY+(1-nextV)*alternativeHeight,alternativeSize,{flip:face<0});
 }else proportional(key,x,y,size,{flip:face<0});
 if(carry) strawberry(beakX,beakY+4,king?.8:.53);
}
function dog(x,y,frame,face=1,alpha=1){
 const key=imgs[frame]?.naturalWidth?frame:'idle0';
 ctx.globalAlpha=alpha;
 // The 224×168 cels share a planted paw line 166 pixels from the top.
 paintArt(key,x-28,y-41.5,56,42,face<0);
 ctx.globalAlpha=1;
}
function drawRalph(x,y,pose,face=1,ground=y){
 if(ground!==null) shadow(x,ground,28,.65);
 paintArt(pose,x-20.8,y-38.2,41.6,38.8,face<0);
}
function jakeIdleFrame(attentive){
 const breath=t%2.25;
 if(attentive) return breath<.38?'sniff':breath<.74?'jake_listen':'jake_attentive';
 if(t%4.8>4.66) return 'jake_blink';
 const idle=t%11;
 if(idle>9.60&&idle<10.24) return 'jake_stretch';
 if(idle>5.34&&idle<5.86) return Math.floor(t*9)%2?'jake_wag':'jake_stand';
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
 const stride=p.dash>0?7.5:speed>=88?5.4:3.4;
 const step=Math.floor(Math.max(0,renderX)/stride)%8;
 let frame=jakeIdleFrame(attentive);
 if(moving) frame=(speed>=88?'run':'jake_step')+step;
 const skidding=p.ground&&moving&&p.vx*p.face<0;
 if(skidding) frame='jake_skid';
 if(world.cardio?.height>1) frame='jump1';
 if(!p.ground) frame=p.vy<-294?'land':p.vy<-110?'jump1':p.vy<25?'jump0':'jump2';
 if(landing>.06&&p.ground) frame=landing>.13?'jake_land_hard':'land';
 if(p.bark>0) frame=p.bark>.22?'jake_bark_ready':p.bark<.065?'jake_bark_close':'bark';
 if(opening>=0&&opening<5) frame='sleep';
 if(greeting) frame=sceneTime<.3?'jump0':sceneTime%1.7<.76?'jake_attentive':'jake_breathe';
 if(boss?.toyTaken&&p.ground&&!skidding&&landing<=.06&&p.bark<=0){
  frame=moving?'jake_carry'+step:Math.floor(t*6)%2?'jake_toy_wag':'toy';
 }
 if(framePose) frame=framePose==='land'&&p.inv>0?'jake_hurt':framePose;
 if(state==='ending'||state==='end') frame='sleep';
 if(celebration) frame='jake_toy_wag';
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
 const holding=frame==='toy'||frame.startsWith('jake_toy')||frame.startsWith('jake_carry');
 if(boss?.toyTaken&&!holding&&!frame.includes('bark')&&frame!=='sleep'){
  const grip=frame==='jump1'?30:frame==='land'||frame==='jake_land_hard'?15:22;
  proportional('def_plush',x+p.face*23,y-grip+7,11,{flip:p.face<0});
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
 const rider=imgs.hd_def_josh_rider?.naturalWidth?'hd_def_josh_rider':'def_josh_rider';
 paintArt(rider,12.7-23*scale-gripX,-14.3-47*scale-gripY,64*scale,70*scale);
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
function workshopSpot(name){
 const ian=name==='Ian';
 if(renderX>2050) return ian?2423:2330;
 if(renderX>1290) return ian?dialog?.lines===gate.speech?1551:1518+33*clamp((renderX-1290)/75,0,1):1462;
 if(renderX>708) return ian?1101:1035;
 return ian?WORKSHOP_START.ian:WORKSHOP_START.dave;
}

function workshopPose(name){
 const line=dialog?.lines[dialog.i];
 if(world.brickBridgeReady===false&&dialog){
  if(name==='Dave') return dialog.elapsed<.44?'dave_brick_ready':'dave_brick_place';
  if(dialog.i===3) return 'ian_proud';
  if(dialog.i===1) return sceneTime%.48<.25?'ian_laugh':'ian_laugh_back';
  if(dialog.elapsed<.30) return 'ian_brick';
  return dialog.elapsed<.6?'ian_place_reach':'ian_place_press';
 }
 if(name==='Dave') return renderX<232||renderX>708&&renderX<1190?'dave_brick_ready':null;
 if(line?.[0]==='Ian'){
  if(line[2]==='puzzled') return 'ian_book';
  if(line[2]==='laughing') return sceneTime%.48<.25?'ian_laugh':'ian_laugh_back';
  if(line[2]==='surprised') return 'ian_surprise';
  if(dialog.lines===world.cameraScene) return 'ian_point';
  if(line[2]==='cheeky') return 'ian_gesture';
  return 'ian_talk';
 }
 if(renderX<284){
  if(dialog?.lines===world.intro&&dialog.i<3) return 'ian_book';
  return t%7<1.1?'ian_controller':t%7<1.55?'ian_controller_down':p.bark>0?'ian_look':null;
 }
 if(world.stopEffect?.id==='loose'&&t-world.stopEffect.at<1.7) return 'ian_brick';
 return null;
}

function brickAssemblyDrop(platform){
 if(world.brickBridgeReady!==false||dialog?.lines!==gate.speech) return 0;
 const delay=.13+clamp((platform.baseX-1585)/480,0,.72);
 return 25*(1-clamp((dialog.elapsed-delay)/.42,0,1))**2;
}

function workshopProps(){
 for(const [position,key,width] of [[144,'def_coffee_table',59],[144,'workshop_model',30],
  [1064,'def_coffee_table',50],[1064,'workshop_pieces',29],[1510,'workshop_plans',22]]){
  const x=position-renderCam;
  if(x<-45||x>W+45) continue;
  const base=key==='def_coffee_table'?FLOOR:key==='workshop_plans'?FLOOR-1:FLOOR-26;
  if(key==='def_coffee_table') shadow(x,FLOOR,width,.69);
  proportional(key,x,base,width);
 }
 if(!dialog&&introSeen&&p.x<278){
  const x=WORKSHOP_START.ian-renderCam;
  if(x>48&&x<W-48) text('BARK FOR A DAD JOKE',x,FLOOR-80,'#fff3cb',7,'center');
 }
}

function castAndScenes() {
 const speaker=dialog?.lines[dialog.i][0];
 const speakingActor=world.npcs.find(actor=>actor.name===speaker);
 const opening=openingBeat();
 const stop=nextStop();
 const [fixture,assistant]=STOP_FIXTURES[stop?.[0]]??[];
 const fixtureInView=stop&&stop[1]-renderCam>=-90&&stop[1]-renderCam<=W+90;
 if(idx===4) workshopProps();
 for(const actor of world.npcs){
  if(opening<0&&fixtureInView&&(actor.name===fixture||actor.name===assistant||fixture==='toolbox'&&actor.name==='Paul')) continue;
  if(idx===9&&boss.toyTaken&&actor.name==='Sandie') continue;
  if(idx===2&&actor.name==='Josh'&&!dialog) continue;
  if(actor.name==='Sandie'&&opening>=0&&opening<5) continue;
  const listener=actor===speakingActor?renderX:speakingActor?.x??renderX;
  let x=actor.x+(actor.offset??0)-renderCam;
  let movement=actor.moving?levelTime:null;
  let stagedPose=null,faceTarget=listener;
  if(idx===4){
   x=workshopSpot(actor.name)-renderCam;
   stagedPose=workshopPose(actor.name);
   if(actor.name==='Ian'&&!dialog&&renderX>1290&&renderX<1365&&p.vx>10) movement=(renderX-1290)/34;
   if(stagedPose?.startsWith('dave_')||stagedPose?.startsWith('ian_place')||stagedPose==='ian_brick'||
      dialog?.lines===gate.speech||dialog?.lines===world.intro&&dialog.i<3){
    faceTarget=workshopSpot(actor.name==='Ian'?'Dave':'Ian');
   }else faceTarget=movement!==null?x+renderCam+1:speaker&&speaker!==actor.name&&speakingActor?workshopSpot(speaker):renderX;
  }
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
  person(actor.name,x,FLOOR,1,actor.name===speaker,actor.moving?Math.sign(actor.offset):faceTarget<x+renderCam?-1:1,movement,stagedPose);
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
 if(idx===8&&!dialog&&canGreetRalph()) text('BARK TO GREET RALPH',PAW_GREETING_X-renderCam,FLOOR-62,'#fff3cb',7,'center');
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
 ['Grandma',29,183,.81],['Paul',70,185,.82],['Brendan',112,184,.79],
 ['Dev',154,184,.85],['George',198,183,.80],['Ian',240,185,.84],['Dave',282,183,.79],
 ['Emma',323,184,.82],['Josh',364,185,.82],['Adrian',407,183,.82],
 ['Mum',449,187,.82],['Bob',36,221,.94],['Adam',84,222,.96],
 ['Franklin',129,224,.98],['Katie',176,222,.93],['Sandie',307,223,1.02],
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
 for(let i=0;i<10;i++){
  const foam=(time*.31+i*.109)%1;
  const x=18+i*47+(foam-.5)*15;
  const y=143+(i%4)*4+foam*8;
  ctx.globalAlpha=.23*Math.sin(foam*Math.PI);
  rect(x,y,11+(i*5)%21,1,'#ffe8d5');
  rect(x+3,y-1,5+(i*3)%7,1,'#ffd0af');
 }
 ctx.globalAlpha=1;
}
function drawFinaleScene() {
 const beat=dialog.i;
 const ground=223;
 const speaker=dialog.lines[beat][0];
 rect(0,0,W,H,'#382632');
 if(beat<BEACH_DIALOGUE.length){
  scenePlate('coast',215,.30,ground);
  reunionSurf(dialog.elapsed);
  const speakerX=BEACH_REUNION.find(([name])=>name===speaker)?.[1]??219;
  for(const [name,x,y,scale] of BEACH_REUNION){
   const attention=name!==speaker&&Math.abs(x-speakerX)<94?speakerX:240;
   const pose=name==='Ian'?(name===speaker&&dialog.lines[beat][2]==='proud'?'ian_proud':name===speaker?'ian_gesture':'ian_reunion'):null;
   person(name,x,y,scale,name===speaker,x<attention?1:-1,null,pose);
  }
  shadow(219,ground,29,.8);
  const jakeBarks=beat===BEACH_DIALOGUE.length-1&&sceneTime<.32;
  if(jakeBarks) strawberry(236,ground-9,.7);
  dog(219,ground,jakeBarks?'bark':Math.floor(dialog.elapsed*5)%2?'jake_toy_wag':'toy');
  const ralphPose=speaker==='Franklin'&&sceneTime<.55?APPROVED_CAST.ralph.poses.bark:
   speaker==='Jake'&&sceneTime<.65&&imgs.def_ralph_sniff?.naturalWidth?'def_ralph_sniff':APPROVED_CAST.ralph.poses.idle;
  drawRalph(263,ground,ralphPose,-1);
 } else {
  scenePlate('house44',210,.49,ground);
  person('Grandma',205,ground,1.04,speaker==='Grandma',-1);
  person('Adrian',312,ground,1.04,speaker==='Adrian',-1);
  person('Sandie',367,ground,1.04,speaker==='Sandie',-1);
  if(beat>=BEACH_DIALOGUE.length+INVOICE_DIALOGUE.length){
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
 const approach=clamp(dialog.elapsed/.66,0,1);
 const landing=1-(1-approach)**2;
 scenePlate('beach_arena',374,.53+.05*landing,208);
 const x=357-61*landing, y=137+67*landing;
 shadow(x,208,44+13*landing,.24+.48*landing);
 gull(x,y,approach<1?'glide':'idle',true,true,101,-1,dialog.elapsed);
 shadow(121,208,24,.65);
 dog(121,208,'idle1');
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
  const {canvas,g}=makePaper(80,80);
  g.translate(40,40);
  g.rotate(frame*Math.PI/8);
  g.drawImage(sprite,-30,-30,60,60);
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
   gull(x+310*flight,FLOOR-152*flight,'glide',false,true,null,1,sinceCatch-.48);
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
 const gust=kingGust();
 drawKingWind(gust);
 if(visible){
  const airborne=Math.max(0,FLOOR-king.y);
  shadow(x,FLOOR,43+airborne*.08,Math.max(.14,.65-airborne/220));
  const rightward=boss.phase===1&&(boss.hp===1||boss.hp===3&&boss.time>=1.12);
  const struck=levelTime-(boss.struckAt??-1)<.18;
  const pose=struck?'hit':!boss.introduced?'idle':gust<0?'taunt':king.pose;
  gull(x,king.y,pose,true,true,null,rightward?1:-1,boss.time);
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
 rect(179,53,122,12,'#4a3039');
 rect(180,54,120,10,'#2e2638');
 for(let i=0;i<3;i++){
  const segment=184+i*39, filled=i<boss.hp;
  rect(segment,56,34,6,filled?'#954c52':'#523744');
  if(filled) rect(segment,56,34,2,'#edaa82');
 }
}
function drawKingWind(gust){
 if(!gust) return;
 const right=boss.x-renderCam+96;
 // Saffron flecks gather before the bright low streaks move across the sand.
 const warning=gust<0;
 const speed=warning?28:145;
 for(let i=0;i<12;i++){
  const drift=(boss.time*speed+i*37)%306;
  const at=right-drift;
  const y=FLOOR-11-(i*13)%64;
  if(at<-25||at>W+25) continue;
  if(warning) rect(at,y,2,1,'#edb879b8');
  else {
   const length=6+Math.round(gust*(9+i%3*4));
   line(at,y,at-length,y+1,'#f9e5bdba',1);
   rect(at-length-6,y+2,3,1,'#f4c38b80');
  }
 }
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
 if(reducedMotion()) return;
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
function drawTitleGarden(){
 const ground=227;
 rect(0,0,W,H,'#382e35');
 scenePlate('house44_garden',383,.54,ground);
 const animate=!reducedMotion();
 const beat=animate?t%7.2:1;
 const leaping=beat>2.45&&beat<3.16;
 const carrying=beat>=3.16&&beat<5.22;
 const leap=leaping?(beat-2.45)/.71:0;
 const arc=Math.sin(leap*Math.PI);
 const returning=beat>=5.22&&beat<6.28;
 const retreat=returning?(beat-5.22)/1.06:0;
 const x=350+17*(carrying?1:leaping?leap:returning?1-retreat:0);
 const frame=carrying?(beat%1<.49?'jake_toy_wag':'toy'):leaping?'jump1'
  :returning?'jake_step'+Math.floor(retreat*12)%8:beat<2.1?'jake_attentive':'jake_breathe';
 shadow(x,ground,52,.72-.34*arc);
 if(!carrying){
  shadow(393,ground,21,.82-.3*arc);
  proportional('def_plush',393,ground-arc*13,24);
 }
 proportional(frame,x,ground-arc*16,72,{flip:returning});
 if(animate) for(let i=0;i<7;i++){
  const drift=(i*67+t*(5+i%3))%W;
  const y=77+i*18+Math.round(Math.sin(t*1.25+i)*6);
  rect(drift,y,2+(i%2),1,i%2?'#f2ca816b':'#a9be6796');
 }
}
function draw() {
 if(state==='menu'){
  drawTitleGarden();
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
 if(idx===4&&dialog&&dialog.lines===world.cameraScene&&dialog.i===0){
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
 if(shake>0&&options.screenShake&&!reducedMotion()) ctx.translate(Math.round(Math.sin(t*90)*2),0);
 scenery();
 drawLocationAtmosphere();
 drawPawprints();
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
  const gait=pace>=75||celebrating?'run':'walk';
  const step=Math.floor(Math.max(0,ralph.x)/(gait==='run'?4.5:3.2))%8;
  const idle=t%8.4;
  const frame=greetingBark||celebrating&&Math.sin(levelTime*10)>.35?actor.poses.bark
   :pace>18||celebrating?`def_ralph_${gait}${step?'_'+step:''}`
   :idle>7.29?'def_ralph_sit':idle>4.9&&idle<5.6?'def_ralph_sniff':idle%2.1>1.15?'def_ralph_breathe':actor.poses.idle;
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
  // Keep the warning clear of the King's airborne silhouette and health bar.
  const bannerY=boss?.introduced&&!boss.toyTaken?245:67;
  rect((W-width)/2,bannerY,width,17,'#432e3de8');
  rect((W-width)/2,bannerY,width,1,'#d8a774');
  text(words,W/2,bannerY+11,'#fff1d2',8,'center');
 }
 rect(0,0,W,2,'#432c3e');
 rect(0,0,W*clamp(p.x/world.length,0,1),2,'#eab968');
 ctx.restore();
}
