const BARRIER_PALETTES={
 oak:['#412b31','#694239','#9f6850','#d49c65'],closet:['#372833','#674348','#9d6962','#d6a081'],
 patio:['#3a343e','#726059','#a88062','#e0ba8b'],garden:['#3b4230','#646849','#919263','#c7ba7a'],
 park:['#344237','#4c6350','#7c9262','#b5b979'],course:['#34323f','#665661','#ae655a','#edac85'],
 gym:['#363444','#5e576d','#8c8497','#d0b6a1'],shutter:['#333044','#50485b','#817384','#bbaaab'],
 workrail:['#48343a','#755048','#b58162','#edb982'],curtain:['#39263f','#563553','#855381','#d489a5'],
 velvet:['#3d2335','#672b3b','#9d4653','#e09983'],foam:['#303846','#4b606e','#82939c','#e2bd7a'],
 breakwater:['#42414b','#686373','#91858a','#c1a590']
};
const BARRIER_FRAMES=new Map();

function barrierFrame(kind){
 if(BARRIER_FRAMES.has(kind)) return BARRIER_FRAMES.get(kind);
 const p=BARRIER_PALETTES[kind], [edge,shade,mid,light]=p;
 const {canvas,g}=makePaper(102,318);
 g.scale(3,3);
 const fill=(x,y,w,h,color)=>area(g,color,x,y,w,h);
 const oak=kind==='oak'||kind==='closet'||kind==='patio';
 const cloth=kind==='curtain'||kind==='velvet';
 const rails=['garden','park','course','gym','workrail'].includes(kind);
 fill(1,5,32,100,edge);
 fill(3,6,28,97,mid);
 fill(5,9,24,93,shade);
 if(oak){
  fill(7,12,20,80,edge);fill(8,13,18,78,mid);
  for(let y of [16,46,72]){
   fill(9,y,16,17,shade);fill(10,y+1,14,14,kind==='patio'?'#557480':mid);
   fill(10,y+1,13,1,light);
   for(let i=0;i<5;i++){
    const x=10.5+i*2.5,y0=y+2+(i*7)%6;
    if(kind==='patio'){
     fill(x,y0,.33,5,'#adc6bb7f');
     fill(x+.66,y0+1,.66,4,'#e5e6c35e');
    }else{
     fill(x,y0,.33,6+i%3,shade+'a0');
     fill(x+.33,y0+1,.33,4+i%3,light+'86');
    }
   }
  }
  fill(22,62,4,3,'#ead297');fill(25,64,2,3,edge);
  fill(22.33,62.33,2.66,.33,'#fff2b6');
 }else if(cloth){
  for(let x=6;x<29;x+=6){
   fill(x,11,4,87,mid);fill(x+1,12,1,75,light+'90');fill(x+4,9,2,91,edge);
   fill(x+.66,12,.33,76,light+'6a');fill(x+2.33,13,.66,74,shade+'99');
   for(let y=20;y<95;y+=11) fill(x+2,y,.66,4,light+'50');
  }
  fill(6,85,23,3,light);fill(6,89,23,2,'#d4aa7060');
 } else if(rails){
  g.clearRect(6,15,22,85);
  for(let x=8;x<28;x+=6){fill(x,17,3,81,shade);fill(x,17,1,81,light);}
  for(let y of [18,43,69,94]){
   fill(5,y,24,7,edge);fill(5,y,24,4,mid);fill(6,y,21,1,light);
  }
 } else {
  for(let y=12;y<99;y+=9){
   fill(6,y,22,8,mid);fill(6,y+1,21,1,light+'a0');fill(8,y+6,20,2,edge);
   fill(7,y+2.33,20,.33,light+'60');fill(8,y+4.66,18,.33,shade+'90');
   fill(8,y+3,1,1,light+'85');fill(25,y+3,1,1,shade+'bf');
  }
 }
 fill(2,5,30,4,light);fill(2,9,2,93,light+'90');
 fill(3,101,28,3,edge);
 fill(5,13,3,3,'#d4bd9c');fill(26,13,3,3,'#d4bd9c');
 fill(5,95,3,3,'#d4bd9c');fill(26,95,3,3,'#d4bd9c');
 for(const y of [14,96]) for(const x of [6,27]) fill(x,y,1,.33,edge);
 BARRIER_FRAMES.set(kind,canvas);
 return canvas;
}
function sceneSign(label,x,y,color='#734c43'){
 ctx.save();
 ctx.font='bold 7px monospace';
 const width=Math.max(34,ctx.measureText(label).width+12);
 ctx.restore();
 rect(x-width/2,y-11,width,13,'#332633');
 rect(x-width/2+1,y-10,width-2,10,color);
 rect(x-width/2+2,y-10,width-4,1,'#d8ab7380');
 text(label,x,y-2,'#ffe8b8',7,'center');
}
function gatePost(x,y,color){
 rect(x-3,y,6,FLOOR-y,'#3b3039');
 rect(x-2,y+1,4,FLOOR-y-2,color);
 rect(x-2,y+1,1,FLOOR-y-2,'#dcb89585');
 rect(x-5,FLOOR-3,10,3,'#51404a');
}
function drawFenceGate(x,kind,label,progress){
 const [edge,shade,mid,light]=BARRIER_PALETTES[kind];
 const top=FLOOR-79, span=54;
 const track=kind==='course'||kind==='gym'||kind==='workrail';
 shadow(x+26,FLOOR,66,.76);
 // The fence wings sit behind the path. The hinged centre fills the playable lane.
 for(const y of [FLOOR-52,FLOOR-32]){
  line(x+span-2,y,x+span+35,y-6,edge,6);
  line(x+span-2,y-1,x+span+35,y-7,mid,3);
 }
 gatePost(x+span+33,FLOOR-57,mid);
 gatePost(x+span,top+3,mid);
 gatePost(x+2,top,mid);
 const width=span*Math.max(.06,1-progress);
 if(progress<.999){
  if(!track){
   for(let j=0;j<width-7;j+=7){
    rect(x+4+j,top+14,5,60,edge);
    rect(x+5+j,top+15,3,58,mid);
    rect(x+5+j,top+16,1,55,light);
   }
   line(x+4,FLOOR-14,x+width-2,top+21,shade,4);
  }
  for(const dy of [8,39,66]){
   rect(x+3,top+dy,width-2,6,edge);
   rect(x+3,top+dy,width-2,3,mid);
   rect(x+4,top+dy,width-4,1,light);
   if(track&&dy===39) for(let j=5;j<width-6;j+=12){
    line(x+j,top+dy+4,x+j+4,top+dy,'#efd4a3',2);
   }
  }
 }
 const signal=progress>.88?'#a9cb88':'#dfa77a';
 rect(x+span-6,top-8,12,11,edge);
 rect(x+span-3,top-6,6,5,signal);
 sceneSign(label,x+span/2,top-4,shade);
}
function drawBarrier(barrier,progress=0){
 if(!barrier) return;
 const x=barrier.x-renderCam;
 if(x<-85||x>W+85) return;
 const [kind,label]=barrier.style;
 if(kind==='boarding') return;
 if(['garden','park','course','gym','workrail'].includes(kind)){
  drawFenceGate(x,kind,label,progress);
  return;
 }
 if(kind==='foam'){
  const out=progress*progress;
  for(let i=0;i<4;i++){
   const dx=i%2===0?-1:1;
   const y=FLOOR-19*i-Math.sin(progress*Math.PI)*(15+i*5);
   ctx.globalAlpha=1-Math.max(0,progress-.66)/.34;
   proportional('def_foam_stack_new',x+15+out*(17+15*i)*dx,y,37-i*4);
  }
  ctx.globalAlpha=1;
  if(progress<.1) sceneSign(label,x+12,FLOOR-92);
  return;
 }
 if(kind==='coast-gate'){
  const side=barrier.side??1;
  const back=x+side*11;
  const lift=progress*68;
  shadow(x+side*12,FLOOR,31,.62);
  for(const pos of [x,back+side*19]){
   rect(pos-3,FLOOR-78,7,78,'#4a3731');
   rect(pos-2,FLOOR-77,2,76,'#ae8862');
   rect(pos-3,FLOOR-79,7,3,'#d3a677');
  }
  ctx.save();
  ctx.beginPath();ctx.rect(Math.min(x,back+side*19)-4,FLOOR-79,38,79);ctx.clip();
  for(let j=0;j<5;j++){
   const y=FLOOR-68+j*12-lift;
   line(x,y,back+side*18,y+4,'#896248',7);
   line(x,y-2,back+side*18,y+2,'#d1a375',1);
  }
  ctx.restore();
  if(progress<.85) sceneSign(label,x+side*14,FLOOR-85);
  return;
 }
 const [edge,shade,mid,light]=BARRIER_PALETTES[kind];
 if(kind==='breakwater'){
  const bank=FLOOR+25*progress;
  for(const [dx,dy,w] of [[18,0,44],[39,-6,36],[26,-15,34],[43,-26,27]])
   proportional('def_barrel',x+dx+progress*42,bank+dy,w);
  gatePost(x+9,FLOOR-90,mid);
  gatePost(x+56,FLOOR-86,mid);
  if(progress<.95){
   line(x+8,FLOOR-81,x+58,FLOOR-75,'#ad875a',4);
   line(x+8,FLOOR-82,x+58,FLOOR-76,'#e0b681',1);
   sceneSign(label,x+34,FLOOR-87);
  }
  return;
 }
 const span=kind==='shutter'?57:kind==='curtain'||kind==='velvet'?65:40;
 const base=FLOOR;
 const top=base-103;
 const swing=kind==='oak'||kind==='closet'||kind==='patio';
 const retract=kind==='curtain'||kind==='velvet';
 shadow(x+span/2,FLOOR,span+9,.78);
 rect(x+span+4,top+9,11,94,shade+'a0');
 rect(x+span+4,top+78,12,4,light+'9a');
 gatePost(x+2,top,mid);gatePost(x+span+1,top+6,mid);
 rect(x-2,top-1,span+9,5,edge);rect(x,top-2,span+5,2,light);
 ctx.save();
 ctx.beginPath();ctx.rect(x+3,top+4,span-4,103);ctx.clip();
 const leaf=barrierFrame(kind);
 if(swing) paintPixels(leaf,x+1,base-106,span*Math.max(.09,1-progress),106);
 else if(retract){
  paintPixels(leaf,x+1-progress*(span-6),base-106,span,106);
 }else paintPixels(leaf,x+1,base-106-progress*100,span,106);
 ctx.restore();
 if(progress<.15) sceneSign(label,x+span/2,top-4,shade);
}
function drawRouteBarriers(){
 const barrier=routeObstruction();
 drawBarrier(barrier);
 drawBarrier(arenaRear());
 const opening=world.openingRoute;
 if(opening){
  const progress=clamp((t-opening.at)/ROUTE_OPEN_TIME,0,1);
  if(progress<1) drawBarrier(opening,1-(1-progress)**2);
 }

}

function toolbox(x,amount){
 const img=imgs.prop_toolbox;
 const w=40,h=w*149/191;
 shadow(x,FLOOR,w,.7);
 if(!amount||!img?.naturalWidth){proportional('prop_toolbox',x,FLOOR,w);return;}
 ctx.drawImage(img,0,68,191,81,x-w/2,FLOOR-h*.55,w,h*.55);
 rect(x-w/2+2,FLOOR-h*.58,w-4,5,'#43303a');
 rect(x-w/2+3,FLOOR-h*.57,w-6,1,'#e38863');
 ctx.save();
 ctx.translate(x-w/2,FLOOR-h*.54);
 ctx.rotate(-amount*.54);
 ctx.drawImage(img,0,0,191,69,0,-h*.46,w,h*.36);
 ctx.restore();
}
function propAt(key,x,y,width){
 if(x<-105||x>W+105) return;
 if(y>=FLOOR-2) shadow(x,FLOOR,width*.82,.74);
 proportional(key,x,y,width);
}
function paintBoardingVan(){
 const x=TRANSIT_X-renderCam, width=TRANSIT_WIDTH;
 if(x<-width||x>W+width) return;
 const img=imgs.def_transit;
 const height=width*244/507;
 const left=x-width/2,top=FLOOR-height;
 const open=transitOpening();
 propAt('def_transit',x,FLOOR,width);
 if(open<=0||!img?.naturalWidth){
  if(nextStop()?.[0]==='transit') sceneSign('WAIT FOR PAUL',TRANSIT_DOOR-renderCam,FLOOR-height-3);
  return;
 }
 const doorX=left+width*.369,doorY=top+height*.074;
 const doorW=width*.259,doorH=height*.763;
 const amount=clamp(open*1.2,0,1);
 const shift=doorW*.89*amount;
 rect(doorX,doorY,doorW,doorH,'#40404c');
 rect(doorX+3,doorY+2,doorW-7,doorH-8,'#242433');
 rect(doorX+4,doorY+doorH-10,doorW-7,6,'#6e625f');
 rect(doorX+1,doorY+doorH-3,doorW+2,3,'#b7ac9c');
 rect(doorX+1,doorY+doorH+3,16,3,'#6e646c');
 rect(doorX+2,doorY+doorH+3,13,1,'#c6b09a');
 const srcX=img.naturalWidth*.369,srcY=img.naturalHeight*.074;
 ctx.drawImage(img,srcX,srcY,img.naturalWidth*.259,img.naturalHeight*.763,
               doorX-shift,doorY,doorW,doorH);
 if(world.boardAt===undefined&&Math.abs(p.x-TRANSIT_DOOR)<96) sceneSign('BOARD',TRANSIT_DOOR-renderCam,FLOOR-height-3);
}
function drawJourney(){
 rect(0,0,W,H,'#382632');
 const trip=clamp(dialog.elapsed/2.1,0,1);
 scenePlate('flat_driveway',416,.16+trip*.48,235);
 const x=111+trip*198;
 shadow(x,235,133,.85);
 proportional('def_transit',x,235,147);
 for(let i=0;i<3;i++) rect(x-87-i*11,227+i%2*3,6,1,'#efd1ad9c');
 if(dialog.i>0){
  gull(245+trip*167,127-trip*24,'fly',true);
  text('HOUSE 44 → THE FLAT',242,64,'#ffe9b4',11,'center');
 }
}
function paintRecording(x,channel,active){
 propAt('def_sound_switch',x,FLOOR-13,22);
 rect(x-13,FLOOR-16,26,3,'#66535e');
 line(x-9,FLOOR-14,x-12,FLOOR-1,'#776269',2);
 line(x+9,FLOOR-14,x+12,FLOOR-1,'#776269',2);
 const colors={BASS:'#efb17d',VOICE:'#acd9ed',SQUEAK:'#ecb8df',PLAYBACK:'#e4b979'};
 const y=FLOOR-42;
 rect(x-18,y-6,36,12,'#31253f');
 for(let i=0;i<9;i++){
  const phase=(active?t*14:t*3)+i*.79;
  const h=2+Math.floor(Math.abs(Math.sin(phase))*(active?8:4));
  rect(x-14+i*3,y-h/2,2,h,colors[channel]);
 }
 if(active) sceneSign(channel,x,y-9,'#69465e');
}
function paintFixture(stop,active){
 const [id,at,method]=stop;
 const x=at-renderCam;
 if(x<-90||x>W+90) return;
 const [type,arg]=STOP_FIXTURES[id]??[];
 if(!type) return;
 const completed=world.stops.has(id);
 const thisEffect=world.stopEffect?.id===id?clamp((t-world.stopEffect.at)/.62,0,1):1;
 const fixtures=['toolbox','basket','mic','camera','remote','scarf','flowers','pad','sweets'];
 if(!active&&thisEffect===1&&!fixtures.includes(type)) return;
 if(id==='phone') propAt('v13_phone',x-15,FLOOR,17);
 if(APPROVED_CAST[type.toLowerCase()]){
  const face=p.x<at+arg?-1:1;
  person(type,x+arg,FLOOR,1,thisEffect<1,face);
 }else switch(type){
  case 'toolbox':
   // The physical toolbox draws its own rotating lid.
   if(active||thisEffect<1) person('Paul',x+32,FLOOR,1,thisEffect<1,p.x<at+32?-1:1);
   break;
  case 'basket':{
   const reveal=world.reveal?.id===id?clamp((levelTime-world.reveal.at)/.38,0,1):1;
   const rustle=Math.sin(reveal*Math.PI*4)*(1-reveal)*3;
   propAt('prop_laundry',x-17+rustle,FLOOR,43);
   if(arg&&(active||thisEffect<1)) person(arg,x+36,FLOOR,1,thisEffect<1,p.x<at+36?-1:1);
   break;
  }
  case 'flowers':break;
  case 'window':propAt('def_feather_new',x+7,FLOOR-47,17);break;
  case 'feather':{
   if(completed) break;
   const y=interactionSurface(at)-3;
   shadow(x,y+2,13,.55);
   drawPickup('def_feather_new',x,y,18);
   break;
  }
  case 'line':
   if(id!=='start'&&active) for(let dx=-20;dx<23;dx+=9) rect(x+dx,FLOOR+2,6,2,'#e9c19d');
   break;
  case 'channel':paintRecording(x+24,arg,thisEffect<1);break;
  case 'mic':
   propAt('prop_microphone',x-8,FLOOR-16,17);
   line(x-9,FLOOR-19,x-5,FLOOR-2,'#9c8897',2);line(x-14,FLOOR-1,x+3,FLOOR-1,'#534957',3);
   paintRecording(x+24,arg,(world.vocalPulse??0)>levelTime);
   if(active&&world.vocalFirstTake&&Math.abs(p.x-at)<85)
    text('TAKE 2',x+22,FLOOR-20,'#ffe3a9',8,'center');
   break;
  case 'brick':{
   const q=world.platforms.find(q=>q.behavior==='move');
   const lift=id==='lift';
   const pos=lift?q.x+q.w/2-renderCam:x+36*thisEffect*Number(completed);
   const y=(lift?q.y-1:FLOOR)-Math.sin(thisEffect*Math.PI)*Number(completed)*13;
   if(!completed||thisEffect<1) propAt(arg,pos,y,18);
   break;
  }
  case 'trolley':if(!world.trolley) {
   propAt('v14_brick_car',x-21,FLOOR,33);proportional('def_brick_red_new',x-21,FLOOR-16,17);
  }break;
  case 'bridge':break;
  case 'camera':
   line(x+35,FLOOR,x+35,FLOOR-99,'#4e3c37',6);
   line(x+33,FLOOR,x+33,FLOOR-99,'#958071',1);
   proportional('v14_camera',x+22,FLOOR-76,33);break;
  case 'lane':
   for(let i=0;i<3;i++) rect(x-21+i*17,FLOOR+3,9,2,'#f1bf8999');
   break;
  case 'foam':
   if(!completed) propAt('def_foam_stack_new',x,FLOOR,38);
   else if(thisEffect<1) for(let i=0;i<3;i++) proportional('def_foam_stack_new',x+thisEffect*(20+i*17),FLOOR-18*Math.sin(Math.PI*thisEffect),22-i*4);
   break;
  case 'sweets':
   propAt('def_coffee_table',x,FLOOR,52);
   if(!completed) propAt('def_sweets',x,FLOOR-20,22);
   else if(thisEffect<1) proportional('def_sweets',x+thisEffect*48,FLOOR-18-30*thisEffect,21);
   break;
  case 'pad':
   propAt('def_rhythm_pad',x,FLOOR+1,42);
   if(thisEffect<1) rect(x-16,FLOOR-11,32,2,'#ffdb95');
   break;
  case 'bed':
   break;
  case 'flag':if(world.reveal?.id!=='flag'&&!completed) proportional('strawberry_flag',x-15,interactionSurface(at)-2,28);break;
  case 'remote':break;
  case 'crate':break;
  case 'scarf':proportional('strawberry_scarf',x-13*thisEffect*Number(completed),interactionSurface(at)+3,30);break;
 }
 if(id!=='start'&&id!=='bark'&&active&&Math.abs(at-p.x)<100&&world.reveal?.id!==id&&!['land','bounce','floor','route','aerial','touch','approach'].includes(method)){
  const mark=method==='jump'?'JUMP':method==='dash'?'ZOOMIES':method==='cardio'?'TREADMILL':'BARK';
  sceneSign(mark,x,FLOOR-(arg&&typeof arg==='number'?58:48));
 }
}
function drawPickup(key,x,y,width,highlight=true){
 const height=proportional(key,x,y,width);
 if(!height||!highlight) return;
 const bright=reducedMotion()||Math.sin(t*4+x*.023)>.24;
 const px=x+width*.40, py=y-height-2;
 rect(px-1,py,3,1,bright?'#fff1a9':'#d8a56f');
 rect(px,py-1,1,3,bright?'#fff1a9':'#d8a56f');
}
function drawStopPickup(){
 const data=world.reveal;
 if(!data) return;
 const item=revealPosition(data);
 const x=item.x-renderCam;
 if(x<-30||x>W+30) return;
 shadow(x,data.ground,data.w*.8,item.lift?.32:.65);
 drawPickup(data.key,x,item.y,data.w,item.landed);
}
function drawGateFixture(){
 const x=gate.x-renderCam;
 if(x<-95||x>W+95) return;
 if(idx===0){
  const returned=dialog?.lines===gate.speech;
  if(!gate.done&&world.stops.has('hall')||returned){
   const face=p.x<gate.x+6?-1:1;
   person('Paul',x+6,FLOOR,1,returned&&dialog.i===0,face);
   if(returned) proportional('strawberry_keys',x+6+face*10,FLOOR-15,13);
  }
 }else if(idx===1&&!gate.done) person('Sandie',x-19,FLOOR,1,p.bark>0,p.x<gate.x-19?-1:1);
 else if(idx===3) paintRecording(x,'PLAYBACK',world.stopEffect?.id==='bark');
 else if(idx===4){
  propAt('v14_brick_bin',x-62,FLOOR,40);
  ['def_brick_blue_new','def_brick_red_new','def_brick_yellow_new'].forEach((key,i)=>{
   if(!clues[i]?.taken) return;
   const progress=gate.done?clamp((levelTime-(world.bridgeTime??-3))/.62,0,1):0;
   if(progress<1) proportional(key,x-10+i*10+progress*(110+i*28),FLOOR-16-30*Math.sin(Math.PI*progress),14);
  });
 }else if(idx===6&&!gate.done) propAt('def_rhythm_pad',x,FLOOR,36);
 else if(idx===7&&!gate.done&&world.stops.has('laundry')){
  person('Mali',x+22,FLOOR,1,p.bark>0,p.x<gate.x+22?-1:1);
  if(!gate.done){
   const drop=gate.x-38;
   drawPickup('def_feather_new',drop-renderCam,interactionSurface(drop)-2,17);
  }
 }else if(idx===9&&(!gate.done&&world.stops.has('scarf')||dialog?.lines===gate.speech&&dialog.i===0)){
  person('Bob',x+4,FLOOR,1,p.bark>0,p.x<gate.x+4?-1:1);

 }
 if(!gate.done&&gate.kind==='bark'&&!nextStop()&&Math.abs(gate.x-p.x)<110)
  sceneSign(idx===4?'BARK TO DAVE':idx===3?'PLAY MIX':idx===9?'BARK BY BOB':'BARK',x,FLOOR-65);
}
function smallCheckpoint(){
 const x=checkpoint-renderCam;
 if(checkpoint<=40||x<-15||x>W+15||gapAt(checkpoint)) return;
 const y=FLOOR-13;
 rect(x-1,y+4,2,9,'#533e35');
 rect(x-5,y-4,10,8,'#5b3f40');
 rect(x-4,y-3,8,6,'#e9bb79');
 rect(x-3,y-1,6,4,'#8f5047');
 rect(x-1,y-2,2,1,'#f0d6a2');
 rect(x-2,y,1,1,'#ffe4b2');rect(x+1,y,1,1,'#ffe4b2');
}
function raceBanner(at,label){
 const x=at-renderCam;
 if(x<-86||x>W+86) return;
 const y=FLOOR-110;
 for(const side of [x-52,x+52]){
  shadow(side,FLOOR,11,.78);
  rect(side-2,y-5,4,FLOOR-y+4,'#53383c');
  rect(side-1,y-5,1,FLOOR-y+3,'#bd9a85');
  rect(side-4,FLOOR-3,8,3,'#66504c');
 }
 for(let i=0;i<20;i++) for(let row=0;row<2;row++){
  const dy=Math.sin(i*Math.PI/20)*3;
  rect(x-50+i*5,y+dy+row*5,5,5,(i+row)%2?'#f9e3c7':'#a64547');
 }
 sceneSign(label,x,y-3,'#78434b');
 for(let i=0;i<10;i++) for(let row=0;row<2;row++)
  rect(x-25+i*5+row,FLOOR-7+3*row,5,3,(i+row)%2?'#eadbc1':'#995854');
}
function drawStopFixtures(){
 const active=nextStop();
 smallCheckpoint();
 if(idx===2){
  raceBanner(RACE_START_X,'START');
  raceBanner(world.length-70,'FINISH');
 }
 for(const stop of CHAPTER_STOPS[idx]) paintFixture(stop,stop===active);
 if(world.trolley?.active){
  const x=world.trolley.x-renderCam;
  propAt('v14_brick_car',x,FLOOR,36);
  proportional('def_brick_red_new',x,FLOOR-17,17);
  const wheel=t*18%3;
  rect(x-13+wheel,FLOOR-2,3,1,'#d6bd98');rect(x+10-wheel,FLOOR-2,3,1,'#d6bd98');
 }
 drawStopPickup();
 drawGateFixture();
}

function drawOptionalFixtures(){
 const [at,height,name]=world.secret;
 const x=at-renderCam;
 if(x<-40||x>W+40) return;
 const found=secrets.has(name),y=FLOOR-height;

 if(idx===1&&!found) proportional('strawberry_remote',x-5,FLOOR-24,15);
 if(idx===2&&!found){
  const shoulder=world.platforms.find(q=>q.kind==='lowwall'&&at>=q.x&&at<=q.x+q.w);
  const base=shoulder?topOf(shoulder,at):FLOOR;
  shadow(x,base,12,.48);
  proportional('def_cone_new',x,base,18);
 }
 if(idx===3&&gate.done&&!found){
  line(x-9,FLOOR-29,x-9,FLOOR-3,'#aa97a5',2);
  proportional('prop_microphone',x-9,FLOOR-22,17);
 }
 if(idx===4&&!found){
  proportional('def_brick_blue_new',x-4,y-1,21);
  proportional('def_brick_yellow_new',x-12,y-7,11);
  proportional('def_brick_red_new',x+5,y-4,9);
 }
 if(idx===5){
  propAt('v13_phone',x,FLOOR,19);
  if(!found&&Math.abs(p.x-at)<61) sceneSign(touchLayout.matches?'BARK FOR A PHOTO':'PHOTO · SPACE / E',x,FLOOR-42);
  const flash=levelTime-(world.gymPhotoAt??-1);
  if(flash>=0&&flash<.3) text('✦',x-5,FLOOR-35,'#fff6b4',16,'center');
 }
 if(idx===7&&world.sockRevealed&&!found){
  const bob=reducedMotion()?0:Math.max(0,1-(levelTime-(world.sockAt??-1))/.34)*6;
  drawPickup('strawberry_sock',x,FLOOR-1-bob,17);
 }
 if(idx===9&&found&&t-(world.remoteAt??-1)<.62){
  const rise=Math.sin(Math.PI*clamp((t-world.remoteAt)/.62,0,1));
  proportional('strawberry_remote',x+rise*8,y-rise*17,24);
 }
}
