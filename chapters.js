/* Local chapter objectives reuse standard player actions and the save checkpoint.
   A stop belongs to the room around it; the player never has to revisit an earlier room. */
const CHAPTER_STOPS = [
 [
  ['cushion',372,'bounce','Bounce on the loose cushion','def_sofa_new','Paul','Did that just jingle?'],
  ['toolbox',760,'bark','Bark at Paul’s toolbox','prop_toolbox','Paul','That’s my spare key. Try the cushion by the hall.'],
  ['hall',920,'bark','Check the hall cushion','set_cushion','Sandie','There’s something underneath it!'],
  ['garden',1853,'aerial','Jump the flowerpots to lose the vacuum','set_plant','Emma','It can’t follow you out there. I hope.'],
  ['transit',2340,'bark','Bark by the Transit to let Paul know you’re ready','def_transit','Paul','Oh. You’re coming as well, are you?'],
 ],
 [
  ['furniture',712,'route','Try the bookshelf or the floor route','def_katie_books','Adrian','Mind the books. Or at least mind the expensive ones.'],
  ['patio',1200,'bark','Follow the squeak to the patio','def_feather_new','Sandie','That’s his squeaky strawberry. I’d know that noise anywhere.'],
  ['windowsill',1590,'aerial','Look outside from the patio ledge','def_feather_new','Sandie','There he is. By the car.'],
  ['driveway',2490,'bark','Check the feather at the end of the driveway','def_feather_new','Jake','Need to be faster.'],
 ],
 [
  ['start',165,'bark','Bark to start Josh’s race','def_cone_new','Josh','On your bark, then.'],
  ['ramp',590,'aerial','Jump off the stunt ramp','def_tyre_stack_new','Jake','Didn’t count.'],
  ['boost',976,'dash','Use Zoomies on the boost lane','def_cone_new','Josh','Bloody hell!'],
  ['tabletop',2210,'aerial','Clear the tabletop ramp','def_cone_new','Josh','Not bad for an old boy.'],
  ['sprint',3210,'dash','Sprint through the finish approach','def_cone_new','Jake','Could’ve gone faster.'],
 ],
 [
  ['curtains',176,'barkTwice','Bark twice to get Brendan’s attention','def_headphones_new','Brendan','Oh, it’s you. Hang on. I haven’t opened that since Tuesday.'],
  ['bass',281,'bounce','Bounce on the speaker to record bass','def_speaker_single_new','Brendan','Leave that in, actually.'],
  ['bark',867,'bark','Bark into the recording mic','prop_microphone','Brendan','Yeah, that’s going in the track.'],
  ['squeak',1265,'bark','Record the toy squeak at the window','def_feather_new','Brendan','That squeak’s going in there as well.'],
  ['playback',2054,'bounce','Bounce on the playback monitor','def_speaker_single_new','Brendan','Leave that in, actually.'],
  ['curtainExit',2450,'bark','Bark at the feather by the curtains','def_feather_new','Brendan','Shut the curtains on your way out.'],
 ],
 [
  ['lift',603,'land','Ride the moving lift to the blue brick','def_brick_blue_new','Dave','That one IS attached. Probably.'],
  ['switch',781,'switch','Bark at the toy trolley and follow it to the red brick','def_brick_red_new','Dave','Good. That’s the latch open.'],
  ['loose',1080,'dash','Zoom into the loose yellow brick','def_brick_yellow_new','Dave','Right, we can build with that.'],
  ['bridge',1722,'aerial','Cross the raised brick bridge','def_brick_blue_new','Dave','Or you can just go across it. That’s fine.'],
  ['camera',2360,'bark','Check Dave’s garden camera','def_binoculars','Dave','He’s over by the gym now!'],
 ],
 [
  ['belt',245,'land','Step onto Dev’s treadmill','def_treadmill_new','Dev','That’s it. Let the belt do some of the work.'],
  ['ball',397,'bounce','Bounce off the exercise ball','prop_exercise_ball','Dev','You’ve got more spring than I have.'],
  ['foam',1165,'dash','Zoom through the foam weights','def_foam_stack_new','Dev','Those are foam, mate. Go for it.'],
  ['cardio',1788,'cardio','Get onto the treadmill and jump the rolling foam','def_treadmill_new','Dev','Come on, let’s see your cardio.'],
  ['packet',2290,'bark','See where the gull took Dev’s sweets','def_sweets','Jake','He’s got the squeaker AND the snacks.'],
 ],
 [
  ['rehearsal',526,'jump','Jump on the lit rehearsal mark','def_rhythm_pad','George','There you go! Now try it with the music.'],
  ['rig',1380,'bark','Check the feather by the stage lights','def_feather_new','Katie','He’s better than I thought he’d be.'],
  ['bow',2070,'jump','Take a bow in the spotlight','def_rhythm_pad','George','Cheers for that, then!'],
 ],
 [
  ['phone',208,'bark','Ask Mali about the squeak','def_feather_new','Mali','Don’t touch my stuff.'],
  ['underbed',411,'floor','Walk under the bed to follow the trail',null,'Mali','They’re clean. Were clean.'],
  ['laundry',749,'bark','Sniff the laundry for the feather','prop_laundry','Mali','Oh. I was looking for that.'],
  ['door',1895,'bark','Give Mali one last look by the door','def_feather_new','Jake','Just checking.'],
 ],
 [
  ['ralph',285,'bark','Greet Ralph at the log','def_football_new','Louisa','Oh, hello, Jake!'],
  ['practice',725,'dash','Sprint with Ralph across the practice lane','def_cone_new','Jake','Bit busy, mate.'],
  ['flag',2040,'bark','Bring Bob the flag from his roof','def_feather_new','Adam','We’ll have to get another game in before Australia.'],
  ['goodbye',2650,'bark','Say goodbye to Ralph by the bench','def_football_new','Louisa','Come on, Ralph. Leave Jake to it.'],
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
 [2630,[[1795,20,82,'box','oneway'],[1940,32,70,'cushion','bounce'],[2115,28,75,'crate'],[2250,22,80,'box']]],
 [2850,[[1530,43,107,'shelf','oneway'],[1975,28,85,'box'],[2130,27,99,'ramp','bounce'],[2320,44,94,'shelf','oneway'],[2600,21,75,'crate']]],
 [3700,[[2148,45,130,'ramp','boost'],[2655,35,76,'tyre'],[2760,27,127,'ramp','boost'],[3020,57,105,'shelf','oneway'],[3355,35,103,'ramp','boost']]],
 [2780,[[1950,39,70,'keyboard'],[2020,32,75,'speaker','beat'],[2200,60,85,'speaker','move'],[2285,28,78,'keyboard'],[2530,25,80,'speaker']]],
 [2730,[[2050,33,92,'brick','move'],[2165,49,88,'brick','bridge'],[2260,26,75,'controller','boost'],[2450,32,78,'brick']]],
 [2650,[[1730,23,106,'treadmill','move'],[1930,28,82,'ball','bounce'],[2115,32,79,'weight'],[2380,31,106,'treadmill','boost']]],
 [2410,[[1580,35,82,'stagebox','move'],[1730,53,90,'stagebox','oneway'],[1870,29,90,'stagebox','beat'],[2180,25,86,'stagebox']]],
 [2290,[[1610,24,87,'pillow','bounce'],[1740,52,100,'shelf','oneway'],[2040,23,78,'laundry']]],
 [2990,[[2182,27,95,'log'],[2355,22,90,'shelf','splash'],[2530,34,100,'bench'],[2770,25,93,'log']]],
 [3100,[]]
];

const STOP_RANGES={cardio:72,switch:68,bounce:64,land:65,aerial:58,jump:55,route:67,floor:39,dash:61,bark:65,barkTwice:65};
const RECORDING_TYPES=['bass','bark','squeak'];
const BRICK_TYPES=['lift','switch','loose'];

function nextStop() {
 if(!world||!gate) return null;
 const stops=CHAPTER_STOPS[idx];
 return stops.find(([id,x])=>!world.stops.has(id)&&(x<gate.x||gate.done));
}

function stopObjective() {
 const stop=nextStop();
 return stop?.[3];
}

function chapterLimit() {
 const stop=nextStop();
 return stop ? stop[1]+96 : world.length-15;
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
 const [id,x,,label,,speaker,words]=stop;
 world.stops.add(id);
 const clue=chapterClue(id);
 sfx(clue?(idx===3?(id==='squeak'?'squeak':'remix'):'mechanical'):'click');
 puff(x,p.y-14,clue?'#ffd383':'#e4bf98',9);
 if(id==='furniture'){
  world.furnitureRoute=p.y<FLOOR-22?'bookshelf':'floor';
  if(world.furnitureRoute==='bookshelf') p.dashCD=0;
 }
 if(id==='start'){
  world.raceStart=levelTime;
  raceX=165;
  sfx('engine');
 }
 if(id==='camera') {
  openDialogue([['Dave',words],['Katie','Go on, Jake!']],()=>{});
 } else {
  speak(speaker,words);
 }
 if(id==='flag') {
  openDialogue([['Adam',words],['Franklin','With Jake as well!'],['Louisa','Come on, Ralph. Leave Jake to it.']],()=>{});
 }
 if(id==='hall') notify('Keys found · Bark by Paul');
 if(id==='packet'){
  framePose='sit';poseTime=.55;sfx('squeak');
 }
 if(id==='garden'){
  for(const hazard of world.hazards) if(hazard.kind==='vacuum') hazard.stun=Infinity;
 }
 if(id==='transit') sfx('engine');
 if(id==='driveway') sfx('engine');
 if(id==='playback') sfx('remix');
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
 hud();
}

function interactStop(kind) {
 const stop=nextStop();
 if(!stop) return false;
 const [id,x,method]=stop;
 if(Math.abs(p.x-x)>STOP_RANGES[method]) return false;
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
 const launch=p.vy<-100&&levelTime-p.bounceAt<.45&&p.bounced===({0:'cushion',3:'speaker',5:'ball'}[idx]);
 if(method==='bounce'&&launch || method==='land'&&p.ground&&onRaisedSurface ||
    method==='aerial'&&onRaisedSurface || method==='jump'&&p.vy<-140 ||
    method==='floor'&&p.ground&&p.y===FLOOR || method==='route' ||
    method==='dash'&&p.dash>0){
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
 if(exercise.height>21){exercise.cleared++;sfx('treat');}
 else {sfx('bounce');speak('Dev','Soft foam, mate. Go again.');}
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
 proportional('def_foam_stack_new',rollerX,ground,25);
 text('JUMP THE FOAM · '+exercise.cleared+'/4',sx+15,ground-75,'#ffecb4',10,'center');
 rect(sx-43,ground-68,88,5,'#4a3042');
 rect(sx-42,ground-67,86*toward,3,'#f8bb72');
}

function progressStoryObjects(kind) {
 if(kind!=='bark') return;
 if(idx===7&&Math.abs(p.x-405)<57&&p.y<FLOOR-32&&p.support?.kind==='shelf'){
  p.y=FLOOR-28;p.vy=95;p.support=null;p.ground=false;
 }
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
 const stop=nextStop();
 if(stop){
  const [id,x,method,label,key]=stop;
  const sx=x-renderCam;
  if(sx>-30&&sx<W+30){
   const y=method==='land'||method==='bounce'||method==='aerial'?FLOOR-49:FLOOR-7;
   if(key) proportional(key,sx,y,method==='bounce'?25:20);
   text('◆',sx,y-17+Math.sin(t*5)*3,'#ffd996',10,'center');
  }
 }
 if(world.trolley?.active){
  const mx=world.trolley.x-renderCam;
  proportional('set_roadcase',mx,FLOOR,33);
  proportional('def_brick_red_new',mx,FLOOR-17,16);
  text('◆',mx,FLOOR-42,'#ffd996',10,'center');
 }
 if(idx===7){
  const sx=405-renderCam;
  if(sx>-20&&sx<W+20&&!secrets.has('Lost Property')){
   line(sx-8,FLOOR-5,sx,FLOOR-5,'#b8d0c8',4);
   line(sx,FLOOR-4,sx+3,FLOOR-10,'#b8d0c8',4);
   line(sx+2,FLOOR-8,sx+4,FLOOR-12,'#f0cca5',3);
  }
 }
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
