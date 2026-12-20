/* Local chapter objectives reuse standard player actions and the save checkpoint.
   A stop belongs to the room around it; the player never has to revisit an earlier room. */
const RACE_START_X=165, RACE_COUNTDOWN=1.8, FLAT_FAN_X=922;
const CHAPTER_STOPS = [
 [
  ['cushion',372,'bounce','Bounce on the loose cushion','def_sofa_new','Paul','Did that just jingle?'],
  ['toolbox',760,'bark','Ask Paul to check his toolbox','prop_toolbox','Paul','That’s my spare key. Try the cushion by the hall.'],
  ['hall',920,'bark','Check the hall cushion','set_cushion','Sandie','There’s something underneath it!'],
  ['garden',1853,'aerial','Jump the flowerpots to lose the vacuum','set_plant','Emma','It can’t follow you out there. I hope.'],
  ['transit',2415,'bark','Bark to Paul to open the Transit','def_transit','Paul','Side door’s open, Jake. Mind the step.'],
 ],
 [
  ['furniture',1011,'fan','Bark beside the fan, then steer onto the bookcase','def_katie_books','Adrian','Mind the books. Or at least mind the expensive ones.'],
  ['patio',1200,'bark','Follow the squeak to the patio','def_feather_new','Sandie','That’s his squeaky strawberry. I’d know that noise anywhere.'],
  ['windowsill',1590,'aerial','Look outside from the patio ledge','def_feather_new','Sandie','There he is. By the car.'],
  ['driveway',2490,'touch','Follow the feather at the end of the driveway','def_feather_new','Jake','Need to be faster.'],
 ],
 [
  ['start',RACE_START_X,'bark','Bark to start Josh’s race','def_cone_new','Josh','On your bark, then.'],
  ['ramp',590,'aerial','Jump off the stunt ramp','def_tyre_stack_new','Jake','Didn’t count.'],
  ['boost',976,'dash','Use Zoomies on the boost lane','def_cone_new','Josh','Bloody hell!'],
  ['tabletop',2210,'aerial','Clear the tabletop ramp','def_cone_new','Josh','That’s it. Look where you’re landing.'],
  ['sprint',3210,'dash','Sprint through the finish approach','def_cone_new','Jake','Still got another gear.'],
 ],
 [
  ['curtains',176,'barkTwice','Bark twice to get Brendan’s attention','def_headphones_new','Brendan','Oh, it’s you. Hang on. I haven’t opened that since Tuesday.'],
  ['bass',281,'bounce','Bounce on the speaker to record bass','def_speaker_single_new','Brendan','Leave that in, actually.'],
  ['bark',867,'bark','Bark into the recording mic','prop_microphone','Brendan','Yeah, that’s the one. Leave that in.'],
  ['squeak',1265,'bark','Record the toy squeak at the window','def_feather_new','Brendan','That squeak’s going in there as well.'],
  ['playback',2054,'bounce','Bounce on the playback monitor','def_speaker_single_new','Brendan','That’s your squeaker on the offbeat.'],
  ['curtainExit',2450,'bark','Call to Brendan at the exit curtains','def_feather_new','Brendan','All right, I’ll get the door.'],
 ],
 [
  ['lift',603,'land','Ride the moving lift to the blue brick','def_brick_blue_new','Dave','That one IS attached. Probably.'],
  ['switch',781,'switch','Bark at the toy trolley and follow it to the red brick','def_brick_red_new','Ian','Now it’s all clicking into place.'],
  ['loose',1016,'dash','Zoom into the loose yellow brick','def_brick_yellow_new','Dave','That’s all three. Dad, meet me at the bridge.'],
  ['supply',1090,'power','Bark at the yellow supply box to power the bridge',null,'Dave','Supply’s on. Follow the cable back to the blue switch.'],
  ['feed',822,'power','Follow the cable left to the blue switch and bark',null,'Ian','That’s both connections. Bring the bricks to the bench.'],
  ['bridge',1722,'aerial','Cross the raised brick bridge','def_brick_blue_new','Dave','Even Jake-tested. That’s a first.'],
  ['camera',2360,'bark','Check Dave’s garden camera','def_binoculars','Dave','He’s over by the gym now!'],
 ],
 [
  ['belt',245,'land','Step onto Dev’s treadmill','def_treadmill_new','Dev','That’s it. Let the belt do some of the work.'],
  ['ball',397,'bounce','Bounce off the exercise ball','prop_exercise_ball','Dev','You’ve got more spring than I have.'],
  ['foam',1165,'dash','Zoom through the foam weights','def_foam_stack_new','Dev','Those are foam, mate. Go for it.'],
  ['cardio',1788,'cardio','Get onto the treadmill and jump the rolling foam','def_treadmill_new','Dev','Come on, let’s see your cardio.'],
  ['packet',2290,'bark','Check on Dev’s sweets','def_sweets','Jake','I heard a squeak by the snacks.'],
 ],
 [
  ['rehearsal',526,'jump','Jump on the lit rehearsal mark','def_rhythm_pad','George','There you go! Now try it with the music.'],
  ['rig',1380,'touch','Follow the feather by the stage lights','def_feather_new','Katie','He’s better than I thought he’d be.'],
  ['bow',2070,'jump','Take a bow in the spotlight','def_rhythm_pad','George','And that’s your bow. Lovely, mate.'],
 ],
 [
  ['phone',208,'bark','Bark by Mali’s phone to ask about the squeak','def_feather_new','Mali','Check under the bed, if you must.'],
  ['underbed',344,'bark','Bark beside the bed to check underneath',null,'Mali','Were clean.'],
  ['laundry',749,'bark','Sniff the laundry for the feather','prop_laundry','Mali','Oh. I was looking for that.'],
  ['door',1895,'approach','Head for the landing door','def_feather_new','Jake','Just checking.'],
 ],
 [
  ['ralph',285,'bark','Greet Ralph at the log','def_football_new','Louisa','Someone wants a word.'],
  ['practice',725,'dash','Sprint with Ralph across the practice lane','def_cone_new','Jake','All right. One lap.'],
  ['flag',2040,'bark','Find the flag from Bob’s roof','def_feather_new','Bob','That’s off my roof! I’ve got a few.'],
  ['goodbye',2650,'approach','Meet Ralph and Louisa by the bench','def_football_new','Louisa','Come on, Ralph. Leave Jake to it.'],
 ],
 [
  ['remote',493,'bark','Check the box by the old television','set_roadcase','Bob','Nothing wrong with the remote, though.'],
  ['clutter',694,'bark','Look underneath the clutter','def_crate_new','Bob','Knew I had another one.'],
  ['scarf',1085,'bark','Sniff behind the scarf','def_feather_new','Bob','They’re probably underneath something.'],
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
 [2730,[[2040,33,92,'brick_car'],[2165,49,88,'brick','bridge'],[2260,26,75,'brick_bin'],[2450,32,78,'brick']]],
 [2650,[[1730,23,106,'treadmill','move'],[1930,28,82,'ball','bounce'],[2115,32,79,'weight'],[2380,31,106,'treadmill','boost']]],
 [2410,[[1580,35,82,'stage','oneway'],[1730,53,90,'stage','oneway'],[1860,29,90,'stagebox'],[2180,25,86,'stage']]],
 [2290,[[1610,24,87,'pillow','bounce'],[1740,52,100,'shelf','oneway'],[2040,23,78,'laundry']]],
 [2990,[[2182,27,95,'log'],[2355,22,90,'shelf','splash'],[2500,34,100,'bench'],[2770,25,93,'log']]],
 [3100,[]]
];

const STOP_RANGES={fan:44,power:58,cardio:72,switch:68,bounce:64,land:65,aerial:58,jump:55,route:67,floor:39,dash:61,bark:65,barkTwice:65,touch:25,approach:39};
const RECORDING_TYPES=['bass','bark','squeak'];
const BRICK_TYPES=['lift','switch','loose'];
const WORKSHOP_START={dave:103,ian:184};
const PAW_GREETING_X=2512;
const IAN_JOKES=[
 [['Dave','Dad, can you find me the small grey bit?'],['Ian','Is it definitely a small grey bit?','puzzled'],['Dave','Well, it was. You’ve just sat on it.'],['Ian','Right. Found two.','laughing']],
 [['Ian','The box said four to six years.','cheeky'],['Dave','And?'],['Ian','Finished it in a weekend.','laughing']],
 [['Ian','I lost the pause button on my controller.','puzzled'],['Jake','Is he waiting for me to ask?','calm'],['Ian','I haven’t had a break since.','laughing'],['Dave','Try putting it down, Dad.','laughing']],
 [['George','Can you help with the lights at rehearsal?'],['Ian','Of course. Leave it with me.','proud'],['George','You switched the kettle on last time.'],['Ian','Well, everybody perked up.','laughing']]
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
 speak('Jake','Good game, mate. Same time next walk?');
 puff((p.x+ralph.x)/2,p.y-14,'#eacc91',6);
 sfx('bark');
 earnTrophy('mans-best-friend');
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
 if(id==='ralph'&&ralph){ralph.x=p.x+20;ralph.y=p.y;world.ralphPlayUntil=levelTime+2;sfx('bark');}
 setCheckpoint(x-83);
 saveProgress();
 if(id==='camera') {
  world.cameraScene=[['Dave',words],['Ian','Go on, Jake. Give him a run for his money.','cheeky']];
  openDialogue(world.cameraScene,()=>{});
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
   speak('Brendan','Go on, Jake. One more for the vocals.');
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
   speak('Dave','That’s it. Follow the trolley.');
  }
  return true;
 }
 if(method==='barkTwice'&&kind==='bark'){
  if(!world.knocked){
   world.knocked=true;
   speak('Brendan','Hang on. Was that the door?');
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
 if(method==='cardio'&&p.ground&&p.support?.kind==='treadmill'){
  world.cardio={elapsed:0,cleared:0,round:0,height:0,velocity:0};
  sfx('engine');
  return;
 }
 const onRaisedSurface=p.y<FLOOR-14;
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
  speak('Dev','Wait for the foam to get close, then jump.');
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
 const rollerX=sx+126*(1-toward);
 const phoneX=sx-52;
 shadow(phoneX,ground,17,.68);
 rect(phoneX-6,ground-3,12,3,'#665361');
 rect(phoneX-1,ground-23,3,22,'#706779');
 rect(phoneX-9,ground-24,18,3,'#a199a8');
 proportional('v13_phone',phoneX,ground-24,18);
 rect(phoneX-7,ground-22,3,1,toward>.82?'#b8f39c':'#e8bc7f');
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
  discover('Quality Control');
  framePose='sleep';poseTime=1.5;
  speak('Grandma','Don’t even think about it.');
 }
 if(idx===4&&Math.abs(p.x-1230)<55&&p.y<FLOOR-18){
  discover('Piece of Cake');
  speak('Jake','Bit small.');
 }
 if(idx===9&&!boss.dead&&Math.abs(p.x-520)<56&&p.y<FLOOR-18){
  if(!secrets.has('Might Come in Handy')) world.remoteAt=t;
  discover('Might Come in Handy');
  speak('Bob','Ah! I wondered where that went.');
 }
}

const RETURN_ITEMS = [
 {x:2805,key:'def_tape_measure',label:'Return Paul’s tape measure',speaker:'Sandie',words:'That’s Paul’s. Put it with his tools.'},
 {x:2884,key:'def_sweets',label:'Give Dev the sweets bag',speaker:'Jake',words:'Mostly wrapper now.'},
 {x:2963,key:'def_binoculars',label:'Return Bob’s spare binoculars',speaker:'Sandie',words:'Bob, there’s your other pair.'}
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
 puff(p.x,p.y-5,'#f2c481',3);
}
