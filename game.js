/* Operation Strawberry: standalone Canvas preview. All original game code. */
'use strict';
const $=id=>document.getElementById(id), c=$('game'), ctx=c.getContext('2d', {alpha:false});
const W=480,H=270,FLOOR=226; c.width=W;c.height=H;ctx.imageSmoothingEnabled=false;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)); const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
const line=(x,y,x2,y2,col,w=1)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(Math.round(x)+.5,Math.round(y)+.5);ctx.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);ctx.stroke()};
const text=(s,x,y,col='#fff2d6',size=9,align='left')=>{ctx.fillStyle=col;ctx.font=`bold ${size}px monospace`;ctx.textAlign=align;ctx.fillText(s,Math.round(x),Math.round(y));ctx.textAlign='left'};
const imgs={};
for(const [name,uri] of Object.entries(ART)){
 const image=new Image();
 image.src=uri;
 imgs[name]=image;
}
let artReady=false;
Promise.allSettled(Object.values(imgs).map(image=>image.decode())).then(()=>{artReady=true;});
const keys = new Map(), held = new Map(), padButtons = [];
const STEP = 1 / 60, STORAGE = 'operation-strawberry-v3', SETTINGS = STORAGE + '-settings';
const padActions = [[0,'jump'],[1,'bark'],[2,'dash'],[9,'pause']];
let state='menu', idx=0, world=null, p=null, cam=0, t=0, levelTime=0, damage=0, treats=0;
let dialog=null, paused=false, ac=null, toastTimer=0, checkpoint=40, gate=null, dance=null;
let boss=null, ball=null, ralph=null, finished=false, introSeen=false, endingChoice=false;
let secrets=new Set(), achievements=new Set(), chapterStart=null, memorySave=null;
let landing=0, shake=0, failed=0, sceneTime=0, bonusBarks=0, raceX=0, goalBarks=0;
let dialogueBubble=null, framePose=null, poseTime=0, creditsTime=0, creditsVisible=false, creditIndex=-1;
let padDir=0, padJump=false, testJump=false, assist=false, padBlocked=false;
let particles=[], clueCount=0, clues=[], invoice={}, runSeconds=0;
let lastTime=null, accumulator=0, nextDraw=null, slowFor=0, fastFor=0, automaticRate=60;
let prevX=0, prevY=0, prevCam=0, renderCam=0, renderX=0, renderY=0;
const controlButtons = [...document.querySelectorAll('[data-control]')];
const hudNodes = ['chapter','treats','bill','objective'].map($);
const hudValues = [];
const options = {muted:false, music:57, effects:85, screenShake:false, frameRate:'auto'};
const clueTypes={house:'missing tools',lounge:'red fluff',bike:'race flags',studio:'music samples',brick:'building bricks',gym:'training tokens',stage:'stage stars',teen:'feathers',park:'dog treats',beach:'lost treasures'};
const invoiceNames={house:'House 44 repairs',lounge:'Living-room repair',bike:'Stunt course equipment',studio:'Studio supplies',brick:'LEGO repairs',gym:'Gym equipment',stage:'Stage props',teen:'Bedroom belongings',park:'Park equipment',beach:'Miscellaneous property'};
function puff(x,y,color,count=7){for(let i=0;i<count&&particles.length<100;i++)particles.push({x,y,vx:(Math.random()-.5)*80,vy:-20-Math.random()*55,life:.35+Math.random()*.35,color});}
function renderParticles(){for(let a of particles){ctx.globalAlpha=Math.min(1,a.life*3);rect(a.x-renderCam,a.y,2,2,a.color)}ctx.globalAlpha=1;}
function award(n){if(!achievements.has(n)){achievements.add(n);notify(n+" unlocked!");sfx("checkpoint");}}
function speak(name,line){dialogueBubble={name,line,until:t+3.5};}
function discover(n){if(!secrets.has(n)){secrets.add(n);award(n);puff(p.x,p.y-18,"#f6cf72",18);}}
function addDamage(amt,name){damage+=amt;name=name||invoiceNames[world.theme];invoice[name]=(invoice[name]||0)+amt;sfx('break');notify('Damage invoice +£'+amt);if(damage>=500)award("Financial Liability");if(options.screenShake)shake=.14;}

function readLocal(key) {
 try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function writeLocal(key, data) {
 try {
  if (data === null) localStorage.removeItem(key);
  else localStorage.setItem(key, JSON.stringify(data));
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
 return {damage:natural(data.damage), treats:natural(data.treats), runSeconds:natural(data.runSeconds),
  invoice:Object.fromEntries(entries), secrets:[...names(data.secrets)], achievements:[...names(data.achievements)]};
}
function restoreTotals(data) {
 ({damage,treats,invoice,runSeconds}=totals(data));
 secrets=names(data?.secrets);
 achievements=names(data?.achievements);
}
function readSave() {
 const saved = readLocal(STORAGE);
 if (memorySave !== null) return memorySave;
 return saved && Number.isInteger(saved.idx) && LEVELS[saved.idx] ? saved : null;
}
function saveProgress({finale=false, force=false}={}) {
 if ((!force && (state!=='play' || dialog)) || !world) return;
 const saved = {version:1, idx, ...totals({damage,treats,invoice,runSeconds,secrets:[...secrets],achievements:[...achievements]}),
  chapterStart, introSeen, checkpoint, finale, gateDone:gate.done, bossHp:boss?.hp,
  bossIntroduced:!!boss?.introduced, lastEvent:world.lastEvent, reactionCount:world.reactionCount,
  bonusBarks, goalBarks, raceX, ballX:ball?.x, failed,
  items:world.items.map(item=>item.taken), props:world.props.map(prop=>prop.hit), clues:clues.map(clue=>clue.taken)};
 if (writeLocal(STORAGE,saved)) memorySave=null;
 else {
  memorySave=saved;
  $('storageStatus').hidden=false;
 }
}
function clearSave() {
 memorySave=writeLocal(STORAGE,null) ? null : false;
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
 $('frameRate').value=options.frameRate;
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
 }
 applyOptions();
}
function changeOption(key,value) {
 options[key]=value;
 applyOptions();
 writeLocal(SETTINGS,options);
}
function audio(){ac=AUDIO.init();}
function tone(hz,dur,vol){AUDIO.note(hz,dur,vol)}
function sfx(kind){AUDIO.effect(kind)}
function music(){if(idx===0&&dialog&&dialog.lines===world?.intro&&[7,8].includes(dialog.i)){AUDIO.stopScore();return;}let song=state==='menu'?'menu':state==='end'||state==='ending'?'ending':boss&&!boss.dead&&p&&p.x>boss.x-420?'boss':world?.theme||'house';AUDIO.tick(song,!paused&&!document.hidden)}
function notify(s){$('toast').textContent=s;$('toast').classList.add('show');toastTimer=2.5}
function hud() {
 const objective=boss?.introduced&&!boss.dead ? 'Defeat the Seagull King · '+boss.hp+' hits left'
  : !gate.done ? gate.label+(gate.need ? ' ('+clueCount+'/'+gate.need+')' : '')
  : 'Follow the feather trail →';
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
function portrait(name){
 const approved=APPROVED_CAST[name.toLowerCase()];
 if(approved) return ART[approved.portrait];
 const image=imgs.gull_king_idle;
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
 $('controls').hidden=!playing;
 $('pause').hidden=state!=='play'||paused;
 $('dialog').hidden=!dialog||paused;
 $('dance').hidden=!playing||!dance||dance.done;
 $('toast').hidden=!!dialog||paused;
 if(p) updateGuide();
}
function openDialogue(lines,after) {
 if (!lines?.length) { after?.(); return; }
 clearInput();
 dialog={lines,i:0,after};
 setControls();
 showLine();
 $('next').focus({preventScroll:true});
}
function showLine(){
 const [name,words,override]=dialog.lines[dialog.i];
 const mood=override??PORTRAIT_MOODS.get(dialog.lines)?.[dialog.i];
 const approved=APPROVED_CAST[name.toLowerCase()];
 const face=approved?.expressions[mood];
 sceneTime=0;framePose=null;poseTime=0;
 $('speaker').textContent=name==='Mum'?'Adrian’s mum':name==='Jake'?'Jake — thoughts':name;
 $('words').textContent=words;
 $('portrait').src=face ? ART[face] : portrait(name);
 $('portrait').dataset.mood=face ? mood : 'neutral';
 $('dialogCopy').scrollTop=0;
 $('lineCount').textContent=`${dialog.i+1}/${dialog.lines.length}`;
 $('next').textContent=dialog.i===dialog.lines.length-1?'Continue →':'Next →';
 const lineIndex=dialog.i;
 const currentDialog=dialog;
 const opening=idx===0&&dialog.lines===world.intro;
 $('dialog').toggleAttribute('data-cinematic',opening);
 const playCue=()=>{
  if(dialog!==currentDialog||dialog.i!==lineIndex||paused||document.hidden) return;
  tone(name==='Jake'?520:260+(name.charCodeAt(0)%12)*22,.045,.018);
  if(opening&&lineIndex===0) sfx('click');
  if(opening&&[7,8].includes(lineIndex)) sfx('squeak');
  if(opening&&lineIndex===9) sfx('boss');
  if(name==='Sandie'&&words.includes('baby')) sfx('checkpoint');
  if(words.includes('Shotgun')) sfx('engine');
  if(words.includes('that’s going in the track')) sfx('click');
  if(words.includes('That was a full bag!')) sfx('squeak');
  if(name==='Adrian'&&words.includes('calculations')) sfx('cash');
 };
 if(ac?.state==='running') playCue();
 else if(ac) AUDIO.ready().then(ready=>{if(ready) playCue();});
 if(name==='Jake'&&words==='Didn’t count.') framePose='land';
 if(name==='Jake'&&['Finished.','That was the show.'].includes(words)) framePose='sleep';
}
function finishDialogue() {
 if (!dialog || paused) return;
 const after=dialog.after;
 dialog=null;
 clearInput();
 setControls();
 focusGame();
 after?.();
 if (!dialog) saveProgress();
}
function nextLine() {
 if (!dialog || paused) return;
 if (dialog.i+1<dialog.lines.length) {
  dialog.i++;
  showLine();
 } else finishDialogue();
}
function loadLevel(n,saved=null,{skipIntro=false}={}) {
 idx=n;
 AUDIO.setLayers(n===3?0:3);
 world={...LEVELS[n],platforms:[],hazards:[],items:[],props:[],npcs:[]};
 chapterStart=saved?.version===1&&saved.chapterStart&&typeof saved.chapterStart==='object'
  ? totals(saved.chapterStart) : totals({damage,treats,invoice,runSeconds,secrets:[...secrets],achievements:[...achievements]});
 clueCount=0;clues=[];particles=[];state='play';paused=false;finished=false;dialog=null;
 cam=0;levelTime=0;checkpoint=40;introSeen=skipIntro;
 p={x:40,y:FLOOR,w:24,h:23,vx:0,vy:0,face:1,ground:true,coyote:0,jumpBuffer:0,dash:0,dashCD:0,bark:0,inv:0,support:null};
 gate={...world.gates[0],done:false};dance=null;boss=null;ball=null;ralph=null;
 clearInput();
 // Explicit authored layouts; every chapter has its own arrangement and rules.
 failed=0;bonusBarks=0;raceX=40;goalBarks=0;endingChoice=false;landing=0;shake=0;sceneTime=0;dialogueBubble=null;assist=false;framePose=null;poseTime=0;
 for(const row of world.layout){
  const q=arrangedPlatform(row,world.theme), center=q.x+q.w/2;
  world.platforms.push(q);
  world.items.push({x:center,y:topOf(q,center)-13,taken:false});
 }
 for(const [x,kind,behavior] of world.hazardLayout)world.hazards.push({x,base:x,y:FLOOR,kind,behavior,phase:x/100,stun:0});
 for(const [x,name,amt] of world.objects)world.props.push({x,y:FLOOR,name,amt,kind:'breakable',hit:false});
 for(const [x,h] of world.clueLayout)clues.push({x,y:FLOOR-h,taken:false});if(clues.length){gate.need=clues.length;}
 for(let x of [120,world.length-120])world.items.push({x,y:FLOOR-13,taken:false});
 world.secretFound=false;world.reactionCount=0;world.lastEvent=-1;
 // Keep the intro cast visible along the route and a second group at the gate.
 world.cast.forEach((name,i)=>{
  const x=CAST_X[n][i];
  if(x) world.npcs.push({name,x,y:FLOOR});
 });
 if(n===8){ralph={x:7,y:FLOOR};ball={x:gate.x-390,y:FLOOR-8,v:0,goal:gate.x-25};}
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
  ending();
 } else if (introSeen) {
  saveProgress();
  focusGame();
 } else {
  saveProgress();
  openDialogue(world.intro,()=>{introSeen=true;});
 }
}
function restoreCheckpoint(saved) {
 const restoreFlags=(list,flags,field)=>{
  if (Array.isArray(flags)) list.forEach((item,i)=>{item[field]=flags[i]===true;});
 };
 restoreFlags(world.items,saved.items,'taken');
 restoreFlags(world.props,saved.props,'hit');
 restoreFlags(clues,saved.clues,'taken');
 clueCount=clues.filter(clue=>clue.taken).length;
 gate.done=saved.gateDone===true && (!gate.need || clueCount>=gate.need);
 if (idx===3) AUDIO.setLayers(gate.done ? 3 : clueCount);
 introSeen=saved.introSeen===true;
 world.lastEvent=Number.isInteger(saved.lastEvent) ? clamp(saved.lastEvent,-1,world.events.length-1) : -1;
 world.reactionCount=natural(saved.reactionCount);
 failed=natural(saved.failed);
 assist=failed>=3;
 bonusBarks=natural(saved.bonusBarks);
 goalBarks=natural(saved.goalBarks);
 raceX=Math.max(40,natural(saved.raceX,world.length-90));
 if (ball && Number.isFinite(saved.ballX)) ball.x=clamp(saved.ballX,gate.x-390,ball.goal);
 if (boss && gate.done) {
  boss.introduced=saved.bossIntroduced===true;
  if (Number.isInteger(saved.bossHp) && boss.introduced) boss.hp=clamp(saved.bossHp,0,3);
  boss.dead=boss.hp===0;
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
 if (!saved) clearSave();
 restoreTotals(saved||{});
 loadLevel(saved?.idx??0,saved);
}
function advance(){if(finished)return;finished=true;let lines=world.outro;if(idx===1){if(damage>chapterStart.damage)lines=[['Adrian','I’ll send you the invoice, Jake.','unimpressed'],['Sandie','Look at him. He’s had a horrible morning.','gentle'],['Adrian','Fine. I’ll write it off.','happy']];else{lines=[['Adrian','Nothing broken? That’s a first.','surprised']];award('Model Citizen')}}openDialogue(lines,()=>{if(idx<LEVELS.length-1)loadLevel(idx+1);else ending()})}
function ending(){state='ending';saveProgress({finale:true,force:true});$('controls').hidden=true;$('hud').hidden=true;$('pause').hidden=true;award('A Very Good Boy');openDialogue(FINALE,()=>{state='end';clearSave();$('end').hidden=false;$('finalBill').textContent='£'+damage.toFixed(0);$('finalTreats').textContent=treats;$('finalTime').textContent=Math.floor(runSeconds/60)+'m '+Math.floor(runSeconds%60)+'s';$('invoiceRows').textContent=Object.entries(invoice).map(([k,v])=>k+': £'+v).join(' · ')||'No damage. A statistical miracle.';$('continue').hidden=true;$('secretTotal').textContent=secrets.size+'/10';$('achList').textContent=[...achievements].join(' · ');$('bonusEnd').hidden=secrets.size<10;sfx('squeak');})}
function completeGate(){if(gate.done)return;if(gate.need&&clueCount<gate.need){notify('Collect the glowing items first: '+clueCount+'/'+gate.need);return;}gate.done=true;if(idx===6&&!dance?.mistakes)discover('Natural Performer');if(idx===2&&p.x>=raceX)award('Race winner');if(idx===8&&goalBarks===1)discover('Pompey’s New Signing');if(idx===8){sfx('crowd');for(const color of ['#fee6a1','#7c9fca','#f5b77d','#eee5cc'])puff(ball.goal,FLOOR-50,color,13);}if(idx===4){notify('Bridge deployed!');sfx('mechanical');world.bridgeTime=levelTime;}if(idx===3){sfx('remix');AUDIO.setLayers(3);}setCheckpoint(Math.max(checkpoint,gate.x+45));sfx(gate.kind==='football'?'goal':'gate');puff(gate.x,FLOOR-20,'#ffe298',16);notify('Clue secured! Keep going →');openDialogue(gate.speech,()=>{});saveProgress();hud()}
function danceStep(key){if(!dance||dance.done)return;const wanted=dance.sequence[dance.i];if(key===wanted){framePose=key==='jump'?'jump1':key==='bark'?'bark':'run2';poseTime=.45;p.bark=key==='bark'?.3:0;landing=.15;puff(p.x,p.y-12,'#f9d88b',10);dance.i++;tone(440+dance.i*55,.12,.035);if(dance.i>=dance.sequence.length){dance.done=true;$('dance').hidden=true;completeGate()}else renderDance()}else{dance.mistakes=(dance.mistakes||0)+1;tone(190,.07,.025);notify('George: Almost! Give that another go.')}}
function renderDance(){$('dance').hidden=false;$('dancePrompt').textContent=dance.sequence[dance.i]==='jump'?'JUMP':dance.sequence[dance.i]==='bark'?'BARK':'ZOOMIES';$('danceProgress').textContent=`${dance.i+1} / ${dance.sequence.length}`}
function action(kind){if(paused||state==='menu'||state==='end')return;if(dialog){if(kind==='bark'||kind==='jump')nextLine();return}if(state!=='play')return;if(dance&&!dance.done){danceStep(kind);return}if(kind==='jump'){p.jumpBuffer=.15;return}if(kind==='bark'){p.bark=.25;for(const o of world.props){if(!o.hit&&Math.abs(p.x-o.x)<45&&o.amt===0){o.hit=true;puff(o.x,FLOOR-15,'#edcf8b',14);sfx('click');if(o.name==='Paul’s toolbox')speak('Paul','Oi, leave my tools alone.');}}if(idx===1&&Math.abs(p.x-872)<75){p.vy=-340;p.ground=false;p.support=null;p.coyote=0;sfx('dash');notify('Fan boost!');}if(idx===3&&gate.done&&Math.abs(p.x-gate.x)<110){if(++bonusBarks>=3)discover('Platinum Recording Artist');}if(idx===7&&Math.abs(p.x-90)<110){if(++bonusBarks===3)award('Literally Nobody Asked');}if(idx===1&&Math.abs(p.x-1190)<110){if(++bonusBarks>=3)discover('TV Time');}if(idx===5&&Math.abs(p.x-880)<80){discover('Absolute Unit');framePose='sit';poseTime=1;sfx('fanfare');}if(idx===7&&Math.abs(p.x-405)<75){discover('Lost Property');speak('Mali','Oh. I was looking for that.');}if(endingChoice){endingChoice=false;advance();return;}if(boss?.dead&&p.x>boss.x+110){sfx('squeak');speak('Sandie','There’s my boy!');}sfx('bark');puff(p.x+p.face*18,p.y-17,'#fff0bc',4);for(let h of world.hazards){if(Math.abs(p.x-h.x)<70&&Math.abs(p.y-FLOOR)<35){h.stun=levelTime+2.4;}}if(!gate.done&&Math.abs(p.x-gate.x)<100&&gate.kind==='bark'){completeGate();return}if(ball&&Math.abs(p.x-ball.x)<75&&p.x<ball.x+10){ball.v=330;goalBarks++;}if(boss&&!boss.dead&&boss.phase===2&&Math.abs(p.x-boss.x)<210){boss.hp--;puff(boss.x,FLOOR-34,'#ffde8a',15);boss.phase=0;boss.time=0;p.inv=.6;sfx('gate');if(boss.hp<=0){boss.dead=true;boss.defeatedAt=levelTime;award('Public Enemy Number One');puff(p.x,p.y-20,'#f4c768',24);sfx('squeak');notify('Jake: Mine.');hud()}else notify(boss.hp===2?'Jake: Found that.':'Jake: Mate. I’m right here.');saveProgress();}return}if(kind==='dash'&&p.dashCD<=0){p.dash=.32;p.dashCD=.88;sfx('dash');puff(p.x,p.y-7,'#d4c2a1',8);if(!gate.done&&gate.kind==='dash'&&Math.abs(p.x-gate.x)<110)completeGate()}}
function safeCheckpoint(x) {
 const limit=!gate.done ? gate.x-120 : boss&&!boss.dead ? boss.x-236 : world.length-160;
 const target=clamp(x,40,limit);
 for (let at=target;at>=40;at-=8) {
  const blocked=world.platforms.some(q=>!q.floating&&at>q.baseX-20&&at<q.baseX+q.w+20);
  const danger=world.hazards.some(h=>Math.abs(at-h.base)<62);
  if (!blocked&&!danger) return at;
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
 Object.assign(p,{x:checkpoint,y:FLOOR,vx:0,vy:0,ground:true,coyote:0,jumpBuffer:0,
  dash:0,dashCD:0,bark:0,inv:1.25,support:null});
 cam=clamp(p.x-156,0,world.length-W);
 if (ralph) {ralph.x=Math.max(0,p.x-48);ralph.y=p.y;}
 landing=0;shake=0;
 snapRender();
}
function resetPlayer() {
 failed++;
 assist=failed>=3;
 placeAtCheckpoint();
 dialogueBubble=null;
 for (const h of world.hazards) {
  if (h.behavior==='chase') h.x=h.base;
  if (assist) h.stun=levelTime+8;
 }
 if (boss&&!boss.dead) Object.assign(boss,{phase:0,time:0,hit:false});
 sfx('hurt');
 notify(assist?'Tip: hold jump for height. Bark to stun hazards.':'Jake is fine. Try again!');
 saveProgress();
}
function overlapsPlatform(x,q) {
 return x+p.w/2>q.x+2 && x-p.w/2<q.x+q.w-2;
}
function movePlayer(dt,dir) {
 const wasGround=p.ground;
 for (const q of world.platforms) {
  const oldX=q.x, oldY=q.y;
  if (q.behavior==='move') q.x=q.baseX+Math.sin(levelTime*1.75+q.baseX)*25;
  if (q.behavior==='bridge'&&world.bridgeTime!==undefined) q.y=q.baseY+Math.max(0,1-(levelTime-world.bridgeTime)*2)*25;
  if (q.behavior==='crumble'&&q.crumble&&levelTime>q.crumble) {
   q.gone=true;
   if (levelTime>q.crumble+1.8 && !(overlapsPlatform(p.x,q)&&p.y>q.y)) {
    q.gone=false;q.crumble=0;
   }
  }
  if (p.support===q&&!q.gone) {p.x+=q.x-oldX;p.y+=q.y-oldY;}
 }
 p.coyote=wasGround?.13:Math.max(0,p.coyote-dt);
 if (p.jumpBuffer>0&&p.coyote>0) {
  p.vy=assist?-345:-319;
  p.ground=false;p.coyote=0;p.jumpBuffer=0;
  sfx('jump');puff(p.x,p.y,'#dfc6a1',5);
 }
 p.jumpBuffer=Math.max(0,p.jumpBuffer-dt);
 const target=p.dash>0?p.face*310:dir*145;
 const accel=p.ground ? (dir ? 1580 : 1750) : (dir ? 1100 : 650);
 p.vx+=clamp(target-p.vx,-accel*dt,accel*dt);
 const oldX=p.x, oldY=p.y, half=p.w/2;
 let x=clamp(oldX+p.vx*dt,14,world.length-15);
 for (const q of world.platforms) {
  if (q.floating||q.gone||oldY<=q.y+.01) continue;
  if (p.vx>0&&oldX+half<=q.x+.01&&x+half>q.x) x=q.x-half;
  if (p.vx<0&&oldX-half>=q.x+q.w-.01&&x-half<q.x+q.w) x=q.x+q.w+half;
 }
 if (!gate.done) x=Math.min(x,gate.x+26);
 if (boss?.introduced&&!boss.dead) x=Math.min(x,boss.x+100);
 p.x=x;
 if (Math.abs(x-oldX-p.vx*dt)>.01) p.vx=0;
 const holdingJump=hasInput('jump')||padJump||testJump;
 p.vy+=(p.vy<0&&!holdingJump?1180:760)*dt;
 p.y+=p.vy*dt;
 p.ground=false;p.support=null;
 if (p.vy<0) return;
 let floor=FLOOR, landOn=null;
 for (const q of world.platforms) {
  if (!q.gone&&overlapsPlatform(p.x,q)&&oldY<=q.y+.01&&p.y>=q.y&&q.y<floor) {
   floor=q.y;landOn=q;
  }
 }
 if (p.y<floor) return;
 if (!wasGround&&p.vy>100) {
  landing=.12;
  puff(p.x,floor,world.theme==='park'?'#bfd9ca':'#d8b99a',5);
  sfx('land');
 }
 p.y=floor;p.vy=0;p.ground=true;p.support=landOn;
 const kind=landOn?.behavior;
 if (kind==='bounce'&&(!landOn.slope||floor<=landOn.y+1)||kind==='beat'&&Math.sin(levelTime*6)>.1) {
  p.vy=kind==='beat'?-335:-290;p.ground=false;p.support=null;p.coyote=0;
  sfx('bounce');puff(p.x,p.y,'#f8e2aa',6);
 }
 if (kind==='boost'&&dir) p.vx=dir*220;
 if (kind==='crumble'&&!landOn.crumble) landOn.crumble=levelTime+.75;
 if (kind==='splash'&&!wasGround) {puff(p.x,p.y,'#8ac7d5',12);sfx('splash');}
}
function update(dt) {
 if (paused) return;
 t+=dt;sceneTime+=dt;
 poseTime=Math.max(0,poseTime-dt);
 if (!poseTime&&!dialog) framePose=null;
 if (creditsVisible) {creditsTime+=dt;renderCredit();}
 landing=Math.max(0,landing-dt);shake=Math.max(0,shake-dt);
 if (toastTimer>0) {
  toastTimer-=dt;
  if (toastTimer<=0) $('toast').classList.remove('show');
 }
 for (const a of particles) {a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=120*dt;a.life-=dt;}
 if (particles.length) particles=particles.filter(a=>a.life>0);
 if (state!=='play'||dialog) return;
 runSeconds+=dt;
 if (dance&&!dance.done) return;
 levelTime+=dt;
 const dir=Number(hasInput('right')||padDir>0)-Number(hasInput('left')||padDir<0);
 if (dir&&p.dash<=0) p.face=dir;
 p.dash=Math.max(0,p.dash-dt);p.dashCD=Math.max(0,p.dashCD-dt);
 p.bark=Math.max(0,p.bark-dt);p.inv=Math.max(0,p.inv-dt);
 movePlayer(dt,dir);
 if (!gate.done&&gate.kind==='dance'&&Math.abs(p.x-gate.x)<70) {
  dance={sequence:['jump','bark','jump','dash','bark'],i:0,done:false};
  renderDance();
  return;
 }
 if (!gate.done&&gate.kind==='dash'&&p.dash>0&&Math.abs(p.x-gate.x)<110) {
  completeGate();
  return;
 }
 for (const h of world.hazards) {
  if (h.behavior==='chase') {
   if (gate.done&&p.x>h.base-116&&h.stun<=levelTime) h.x+=clamp(p.x-h.x,-104*dt,104*dt);
  } else {
   h.x=h.base+Math.sin(levelTime*1.8+h.phase)*34;
  }
  if (h.stun<=levelTime&&p.inv===0&&Math.abs(p.x-h.x)<16&&p.y>FLOOR-18) {
   resetPlayer();
   return;
  }
 }
 for(let a of world.items){if(!a.taken&&Math.hypot(p.x-a.x,p.y-p.h/2-a.y)<25){a.taken=true;treats++;sfx('treat');puff(a.x,a.y,'#f5d18a',6)}}
 for(let a of clues){if(!a.taken&&Math.abs(p.x-a.x)<38){a.taken=true;clueCount++;sfx(world.theme==='brick'?'mechanical':'treat');if(idx===3)AUDIO.setLayers(clueCount);puff(a.x,a.y,'#ffcf71',8);notify(clueCount+'/'+gate.need+' '+clueTypes[world.theme]);}}
 for(let q of world.props){if(!q.hit&&Math.abs(p.x-q.x)<25&&(p.y>FLOOR-24||p.dash>0||p.bark>0)){q.hit=true;let amt=q.amt||0;if(amt){addDamage(amt,q.name);world.reactionCount++;sfx('cash');if(world.reactionCount===1)speak('Adrian','That better have been something cheap.');else if(world.reactionCount===2)speak('Adrian','Right. I’m starting a spreadsheet.');else speak('Sandie','He’s only little.');}else sfx('click');puff(q.x,FLOOR-10,'#bd8a68',8)}}
 let [sx,sy,sname]=world.secret;if(!world.secretFound&&![1,3,5,6,7,8].includes(idx)&&Math.abs(p.x-sx)<25&&Math.abs(p.y-(FLOOR-sy))<38){world.secretFound=true;discover(sname);}if(idx===2){raceX=Math.min(world.length-90,Math.max(raceX+dt*134,p.x-170));}for(let j=0;j<world.events.length;j++){let [ex,en,ew]=world.events[j];if(p.x>=ex&&j>world.lastEvent){world.lastEvent=j;speak(en,ew);}}if (p.ground&&p.y===FLOOR&&p.x>checkpoint+390&&Math.abs(p.x-gate.x)>150
    &&(!boss||p.x<boss.x-260)&&setCheckpoint(p.x)) {
  sfx('checkpoint');notify('Checkpoint');saveProgress();
 }
 if(ball&&!gate.done){if(p.x<ball.x+8&&p.x>ball.x-24&&p.y>FLOOR-24&&p.vx>0)ball.v=Math.max(ball.v,p.vx+35);ball.x+=ball.v*dt;ball.v*=Math.pow(.12,dt);if(ball.x>=ball.goal){ball.x=ball.goal;completeGate();return}}
 if(ralph){ralph.x+=(p.x-48-ralph.x)*Math.min(1,dt*5);ralph.y+=(p.y-ralph.y)*Math.min(1,dt*4);}
 if (idx===9&&gate.done&&!world.reachedCoast&&p.x>=COAST_START) {
  world.reachedCoast=true;
  if(!boss.introduced){
   notify('The seafront · Follow the pier');
   setCheckpoint(COAST_START+40);
   saveProgress();
  }
 }
 if (boss&&!boss.dead&&gate.done&&p.x>boss.x-220) {
  if (!boss.introduced) {
   boss.introduced=true;
   dialogueBubble=null;
   toastTimer=0;
   $('toast').classList.remove('show');
   setCheckpoint(boss.x-238);
   openDialogue([['Jake','You’re doing that on purpose.'],['Jake','Bit bigger up close, aren’t you?'],
    ['Sandie','Jake! There you are. I’ve been looking everywhere for you.','gentle'],
    ['Sandie','Oh, you found it!','happy'],['Jake','Watch this.','excited']],()=>{});
   return;
  }
  boss.time+=dt;
  const durations=[1.15,.95,assist?4:2.7];
  if (boss.time>=durations[boss.phase]) {
   boss.phase=(boss.phase+1)%3;boss.time=0;boss.hit=false;
   if (boss.phase===1) sfx('boss');
  }
  if (boss.hp<3&&boss.phase===0) {
   const fallX=boss.x-130+Math.sin(boss.time*2)*45;
   const fallY=45+boss.time*150;
   if (Math.abs(p.x-fallX)<16&&fallY>=p.y-p.h&&fallY<=p.y&&p.inv===0) {
    p.inv=.8;p.vx=-60;sfx('hurt');
   }
  }
  if (boss.phase===1) {
   const bx=boss.x-155+Math.sin(boss.time/.95*Math.PI)*155;
   if (!boss.hit&&p.inv===0&&Math.abs(p.x-bx)<25&&p.y>FLOOR-44) {
    boss.hit=true;p.inv=1.1;p.vx=-140;
    sfx('hurt');notify('Jump over the swoop!');
   }
  }
 }
 if (p.x>world.length-70&&gate.done&&(!boss||boss.dead)&&!finished) {
  if (idx!==9) advance();
  else if (!endingChoice) {endingChoice=true;notify('Bark near Sandie to go home.');}
 }
 const lookAhead=clamp(p.vx*.36,-52,74);
 const cameraTarget=clamp(p.x-W*.44+lookAhead,0,world.length-W);
 cam+=(cameraTarget-cam)*(1-Math.exp(-8*dt));
 hud();
}

const CREDIT_SCENES=[['Jake','Starring as himself, strawberry recovered.'],['Sandie','Taking another photo of Jake.'],['Adrian','Updating the spreadsheet.'],['Josh','One more wheelie.'],['Brendan','Uploading Jake’s new track.'],['Dave','Building a brick strawberry.'],['Dev','Lifting weights. Eating sweets.'],['George','Teaching Ralph to dance.'],['Mali','Definitely not looking at Jake photos.'],['Paul','Looking for his keys. Again.'],['Emma','Finally having a Coke.'],['Grandma','Still ironing.'],['Bob','Bringing the abandoned collection home.'],['Katie','Reading one more chapter.'],['Mum','Enjoying the peace and quiet.'],['Adam','Packing his Pompey shirt.'],['Franklin','Scoring into a suitcase.'],['Louisa','Out for another walk.'],['Amaya','Waving goodbye.'],['Ralph','Chasing his tail.']];
const CREDIT_SECONDS=4.5;
function renderCredit(){
 const i=Math.floor(creditsTime/CREDIT_SECONDS);
 if(i===creditIndex) return;
 creditIndex=i;
 const [name,line]=CREDIT_SCENES[i]??[];
 if(name){
  $('creditName').textContent=name==='Mum'?'Adrian’s mum':name;
  $('creditLine').textContent=line;
  $('creditPortrait').src=portrait(name);
 } else if(i===CREDIT_SCENES.length){
  $('creditName').textContent='One last visitor…';
  $('creditLine').textContent='The seagull lands outside. A growl from inside sends it flying.';
  $('creditPortrait').src=portrait('Seagull King');
 } else endCredits();
}
function endCredits(){creditsVisible=false;$('credits').hidden=true;$('end').hidden=false;$('watchCredits').focus();}
$('watchCredits').onclick=()=>{creditsVisible=true;creditsTime=0;creditIndex=-1;$('end').hidden=true;$('credits').hidden=false;renderCredit();$('skipCredits').focus()};$('skipCredits').onclick=endCredits;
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
 try { pad=Array.from(navigator.getGamepads?.()||[]).find(Boolean); } catch {}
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
 renderCam=prevCam+(cam-prevCam)*alpha;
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
  } else if (automaticRate===30&&fastFor>=3500) {
   automaticRate=60;nextDraw=null;slowFor=0;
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
 renderFrame(clamp(accumulator/STEP,0,1));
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
 if (paused) $('resume').focus({preventScroll:true});
 else if (dialog) $('next').focus({preventScroll:true});
 else focusGame();
}
function restartChapter() {
 const n=idx;
 const skipIntro=introSeen;
 restoreTotals(chapterStart);
 loadLevel(n,null,{skipIntro});
}
function mainMenu() {
 saveProgress();
 state='menu'; paused=false;dialog=null;dance=null;
 clearInput();resetClock();
 $('paused').hidden=true;
 $('menu').hidden=false;
 $('hud').hidden=true;
 $('continue').hidden=!readSave();
 setControls();
 ($('continue').hidden ? $('start') : $('continue')).focus({preventScroll:true});
}
const keymap={
 arrowleft:'left',left:'left',a:'left',arrowright:'right',right:'right',d:'right',
 arrowup:'jump',up:'jump',w:'jump',' ':'jump',spacebar:'jump',space:'jump',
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
 // Keep Enter's native activation for the focused menu or dialogue button.
 if(event.target.closest?.('button')&&(kind==='advance'||value===' ')){
  if(event.repeat&&dialog) event.preventDefault();
  return;
 }
 if(kind==='skip'||kind==='advance'){
  if(!dialog) return;
  event.preventDefault();
  if(!event.repeat) (kind==='skip'?finishDialogue:nextLine)();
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
$('start').onclick=()=>begin(false);
$('continue').onclick=()=>begin(true);
$('next').onclick=nextLine;
$('skip').onclick=finishDialogue;
$('pause').onclick=togglePause;
$('resume').onclick=togglePause;
$('restart').onclick=restartChapter;
$('home').onclick=mainMenu;
$('again').onclick=()=>begin(false);
function muteToggle() {
 changeOption('muted',!options.muted);
 if (!options.muted) audio();
}
$('mute').onclick=muteToggle;
$('pauseMute').onclick=muteToggle;
$('screenShake').onchange=event=>changeOption('screenShake',event.target.value==='on');
$('musicVolume').oninput=event=>changeOption('music',+event.target.value);
$('effectsVolume').oninput=event=>changeOption('effects',+event.target.value);
$('frameRate').onchange=event=>{
 changeOption('frameRate',event.target.value);
 nextDraw=null;
};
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
new ResizeObserver(resizeSurface).observe(c);
resizeSurface();
loadOptions();
$('continue').hidden=!readSave();
$('endJake').src=ART.toy;
/*__TEST__*/
requestAnimationFrame(loop);
