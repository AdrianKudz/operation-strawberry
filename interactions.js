/* A route boundary uses the same coordinate for movement and its visible barrier. */
const ROUTE_GATES=[
 ['oak','BACK GARDEN'],['patio','PATIO'],['foam','FOAM'],['curtain','PLAYBACK'],
 ['shutter','BRIDGE CONTROL'],['foam','SOFT FOAM'],['velvet','MAIN STAGE'],
 ['oak','LANDING'],['park','PITCH GATE'],['shutter','SEAFRONT']
];
const STOP_BARRIERS={
 cushion:['oak','HALL'],toolbox:['closet','TOOLS'],hall:['oak','BACK HALL'],garden:['garden','GARDEN PATH'],transit:['boarding','WAIT FOR PAUL'],
 furniture:['oak','LOUNGE'],patio:['patio','PATIO'],windowsill:['garden','DRIVEWAY'],driveway:['garden','STREET'],
 start:['course','START'],ramp:['course','RAMP RUN'],boost:['course','BOOST LANE'],tabletop:['course','STUNT LANE'],sprint:['course','FINISH'],
 curtains:['curtain','STUDIO'],bass:['curtain','LIVE ROOM'],bark:['shutter','VOCAL BOOTH'],squeak:['curtain','WINDOW BOOTH'],
 playback:['shutter','PLAYBACK'],curtainExit:['curtain','STUDIO EXIT'],
 lift:['shutter','LIFT BAY'],switch:['shutter','TROLLEY BAY'],loose:['shutter','ASSEMBLY'],bridge:['workrail','WORKBENCH'],camera:['shutter','CAMERA BAY'],
 belt:['gym','WARM-UP'],ball:['gym','TRAINING'],foam:['gym','FOAM LANE'],cardio:['gym','CARDIO'],packet:['oak','GYM EXIT'],
 rehearsal:['velvet','REHEARSAL'],rig:['shutter','LIGHTING'],bow:['velvet','STAGE EXIT'],
 phone:['oak','BEDROOM'],underbed:['closet','BEDROOM'],laundry:['closet','LAUNDRY'],door:['oak','HALL'],
 ralph:['park','PARK PATH'],practice:['park','PRACTICE'],flag:['park','CLUB PATH'],goodbye:['park','PARK EXIT'],
 remote:['closet','STORAGE'],clutter:['shutter','STORE ROOM'],scarf:['closet','COAT STORE']
};
const EXIT_STAGING=[['road','THE FLAT'],['road','STUNT COURSE'],['road','STUDIO'],['curtain','EXIT'],
 ['shutter','WORKSHOP EXIT'],['oak','GYM EXIT'],['velvet','STAGE DOOR'],['oak','HALL'],['road','BOB’S PLACE'],['road','SANDIE']];
const STOP_PICKUPS={
 hall:['strawberry_keys',22,-4,26,'keys'],laundry:['def_feather_new',21,0,27,'feather'],
 flag:['strawberry_flag',22,0,45,'cloth'],scarf:['def_binoculars',27,0,32,'latch']
};
const ROUTE_OPEN_TIME=.46;
const TRANSIT_X=2508;
const TRANSIT_DOOR=2507;
const TRANSIT_WIDTH=165;

function routeBarrier(id,limit,style){
 return {id,limit,x:limit+p.w/2,style};
}
function routeObstruction(stop=nextStop()){
 const local=stop&&stopBarrier(stop);
 if(!gate.done&&(!local||gate.x+26<local.limit)) return routeBarrier('main',gate.x+26,ROUTE_GATES[idx]);
 if(local) return local;
 if(boss?.introduced&&!boss.dead){
  const retreat=boss.hp===1;
  return routeBarrier(retreat?'beach-end':'beach-path',boss.x+(retreat?250:110),['breakwater','BEACH PATH']);
 }
 return null;
}
function hintAtBarrier(barrier,blocked){
 if(!blocked||!barrier||barrier.id.startsWith('beach-')){
  world.pressingBarrier=null;
  return;
 }
 if(world.pressingBarrier?.id!==barrier.id) world.pressingBarrier={id:barrier.id,at:levelTime};
 if(levelTime-world.pressingBarrier.at<.72||world.hintedBarrier===barrier.id) return;
 world.hintedBarrier=barrier.id;
 notify(stopObjective()||gate.label);
}
function openRoute(barrier){
 if(barrier) world.openingRoute={...barrier,at:t};
}
function openStopRoute(stop){
 openRoute(stopBarrier(stop));
}
function stopBarrier([id,x]){
 const limit=id==='bridge'?world.gaps[0][1]+20:id==='transit'?TRANSIT_DOOR-12:x+96;
 return routeBarrier(id,limit,STOP_BARRIERS[id]);
}
function transitOpening(){
 if(!world.stops.has('transit')) return 0;
 return world.transitAt===undefined?1:clamp((t-world.transitAt)/.57,0,1);
}
function boardTransit(dt){
 if(idx!==0||!gate.done||!world.stops.has('transit')||finished) return false;
 if(world.boardAt===undefined){
  if(p.x<TRANSIT_DOOR-7||p.y<FLOOR-27) return false;
  world.boardAt=t;
  world.boardFrom=p.x;
  clearInput();
  sfx('latch');
 }
 const progress=clamp((t-world.boardAt)/.69,0,1);
 p.x=world.boardFrom+(TRANSIT_DOOR-world.boardFrom)*Math.min(1,progress*2);
 p.y=FLOOR-15*Math.sin(Math.PI*Math.min(1,progress/.9));
 p.vx=0;p.vy=0;
 cam+=(clamp(TRANSIT_DOOR-200,0,world.length-W)-cam)*Math.min(1,dt*7);
 if(progress===1){
  sfx('engine');
  earnTrophy('all-aboard');
  advance();
 }
 return true;
}
function exposeStopPickup(stop){
 const [id,x]=stop;
 if(world.reveal?.id===id) return;
 const [key,w,dx,lift,sound]=STOP_PICKUPS[id];
 const ground=interactionSurface(x+dx);
 world.reveal={id,key,w,x:x+dx,start:x+dx-11,at:levelTime,lift,ground};
 sfx(sound);
}
function interactionSurface(x){
 let surface=FLOOR;
 for(const q of world.platforms){
  if(!q.gone&&!q.floating&&x>q.x+2&&x<q.x+q.w-2) surface=Math.min(surface,topOf(q,x));
 }
 return surface;
}
function revealPosition(reveal){
 const progress=clamp((levelTime-reveal.at)/.48,0,1);
 const x=reveal.start+(reveal.x-reveal.start)*progress;
 const y=reveal.ground-3-reveal.lift*(1-progress)-10*Math.sin(Math.PI*progress);
 return {x,y,lift:progress<1,landed:progress===1};
}
function updateRevealedPickup(stop){
 const reveal=world.reveal;
 if(reveal?.id!==stop[0]) return;
 const drop=revealPosition(reveal);
 if(!drop.landed) return;
 if(!reveal.didLand){
  reveal.didLand=true;
  puff(drop.x,reveal.ground-3,'#dcc49d',4);
  sfx(reveal.id==='hall'?'keys':'land');
 }
 if(Math.abs(p.x-drop.x)<31&&Math.abs(p.y-reveal.ground)<32){
  world.reveal=null;
  sfx(reveal.id==='hall'?'keys':'treat');
  finishStop(stop);
 }
}

function updateFootball(dt){
 const direction=Math.sign(p.vx);
 const distance=(ball.x-p.x)*direction;
 if(direction&&distance>-8&&distance<24&&p.y>FLOOR-24&&ball.loft<24){
  ball.v=direction*Math.max(ball.v*direction,Math.abs(p.vx)+35);
 }
 const lastX=ball.x;
 ball.x=Math.max(gate.x-560,ball.x+ball.v*dt);
 ball.roll=((ball.roll??0)+(ball.x-lastX)/8)%(2*Math.PI);
 ball.v*=Math.pow(ball.loft>0?.39:.12,dt);
 if(ball.rise||ball.loft){
  ball.rise-=405*dt;
  ball.loft=Math.max(0,ball.loft+ball.rise*dt);
  if(ball.loft===0){
   if(ball.rise<-110){
    ball.loft=.1;
    ball.rise=-ball.rise*.22;
    puff(ball.x,FLOOR-2,'#d8c895',3);
    sfx('land');
   }else ball.rise=0;
  }
 }
 if(ball.x<ball.goal) return false;
 if(ball.loft>52){
  ball.x=ball.goal-9;
  ball.v=-150;
  world.netAt=levelTime;
  sfx('bounce');
  return false;
 }
 ball.x=ball.goal;
 world.goalAt=levelTime;
 world.netAt=levelTime;
 earnTrophy('play-up-pompey');
 completeGate();
 return true;
}

// Small, scene-local physical cues. Equipment used as a platform is drawn
// by the platform renderer. These are the adjacent hand props or controls.
const STOP_FIXTURES={
 cushion:['Paul',-39],toolbox:['toolbox'],hall:['basket','Sandie'],garden:['flowers'],transit:['Paul',18],
 furniture:['Adrian',-42],patio:['Sandie',-34],windowsill:['window'],driveway:['feather'],
 start:['line'],ramp:['line'],boost:['line'],tabletop:['line'],sprint:['line'],
 curtains:['Brendan',19],bass:['channel','BASS'],bark:['mic','VOICE'],squeak:['channel','SQUEAK'],
 playback:['channel','PLAYBACK'],curtainExit:['Brendan',-32],
 lift:['brick','def_brick_blue_new'],switch:['trolley'],loose:['brick','def_brick_yellow_new'],bridge:['bridge'],camera:['camera'],
 belt:['lane'],ball:['lane'],foam:['foam'],cardio:['lane'],packet:['sweets'],
 rehearsal:['pad'],rig:['feather'],bow:['pad'],
 phone:['Mali',18],underbed:['bed'],laundry:['basket','Mali'],door:['Mali',-26],
 ralph:['Louisa',-28],practice:['lane'],flag:['flag'],goodbye:['Louisa',-26],
 remote:['remote'],clutter:['crate'],scarf:['scarf']
};
const STOP_EFFECTS={
 cushion:'bounce',toolbox:'latch',hall:'keys',garden:'step-grit',transit:'latch',
 furniture:'step-soft',patio:'squeak',windowsill:'step-grit',driveway:'step-grit',
 start:'engine',ramp:'land',boost:'engine',tabletop:'land',sprint:'step-grit',
 curtains:'cloth',bass:'bass',bark:'remix',squeak:'squeak',playback:'remix',curtainExit:'cloth',
 lift:'brick',switch:'brick',loose:'brick',bridge:'land',camera:'mechanical',
 belt:'mechanical',ball:'bounce',foam:'cardboard',cardio:'fanfare',packet:'squeak',
 rehearsal:'click',rig:'cloth',bow:'crowd',phone:'click',underbed:'cloth',laundry:'cloth',door:'latch',
 ralph:'bark',practice:'step-grit',flag:'cloth',goodbye:'bark',remote:'click',clutter:'mechanical',scarf:'latch'
};
