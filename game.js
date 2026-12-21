/* Operation Strawberry: standalone Canvas preview. All original game code. */
'use strict';
const $=id=>document.getElementById(id), c=$('game'), ctx=c.getContext('2d', {alpha:false});
// World units stay fixed. scenery.js chooses the independent display backing.
const W=480,H=270,FLOOR=226;
c.width=W;c.height=H;ctx.imageSmoothingEnabled=false;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function rect(x,y,w,h,color){
 ctx.fillStyle=color;
 ctx.fillRect(snapRenderPixel(x,renderScaleX),snapRenderPixel(y,renderScaleY),
              Math.ceil(w*renderScaleX)/renderScaleX,Math.ceil(h*renderScaleY)/renderScaleY);
}
function line(x,y,x2,y2,color,width=1){
 const pixels=Math.max(1,Math.round(width*renderScaleX));
 const offset=(pixels%2)/2;
 ctx.strokeStyle=color;
 ctx.lineWidth=pixels/renderScaleX;
 ctx.beginPath();
 ctx.moveTo((Math.round(x*renderScaleX)+offset)/renderScaleX,(Math.round(y*renderScaleY)+offset)/renderScaleY);
 ctx.lineTo((Math.round(x2*renderScaleX)+offset)/renderScaleX,(Math.round(y2*renderScaleY)+offset)/renderScaleY);
 ctx.stroke();
}
const text=(s,x,y,col='#fff2d6',size=9,align='left')=>{ctx.fillStyle=col;ctx.font=`bold ${size}px monospace`;ctx.textAlign=align;ctx.fillText(s,Math.round(x),Math.round(y));ctx.textAlign='left'};
const imgs={};
for(const [name,uri] of Object.entries(ART)){
 const image=new Image();
 image.src=uri;
 imgs[name]=image;
}
const keys = new Map(), held = new Map(), padButtons = [];
const STEP = 1 / 60, STORAGE = 'operation-strawberry-v3', SETTINGS = STORAGE + '-settings';
const padActions = [[0,'jump'],[1,'bark'],[2,'dash'],[9,'pause']];
let state='menu', idx=0, world=null, p=null, cam=0, t=0, levelTime=0, damage=0, treats=0;
let dialog=null, paused=false, ac=null, toastTimer=0, checkpoint=40, gate=null, dance=null;
let boss=null, ball=null, ralph=null, finished=false, introSeen=false, endingChoice=false;
let treatIds=new Set();
let secrets=new Set(), achievements=new Set(), chapterStart=null, memorySave=null;
let landing=0, shake=0, failed=0, sceneTime=0, bonusBarks=0, raceX=0, goalBarks=0;
let dialogueBubble=null, framePose=null, poseTime=0, creditsTime=0, creditsVisible=false, creditIndex=-1;
let padDir=0, padJump=false, testJump=false, assist=false, padBlocked=false;
let particles=[], clueCount=0, clues=[], invoice={}, runSeconds=0, storySeconds=0;
let lastTime=null, accumulator=0, nextDraw=null, slowFor=0, fastFor=0, automaticRate=60;
let prevX=0, prevY=0, prevCam=0, renderCam=0, renderX=0, renderY=0;
const controlButtons = [...document.querySelectorAll('[data-control]')];
const heartIcons = [...document.querySelectorAll('.heart')];
const hudNodes = ['chapter','treats','bill','objectiveText'].map($);
const hudValues = [];
const options = {muted:false, music:57, effects:85, screenShake:false, frameRate:'auto', motion:'system'};
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
const clueTypes={house:'missing tools',lounge:'red fluff',bike:'race flags',studio:'music samples',brick:'building bricks',gym:'training tokens',stage:'stage stars',teen:'feathers',park:'dog treats',beach:'lost treasures'};
const invoiceNames={house:'House 44 repairs',lounge:'Living-room repair',bike:'Stunt course equipment',studio:'Studio supplies',brick:'LEGO repairs',gym:'Gym equipment',stage:'Stage props',teen:'Bedroom belongings',park:'Park equipment',beach:'Miscellaneous property'};
function puff(x,y,color,count=7){for(let i=0;i<count&&particles.length<100;i++)particles.push({x,y,vx:(Math.random()-.5)*80,vy:-20-Math.random()*55,life:.35+Math.random()*.35,color});}
function updateParticles(dt){
 let alive=0;
 for(const particle of particles){
  particle.life-=dt;
  if(particle.life<=0) continue;
  particle.x+=particle.vx*dt;
  particle.y+=particle.vy*dt;
  particle.vy+=120*dt;
  particles[alive++]=particle;
 }
 particles.length=alive;
}
function renderParticles(){
 for(const particle of particles){
  const x=particle.x-renderCam;
  if(x<-2||x>W||particle.y<-2||particle.y>H) continue;
  ctx.globalAlpha=Math.min(1,particle.life*3);
  rect(x,particle.y,2,2,particle.color);
 }
 ctx.globalAlpha=1;
}
function speak(name,line){dialogueBubble={name,line,until:t+3.5};}
function react(key){speak(...NARRATIVE_REACTIONS[idx+1][key]);}
function speechName(name){
 if(name==='Jake'||name==='Ralph') return name+' — thoughts';
 if(name==='Seagull King') return 'Seagull King — squawks';
 return displayName(name);
}
function discover(name){
 if(world.secret[2]!==name||secrets.has(name)) return false;
 secrets.add(name);
 recordTrophyToken('secrets',SECRET_IDS[idx]);
 if(idx===7) earnTrophy('sock-thief');
 notify('Secret found · '+name);
 sfx('checkpoint');
 puff(p.x,p.y-18,'#f6cf72',18);
 saveProgress();
 return true;
}
function addDamage(amt,name){
 damage+=amt;name=name||invoiceNames[world.theme];invoice[name]=(invoice[name]||0)+amt;
 sfx('break');notify('Damage invoice +£'+amt);
 if(damage>=500) earnTrophy('financial-liability');
 if(options.screenShake) shake=.14;
}

function readLocal(key) {
 try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function writeLocal(key, data) {
 try {
  localStorage.setItem(key, JSON.stringify(data));
  return true;
 } catch { return false; }
}
function natural(value, max=Number.MAX_SAFE_INTEGER) {
 return Number.isFinite(value) && value>=0 ? Math.min(value,max) : 0;
}
function names(value) {
 return new Set(Array.isArray(value) ? value.filter(name=>typeof name==='string').slice(0,100) : []);
}
function totals(data={}) {
 const entries = data.invoice && typeof data.invoice==='object' && !Array.isArray(data.invoice)
  ? Object.entries(data.invoice).filter(([,value])=>Number.isFinite(value)&&value>=0).slice(0,100) : [];
 return {damage:natural(data.damage), treats:natural(data.treats), runSeconds:natural(data.runSeconds), storySeconds:natural(data.storySeconds),
  invoice:Object.fromEntries(entries), secrets:[...names(data.secrets)], achievements:[...names(data.achievements)]};
}
function restoreTotals(data) {
 ({damage,treats,invoice,runSeconds,storySeconds}=totals(data));
 secrets=names(data?.secrets);
 achievements=names(data?.achievements);
}
function validSave(saved) {
 return saved && typeof saved==='object' && !Array.isArray(saved) && Number.isInteger(saved.idx) && !!LEVELS[saved.idx] &&
  (saved.version===undefined||saved.version===1);
}
function readSave() {
 const saved=memorySave??readLocal(STORAGE);
 return validSave(saved)?saved:null;
}
function storeSave(saved) {
 memorySave=writeLocal(STORAGE,saved)?null:saved;
 $('storageStatus').hidden=memorySave===null&&trophyStorageAvailable;
}
function saveProgress({finale=false, completed=false, force=false}={}) {
 if ((!force && (state!=='play'||dialog)) || !world) return;
 const saved = {version:1, trophyEdition:1, idx, treatIds:[...treatIds], ...totals({damage,treats,invoice,runSeconds,storySeconds,secrets:[...secrets],achievements:[...achievements]}),
  chapterStart, introSeen, checkpoint, finale, completed,
  vocalFirstTake:world.vocalFirstTake||undefined,ralphGreetingDone:world.ralphGreetingDone||undefined,sockRevealed:world.sockRevealed||undefined, gateDone:gate.done&&world.brickBridgeReady!==false, bossHp:boss?.hp,
  binocularsUsed:boss?world.binocularsUsed===true:undefined,bossIntroduced:!!boss?.introduced, bossClean:boss?.cleanAttempt===true, toyTaken:boss?.toyTaken, assist, stops:[...world.stops], returned:[...world.returned], raceStarted:world.raceStart!==undefined, rivalFinished:!!world.rivalFinished, lastEvent:world.lastEvent, reactionCount:world.reactionCount,
  bonusBarks, goalBarks, raceX, ballX:ball?.x, ballSkilled:ball?.skilled, failed,
  items:world.items.map(item=>item.taken), props:world.props.map(prop=>prop.hit), clues:clues.map(clue=>clue.taken)};
 storeSave(saved);
}
function applyOptions() {
 AUDIO.setMuted(options.muted);
 AUDIO.setMusic(options.music/100);
 AUDIO.setFX(options.effects/100);
 for (const id of ['mute','pauseMute']) {
  $(id).textContent=options.muted?'Sound off':'Sound on';
  $(id).setAttribute('aria-pressed',String(options.muted));
 }
 $('musicVolume').value=options.music;
 $('effectsVolume').value=options.effects;
 $('screenShake').value=options.screenShake?'on':'off';
 $('motion').value=options.motion;
 $('frameRate').value=options.frameRate;
 applyMotionPreference();
}
function reducedMotion() {
 return options.motion==='reduced'||options.motion==='system'&&systemMotion.matches;
}
function applyMotionPreference() {
 document.documentElement.toggleAttribute('data-reduce-motion',reducedMotion());
}
function loadOptions() {
 const saved=readLocal(SETTINGS);
 if (saved && typeof saved==='object') {
  if (typeof saved.muted==='boolean') options.muted=saved.muted;
  if (Number.isFinite(saved.music)) options.music=clamp(saved.music,0,100);
  if (Number.isFinite(saved.effects)) options.effects=clamp(saved.effects,0,100);
  if (typeof saved.screenShake==='boolean') options.screenShake=saved.screenShake;
  else if (typeof saved.reduceMotion==='boolean') options.screenShake=!saved.reduceMotion;
  if (saved.frameRate==='30') options.frameRate='30';
  if(saved.motion==='reduced'||saved.motion==='full') options.motion=saved.motion;
 }
 applyOptions();
}
function changeOption(key,value) {
 options[key]=value;
 applyOptions();
 if(key==='frameRate'){
  resizeSurface();
  nextDraw=null;
 }
 writeLocal(SETTINGS,options);
}
function audio(){ac=AUDIO.init();}
function tone(hz,dur,vol){AUDIO.note(hz,dur,vol)}
function sfx(kind){AUDIO.effect(kind)}
function music(){
 const opening=openingBeat();
 const toyBeat=opening===7||opening===8||boss?.dead&&!boss.toyTaken
  ||boss?.caughtAt!==undefined&&levelTime-boss.caughtAt<.9;
 const song=state==='menu'?'menu'
  :state==='end'||state==='ending'||state==='goodnight'||boss?.toyTaken?'ending'
  :boss?.introduced&&!boss.dead?'boss':world?.theme||'house';
 AUDIO.tick(song,!paused&&!document.hidden&&!toyBeat);
}
function notify(s){$('toast').textContent=s;$('toast').classList.add('show');toastTimer=2.5}
function hud() {
 if(hudValues[5]!==p.health){
  hudValues[5]=p.health;
  $('healthText').textContent='♥'.repeat(p.health)+'♡'.repeat(3-p.health);
  heartIcons.forEach((icon,index)=>{icon.src=ART[index<p.health?'ui_heart':'ui_heart_empty'];});
  $('health').setAttribute('aria-label',`Jake has ${p.health} of 3 hearts`);
 }
 const objective=boss?.dead&&!boss.toyTaken?'Catch or pick up the squeaky strawberry'
  : endingChoice?'Bark to show Sandie the strawberry'
  : boss?.toyTaken?'Find Sandie by the beach exit →'
  : boss?.introduced&&!boss.dead ? (boss.phase===2?'Bark near the King!':BOSS_NOTICE[3-boss.hp])
  : idx===2&&levelTime<world.raceStart?'Race starts in '+Math.ceil((world.raceStart-levelTime)*3/RACE_COUNTDOWN)
  : idx===2&&levelTime<world.raceStart+.42?'Go!'
  : idx===1&&p.x>1995&&p.x<2240?'Ramps launch Jake automatically · use Zoomies before take-off'
  : idx===1&&!world.stops.has('furniture')&&Math.abs(p.x-FLAT_FAN_X)<92?'Bark beside the fan, then steer onto the bookcase'
  : world.cardio?'Jump when the foam reaches Jake · '+world.cardio.cleared+'/4'
  : idx===0&&world.stops.has('transit')?'Board the Transit →'
  : (stopObjective()&&p.x>nextStop()[1]+110?'← '+stopObjective():stopObjective())??(!gate.done ? gate.label+(gate.need ? ' ('+clueCount+'/'+gate.need+')' : '')
  : 'Follow the feather trail →');
 const values=[(idx+1)+'/10 · '+world.name,treats,'£'+damage.toFixed(0),objective];
 values.forEach((value,i)=>{
  if (value===hudValues[i]) return;
  hudValues[i]=value;
  hudNodes[i].textContent=value;
 });
 const cooling=Math.ceil(p.dashCD/.88*100);
 if(cooling!==hudValues[4]){
  hudValues[4]=cooling;
  $('dash').classList.toggle('cool',cooling>0);
  $('zoomMeter').style.setProperty('--ready',(100-cooling)+'%');
  $('dash').setAttribute('aria-label',cooling?'Zoomies recharging':'Zoomies ready');
 }
 updateGuide();
}
function displayName(name){return name==='Mum'?'Precious':name;}
function portrait(name){
 const approved=APPROVED_CAST[name.toLowerCase()];
 if(approved) return ART[approved.portrait];
 const image=imgs.def_king_idle;
 if(!image?.naturalWidth) return ART.cast_jake;
 const {canvas,g}=makePaper(72,72);
 area(g,'#73839a',0,0,72,72);
 const scale=Math.min(62/image.width,58/image.height);
 const w=Math.round(image.width*scale),h=Math.round(image.height*scale);
 g.drawImage(image,Math.round((72-w)/2),61-h,w,h);
 return canvas.toDataURL();
}

const touchLayout=matchMedia('(any-pointer: coarse), (hover: none)');
let guideText='';
function updateGuide() {
 const hint=idx===0&&!dialog&&!paused&&state==='play'
  ? FLOOR_GUIDE.find(([where])=>Math.abs(p.x-where)<(where<200?35:56))
  : null;
 const message=hint ? (touchLayout.matches ? hint[3] : hint[1]+' · '+hint[2]) : '';
 if(message===guideText) return;
 guideText=message;
 $('guide').textContent=message;
 $('guide').hidden=!message;
}
function setControls() {
 const playing = state==='play' && !dialog && !paused;
 const speaking=!!dialog&&!paused;
 $('stage').toggleAttribute('data-play-dock',playing);
 $('stage').toggleAttribute('data-speaking',speaking);
 $('controls').hidden=!playing;
 $('pause').hidden=state!=='play'||paused;
 $('dialog').hidden=!speaking;
 $('dance').hidden=!playing||!dance||dance.done;
 $('toast').hidden=!!dialog||paused;
 if(p) updateGuide();
}
function openDialogue(lines,after) {
 if (!lines?.length) { after?.(); return; }
 clearInput();
 dialog={lines,i:0,elapsed:0,after};
 setControls();
 showLine();
 $('next').focus({preventScroll:true});
}
function showLine(){
 const [name,,mood]=dialog.lines[dialog.i];
 const approved=APPROVED_CAST[name.toLowerCase()];
 const face=approved?.expressions[mood];
 sceneTime=0;framePose=null;poseTime=0;
 $('speaker').textContent=speechName(name);
 dialog.pageStart=0;
 $('portrait').src=face ? ART[face] : portrait(name);
 $('portrait').dataset.mood=face ? mood : 'neutral';
 renderDialoguePage();
 const lineIndex=dialog.i;
 const currentDialog=dialog;
 const opening=idx===0&&dialog.lines===world.intro;
 const lenses=idx===9&&dialog.lines===gate.speech&&lineIndex>0;
 if(lenses) earnTrophy('eagle-eyes');
 if(idx===4) noteIanJokeLine(dialog.lines,lineIndex);
 $('dialog').toggleAttribute('data-cinematic',opening||lenses||dialog.lines===BOSS_INTRO||dialog.lines===FINALE);
 const playCue=()=>{
  if(dialog!==currentDialog||dialog.i!==lineIndex||paused||document.hidden) return;
  tone(name==='Jake'?520:260+(name.charCodeAt(0)%12)*22,.045,.018);
  if(opening&&lineIndex===0) sfx('iron-start');
  if(opening&&[7,8].includes(lineIndex)) sfx('squeak');
  if(opening&&lineIndex===9) sfx('title');
  if(opening&&lineIndex===5) sfx('checkpoint');
  if(idx===5&&currentDialog.lines===world.outro&&lineIndex===0) sfx('squeak');
  if(currentDialog.lines===FINALE&&lineIndex===BEACH_DIALOGUE.length) sfx('cash');
 };
 AUDIO.cue(playCue);
 if(idx===5&&currentDialog.lines===gate.speech&&name==='Jake') framePose='sleep';
 if(idx===6&&[gate.speech,DANCE_RECOVERY].includes(currentDialog.lines)&&name==='Jake') framePose='sleep';
}
// Measure candidate pages outside the live region. A resize reflows from the
// current page's first character, so rotating keeps the same reading position.
function renderDialoguePage() {
 if(!dialog||$('dialog').hidden) return;
 const text=$('words'), measure=$('dialogMeasure');
 const remaining=dialog.lines[dialog.i][1].slice(dialog.pageStart);
 const width=text.clientWidth, height=text.clientHeight;
 if(!width||!height) return;
 measure.style.width=width+'px';
 let low=1, high=remaining.length, fit=1;
 while(low<=high){
  const middle=(low+high)>>1;
  measure.textContent=remaining.slice(0,middle);
  if(measure.offsetHeight<=height){
   fit=middle;
   low=middle+1;
  } else high=middle-1;
 }
 const wordBreak=remaining.lastIndexOf(' ',fit);
 const end=fit===remaining.length||wordBreak<1?fit:wordBreak;
 text.textContent=remaining.slice(0,end).trim();
 const whitespace=remaining.slice(end).match(/^\s*/)[0].length;
 dialog.pageEnd=dialog.pageStart+end+whitespace;
 const more=dialog.pageEnd<dialog.lines[dialog.i][1].length;
 const nextLabel=more?'Next dialogue page':dialog.i+1<dialog.lines.length?'Next line':'Continue';
 $('next').setAttribute('aria-label',nextLabel);
 $('lineCount').textContent=`${dialog.i+1}/${dialog.lines.length}`;
}

function finishDialogue(skipped=false) {
 if (!dialog || paused) return;
 const after=dialog.after;
 dialog=null;
 clearInput();
 setControls();
 focusGame();
 after?.(skipped===true);
 if (!dialog) saveProgress();
}
function nextLine() {
 if (!dialog || paused) return;
 if(dialog.pageEnd<dialog.lines[dialog.i][1].length){
  dialog.pageStart=dialog.pageEnd;
  renderDialoguePage();
  return;
 }
 if (dialog.i+1<dialog.lines.length) {
  dialog.i++;
  showLine();
 } else finishDialogue();
}
function loadLevel(n,saved=null,{skipIntro=false}={}) {
 idx=n;
 AUDIO.setLayers(n===3?0:3);
 world={...LEVELS[n],length:CHAPTER_ROUTES[n][0],gaps:CROSSINGS[n].gaps,platforms:[],hazards:[],items:[],props:[],npcs:[]};
 chapterStart=saved?.version===1&&saved.chapterStart&&typeof saved.chapterStart==='object'
  ? totals(saved.chapterStart) : totals({damage,treats,invoice,runSeconds,storySeconds,secrets:[...secrets],achievements:[...achievements]});
 clueCount=0;clues=[];particles=[];state='play';paused=false;finished=false;dialog=null;
 cam=0;levelTime=0;checkpoint=40;introSeen=skipIntro;
 p={x:40,y:FLOOR,w:24,h:23,vx:0,vy:0,face:1,ground:true,coyote:0,jumpBuffer:0,dash:0,dashCD:0,bark:0,inv:0,health:3,support:null};
 gate={...world.gates[0],done:false};dance=null;boss=null;ball=null;ralph=null;
 clearInput();
 // Explicit authored layouts; every chapter has its own arrangement and rules.
 failed=0;bonusBarks=0;raceX=40;goalBarks=0;endingChoice=false;landing=0;shake=0;sceneTime=0;dialogueBubble=null;assist=false;framePose=null;poseTime=0;
 world.layout.forEach((row,slot)=>addPlatform(row,'room',slot));
 for(const [x,kind,behavior] of world.hazardLayout)world.hazards.push({x,base:x,y:FLOOR,kind,behavior,phase:x/100,stun:0});
 for(const [x,name,amt] of world.objects)world.props.push({x,y:FLOOR,name,amt,kind:'breakable',hit:false});
 for(const [x,h] of world.clueLayout)clues.push({x,y:FLOOR-h,taken:false});if(clues.length){gate.need=clues.length;}
 for(const [slot,x] of [120,world.length-120].entries()) addTreat('trail',slot,{x,y:FLOOR-4},world.layout.length+slot);
 CHAPTER_ROUTES[n][1].forEach((row,slot)=>addPlatform(row,'route',slot));
 CROSSINGS[n].ledges.forEach((row,slot)=>addPlatform(row,'ledge',slot));
  world.secretFound=false;world.reactionCount=0;world.lastEvent=-1;
 world.stops=new Set();world.returned=new Set();
 // Keep the intro cast visible along the route and a second group at the gate.
 world.cast.forEach((name,i)=>{
  const x=CAST_X[n][i];
  if(x) world.npcs.push({name,x,y:FLOOR});
 });
 if(n===8){ralph={x:248,y:FLOOR};ball={x:gate.x-390,y:FLOOR-8,v:0,loft:0,rise:0,goal:gate.x-25};}
 if(n===9){boss={x:world.length-390,y:120,hp:3,phase:0,time:0,dead:false,hit:false};}
 if (saved?.version===1) restoreCheckpoint(saved);
 $('menu').hidden=true;
 $('end').hidden=true;
 $('hud').hidden=false;
 $('paused').hidden=true;
 setControls();
 snapRender();
 hud();
 toastTimer=0;
 $('toast').classList.remove('show');
 if (world.tip.replace(/[.!]$/,'')!==gate.label) notify(world.tip);
 if (saved?.version===1 && saved.finale===true && boss?.dead) {
  if(saved.completed===true&&boss.toyTaken) showResults();
  else ending();
 } else if (introSeen) {
  saveProgress();
  focusGame();
 } else {
  saveProgress();
  openDialogue(world.intro,()=>{
   introSeen=true;
   if(n===0) earnTrophy('adventure-begins');
   if(n===4) earnTrophy('meet-master-builder');
  });
 }
}
// IDs name authored slots. Moving a piece of furniture preserves its slot.
const treatId=(chapter,group,slot)=>`ch${chapter+1}/${group}/${slot+1}`;
const TREAT_IDS=new Set(LEVELS.flatMap((level,chapter)=>[
 ...[[0,1].map(slot=>['trail',slot]),
    level.layout.flatMap((row,slot)=>row[4]==='decor'?[]:[['room',slot]]),
    CHAPTER_ROUTES[chapter][1].map((_,slot)=>['route',slot]),
    CROSSINGS[chapter].ledges.map((_,slot)=>['ledge',slot])].flat()
 ].map(([group,slot])=>treatId(chapter,group,slot))));
function addTreat(group,slot,location,legacyIndex){
 const id=treatId(idx,group,slot);
 world.items.push({...location,id,taken:treatIds.has(id),legacyIndex});
}
function addPlatform(row,group,slot){
 const legacy=group==='room'?slot:world.layout.length+2+(group==='route'?slot:CHAPTER_ROUTES[idx][1].length+slot);
 if(row[3]==='trail'){
  addTreat(group,slot,{x:row[0]+row[2]/2,y:FLOOR-4},legacy);
  return;
 }
 const q=arrangedPlatform(row,world.theme), x=q.x+q.w/2;
 world.platforms.push(q);
 if(q.kind==='treadmill') world.platforms.push(treadmillMotor(q));
 if(q.behavior==='decor') return;
 const puddle=q.behavior==='splash';
 addTreat(group,slot,puddle?{x:q.x-16,y:FLOOR-4}:{x,y:topOf(q,x)-4,support:q},legacy);
}
function availableTreat(item){
 const q=item.support;
 return !item.taken&&!q?.gone&&(q?.behavior!=='bridge'||gate.done);
}
function restoreCheckpoint(saved) {
 const restoreFlags=(list,flags,field)=>{
  if (Array.isArray(flags)) list.forEach((item,i)=>{item[field]=flags[i]===true;});
 };
 if(!Array.isArray(saved.treatIds)&&Array.isArray(saved.items)){
  for(const item of world.items){
   // Early releases stored only the active chapter, in positional order.
   if(item.legacyIndex!==undefined&&saved.items[item.legacyIndex]===true){
    item.taken=true;treatIds.add(item.id);
   }
  }
  treats=treatIds.size;
 }
 restoreFlags(world.props,saved.props,'hit');
 restoreFlags(clues,saved.clues,'taken');
 clueCount=clues.filter(clue=>clue.taken).length;
 gate.done=saved.gateDone===true && (!gate.need || clueCount>=gate.need);
 world.stops=names(saved.stops);
 world.returned=names(saved.returned);
 if(!Array.isArray(saved.stops)){
  for(const [id,x] of CHAPTER_STOPS[idx]){
   if(saved.checkpoint>=x || gate.done&&x<gate.x) world.stops.add(id);
  }
  const keys=idx===3?RECORDING_TYPES:idx===4?BRICK_TYPES:[];
  keys.forEach((id,i)=>{if(clues[i]?.taken) world.stops.add(id);});
 }
 if(idx===4&&gate.done){world.stops.add('supply');world.stops.add('feed');}
 if(idx===2&&(saved.raceStarted||world.stops.has('start'))) world.raceStart=0;
 world.rivalFinished=saved.rivalFinished===true;
 if(idx===3){world.vocalFirstTake=saved.vocalFirstTake===true;AUDIO.setLayers(gate.done?3:clueCount);}
 if(idx===8) world.ralphGreetingDone=saved.ralphGreetingDone===true;
 if(idx===7) world.sockRevealed=saved.sockRevealed===true&&!secrets.has('Lost Property');
 introSeen=saved.introSeen===true;
 world.lastEvent=Number.isInteger(saved.lastEvent) ? clamp(saved.lastEvent,-1,world.events.length-1) : -1;
 world.reactionCount=natural(saved.reactionCount);
 failed=natural(saved.failed);
 assist=saved.assist===true;
 bonusBarks=natural(saved.bonusBarks);
 goalBarks=natural(saved.goalBarks);
 raceX=Math.max(40,natural(saved.raceX,world.length-90));
 if(ball){
  if(Number.isFinite(saved.ballX)) ball.x=clamp(saved.ballX,gate.x-560,ball.goal);
  ball.skilled=saved.ballSkilled===true;
 }
 if(boss){
  // 1.2 only stored gate completion. An active King is also proof that
  // the old game had finished Bob’s binoculars interaction.
  world.binocularsUsed=saved.binocularsUsed??(gate.done||saved.bossIntroduced===true);
  gate.done=world.binocularsUsed===true;
  if(gate.done){
   for(const [id] of CHAPTER_STOPS[idx]) world.stops.add(id);
   boss.introduced=saved.bossIntroduced===true;
   if(Number.isInteger(saved.bossHp)&&boss.introduced) boss.hp=clamp(saved.bossHp,0,3);
   boss.dead=boss.hp===0;
   boss.cleanAttempt=saved.bossClean===true;
   boss.toyTaken=boss.dead&&saved.toyTaken!==false;
  }
 }
 checkpoint=safeCheckpoint(natural(saved.checkpoint));
 if (idx===9) world.reachedCoast=checkpoint>=COAST_START;
 placeAtCheckpoint();
}
function begin(cont=false) {
 audio();
 creditsVisible=false;
 creditsTime=0;
 $('credits').hidden=true;
 const saved=cont ? readSave() : null;
 if(cont&&!saved){refreshContinue();return;}
 if(cont) importTrophyHistory(saved);
 restoreTotals(saved||{});
 treatIds=new Set((Array.isArray(saved?.treatIds)?saved.treatIds:[]).filter(id=>TREAT_IDS.has(id)));
 treats=treatIds.size;
 loadLevel(saved?.idx??0,saved);
}
function refreshContinue() {
 const save=readSave();
 $('continue').hidden=!save;
 $('continue').classList.toggle('primary',!!save);
 $('start').classList.toggle('primary',!save);
}
let startingAdventure=false;
function showHowToPlay(intro=false){
 startingAdventure=intro;
 clearInput();
 const panel=$('howToPlay');
 panel.toggleAttribute('data-touch',touchLayout.matches);
 $('startAdventure').hidden=!intro;
 $('skipInstructions').hidden=!intro;
 $('closeInstructions').hidden=intro;
 panel.showModal();
}
function startAdventure(){
 if(!startingAdventure) return;
 startingAdventure=false;
 $('howToPlay').close();
 begin();
}
function requestNewGame() {
 if(readSave()) $('newGameConfirm').showModal();
 else showHowToPlay(true);
}
function downloadSaveBackup() {
 const save=readSave();
 if(!save&&!hasTrophyBackup()) return;
 const file=new Blob([JSON.stringify({game:'operation-strawberry',format:2,save,trophies:trophyProfile},null,2)+'\n'],
  {type:'application/json'});
 const link=document.createElement('a');
 const url=URL.createObjectURL(file);
 link.href=url;
 link.download='Operation_Strawberry_Save.json';
 document.body.append(link);
 link.click();
 link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function hasTrophyBackup(){
 return Object.keys(trophyProfile.earned).length>0||Object.keys(PROFILE_TOKENS).some(key=>trophyProfile[key].length>0);
}
let pendingRestore=null;
function openSaveBackup() {
 pendingRestore=null;
 $('backupFile').value='';
 $('backupStatus').hidden=true;
 $('restoreBackup').disabled=true;
 $('downloadBackup').disabled=!readSave()&&!hasTrophyBackup();
 $('backupDialog').showModal();
}
async function selectSaveBackup() {
 const file=$('backupFile').files[0];
 const status=$('backupStatus');
 pendingRestore=null;
 $('restoreBackup').disabled=true;
 status.hidden=true;
 if(!file) return;
 let data=null;
 try {
  if(file.size<=262144) data=JSON.parse(await file.text());
 } catch {}
 if(!$('backupDialog').open||$('backupFile').files[0]!==file) return;
 status.hidden=false;
 const legacy=data?.format===1&&validSave(data.save);
 const collection=data?.trophies;
 const current=data?.format===2&&(data.save===null||validSave(data.save))&&
  collection?.version===1&&typeof collection.earned==='object'&&collection.earned!==null&&!Array.isArray(collection.earned)&&
  Object.keys(PROFILE_TOKENS).every(key=>Array.isArray(collection[key]));
 if(data?.game!=='operation-strawberry'||!legacy&&!current){
  status.textContent='Choose a valid Operation Strawberry save backup.';
  return;
 }
 pendingRestore={save:data.save,collection:current?collection:null};
 status.textContent=!data.save?'Trophy collection ready to combine with yours.'
  :data.save.completed===true?'Completed adventure ready to restore.'
  :`Chapter ${data.save.idx+1} · ${LEVELS[data.save.idx].name}.`;
 $('restoreBackup').disabled=false;
}
function restoreSaveBackup() {
 if(!pendingRestore) return;
 const {save,collection}=pendingRestore;
 importTrophyHistory(save,collection);
 if(save) storeSave(save);
 pendingRestore=null;
 refreshContinue();
 $('backupDialog').close();
 ($('continue').hidden?$('saveBackup'):$('continue')).focus({preventScroll:true});
}
function advance(){
 if(finished) return;
 finished=true;
 let lines=world.outro;
 if(idx===1){
  const damaged=damage>chapterStart.damage;
  lines=damaged?FLAT_DAMAGE_OUTRO:FLAT_CAREFUL_OUTRO;
  if(!damaged) earnTrophy('model-citizen');
 }
 if(idx===2&&world.raceStart!==undefined){
  earnTrophy('two-wheels-good');
  if(!world.rivalFinished){
   earnTrophy('born-to-be-wild');
   lines=RACE_WIN_OUTRO;
  }
 }
 openDialogue(lines,()=>{if(idx<LEVELS.length-1)loadLevel(idx+1);else ending();});
}
function formatTime(seconds){return Math.floor(seconds/60)+'m '+Math.floor(seconds%60)+'s';}
function renderInvoice(){
 const rows=$('invoiceRows');
 rows.replaceChildren();
 const entries=Object.entries(invoice);
 for(const [name,value] of entries.length?entries:[['No damage',0]]){
  const item=document.createElement('dt'), cost=document.createElement('dd');
  item.textContent=name;
  cost.textContent='£'+value;
  rows.append(item,cost);
 }
}
function ending(){
 state='ending';
 saveProgress({finale:true,force:true});
 $('controls').hidden=true;$('hud').hidden=true;$('pause').hidden=true;
 openDialogue(FINALE,()=>{
  earnTrophy('very-good-boy');
  saveProgress({finale:true,completed:true,force:true});
  state='goodnight';sceneTime=0;
  $('goodnight').hidden=false;$('skipGoodnight').focus({preventScroll:true});
 });
}
function showResults() {
 state='end';
 $('goodnight').hidden=true;
 $('hud').hidden=true;
 setControls();
 $('end').hidden=false;
 $('finalBill').textContent='£'+damage.toFixed(0);
 $('finalTreats').textContent=treats;
 $('finalTime').textContent=formatTime(runSeconds);
 $('adventureTime').textContent=formatTime(runSeconds+storySeconds);
 renderInvoice();
 $('secretTotal').textContent=secrets.size+'/10';
 $('bonusEnd').hidden=secrets.size<10;
 $('watchCredits').focus({preventScroll:true});
}
function completeGate(){if(gate.done)return;
 if(nextStop()?.[1]<gate.x){notify(stopObjective());return;}
 if(gate.need&&clueCount<gate.need){notify(gate.label+' · '+clueCount+'/'+gate.need);return;}
 openRoute(mainBarrier()??coastGate());
 gate.done=true;
 if(idx===6&&!dance?.mistakes) discover('Natural Performer');
 if(idx===8){
  if(ball?.skilled) discover('Pompey’s New Signing');
  sfx('crowd');
  for(const color of ['#fee6a1','#7c9fca','#f5b77d','#eee5cc']) puff(ball.goal,FLOOR-50,color,13);
 }
 if(idx===4) beginBrickAssembly();
 if(idx===3){sfx('remix');AUDIO.setLayers(3);}
 setCheckpoint(Math.max(checkpoint,gate.x+45));
 sfx(gate.kind==='football'?'goal':gate.kind==='dash'?'cardboard':'latch');
 puff(gate.x+26,FLOOR-20,'#ffe298',10);
 saveProgress();
 const speech=idx===6&&dance?.mistakes?DANCE_RECOVERY:idx===8&&ball?.skilled?FOOTBALL_SKILLED:gate.speech;
 openDialogue(speech,()=>{
  if(idx===4) finishBrickAssembly();
  if(idx===9){
   world.binocularsUsed=true;
   setCheckpoint(gate.x+55);
   earnTrophy('eagle-eyes');
  }
 });
 hud();
}
function danceStep(key){
 if(!dance||dance.done||dance.cue>0) return;
 if(key!==dance.sequence[dance.i]){
  dance.mistakes=(dance.mistakes||0)+1;tone(190,.07,.025);
  if(dance.mistakes===1) react('danceRetry');
  return;
 }
 framePose=key==='jump'?'jump1':key==='bark'?'bark':'run2';poseTime=.45;
 p.bark=key==='bark'?.3:0;landing=.15;puff(p.x,p.y-12,'#f9d88b',10);
 dance.i++;tone(440+dance.i*55,.12,.035);
 if(dance.i===dance.sequence.length){
  dance.done=true;$('dance').hidden=true;
  earnTrophy('paws-and-applause');
  if(!dance.mistakes) earnTrophy('strictly-come-barking');
  completeGate();
 }else{
  dance.cue=dance.elapsed+(dance.i%4===0?1.32:.79);
  renderDance();
 }
}
function renderDance(){
 const key=dance.sequence[dance.i];
 const prompts={jump:['Jump','W / ↑'],bark:['Bark / Use','Space / E'],dash:['Zoomies','Shift / X']};
 const [label,binding]=prompts[key];
 $('dance').hidden=false;
 $('dancePrompt').textContent=dance.cue>0?'Good!':touchLayout.matches?label:label+' · '+binding;
 $('danceProgress').textContent=`${dance.i+1} / ${dance.sequence.length}`;
}
function action(kind) {
 if(paused||state==='menu'||state==='end') return;
 if(dialog){
  if(kind==='bark'||kind==='jump') nextLine();
  return;
 }
 if(state!=='play') return;
 if(world.cardio){if(kind==='jump') jumpCardio();return;}
 if(dance&&!dance.done){danceStep(kind);return;}
 if(kind==='jump'){p.jumpBuffer=.15;return;}
 if(kind==='bark'){barkAction();return;}
 if(kind==='dash'&&p.dashCD<=0&&!(idx===2&&levelTime<world.raceStart)){
  p.dash=.32;p.dashCD=.88;
  sfx('dash');
  puff(p.x,p.y-7,'#d4c2a1',8);
  if(!gate.done&&gate.kind==='dash'&&Math.abs(p.x-gate.x)<30) completeGate();
 }
}

function barkAction(){
 p.bark=.25;
 const stop=nextStop();
 sfx(p.dash>0?'bark-excited':stop&&Math.abs(p.x-stop[1])<62?'bark-interact':'bark');
 puff(p.x+p.face*18,p.y-17,'#fff0bc',4);
 progressStoryObjects('bark');
 if(returnBelonging()||resetBridgePower()||interactStop('bark')||startIanJoke()||startRalphGreeting()) return;
 for(const prop of world.props){
  if(prop.hit||prop.amt!==0||prop.name==='Paul’s toolbox'||Math.abs(p.x-prop.x)>=45) continue;
  prop.hit=true;
  puff(prop.x,FLOOR-15,'#edcf8b',14);
  sfx('click');
 }
 if(idx===1&&p.ground&&Math.abs(p.x-FLAT_FAN_X)<60){
  p.vy=-450;p.ground=false;p.support=null;p.coyote=0;p.fanLift=true;
  world.fanAt=t;
  sfx('dash');notify('Fan boost!');
 }
 if(idx===3&&gate.done&&Math.abs(p.x-gate.x)<110&&++bonusBarks>=3&&discover('Platinum Recording Artist')) react('encore');
 if(idx===7&&Math.abs(p.x-126)<=69&&p.y>FLOOR-30&&bonusBarks<3){
  if(++bonusBarks===3){
   earnTrophy('literally-nobody-asked');
   react('barking');
  }
  saveProgress();
 }
 if(idx===1&&Math.abs(p.x-1190)<110&&++bonusBarks>=3){
  if(discover('TV Time')) react('basketball');
  world.basketballUntil=levelTime+6;
 }
 if(idx===5&&Math.abs(p.x-880)<62&&!secrets.has('Absolute Unit')){
  world.gymPhotoAt=levelTime;discover('Absolute Unit');framePose='sit';poseTime=1;sfx('fanfare');react('gymPhoto');
 }
 if(idx===7&&Math.abs(p.x-world.secret[0])<57&&p.y>FLOOR-24&&
    !world.sockRevealed&&!secrets.has('Lost Property')){
  world.sockRevealed=true;world.sockAt=levelTime;
  sfx('cloth');notify('Sock uncovered · Walk into it to pick it up');
  saveProgress();
 }

 if(endingChoice&&p.x>world.length-120){
  endingChoice=false;advance();return;
 }
 for(const hazard of world.hazards){
  if(Math.abs(p.x-hazard.x)>=70||Math.abs(p.y-FLOOR)>=35) continue;
  if(hazard.stun<=levelTime) puff(hazard.x,FLOOR-21,'#f9dd9a',4);
  hazard.stun=levelTime+2.4;
 }
 if(!gate.done&&Math.abs(p.x-gate.x)<100&&gate.kind==='bark'){
  completeGate();return;
 }
 if(ball&&!gate.done&&Math.abs(p.x-ball.x)<76){
  const skill=p.x<=ball.x&&ball.x<ball.goal-280&&p.dash>0;
  ball.v=p.x<=ball.x+10?(skill?470:330):-245;
  if(skill) ball.rise=168;
  ball.skilled=skill||ball.skilled;
  goalBarks++;
  sfx('bounce');
 }
 if(boss?.dead&&!boss.toyTaken&&Math.abs(p.x-fallenToy().x)<40) recoverStrawberry();
 else barkAtKing();
}
function safeCheckpoint(x) {
 if(boss?.introduced&&!boss.toyTaken) return boss.x-ARENA_RESPAWN_OFFSET;
 if(boss?.toyTaken) x=Math.max(x,boss.x+154);
 const limit=!gate.done ? gate.x-120 : world.length-160;
 const stop=nextStop();
 const target=clamp(x,40,stop?Math.min(limit,stop[1]-80):limit);
 for (let at=target;at>=40;at-=8) {
  if(clearGround(at,20)) return at;
 }
 return 40;
}
function setCheckpoint(x) {
 const safe=safeCheckpoint(x);
 if (safe<=checkpoint) return false;
 checkpoint=safe;
 return true;
}
function snapRender() {
 prevX=p.x;prevY=p.y;prevCam=cam;
}
function placeAtCheckpoint() {
 clearInput();
 world.boardAt=undefined;
 Object.assign(p,{x:checkpoint,y:FLOOR,vx:0,vy:0,ground:true,coyote:0,jumpBuffer:0,
  dash:0,dashCD:0,bark:0,inv:1.25,health:3,support:null,fallBank:null,bounceAt:-Infinity,fanLift:false,rampAt:undefined,rampFlight:0,ballLift:false,rebound:0,sideBall:null});
 cam=clamp(p.x-156,0,world.length-W);
 resetRalph(p.x);
 landing=0;shake=0;
 snapRender();
}
function resetPlayer() {
 failed++;
 placeAtCheckpoint();
 dialogueBubble=null;
 for (const h of world.hazards) {
  if (h.behavior==='chase') {h.x=h.base;h.alertAt=undefined;}
  if (assist) h.stun=levelTime+8;
 }
 world.cardio=null;
 if (boss&&!boss.dead){
  Object.assign(boss,{phase:0,time:0,hit:false});
  if(boss.hp===3&&boss.introduced) boss.cleanAttempt=true;
 }
 sfx('hurt');
 notify(failed>=3&&!assist?'Three hearts restored. Optional help is in Pause.':'Three hearts restored · Checkpoint');
 if(failed===1) speak(...CHECKPOINT_RETRY);
 hud();
 saveProgress();
}
function overlapsPlatform(x,q) {
 return x+p.w/2>q.x+2 && x-p.w/2<q.x+q.w-2;
}
function movePlayer(dt,dir) {
 const wasGround=p.ground, previousSupport=p.support;
 for (const q of world.platforms) {
  const oldX=q.x, oldY=q.y;
  if (q.behavior==='move') q.x=q.baseX+Math.sin(levelTime*1.75+q.baseX)*CARRIAGE_TRAVEL;
  if (q.behavior==='bridge'&&world.bridgeTime!==undefined) q.y=q.baseY+Math.max(0,1-(levelTime-world.bridgeTime)*2)*25;
  if (q.behavior==='crumble'&&q.crumble&&levelTime>q.crumble) {
   q.gone=true;
   if (levelTime>q.crumble+1.8 && !(overlapsPlatform(p.x,q)&&p.y>q.y)) {
    q.gone=false;q.crumble=0;
   }
  }
  if (p.support===q&&!q.gone) {p.x+=q.x-oldX;p.y+=q.y-oldY;if(q.kind==='treadmill'&&wasGround) p.x-=34*dt;}
 }
 p.coyote=wasGround?.13:Math.max(0,p.coyote-dt);
 if (p.jumpBuffer>0&&p.coyote>0) {
  p.vy=assist?-345:-319;
  p.ground=false;p.coyote=0;p.jumpBuffer=0;
  sfx('jump');puff(p.x,p.y,'#dfc6a1',5);
 }
 p.jumpBuffer=Math.max(0,p.jumpBuffer-dt);
 const onSpill=idx===1&&p.ground&&!p.support&&p.x>FLAT_SPILL[0]&&p.x<FLAT_SPILL[1];
 const onPuddle=idx===8&&p.ground&&!p.support&&parkPuddleAt(p.x);
 const launching=p.rampFlight>0&&!p.ground&&dir>=0;
 p.rampFlight=Math.max(0,(p.rampFlight??0)-dt);
 if(p.sideBall&&(!dir||dir!==p.sideBall.direction||
    Math.abs(p.x-p.sideBall.ball.x)>115)) p.sideBall=null;
 const rebounding=p.rebound>0;
 p.rebound=Math.max(0,(p.rebound??0)-dt);
 const target=rebounding?p.vx:onSpill?dir*63:onPuddle?dir*95:launching?p.launchSpeed:p.dash>0?p.face*310:dir*145;
 const accel=p.ground ? (dir ? 1740 : 1870) : (dir ? 1150 : 720);
 p.vx+=clamp(target-p.vx,-accel*dt,accel*dt);
 const oldX=p.x, oldY=p.y, half=p.w/2;
 let x=clamp(oldX+p.vx*dt,14,world.length-15);
 for (const q of world.platforms) {
  if (q.floating||q.gone||oldY<=q.y+.01) continue;
  const direction=Math.sign(p.vx);
  const edge=direction>0?q.x-half:q.x+q.w+half;
  if(!direction||(oldX-edge)*direction>.01||(x-edge)*direction<=0) continue;
  x=edge;
  if(q.kind==='ball'&&p.sideBall?.ball!==q&&levelTime-(q.impactAt??-1)>.22){
   q.impactAt=levelTime;
   p.sideBall={ball:q,direction};
   p.vx=-direction*210;p.vy=-142;
   p.rebound=.18;p.dash=0;p.coyote=0;p.jumpBuffer=0;
   x-=direction*.35;
   sfx('bounce');puff(edge,oldY-10,'#f6c181',5);
   break;
  }
 }
 const obstruction=routeObstruction();
 hintAtBarrier(obstruction,dir>0&&obstruction&&oldX<=obstruction.limit&&x>=obstruction.limit);
 if(obstruction) x=Math.min(x,obstruction.limit);
 const rear=arenaRear();
 if(rear) x=Math.max(x,rear.limit);
 const entry=gapAt(x), oldGap=gapAt(oldX);
 if(entry&&!oldGap) p.fallBank=oldX<entry[0]?entry[0]:entry[1];
 // Once below the rim Jake cannot walk sideways through the bank.
 if(oldGap&&oldY>FLOOR+2) x=clamp(x,oldGap[0]+1,oldGap[1]-1);
 p.x=x;
 if (p.rebound<=0&&Math.abs(x-oldX-p.vx*dt)>.01) p.vx=0;
 const holdingJump=hasInput('jump')||padJump||testJump||launching;
 p.vy+=(p.vy<0&&!holdingJump&&!p.fanLift&&!p.ballLift?1180:760)*dt;
 if(p.vy>=0) p.fanLift=p.ballLift=false;
 p.y+=p.vy*dt;
 p.ground=false;p.support=null;
 if (p.vy<0) return;
 const gap=gapAt(p.x);
 let floor=gap?Infinity:FLOOR, landOn=null;
 for (const q of world.platforms) {
  if(q.gone||!overlapsPlatform(p.x,q)||(gap||idx===8)&&q.behavior==='splash'||!gate.done&&q.behavior==='bridge') continue;
  const surface=topOf(q,p.x);
  const beforeSurface=topOf(q,oldX);
  const onSlope=q.slope&&previousSupport===q&&p.vy>=0;
  if((onSlope||oldY<=beforeSurface+.01&&p.y>=surface)&&surface<=floor){
   floor=surface;landOn=q;
  }
 }
 if(gap&&p.y>FLOOR+22){recoverFall(gap);return true;}
 if (p.y<floor&&!(landOn?.slope&&previousSupport===landOn)) return;
 if (!wasGround&&p.vy>100) {
  landing=clamp(.07+p.vy*.00024,.10,.17);
  world.propImpactAt=levelTime;
  puff(p.x,floor,world.theme==='park'?'#bfd9ca':'#d8b99a',p.vy>225?8:4);
  sfx('land');
 }
 p.y=floor;p.vy=0;p.ground=true;p.support=landOn;
 if(!gap) p.fallBank=null;
 const kind=landOn?.behavior;
 if (kind==='bounce'&&(!landOn.slope||floor<=landOn.y+1)||kind==='beat') {
  p.bounced=landOn.kind;p.bounceAt=levelTime;
  if(landOn.slope) p.rampAt=levelTime;
  if(landOn.kind==='ball'){
   landOn.impactAt=levelTime;
   p.ballLift=true;
  }
  p.vy=p.ballLift?-405:kind==='beat'?-335:-290;p.ground=false;p.support=null;p.coyote=0;
  sfx('bounce');puff(p.x,p.y,'#f8e2aa',6);
 }
 if(kind==='boost'&&dir){
  if(!landOn.slope) p.vx=dir*220;
  if(landOn.slope&&floor<=landOn.y+1){
   p.rampAt=levelTime;
   if(idx===1){
    p.rampFlight=1.05;
    p.launchSpeed=p.dash>0||p.vx>218?316:211;
    p.vx=p.launchSpeed;
   }
   p.vy=-278;p.ground=false;p.support=null;p.coyote=0;
   sfx('land');puff(p.x,p.y,'#edc38c',5);
  }
 }
 if(idx===3&&landOn?.kind==='keyboard'){
  if(previousSupport!==landOn) world.lastKeyboard=null;
  playStudioKey(landOn);
 }
 if(idx===8&&parkPuddleAt(p.x)&&(!wasGround||levelTime-(world.wetAt??-1)>.46)&&Math.abs(p.vx)>20){
  world.wetAt=levelTime;sfx('splash');puff(p.x,FLOOR,'#a7cdd0',5);
 }
 if (kind==='crumble'&&!landOn.crumble) landOn.crumble=levelTime+.75;
 if (kind==='splash'&&!wasGround) {puff(p.x,p.y,'#8ac7d5',12);sfx('splash');}
}
function update(dt) {
 tickTrophyToast(dt);
 if (paused) return;
 t+=dt;sceneTime+=dt;
 if(dialog){
  dialog.elapsed+=dt;
  if(state==='play'||state==='ending') storySeconds+=dt;
 }
 if(idx===4&&world?.brickBridgeReady===false) updateBrickAssembly();
 poseTime=Math.max(0,poseTime-dt);
 if (!poseTime&&!dialog) framePose=null;
 if(state==='goodnight'&&sceneTime>=5.6) showResults();
 if (creditsVisible) {creditsTime+=dt;renderCredit();}
 landing=Math.max(0,landing-dt);shake=Math.max(0,shake-dt);
 if (toastTimer>0) {
  toastTimer-=dt;
  if (toastTimer<=0) $('toast').classList.remove('show');
 }
 updateParticles(dt);
 if (state!=='play'||dialog) return;
 runSeconds+=dt;
 if(world.cardio){updateCardio(dt);hud();return;}
 if(world.boardAt!==undefined){boardTransit(dt);return;}
 if (dance&&!dance.done) {
  dance.elapsed+=dt;
  if(dance.cue>0&&dance.elapsed>=dance.cue) {dance.cue=0;renderDance();}
  return;
 }
 if(boss?.dead&&!boss.toyTaken&&levelTime-boss.defeatedAt<1.35) dt*=.67;
 levelTime+=dt;
 if(idx===2&&world.raceStart!==undefined){
  const left=world.raceStart-levelTime;
  if(left>=-dt&&world.countdownCue!==Math.max(0,Math.ceil(left*3/RACE_COUNTDOWN))){
   world.countdownCue=Math.max(0,Math.ceil(left*3/RACE_COUNTDOWN));
   tone(world.countdownCue?430:720,world.countdownCue?.09:.20,.06);
  }
  if(left>0){
   p.x=world.startFrom+(RACE_START_X-13-world.startFrom)*clamp((RACE_COUNTDOWN-left)/.45,0,1);
   p.y=FLOOR;p.vy=0;p.support=null;p.ground=true;
   hud();return;
  }
 }
 const dir=Number(hasInput('right')||padDir>0)-Number(hasInput('left')||padDir<0);
 if (dir&&p.dash<=0) p.face=dir;
 p.dash=Math.max(0,p.dash-dt);p.dashCD=Math.max(0,p.dashCD-dt);
 p.bark=Math.max(0,p.bark-dt);p.inv=Math.max(0,p.inv-dt);
 if(movePlayer(dt,dir)) return;
 if(boardTransit(dt)){hud();return;}
 if(p.ground&&Math.abs(p.vx)>50&&p.dash===0&&levelTime>=(p.nextFootstep??0)){
  const material=SCENE_SECTIONS[world.theme].findLast(section=>p.x>=section[0])?.[3];
  const outdoors=['park','bike','drive','coast','sand'].includes(material);
  p.nextFootstep=levelTime+.23;
  sfx(outdoors?'step-grit':'step-soft');
  if(outdoors) puff(p.x-p.face*7,p.y-1,material==='park'?'#a5ac73':'#dcc2a1',2);
  if(material==='park'||material==='sand') leavePawprint(material);
 }
 updateStops(dt);
 if(dialog) return;
 if (!gate.done&&gate.kind==='dance'&&Math.abs(p.x-gate.x)<70&&!(nextStop()?.[1]<gate.x)) {
  dance={sequence:['jump','bark','jump','dash','bark','dash','jump','bark','jump','dash','bark','jump','dash','bark','jump','dash'],i:0,done:false,elapsed:0,cue:0};
  renderDance();
  return;
 }
 if (!gate.done&&gate.kind==='dash'&&p.dash>0&&Math.abs(p.x-gate.x)<30) {
  completeGate();
  return;
 }
 for (const h of world.hazards) {
  updateHazard(h,dt);
  if (h.stun<=levelTime&&p.inv===0&&Math.abs(p.x-h.x)<16&&p.y>FLOOR-18) {
   if(takeHit(h.x,h.kind==='vacuum'?'Bark to stall the vacuum.':'Jump or bark to get past the hazard.')) return;
  }
 }
 if(idx===7&&world.sockRevealed&&!secrets.has('Lost Property')&&levelTime-(world.sockAt??-1)>.24&&
    Math.abs(p.x-world.secret[0])<19&&p.y>FLOOR-16){
  world.sockRevealed=false;
  discover('Lost Property');
  sfx('treat');react('sock');
 }
 let collectedTreat=false;
 for(const item of world.items){
  if(!availableTreat(item)) continue;
  const q=item.support;
  const x=q?q.x+q.w/2:item.x,y=q?topOf(q,x)-4:item.y;
  if(Math.hypot(p.x-x,p.y-p.h/2-y)>=25) continue;
  item.taken=true;treatIds.add(item.id);treats=treatIds.size;collectedTreat=true;
  sfx('treat');puff(x,y,'#f5d18a',6);
 }
 if(collectedTreat){
  if(treatIds.size===TREAT_IDS.size) earnTrophy('every-last-crumb');
  saveProgress();
 }

 for(const prop of world.props){
  if(prop.hit||prop.name==='Paul’s toolbox'||Math.abs(p.x-prop.x)>=25) continue;
  const books=prop.name==='Bookshelf contents';
  const force=p.dash>0||!books&&levelTime===world.propImpactAt;
  if(prop.amt&&(!force||(books?p.y>FLOOR-57:p.y<FLOOR-46))) continue;
  if(!prop.amt&&p.y<=FLOOR-24) continue;
  prop.hit=true;
  prop.hitAt=t;
  if(prop.amt){
   addDamage(prop.amt,prop.name);
   world.costFloat={x:prop.x,amount:prop.amt,until:levelTime+1.2};
   world.reactionCount++;
   sfx('cash');
   if(world.reactionCount===1) react(prop.amt>=250?'expensiveDamage':'lightDamage');
   else if(world.reactionCount===2) react('secondDamage');
   else if(world.reactionCount===3) react('sandieDamage');
  }else sfx('click');
  puff(prop.x,FLOOR-10,'#bd8a68',8);
 }
 let [sx,sy,sname]=world.secret;if(!world.secretFound&&idx===2&&p.dash>0&&p.y<FLOOR-14&&Math.abs(p.x-sx)<25&&Math.abs(p.y-(FLOOR-sy))<38){world.secretFound=true;discover(sname);}if(idx===2&&world.raceStart!==undefined){
  const wheelie=Math.sin((levelTime-world.raceStart)*2.7)>.68;
  raceX=Math.min(world.length-70,raceX+dt*(wheelie?86:126));
  world.rivalFinished ||= raceX>=world.length-70;
 }for(let j=0;j<world.events.length;j++){let [ex,en,ew]=world.events[j];if(p.x>=ex&&j>world.lastEvent){world.lastEvent=j;speak(en,ew);}}if (p.ground&&p.y===FLOOR&&p.x>checkpoint+390&&Math.abs(p.x-gate.x)>150
    &&(!boss||p.x<boss.x-260)&&setCheckpoint(p.x)) {
  sfx('checkpoint');notify('Checkpoint');saveProgress();
 }
 if(ball&&!gate.done&&updateFootball(dt)) return;
 if(ralph&&world.stops.has('ralph')){
  const playing=world.ralphPlayUntil>levelTime||levelTime-world.goalAt<1.4;
  const follow=playing?p.x+22:p.x-48;
  ralph.x+=(follow-ralph.x)*Math.min(1,dt*5);
  const crossing=gapAt(ralph.x,6);
  const hop=playing?FLOOR-Math.max(0,Math.sin(levelTime*10))*12:Math.min(p.y,FLOOR);
  ralph.y+=(hop-ralph.y)*Math.min(1,dt*5);
  if(crossing){
   const progress=clamp((ralph.x-crossing[0]+6)/(crossing[1]-crossing[0]+12),0,1);
   ralph.y=Math.min(ralph.y,FLOOR-24*Math.sin(Math.PI*progress));
  }
  finishRalphGreeting();
  if(dialog) return;
 }
 if (idx===9&&gate.done&&!world.reachedCoast&&p.x>=COAST_START) {
  world.reachedCoast=true;
  if(!boss.introduced){
   notify('The seafront · Follow the pier');
   setCheckpoint(COAST_START+40);
   saveProgress();
  }
 }
 if(idx===9&&gate.done&&p.x>=BEACH_ARENA) earnTrophy('beach-day');
 if(updateEncounter(dt)) return;
 if(idx===1&&p.x>DRIVE_START+74&&world.lexusGullAt===undefined){world.lexusGullAt=levelTime;sfx('squeak');}
 if (p.x>world.length-70&&gate.done&&(!boss||boss.dead&&boss.toyTaken)&&!finished) {
  if (idx>0&&idx!==9&&!nextStop()) advance();
  else if (idx===9&&!endingChoice) {endingChoice=true;notify('Bark by Sandie to show her the strawberry.');}
 }
 const lookAhead=clamp(p.vx*.42,-62,86);
 const cameraTarget=clamp(p.x-W*.44+lookAhead,0,world.length-W);
 const cameraSpeed=p.ground?8:6.8;
 cam+=(cameraTarget-cam)*(1-Math.exp(-cameraSpeed*dt));
 hud();
}

const CREDIT_SECONDS=4.5;
function renderCredit(){
 const i=Math.floor(creditsTime/CREDIT_SECONDS);
 if(i===CREDIT_SCENES.length&&creditsTime-i*CREDIT_SECONDS>=1.63&&!creditGrowled){
  creditGrowled=true;
  sfx('growl');
 }
 if(i===creditIndex) return;
 creditIndex=i;
 const [name,line]=CREDIT_SCENES[i]??[];
 const gag=i===CREDIT_SCENES.length;
 $('credits').toggleAttribute('data-gull-gag',gag);
 $('creditPortrait').hidden=gag;
 if(name){
  $('creditName').textContent=displayName(name);
  $('creditLine').textContent=line;
  $('creditPortrait').src=portrait(name);
 } else if(gag){
  $('creditName').textContent=CREDIT_GAG[0];
  $('creditLine').textContent=CREDIT_GAG[1];
 } else endCredits();
}
let creditGrowled=false;
function endCredits(){creditsVisible=false;$('credits').hidden=true;$('end').hidden=false;$('watchCredits').focus();}
$('watchCredits').onclick=()=>{creditsVisible=true;creditsTime=0;creditIndex=-1;creditGrowled=false;$('end').hidden=true;$('credits').hidden=false;renderCredit();$('skipCredits').focus()};$('skipCredits').onclick=endCredits;
function hasInput(action) {
 for (const value of keys.values()) if (value===action) return true;
 for (const value of held.values()) if (value===action) return true;
 return false;
}
function clearInput() {
 keys.clear();
 for(const [id,kind] of held){
  const control=controlButtons.find(button=>button.dataset.control===kind);
  if(control?.hasPointerCapture(id)) control.releasePointerCapture(id);
 }
 held.clear();
 touchPointers.clear();
 padDir=0;padJump=false;testJump=false;padBlocked=true;
 if (p) p.jumpBuffer=0;
 for (const button of controlButtons) button.classList.remove('pressed');
}
function focusGame() {
 $('game').focus({preventScroll:true});
}
function pollPad() {
 let pad;
 try {
  const connected=navigator.getGamepads?.()||[];
  for(const candidate of connected){
   if(candidate){pad=candidate;break;}
  }
 } catch {}
 if (!pad) {padDir=0;padJump=false;padButtons.length=0;return;}
 const left=pad.axes[0]<-.25||pad.buttons[14]?.pressed;
 const right=pad.axes[0]>.25||pad.buttons[15]?.pressed;
 const pressed=padActions.map(([index])=>!!pad.buttons[index]?.pressed);
 if (padBlocked) {
  padBlocked=left||right||pressed.some(Boolean);
  return;
 }
 padDir=Number(!!right)-Number(!!left);
 padJump=pressed[0];
 for (const [i,[,kind]] of padActions.entries()) {
  if (pressed[i]&&!padButtons[i]) {
   if (kind==='pause') togglePause();
   else action(kind);
  }
 }
 padButtons.splice(0,padButtons.length,...pressed);
}
function frameRate() {
 return options.frameRate==='30' ? 30 : automaticRate;
}
function renderFrame(alpha) {
 if(renderSurfaceDirty) resizeSurface();
 renderCam=snapRenderPixel(prevCam+(cam-prevCam)*alpha,renderScaleX);
 renderX=prevX+((p?.x??prevX)-prevX)*alpha;
 renderY=prevY+((p?.y??prevY)-prevY)*alpha;
 draw();
}
function resetClock() {
 lastTime=null;
 accumulator=0;
 nextDraw=null;
 slowFor=0;
 fastFor=0;
 if (p) snapRender();
}
function tickFrame(now) {
 const elapsed=lastTime===null ? 0 : now-lastTime;
 lastTime=now;
 const interrupted=elapsed>250;
 if (interrupted) {
  accumulator=0;nextDraw=null;slowFor=0;fastFor=0;
  if (p) snapRender();
 } else if (elapsed>0&&state==='play'&&!paused) {
  slowFor=elapsed>21 ? slowFor+elapsed : Math.max(0,slowFor-elapsed*2);
  fastFor=elapsed<19 ? fastFor+elapsed : Math.max(0,fastFor-elapsed*3);
  if (automaticRate===60&&slowFor>=900) {
   automaticRate=30;nextDraw=null;fastFor=0;
   renderSurfaceDirty=true;
  } else if (automaticRate===30&&fastFor>=3500) {
   automaticRate=60;nextDraw=null;slowFor=0;
   renderSurfaceDirty=true;
  }
 }
 pollPad();
 if (!interrupted) accumulator+=Math.min(elapsed/1000,STEP*5);
 while (accumulator+1e-8>=STEP) {
  if (p) snapRender();
  update(STEP);
  accumulator=Math.max(0,accumulator-STEP);
 }
 music();
 if (nextDraw!==null&&now+1<nextDraw) return false;
 const interval=1000/frameRate();
 const deadline=nextDraw??now;
 nextDraw=deadline+interval;
 if (nextDraw<=now) nextDraw+=interval*Math.ceil((now-nextDraw+1)/interval);
 const renderStart=performance.now();
 renderFrame(clamp(accumulator/STEP,0,1));
 sampleRenderBudget(performance.now()-renderStart);
 return true;
}
function loop(now) {
 if (!document.hidden) tickFrame(now);
 requestAnimationFrame(loop);
}
function togglePause() {
 if (state!=='play') return;
 paused=!paused;
 clearInput();
 resetClock();
 if (paused) {
  AUDIO.quiet();
  saveProgress();
 } else audio();
 $('paused').hidden=!paused;
 setControls();
 $('assist').hidden=failed<3||assist;
 if (paused) $('resume').focus({preventScroll:true});
 else if (dialog) $('next').focus({preventScroll:true});
 else focusGame();
}
function restartChapter() {
 const n=idx;
 const skipIntro=introSeen;
 restoreTotals(chapterStart);
 treats=treatIds.size;
 loadLevel(n,null,{skipIntro});
}
function mainMenu() {
 saveProgress();
 state='menu'; paused=false;dialog=null;dance=null;
 clearInput();resetClock();
 $('paused').hidden=true;
 $('end').hidden=true;
 $('menu').hidden=false;
 $('hud').hidden=true;
 refreshContinue();
 setControls();
 ($('continue').hidden ? $('start') : $('continue')).focus({preventScroll:true});
}
const keymap={
 arrowleft:'left',left:'left',a:'left',arrowright:'right',right:'right',d:'right',
 arrowup:'jump',up:'jump',w:'jump',' ':'bark',spacebar:'bark',space:'bark',
 e:'bark',enter:'advance',shift:'dash',x:'dash',escape:'pause',esc:'pause',s:'skip'
};
const codeAliases={
 KeyA:'a',KeyD:'d',KeyW:'w',KeyE:'e',KeyS:'s',KeyX:'x',
 Space:' ',ShiftLeft:'shift',ShiftRight:'shift',NumpadEnter:'enter'
};
function inputKey(event){
 const value=event.key?.toLowerCase();
 return keymap[value] ? value : codeAliases[event.code]||event.code?.toLowerCase();
}
window.addEventListener('keydown',event=>{
 if(event.ctrlKey||event.metaKey||event.altKey||event.isComposing) return;
 if(document.querySelector('dialog[open]')) return;
 const value=inputKey(event),kind=keymap[value];
 if(!kind) return;
 if(event.isTrusted&&!event.repeat) unlockFromGesture();
 if(kind==='pause'&&state==='play'){
  event.preventDefault();
  if(!event.repeat) togglePause();
  return;
 }
 if(paused||state==='menu'||state==='end') return;
 if(event.target.closest?.('input,select,textarea,#dialogCopy,[contenteditable]')) return;
 // Keep native activation on the focused dialogue buttons only for Enter.
 if(kind==='advance'&&event.target.closest?.('button')){
  if(event.repeat&&dialog) event.preventDefault();
  return;
 }
 if(dialog&&kind!=='advance'&&kind!=='skip'){
  event.preventDefault();
  return;
 }
 if(kind==='skip'||kind==='advance'){
  if(!dialog) return;
  event.preventDefault();
  if(!event.repeat) (kind==='skip'?()=>finishDialogue(true):nextLine)();
  return;
 }
 event.preventDefault();
 if(event.repeat) return;
 if(!dialog) keys.set(event.code&&event.code!=='Unidentified'?event.code:value,kind);
 if(kind!=='left'&&kind!=='right') action(kind);
},true);
window.addEventListener('keyup',event=>{
 keys.delete(event.code&&event.code!=='Unidentified'?event.code:inputKey(event));
},true);
c.addEventListener('pointerdown',()=>{
 if(state==='play'&&!paused&&!dialog) focusGame();
});
window.addEventListener('blur',clearInput);
window.addEventListener('orientationchange',clearInput);
screen.orientation?.addEventListener?.('change',clearInput);
let portraitLayout=matchMedia('(orientation: portrait)').matches;
window.addEventListener('resize',()=>{
 const portrait=matchMedia('(orientation: portrait)').matches;
 if (portrait!==portraitLayout) {
  portraitLayout=portrait;
  clearInput();
 }
});
document.addEventListener('visibilitychange',()=>{
 resetClock();
 if (document.hidden) {
  clearInput();
  AUDIO.quiet();
  if (state==='play'&&!paused) togglePause();
  else saveProgress();
 } else if (!paused) AUDIO.resume();
});
window.addEventListener('pagehide',()=>{saveProgress();clearInput();AUDIO.quiet();});
const touchPointers=new Set();
const touchControls=$('controls');
function releaseControl(id){
 const kind=held.get(id);
 if(!kind) return;
 held.delete(id);
 touchPointers.delete(id);
 const button=controlButtons.find(item=>item.dataset.control===kind);
 button.classList.toggle('pressed',[...held.values()].includes(kind));
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])
 window.addEventListener(type,event=>releaseControl(event.pointerId),true);
window.addEventListener('pointermove',event=>{
 // Recovery when a release went to browser UI instead of the game.
 if(event.pointerType!=='touch'&&held.has(event.pointerId)&&event.buttons===0) releaseControl(event.pointerId);
},true);
function reconcileTouches(event){
 const buttonsDown=new Set(Array.from(event.touches,touch=>touch.target.closest?.('[data-control]')?.dataset.control));
 for(const id of touchPointers) {
  if(!buttonsDown.has(held.get(id))) releaseControl(id);
 }
}
for(const type of ['touchend','touchcancel']) window.addEventListener(type,reconcileTouches,true);
touchControls.addEventListener('touchmove',event=>event.preventDefault(),{passive:false});
for(const type of ['contextmenu','selectstart','dragstart']) {
 touchControls.addEventListener(type,event=>{
  event.preventDefault();
  if(type==='contextmenu') clearInput();
 });
}
for(const button of controlButtons) {
 const kind=button.dataset.control;
 button.addEventListener('pointerdown',event=>{
  if(event.button!==0||paused||dialog||state!=='play') return;
  event.preventDefault();
  audio();
  try {button.setPointerCapture(event.pointerId);} catch {}
  held.set(event.pointerId,kind);
  if(event.pointerType==='touch') touchPointers.add(event.pointerId);
  button.classList.add('pressed');
  if(kind!=='left'&&kind!=='right') action(kind);
 });
 // Keyboard and assistive-technology activation of action buttons.
 button.addEventListener('click',event=>{
  if(event.detail===0&&kind!=='left'&&kind!=='right') action(kind);
 });
}
$('start').onclick=requestNewGame;
$('continue').onclick=()=>begin(true);
$('cancelNewGame').onclick=()=>$('newGameConfirm').close();
$('confirmNewGame').onclick=()=>{$('newGameConfirm').close();showHowToPlay(true);};
$('menuControls').onclick=()=>showHowToPlay();
$('pauseControls').onclick=()=>showHowToPlay();
$('startAdventure').onclick=$('skipInstructions').onclick=startAdventure;
$('closeInstructions').onclick=()=>$('howToPlay').close();
$('howToPlay').addEventListener('cancel',()=>{startingAdventure=false;});
touchLayout.addEventListener('change',()=>{
 $('howToPlay').toggleAttribute('data-touch',touchLayout.matches);
 if(dance&&!dance.done&&!dialog&&!paused) renderDance();
});
$('backupBeforeNewGame').onclick=downloadSaveBackup;
$('saveBackup').onclick=openSaveBackup;
$('closeBackup').onclick=()=>$('backupDialog').close();
$('downloadBackup').onclick=downloadSaveBackup;
$('backupFile').onchange=selectSaveBackup;
$('restoreBackup').onclick=restoreSaveBackup;
$('next').onclick=nextLine;
$('dialog').addEventListener('click',event=>{if(!event.target.closest('button')) nextLine();});
$('skip').onclick=()=>finishDialogue(true);
$('skipGoodnight').onclick=showResults;
$('pause').onclick=togglePause;
$('resume').onclick=togglePause;
$('assist').onclick=()=>{assist=true;saveProgress();togglePause();notify('Help on · Higher jumps and longer recovery windows');};
$('restart').onclick=restartChapter;
$('home').onclick=mainMenu;
$('finishHome').onclick=mainMenu;
$('again').onclick=requestNewGame;
function muteToggle() {
 changeOption('muted',!options.muted);
 if (!options.muted) audio();
}
$('mute').onclick=muteToggle;
$('pauseMute').onclick=muteToggle;
$('screenShake').onchange=event=>changeOption('screenShake',event.target.value==='on');
$('motion').onchange=event=>changeOption('motion',event.target.value);
$('musicVolume').oninput=event=>changeOption('music',+event.target.value);
$('effectsVolume').oninput=event=>changeOption('effects',+event.target.value);
$('frameRate').onchange=event=>changeOption('frameRate',event.target.value);
function unlockFromGesture(){if(!ac||ac.state!=='running') audio();}
function unlockOnPlayInteraction(event){
 if(!event.isTrusted||!event.target.closest?.('main')) return;
 if(event.type==='pointerdown'&&event.pointerType!=='mouse') return;
 unlockFromGesture();
}
// Safari can deliver activation at touchend or only when a button's click fires.
// Keep each path synchronous with the trusted event.
for(const type of ['pointerdown','pointerup','touchend','click'])
 document.addEventListener(type,unlockOnPlayInteraction,{capture:true,passive:true});
for(const id of ['audioCheck','pauseAudioCheck']){
 $(id).onclick=async()=>{
  audio();
  const status=$(id==='audioCheck'?'audioStatus':'pauseAudioStatus');
  if(options.muted) changeOption('muted',false);
  if(options.effects===0){
   status.textContent='Raise the effects volume in Pause to hear the sample.';
   return;
  }
  if(await AUDIO.ready()){
   sfx('squeak');
   status.textContent='Playing strawberry squeak.';
  } else status.textContent='Audio is unavailable in this browser session.';
 };
}
new ResizeObserver(renderDialoguePage).observe($('words'));
new ResizeObserver(resizeSurface).observe(c);
for(const icon of document.querySelectorAll('[data-icon]')) icon.src=ART[icon.dataset.icon];
systemMotion.addEventListener('change',applyMotionPreference);
loadOptions();
bindTrophyPresentation();
importTrophyHistory(readSave());
resizeSurface();
refreshContinue();
$('endJake').src=ART.approved_jake_toy;
for(const total of document.querySelectorAll('[data-treat-total]'))total.textContent=TREAT_IDS.size;
/*__TEST__*/
requestAnimationFrame(loop);
