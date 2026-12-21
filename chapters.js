/* Local chapter objectives reuse standard player actions and the save checkpoint.
   A stop belongs to the room around it; the player never has to revisit an earlier room. */
const RACE_START_X=165, RACE_COUNTDOWN=1.8, FLAT_FAN_X=922;
const CHAPTER_STOPS = [
 [
  ['cushion',372,'bounce','Bounce on the loose cushion','def_sofa_new','Paul','Did you hear that? Something’s got in under the cushions.'],
  ['toolbox',760,'bark','Ask Paul to check his toolbox','prop_toolbox','Paul','That’s the spare. Check the cushion in the hall. I could’ve sworn the proper set was in there.'],
  ['hall',920,'bark','Check the hall cushion','set_cushion','Sandie','There. Pick them up and take them to Paul before he buys another set.'],
  ['garden',1853,'aerial','Jump the flowerpots to lose the vacuum','set_plant','Emma','Keep going. I’ve got the vacuum. It knows what it did.'],
  ['transit',2415,'bark','Bark to Paul to open the Transit','def_transit','Paul','Side door. Mind the step. If anyone asks, you’ve been helping all morning.'],
 ],
 [
  ['furniture',1011,'fan','Bark beside the fan, then steer onto the bookcase','def_katie_books','Adrian','All right, you can live up there. I’m not putting the fan on again.'],
  ['patio',1200,'bark','Follow the squeak to the patio','def_feather_new','Sandie','I can hear it too. Get up on the ledge and see which way he’s going.'],
  ['windowsill',1590,'aerial','Look outside from the patio ledge','def_feather_new','Sandie','By the Lexus. Adrian, we love you, but this is urgent.'],
  ['driveway',2490,'touch','Follow the feather at the end of the driveway','def_feather_new','Jake','It’s going that way. Whoever put a drain here can expect a letter.'],
 ],
 [
  ['start',RACE_START_X,'bark','Bark to start Josh’s race','def_cone_new','Josh','Right. That counts as your starting noise.'],
  ['ramp',590,'aerial','Jump off the stunt ramp','course_tyres','Jake','That’s the first time today I’ve been taller than him.'],
  ['boost',976,'dash','Use Zoomies on the boost lane','def_cone_new','Josh','All right, you can ease up a bit. I am trying, you know.'],
  ['tabletop',2210,'aerial','Clear the tabletop ramp','def_cone_new','Josh','Look where you’re landing, mate. It helps if you haven’t shut your eyes.'],
  ['sprint',3210,'dash','Sprint through the finish approach','def_cone_new','Jake','I’ll decide who won after I’ve stopped.'],
 ],
 [
  ['curtains',176,'barkTwice','Bark twice to get Brendan’s attention','def_headphones_new','Brendan','It is you. Come in. Mind the cable you’ve already trodden on.'],
  ['bass',281,'bounce','Bounce on the speaker to record bass','def_speaker_single_new','Brendan','That’s the bass. It was meant to come in there anyway.'],
  ['bark',867,'bark','Bark into the recording mic','prop_microphone','Brendan','Yeah. That’s the take. You can stop looking at the biscuit now.'],
  ['squeak',1265,'bark','Record the toy squeak at the window','def_feather_new','Brendan','Got it. That’s almost the same note as the kettle.'],
  ['playback',2054,'bounce','Bounce on the playback monitor','def_speaker_single_new','Brendan','That squeak’s better in time than either of us.'],
  ['curtainExit',2450,'bark','Call to Brendan at the exit curtains','def_feather_new','Brendan','Give that curtain a second. It’s had a speaker in front of it since Christmas.'],
 ],
 [
  ['lift',603,'land','Ride the moving lift to the blue brick','def_brick_blue_new','Dave','That’s the blue. Right. Come down before Dad calls it a finished model.'],
  ['switch',781,'switch','Bark at the toy trolley and follow it to the red brick','def_brick_red_new','Ian','I’m in charge of transport. Nice and steady. Oh, he’s gone.'],
  ['loose',1016,'dash','Zoom into the loose yellow brick','def_brick_yellow_new','Dave','All three. Take the yellow supply next. The bench won’t work without it.'],
  ['supply',1090,'power','Bark at the yellow supply box to power the bridge',null,'Dave','The supply’s on. Follow that cable back to the blue relay.'],
  ['feed',822,'power','Follow the cable left to the blue switch and bark',null,'Ian','That’s the relay in. Back to the bench. Now we can drop the deck.'],
  ['bridge',1722,'aerial','Cross the raised brick bridge','def_brick_blue_new','Dave','It held. I’m quite pleased he didn’t even stop to look down.'],
  ['camera',2360,'bark','Check Dave’s garden camera','def_binoculars','Dave','There. By the gym. The red thing’s in its beak.'],
 ],
 [
  ['belt',245,'land','Jump onto Dev’s treadmill','gym_treadmill_belt','Dev','Good. The belt does go backwards. You don’t have to take it personally.'],
  ['ball',397,'bounce','Jump onto the exercise ball to bounce','gym_stability_ball','Dev','You’ve got a lovely bounce. We could work on what happens afterwards.'],
  ['foam',1165,'dash','Zoom through the foam weights','def_foam_stack_new','Dev','Foam, mate. Use Zoomies through the light weights.'],
  ['cardio',1788,'cardio','Jump onto the treadmill and clear the rolling foam','gym_treadmill_belt','Dev','Four clear jumps. I was going to say five. We’ll call that generous.'],
  ['packet',2290,'bark','Check on Dev’s sweets','def_sweets','Jake','I’ll check the sweets. If the squeak’s in there, I’ll find it.'],
 ],
 [
  ['rehearsal',526,'jump','Jump on the lit rehearsal mark','def_rhythm_pad','George','That’s your entrance. Next time, with the music.'],
  ['rig',1380,'touch','Follow the feather by the stage lights','def_feather_new','Katie','There’s your feather. Did you see? George stayed in time the whole way through.'],
  ['bow',2070,'jump','Take a bow in the spotlight','def_rhythm_pad','George','There’s the bow. No, you don’t have to acknowledge the lighting operator.'],
 ],
 [
  ['phone',208,'bark','Bark by Mali’s phone to ask about the squeak','def_feather_new','Mali','The squeak? Try the gap by the bed. That’s as much help as you’re getting.'],
  ['underbed',344,'bark','Bark beside the bed to check underneath',null,'Mali','I said check under it. I didn’t say move in.'],
  ['laundry',749,'bark','Sniff the laundry for the feather','prop_laundry','Mali','Put the feather by the door if you’re taking it. I’m not shaking it out again.'],
  ['door',1895,'approach','Head for the landing door','def_feather_new','Jake','One last look. I’d hate to leave behind something that might be mine.'],
 ],
 [
  ['ralph',285,'bark','Greet Ralph at the log','def_football_new','Louisa','Ralph. Hello only. You’ve got four paws, they don’t all have to be on him.'],
  ['practice',725,'dash','Sprint with Ralph across the practice lane','def_cone_new','Jake','Right. This lap is reconnaissance. Ralph can call it whatever he likes.'],
  ['flag',2040,'bark','Find the flag from Bob’s roof','def_feather_new','Bob','That’s my flag, that is. I’ll put it somewhere sensible. Come on.'],
  ['goodbye',2650,'approach','Meet Ralph and Louisa by the bench','def_football_new','Louisa','Go on, Ralph. Stay with Jake as far as the gate. I’ll be right here.'],
 ],
 [
  ['remote',493,'bark','Check the box by the old television','v14_games','Bob','Have a look in that box. The one marked as if I knew what was in it.'],
  ['clutter',694,'bark','Look underneath the clutter','def_crate_new','Bob','You’d be surprised how often you need another empty box.'],
  ['scarf',1085,'bark','Sniff behind the scarf','def_feather_new','Bob','That’s the case. There you go. You’ve got better eyes than I have.'],
 ]
];

// Local widths are forgiving enough for touch play. Movement contacts stay tied
// to the marked object or lane rather than to the camera or frame rate.
// Additional authored stretches extend the natural exit of each existing map.
const CHAPTER_ROUTES = [
 [2630,[[1795,20,82,'planter','oneway'],[1940,32,70,'lowwall','oneway'],[2115,28,75,'lowwall'],[2250,22,80,'planter','oneway']]],
 [2850,[[1530,43,107,'lowcabinet','oneway'],[1975,28,85,'planter'],[2120,43,127,'ramp','boost'],[2452,24,86,'planter'],[2600,21,75,'planter']]],
 [3700,[[2148,45,130,'ramp','boost'],[2655,35,76,'tyre'],[2760,27,127,'ramp','boost'],[3020,57,105,'shelf','oneway'],[3355,35,103,'ramp','boost']]],
 [2780,[[1890,39,70,'keyboard'],[2020,32,75,'speaker','beat'],[2190,60,85,'stagebox'],[2320,28,78,'keyboard'],[2560,25,80,'speaker']]],
 [2730,[[2040,33,92,'brick_car'],[2147,49,88,'brick','bridge'],[2252,26,75,'brick_bin'],[2435,32,78,'brick']]],
 [2650,[[1755,23,106,'treadmill','belt'],[1901,0,49,'trail'],[2115,32,79,'weight'],[2380,31,106,'treadmill','belt']]],
 [2410,[[1580,35,82,'stage','oneway'],[1730,53,90,'stage','oneway'],[1860,29,90,'stagebox'],[2180,25,86,'stage']]],
 [2290,[[1610,24,87,'pillow','bounce'],[1740,52,100,'shelf','oneway'],[2040,23,78,'laundry']]],
 [2990,[[2182,27,95,'log'],[2355,22,90,'shelf','splash'],[2500,34,100,'bench'],[2770,25,93,'log']]],
 [3100,[]]
];

const STOP_RANGES={fan:44,power:58,cardio:72,switch:68,bounce:64,land:65,aerial:58,jump:55,route:67,floor:39,dash:61,bark:65,barkTwice:65,touch:25,approach:39};
const RECORDING_TYPES=['bass','bark','squeak'];
const BRICK_TYPES=['lift','switch','loose'];
const WORKSHOP_START={dave:91,ian:194};
const PAW_GREETING_X=2512;
const IAN_JOKES=[
 [['Dave','Dad, have you seen the grey bits?'],['Ian','I’ve put them somewhere very safe.','puzzled'],['Dave','Have a look in your pocket.'],['Ian','Good. Even I couldn’t get at them.','laughing']],
 [['Ian','I sorted all your bricks by colour.','cheeky'],['Dave','They’re all back in one tub.'],['Ian','Yeah. I wanted you to see them all together.','laughing'],['Dave','I’m going to get a smaller tub.']],
 [['Ian','Your mum said I needed a hobby that got me out of the house.','puzzled'],['Dave','What did you tell her?'],['Ian','Took the roof off that one. I’m halfway there.','laughing']],
 [['George','Can you help me practise my lines?'],['Ian','Come on, then. I’ll do the other part.','proud'],['George','There’s no other part. It’s a monologue.'],['Ian','Good. I’ve already learnt all of mine.','laughing']],
];

function startIanJoke(){
 if(idx!==4||!introSeen||Math.abs(p.x-WORKSHOP_START.ian)>62||p.y<FLOOR-29||
    levelTime<(world.ianNextJokeAt??0)) return false;
 const unread=IAN_JOKE_IDS.findIndex(id=>!trophyProfile.jokes.includes(id));
 const choice=unread<0?(world.ianEncore??0)%IAN_JOKES.length:unread;
 openDialogue(IAN_JOKES[choice],()=>{
  world.ianNextJokeAt=levelTime+2.7;
  world.ianEncore=choice+1;
  framePose='jake_listen';poseTime=.46;
 });
 return true;
}

function noteIanJokeLine(lines,index){
 const joke=IAN_JOKES.indexOf(lines);
 if(joke<0) return;
 const punchline=[3,2,2,3][joke];
 if(index===punchline) recordTrophyToken('jokes',IAN_JOKE_IDS[joke]);
}

function beginBrickAssembly(){
 world.brickBridgeReady=false;
 world.brickClick=0;
 sfx('mechanical');
}

function updateBrickAssembly(){
 if(!dialog){
  if(world.bridgeTime!==undefined&&levelTime-world.bridgeTime>=.5) lockBrickBridge();
  return;
 }
 if(dialog.lines!==gate.speech) return;
 const built=[.18,.46,.74].filter(time=>dialog.elapsed>=time).length;
 if(built<=world.brickClick) return;
 world.brickClick=built;
 sfx('brick');
 puff(gate.x+24+built*11,FLOOR-44,'#ffe4a3',4);
}

function finishBrickAssembly(){
 if(world.brickClick===3) lockBrickBridge();
 else world.bridgeTime=levelTime;
}

function lockBrickBridge(){
 world.brickBridgeReady=true;
 world.bridgeTime=undefined;
 for(const platform of world.platforms) if(platform.behavior==='bridge') platform.y=platform.baseY;
 sfx('brick');sfx('latch');
 earnTrophy('brick-by-brick');
 saveProgress();
}

function resetRalph(x){
 if(ralph){ralph.x=world.stops.has('ralph')?Math.max(0,x-48):248;ralph.y=FLOOR;}
}
function canGreetRalph(){
 return idx===8&&gate.done&&ralph&&!world.ralphGreetingDone&&Math.abs(p.x-PAW_GREETING_X)<54&&
  p.ground&&Math.abs(ralph.y-p.y)<24&&Math.abs(p.x-ralph.x)<65;
}

function startRalphGreeting(){
 if(!canGreetRalph()) return false;
 if(world.ralphGreetingAt===undefined){
  world.ralphGreetingAt=levelTime;
  world.ralphPlayUntil=levelTime+1.45;
  framePose='sniff';poseTime=.65;
  sfx('sniff');
 }
 return true;
}

function finishRalphGreeting(){
 if(world.ralphGreetingAt===undefined||levelTime-world.ralphGreetingAt<.26) return;
 world.ralphGreetingAt=undefined;
 if(!canGreetRalph()||Math.abs(p.x-ralph.x)>34) return;
 world.ralphGreetingDone=true;
 puff((p.x+ralph.x)/2,p.y-14,'#eacc91',6);
 sfx('bark');
 earnTrophy('mans-best-friend');
 saveProgress();
 openDialogue(RALPH_PLAY);
}

function nextStop() {
 if(!world||!gate) return null;
 const stops=CHAPTER_STOPS[idx];
 return stops.find(([id,x])=>!world.stops.has(id)&&(x<gate.x||gate.done));
}

function stopObjective() {
 const stop=nextStop();
 if(stop?.[0]==='bark'&&world.vocalFirstTake) return 'Bark again for the final vocal take';
 if(stop&&world.reveal?.id===stop[0]) return ({hall:'Pick up the van keys',laundry:'Pick up the feather',flag:'Pick up Bob’s flag',scarf:'Pick up Bob’s binoculars'})[stop[0]];
 return stop?.[3];
}

function chapterClue(id) {
 const keys=idx===3?RECORDING_TYPES:idx===4?BRICK_TYPES:[];
 if(!keys.includes(id)) return false;
 const clue=clues[keys.indexOf(id)];
 if(!clue.taken){
  clue.taken=true;
  clueCount++;
 }
 if(idx===3) AUDIO.setLayers(clueCount);
 return true;
}

function finishStop(stop) {
 const [id,x,,,,speaker,words]=stop;
 world.stops.add(id);
 world.stopEffect={id,at:t};
 openStopRoute(stop);
 const clue=chapterClue(id);
 if(clue&&idx===3) recordTrophyToken('recordings',id);
 if(id==='hall') earnTrophy('key-investigator');
 if(id==='cardio') earnTrophy('no-pain-no-treats');
 sfx(STOP_EFFECTS[id]);
 puff(x,p.y-14,clue?'#ffd383':'#e4bf98',9);
 if(id==='furniture'){
  world.furnitureRoute=p.y<FLOOR-22?'bookshelf':'floor';
  if(world.furnitureRoute==='bookshelf') p.dashCD=0;
 }
 if(id==='start'){
  world.raceStart=levelTime+RACE_COUNTDOWN;
  raceX=RACE_START_X+29;
  world.startFrom=p.x;
  p.vx=0;
  p.dash=0;
 }
 if(id==='hall') notify('Keys found · Bark by Paul');
 if(id==='underbed'){
  framePose='sniff';poseTime=.65;sfx('sniff');
 }
 if(id==='packet'){
  framePose='sit';poseTime=.55;sfx('squeak');
 }
 if(id==='garden'){
  for(const hazard of world.hazards) if(hazard.kind==='vacuum') hazard.stun=Infinity;
 }
 if(id==='transit') world.transitAt=t;
 if(id==='driveway') world.drivewayTrail=t;
 if(id==='bow'){
  framePose='sit';poseTime=.95;
  sfx('crowd');
 }
 if(id==='goodbye'&&ralph) {
  world.ralphPlayUntil=levelTime+1.1;
  ralph.x=p.x+15;ralph.y=FLOOR;sfx('bark');
 }
 if(id==='ralph'&&ralph) world.ralphPlayUntil=levelTime+2;
 setCheckpoint(x-83);
 saveProgress();
 if(id==='camera') {
  world.cameraScene=[[speaker,words,'surprised'],CAMERA_HANDOFF];
  openDialogue(world.cameraScene);
 }else if(id==='ralph'||id==='goodbye'){
  openDialogue([[speaker,words,'happy'],...(id==='ralph'?RALPH_MEET:RALPH_STAY)]);
 }else speak(speaker,words);
 hud();
}

function interactStop(kind) {
 const stop=nextStop();
 if(!stop) return false;
 const [id,x,method]=stop;
 if(Math.abs(p.x-x)>STOP_RANGES[method]) return false;
 if(id==='bark'&&kind==='bark'){
  world.vocalPulse=levelTime+.85;
  if(!world.vocalFirstTake){
   world.vocalFirstTake=true;
   sfx('record-ready');
   react('vocal');
   hud();
   saveProgress();
   return true;
  }
  sfx('vocal-playback');
 }
 if(method==='bark'&&kind==='bark'&&STOP_PICKUPS[id]){
  exposeStopPickup(stop);
  return true;
 }
 if(method==='power'&&kind==='bark'){
  finishStop(stop);sfx('switch');return true;
 }
 if(method==='switch'&&kind==='bark'){
  if(world.trolley===undefined){
   world.trolley={x:x-21,goal:x+84,active:true};
   sfx('mechanical');
   react('trolley');
  }
  return true;
 }
 if(method==='barkTwice'&&kind==='bark'){
  if(!world.knocked){
   world.knocked=true;
   react('knock');
   return true;
  }
  finishStop(stop);
  return true;
 }
 if(method===kind){
  finishStop(stop);
  return true;
 }
 return false;
}

function updateStops(dt){
 const stop=nextStop();
 if(!stop) return;
 const [id,x,method]=stop;
 if(world.reveal?.id===id){
  updateRevealedPickup(stop);
  return;
 }
 if(method==='switch'&&world.trolley?.active){
  const trolley=world.trolley;
  trolley.x=Math.min(trolley.goal,trolley.x+dt*92);
  if(trolley.x>=trolley.goal&&Math.abs(p.x-trolley.x)<28){
   trolley.active=false;
   finishStop(stop);
  }
  return;
 }
 if(Math.abs(p.x-x)>STOP_RANGES[method]) return;
 if(method==='cardio'&&p.ground&&p.support?.kind==='treadmill'&&p.support.baseX>1700){
  const belt=p.support;
  p.x=belt.x+belt.w*.39;
  p.y=belt.y;p.vx=0;
  world.cardio={elapsed:0,cleared:0,round:0,height:0,velocity:0,
   rollerRun:Math.max(32,belt.x+belt.w-p.x-9)};
  snapRender();
  sfx('engine');
  return;
 }
 const onRaisedSurface=p.y<FLOOR-14&&(id!=='belt'||p.support?.kind==='treadmill');
 const rampLaunch=idx!==2||p.support?.slope||levelTime-(p.rampAt??-10)<.9;
 const launch=p.vy<-100&&levelTime-p.bounceAt<.45&&p.bounced===({0:'cushion',3:'speaker',5:'ball'}[idx]);
 const zoomContact=method==='dash'&&p.dash>0&&(!['loose','foam'].includes(id)||Math.abs(p.x-x)<24);
 const featherContact=method==='touch'&&Math.abs(p.y-interactionSurface(x))<23;
 const reachedActor=method==='approach'&&p.y>FLOOR-40;
 if(method==='fan'&&p.support?.behavior==='fanShelf'||method==='bounce'&&launch || method==='land'&&p.ground&&onRaisedSurface ||
    method==='aerial'&&onRaisedSurface&&rampLaunch || method==='jump'&&p.vy<-140 ||
    method==='floor'&&p.ground&&p.y===FLOOR || method==='route' ||
    zoomContact||featherContact||reachedActor){
  if(featherContact) sfx('feather');
  finishStop(stop);
 }
}

// A safe treadmill exercise uses a physical jump with the usual held-jump control.
// Passing a foam roller awards a rep only while Jake is above it.
function updateCardio(dt){
 const exercise=world.cardio;
 exercise.elapsed+=dt;
 exercise.height=Math.max(0,exercise.height+exercise.velocity*dt);
 exercise.velocity=exercise.height>0?exercise.velocity-530*dt:0;
 const nextRound=Math.floor(exercise.elapsed/2.35);
 if(nextRound===exercise.round) return;
 exercise.round=nextRound;
 if(exercise.height>21){
  exercise.cleared++;exercise.feedback='Clear!';sfx('treat');
 }else{
  exercise.feedback='Jump a little later';sfx('bounce');
  react('cardioRetry');
 }
 exercise.feedbackUntil=exercise.elapsed+.65;
 if(exercise.cleared===4){
  world.cardio=null;
  finishStop(nextStop());
  sfx('fanfare');
 }
}

function jumpCardio(){
 const exercise=world.cardio;
 if(exercise.height<=.01){
  exercise.height=.01;
  exercise.velocity=232;
  sfx('jump');
 }
}

function drawCardio(){
 const exercise=world.cardio;
 if(!exercise) return;
 const sx=renderX-renderCam, ground=renderY;
 const toward=(exercise.elapsed%2.35)/2.35;
 const rollerX=sx+exercise.rollerRun*(1-toward);
 proportional('def_foam_stack_new',rollerX,ground,25);
 const feedback=exercise.feedbackUntil>exercise.elapsed?exercise.feedback:null;
 text(feedback??(toward>.82?'JUMP NOW!':'Watch the foam')+' · '+exercise.cleared+'/4',
  sx+15,ground-75,'#ffecb4',10,'center');
 rect(sx-43,ground-68,88,5,'#4a3042');
 rect(sx-42,ground-67,86*toward,3,toward>.82?'#d0e8a5':'#f8bb72');
}

function progressStoryObjects(kind) {
 if(kind!=='bark') return;

 if(idx===0&&Math.abs(p.x-489)<60&&p.y<FLOOR-20){
  if(discover('Quality Control')) react('ironing');
  framePose='sleep';poseTime=1.5;
 }
 if(idx===4&&Math.abs(p.x-1230)<55&&p.y<FLOOR-18){
  if(discover('Piece of Cake')) react('brickDog');
 }
 if(idx===9&&!boss.dead&&Math.abs(p.x-520)<56&&p.y<FLOOR-18){
  if(discover('Might Come in Handy')){
   world.remoteAt=t;
   react('remote');
  }
 }
}

const RETURN_ITEMS = [
 {x:2805,key:'def_tape_measure',label:'Return Paul’s tape measure',speaker:'Sandie',words:'Paul, we’ve found your tape. Put it somewhere unsafe this time.'},
 {x:2884,key:'def_sweets',label:'Give Dev the sweets bag',speaker:'Jake',words:'One bag of sweets. Mostly the bag.'},
 {x:2963,key:'def_binoculars',label:'Return Bob’s spare binoculars',speaker:'Sandie',words:'Bob, try these. Shall I tell you where we found them or would you rather guess?'}
];

function returnBelonging(){
 if(!boss?.toyTaken) return false;
 const item=RETURN_ITEMS.find(item=>Math.abs(p.x-item.x)<35&&!world.returned.has(item.key));
 if(!item) return false;
 world.returned.add(item.key);
 speak(item.speaker,item.words);
 puff(item.x,FLOOR-15,'#eccc89',8);
 sfx('gate');
 saveProgress();
 return true;
}

function drawChapterStops(){
 drawStopFixtures();
 if(idx===4) drawBridgePower();
 if(boss?.toyTaken){
  for(const item of RETURN_ITEMS){
   const x=item.x-renderCam;
   if(x>-30&&x<W+30&&!world.returned.has(item.key)) {
    proportional(item.key,x,FLOOR,21);
    if(Math.abs(p.x-item.x)<42) text('BARK TO RETURN',x,FLOOR-35,'#ffe6ac',8,'center');
   }
  }
 }
}

function resetBridgePower(){
 if(idx!==4||gate.done||!world.stops.has('supply')||Math.abs(p.x-1090)>34||p.y<FLOOR-22) return false;
 if(nextStop()?.[0]==='supply') return false;
 world.stops.delete('supply');world.stops.delete('feed');
 sfx('switch');notify('Power off · bark here to reconnect it');
 hud();saveProgress();return true;
}

function drawBridgePower(){
 const supply=world.stops.has('supply'),feed=world.stops.has('feed');
 const wires=[[822,1090,supply],[1090,1480,supply&&feed]];
 for(const [start,end,lit] of wires){
  const left=Math.max(-1,start-renderCam),right=Math.min(W+1,end-renderCam);
  if(left<right){line(left,FLOOR+3,right,FLOOR+3,'#31293b',3);line(left,FLOOR+2,right,FLOOR+2,lit?'#e7c68a':'#77605e',1);}
 }
 for(const [position,label,on] of [[822,'RELAY',feed],[1090,'SUPPLY',supply]]){
  const x=position-renderCam;
  if(x<-35||x>W+35) continue;
  propAt('v14_bridge_power',x,FLOOR,36);
  rect(x+3,FLOOR-32,3,2,on?'#c8fb96':'#665541');
  sceneSign(label+(on?' · ON':' · OFF'),x,FLOOR-38);
 }
 if(p.x>1360&&p.x<1540&&!gate.done) sceneSign(feed?'BRIDGE READY':'CONNECT SUPPLY AND RELAY',1480-renderCam,FLOOR-59);
}

function playStudioKey(keyboard){
 const key=clamp(Math.floor((p.x-keyboard.x)/keyboard.w*7),0,6);
 if(world.lastKeyboard===keyboard&&world.lastPianoKey===key&&p.support===keyboard) return;
 if(levelTime-(world.pianoAt??-1)<.09) return;
 world.lastKeyboard=keyboard;world.lastPianoKey=key;world.pianoAt=levelTime;
 AUDIO.keyboard([261.63,293.66,329.63,349.23,392,440,493.88][key]);
 if(!world.keyboardComment){
  world.keyboardComment=true;
  react('keyboard');
 }
 puff(p.x,p.y-5,'#f2c481',3);
}
