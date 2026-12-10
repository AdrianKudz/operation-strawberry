/* Operation Strawberry: standalone Canvas preview. All original game code. */
'use strict';
const $=id=>document.getElementById(id), c=$('game'), ctx=c.getContext('2d', {alpha:false});
const W=480,H=270,FLOOR=226; c.width=W;c.height=H;ctx.imageSmoothingEnabled=false;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)); const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
const line=(x,y,x2,y2,col,w=1)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(Math.round(x)+.5,Math.round(y)+.5);ctx.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);ctx.stroke()};
const text=(s,x,y,col='#fff2d6',size=9,align='left')=>{ctx.fillStyle=col;ctx.font=`bold ${size}px monospace`;ctx.textAlign=align;ctx.fillText(s,Math.round(x),Math.round(y));ctx.textAlign='left'};
const imgs={};for(const [k,v] of Object.entries(ART)){imgs[k]=new Image();imgs[k].src=v}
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
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const options = {muted:false, music:57, effects:85, reduceMotion:reducedMotion.matches, frameRate:'auto'};
const clueTypes={house:'missing tools',lounge:'red fluff',bike:'race flags',studio:'music samples',brick:'building bricks',gym:'training tokens',stage:'stage stars',teen:'feathers',park:'dog treats',beach:'lost treasures'};
const invoiceNames={house:'House 44 repairs',lounge:'Living-room repair',bike:'Stunt course equipment',studio:'Studio supplies',brick:'LEGO repairs',gym:'Gym equipment',stage:'Stage props',teen:'Bedroom belongings',park:'Park equipment',beach:'Miscellaneous property'};
function puff(x,y,color,count=7){for(let i=0;i<count&&particles.length<100;i++)particles.push({x,y,vx:(Math.random()-.5)*80,vy:-20-Math.random()*55,life:.35+Math.random()*.35,color});}
function renderParticles(){for(let a of particles){ctx.globalAlpha=Math.min(1,a.life*3);rect(a.x-renderCam,a.y,2,2,a.color)}ctx.globalAlpha=1;}
function award(n){if(!achievements.has(n)){achievements.add(n);notify(n+" unlocked!");sfx("checkpoint");}}
function speak(name,line){dialogueBubble={name,line,until:t+3.5};}
function discover(n){if(!secrets.has(n)){secrets.add(n);award(n);puff(p.x,p.y-18,"#f6cf72",18);}}
function addDamage(amt,name){damage+=amt;name=name||invoiceNames[world.theme];invoice[name]=(invoice[name]||0)+amt;sfx('break');notify('Damage invoice +£'+amt);if(damage>=500)award("Financial Liability");if(!options.reduceMotion)shake=.14;}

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
 $('reduceMotion').checked=options.reduceMotion;
 $('frameRate').value=options.frameRate;
}
function loadOptions() {
 const saved=readLocal(SETTINGS);
 if (saved && typeof saved==='object') {
  if (typeof saved.muted==='boolean') options.muted=saved.muted;
  if (Number.isFinite(saved.music)) options.music=clamp(saved.music,0,100);
  if (Number.isFinite(saved.effects)) options.effects=clamp(saved.effects,0,100);
  if (typeof saved.reduceMotion==='boolean') options.reduceMotion=saved.reduceMotion;
  if (saved.frameRate==='30') options.frameRate='30';
 }
 applyOptions();
}
function changeOption(key,value) {
 options[key]=value;
 applyOptions();
 writeLocal(SETTINGS,options);
}
function audio(){ac=AUDIO.init()}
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
 $('dash').classList.toggle('cool',p.dashCD>0);
}
function portrait(name){if(ART['portrait_'+name.toLowerCase()])return ART['portrait_'+name.toLowerCase()];let cc=document.createElement('canvas');cc.width=56;cc.height=56;let g=cc.getContext('2d', {alpha:false});g.imageSmoothingEnabled=false;g.fillStyle='#b5c3a0';g.fillRect(0,0,56,56);if(name==='Jake'&&imgs.jake_portrait?.complete){g.drawImage(imgs.jake_portrait,0,0,56,56)}else if(name==='Ralph'){g.fillStyle='#bfccad';g.fillRect(0,0,56,56);g.fillStyle='#5a3829';g.fillRect(8,14,13,28);g.fillRect(36,14,12,28);g.fillStyle='#906046';g.fillRect(16,9,25,36);g.fillStyle='#a87655';g.fillRect(21,28,15,14);g.fillStyle='#292126';g.fillRect(20,22,5,5);g.fillRect(33,22,5,5);g.fillRect(25,32,9,5)}else if(name==='Seagull King'){g.fillStyle='#6c94ad';g.fillRect(0,0,56,56);g.fillStyle='#f9f4df';g.fillRect(13,22,29,23);g.fillRect(20,12,24,21);g.fillStyle='#252934';g.fillRect(36,21,4,4);g.fillStyle='#e1a848';g.fillRect(41,25,11,5);g.fillRect(18,5,27,6);g.fillRect(18,1,5,7);g.fillRect(29,1,5,7);g.fillRect(40,1,5,7)}else{human(g,name,28,55,1,true)}return cc.toDataURL()}
function human(g,name,x,y,s=1,head=false){const sprite=imgs['npc_'+name.toLowerCase()];if(!head&&sprite?.complete&&sprite.naturalWidth){g.save();g.translate(Math.round(x),Math.round(y));g.scale(s,s);if(['Amaya','Franklin'].includes(name))g.scale(.70,.70);g.drawImage(sprite,-17,-50);g.restore();return;}const a=CAST[name]||CAST.Sandie;g.save();g.translate(Math.round(x),Math.round(y));g.scale(s,s);const R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};let dark='#40343a',hair=a.hair,skin=a.skin; if(head){g.translate(0,4);g.scale(1.22,1.22)}else if(a.style==='child'){g.scale(.78,.78)}
 if(a.style==='helmet'){R(-10,-40,20,20,'#242832');R(-8,-43,16,4,'#3b4449');R(-7,-34,15,7,'#82949b');R(0,-32,9,3,'#c6d0ca')}else{if(['long','braids','bob'].includes(a.style)){R(-12,-42,24,30,hair);R(-14,-36,5,27,hair);R(9,-35,5,27,hair)}R(-10,-39,20,22,dark);R(-8,-38,16,20,skin);R(-11,-34,3,9,skin);R(8,-34,3,9,skin);R(-10,-44,20,9,hair);R(-12,-40,6,12,hair);R(6,-40,5,10,hair);R(-6,-43,6,2,'#ffffff24');if(a.style==='braids'){for(let i=-12;i<=10;i+=4)R(i,-39,2,27,'#4b3a43')}if(a.style==='twists'){for(let i=-9;i<12;i+=5){R(i,-45,3,8,'#9c4842');R(i,-42,2,4,hair)}R(-12,-23,3,5,'#eee0b8');R(9,-23,3,5,'#eee0b8')}R(-5,-31,3,3,dark);R(3,-31,3,3,dark);R(-4,-32,1,1,'#fff5e5');R(4,-32,1,1,'#fff5e5');R(-1,-27,2,3,'#a56451');R(-3,-22,7,1,name==='Mali'?'#6a423e':'#985348');if(a.glasses){g.strokeStyle='#352e32';g.lineWidth=1;g.strokeRect(-7,-34,7,6);g.strokeRect(1,-34,7,6);R(0,-31,1,1,'#352e32')}if(name==='Paul'||name==='Bob'){R(-6,-22,12,5,'#aaa098');R(-3,-24,6,1,'#9a695b')}if(a.style==='headphones'){R(-13,-38,4,13,'#293039');R(9,-38,4,13,'#293039');R(-9,-45,18,3,'#293039')}}
 R(-5,-18,10,5,skin);R(-11,-15,22,15,a.shirt);R(-13,-13,4,11,a.shirt);R(9,-13,4,11,a.shirt);R(-13,-3,4,3,skin);R(9,-3,4,3,skin);if(a.style==='muscle'){R(-14,-15,28,12,skin);R(-18,-13,6,13,skin);R(12,-13,6,13,skin);R(-8,-14,6,2,'#fff1c3');R(2,-14,6,2,'#fff1c3');R(-1,-11,2,11,'#b47e60');R(-6,-7,12,1,'#b47e60');R(-6,-3,12,1,'#b47e60');R(13,-1,8,6,'#f1a54d')}if(a.style==='suit'){R(-4,-15,8,12,'#f4eee1');R(-1,-14,3,10,'#813948');R(-11,-14,6,14,'#465b76');R(5,-14,6,14,'#465b76')}if(a.style==='football'){R(-10,-13,20,2,'#e9eff3');R(4,-10,5,4,'#e9eff3')}if(a.style==='stage'){R(-4,-15,8,13,'#f5eae2')}if(a.style==='brick'){R(-5,-10,3,3,'#ecdfaa');R(5,-7,3,3,'#ecdfaa')}if(a.style==='tools'){R(-11,-3,22,3,'#b98545');R(5,-5,3,7,'#d8d7c5')}
 if(!head){R(-9,0,8,8,'#37404c');R(1,0,8,8,'#37404c');R(-10,7,10,3,'#302c31');R(1,7,10,3,'#302c31')}g.restore()}
const portraits={};
function setControls() {
 const playing = state==='play' && !dialog && !paused;
 $('controls').hidden=!playing;
 $('pause').hidden=state!=='play'||paused;
 $('dialog').hidden=!dialog||paused;
 $('dance').hidden=!playing||!dance||dance.done;
 $('toast').hidden=!!dialog||paused;
}
function openDialogue(lines,after) {
 if (!lines?.length) { after?.(); return; }
 clearInput();
 dialog={lines,i:0,after};
 setControls();
 showLine();
 $('next').focus({preventScroll:true});
}
function expressionArt(name,words){const k=name.toLowerCase();let e='';if(name==='Adrian'&&/Brilliant|spreadsheet|repair bill|does not include|invoice/.test(words))e='unimpressed';else if(name==='Mali')e=/cute/.test(words)?'happy':'unimpressed';else if(name==='Mum'&&/dog|feet|MALI/.test(words))e='surprised';else if(name==='Sandie'&&/baby|found it|strawberry back|horrible morning/.test(words))e='happy';else if(name==='Dev'&&/full bag/.test(words))e='surprised';else if(name==='George'&&/joining|good|There you go|Still got it/.test(words))e='happy';else if(name==='Bob'&&/bloody cheek|other pair/.test(words))e='surprised';else if(name==='Dave'&&/broken|Careful/.test(words))e='unimpressed';else if(name==='Franklin'&&/GOAL|football|Jake!/.test(words))e='happy';return e?ART['expression_'+k+'_'+e]:null;}
function showLine(){const [name,words]=dialog.lines[dialog.i];sceneTime=0;framePose=null;poseTime=0;$('speaker').textContent=name==='Mum'?'Adrian’s mum':name==='Jake'?'Jake — thoughts':name;$('words').textContent=words;$('portrait').src=expressionArt(name,words)||(name==='Jake'&&/Oi|purpose|bigger/.test(words)?ART.emote3:name==='Jake'&&/SANDIE|Mine|Shotgun/.test(words)?ART.emote1:portraits[name]||(portraits[name]=portrait(name)));$('lineCount').textContent=`${dialog.i+1}/${dialog.lines.length}`;$('next').textContent=dialog.i===dialog.lines.length-1?'Continue →':'Next →';tone(name==='Jake'?520:260+(name.charCodeAt(0)%12)*22,.045,.018);if(idx===0&&dialog.lines===world.intro&&[7,8].includes(dialog.i))sfx('squeak');if(name==='Sandie'&&words.includes('baby'))sfx('checkpoint');if(words.includes('Shotgun'))sfx('engine');if(words.includes('that’s going in the track'))sfx('click');if(name==='Jake'&&words==='Didn’t count.')framePose='land';if(name==='Jake'&&['Finished.','That was the show.'].includes(words))framePose='sleep';if(words.includes('That was a full bag!'))sfx('squeak');if(words.includes('Where’s my baby'))framePose='run0';if(name==='Adrian'&&words.includes('calculations'))sfx('cash');}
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
 for(const [x,h,w,kind,behavior,elev] of world.layout){world.platforms.push({x,y:FLOOR-(elev||h),w,h,kind,behavior,baseX:x,baseY:FLOOR-(elev||h),floating:['oneway','move','bridge'].includes(behavior),gone:false});world.items.push({x:x+w/2,y:FLOOR-(elev||h)-13,taken:false});}
 for(const [x,kind,behavior] of world.hazardLayout)world.hazards.push({x,base:x,y:FLOOR,kind,behavior,phase:x/100,stun:0});
 for(const [x,name,amt] of world.objects)world.props.push({x,y:FLOOR,name,amt,kind:'breakable',hit:false});
 for(const [x,h] of world.clueLayout)clues.push({x,y:FLOOR-h,taken:false});if(clues.length){gate.need=clues.length;}
 for(let x of [120,world.length-120])world.items.push({x,y:FLOOR-13,taken:false});
 world.secretFound=false;world.reactionCount=0;world.lastEvent=-1;
 // Keep the intro cast visible along the route and a second group at the gate.
 let humans=world.cast.filter(a=>a!=='Ralph'&&a!=='Seagull King');humans.forEach((a,k)=>world.npcs.push({name:a,x:k<3?75+k*50:gate.x+95+(k-3)*48,y:FLOOR}));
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
function advance(){if(finished)return;finished=true;let lines=world.outro;if(idx===1){if(damage>chapterStart.damage)lines=[['Adrian','I’ll send you the invoice, Jake.'],['Sandie','Look at him. He’s had a horrible morning.'],['Adrian','Fine. I’ll write it off.']];else{lines=[['Adrian','Nothing broken? That’s a first.']];award('Model Citizen')}}openDialogue(lines,()=>{if(idx<LEVELS.length-1)loadLevel(idx+1);else ending()})}
function ending(){state='ending';saveProgress({finale:true,force:true});$('controls').hidden=true;$('hud').hidden=true;$('pause').hidden=true;award('A Very Good Boy');openDialogue(FINALE,()=>{state='end';clearSave();$('end').hidden=false;$('finalBill').textContent='£'+damage.toFixed(0);$('finalTreats').textContent=treats;$('finalTime').textContent=Math.floor(runSeconds/60)+'m '+Math.floor(runSeconds%60)+'s';$('invoiceRows').textContent=Object.entries(invoice).map(([k,v])=>k+': £'+v).join(' · ')||'No damage. A statistical miracle.';$('continue').hidden=true;$('secretTotal').textContent=secrets.size+'/10';$('achList').textContent=[...achievements].join(' · ');$('bonusEnd').hidden=secrets.size<10;sfx('squeak');})}
function completeGate(){if(gate.done)return;if(gate.need&&clueCount<gate.need){notify('Collect the glowing items first: '+clueCount+'/'+gate.need);return;}gate.done=true;if(idx===6&&!dance?.mistakes)discover('Natural Performer');if(idx===2&&p.x>=raceX)award('Race winner');if(idx===8&&goalBarks===1)discover('Pompey’s New Signing');if(idx===8)sfx('crowd');if(idx===4){notify('Bridge deployed!');sfx('mechanical');world.bridgeTime=levelTime;}if(idx===3){sfx('remix');AUDIO.setLayers(3);}setCheckpoint(Math.max(checkpoint,gate.x+45));sfx(gate.kind==='football'?'goal':'gate');puff(gate.x,FLOOR-20,'#ffe298',16);notify('Clue secured! Keep going →');openDialogue(gate.speech,()=>{});saveProgress();hud()}
function danceStep(key){if(!dance||dance.done)return;const wanted=dance.sequence[dance.i];if(key===wanted){framePose=key==='jump'?'jump1':key==='bark'?'bark':'run2';poseTime=.45;p.bark=key==='bark'?.3:0;landing=.15;puff(p.x,p.y-12,'#f9d88b',10);dance.i++;tone(440+dance.i*55,.12,.035);if(dance.i>=dance.sequence.length){dance.done=true;$('dance').hidden=true;completeGate()}else renderDance()}else{dance.mistakes=(dance.mistakes||0)+1;tone(190,.07,.025);notify('George: Almost! Give that another go.')}}
function renderDance(){$('dance').hidden=false;$('dancePrompt').textContent=dance.sequence[dance.i]==='jump'?'JUMP':dance.sequence[dance.i]==='bark'?'BARK':'ZOOMIES';$('danceProgress').textContent=`${dance.i+1} / ${dance.sequence.length}`}
function action(kind){if(paused||state==='menu'||state==='end')return;if(dialog){if(kind==='bark'||kind==='jump')nextLine();return}if(state!=='play')return;if(dance&&!dance.done){danceStep(kind);return}if(kind==='jump'){p.jumpBuffer=.15;return}if(kind==='bark'){p.bark=.25;for(const o of world.props){if(!o.hit&&Math.abs(p.x-o.x)<45&&o.amt===0){o.hit=true;puff(o.x,FLOOR-15,'#edcf8b',14);sfx('click');if(o.name==='Paul’s toolbox')speak('Paul','Oi, leave my tools alone.');}}if(idx===1&&Math.abs(p.x-872)<75){p.vy=-340;p.ground=false;p.support=null;p.coyote=0;sfx('dash');notify('Fan boost!');}if(idx===3&&gate.done&&Math.abs(p.x-gate.x)<110){if(++bonusBarks>=3)discover('Platinum Recording Artist');}if(idx===7&&Math.abs(p.x-90)<110){if(++bonusBarks===3)award('Literally Nobody Asked');}if(idx===1&&Math.abs(p.x-1190)<110){if(++bonusBarks>=3)discover('TV Time');}if(idx===5&&Math.abs(p.x-880)<80){discover('Absolute Unit');framePose='sit';poseTime=1;sfx('fanfare');}if(idx===7&&Math.abs(p.x-405)<75){discover('Lost Property');speak('Mali','Oh. I was looking for that.');}if(endingChoice){endingChoice=false;advance();return;}if(boss?.dead&&p.x>boss.x+110){sfx('squeak');speak('Sandie','There’s my boy!');}sfx('bark');puff(p.x+p.face*18,p.y-17,'#fff0bc',4);for(let h of world.hazards){if(Math.abs(p.x-h.x)<70&&Math.abs(p.y-FLOOR)<35){h.stun=levelTime+2.4;}}if(!gate.done&&Math.abs(p.x-gate.x)<100&&gate.kind==='bark'){completeGate();return}if(ball&&Math.abs(p.x-ball.x)<75&&p.x<ball.x+10){ball.v=330;goalBarks++;}if(boss&&!boss.dead&&boss.phase===2&&Math.abs(p.x-boss.x)<210){boss.hp--;puff(boss.x,FLOOR-34,'#ffde8a',15);boss.phase=0;boss.time=0;p.inv=.6;sfx('gate');if(boss.hp<=0){boss.dead=true;award('Public Enemy Number One');puff(p.x,p.y-20,'#f4c768',24);sfx('squeak');notify('Jake: Mine.');hud()}else notify(boss.hp===2?'Jake: Found that.':'Jake: Mate. I’m right here.');saveProgress();}return}if(kind==='dash'&&p.dashCD<=0){p.dash=.32;p.dashCD=.88;sfx('dash');puff(p.x,p.y-7,'#d4c2a1',8);if(!gate.done&&gate.kind==='dash'&&Math.abs(p.x-gate.x)<110)completeGate()}}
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
 if (kind==='bounce'||kind==='beat'&&Math.sin(levelTime*6)>.1) {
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
 if (boss&&!boss.dead&&gate.done&&p.x>boss.x-220) {
  if (!boss.introduced) {
   boss.introduced=true;
   setCheckpoint(boss.x-238);
   openDialogue([['Jake','You’re doing that on purpose.'],['Jake','Bit bigger up close, aren’t you?'],
    ['Sandie','Jake! There you are. I’ve been looking everywhere for you.'],
    ['Sandie','Oh, you found it!'],['Jake','Watch this.']],()=>{});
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

function bone(x,y){rect(x-5,y-2,10,4,'#e6b875');rect(x-7,y-4,4,4,'#fff0c3');rect(x-7,y+1,4,4,'#f4d79c');rect(x+3,y-4,4,4,'#fff0c3');rect(x+3,y+1,4,4,'#f4d79c')}
function strawberry(x,y,s=1){if(paintArt('prop_strawberry',x-11*s,y-13*s,22*s,25*s))return;ctx.save();ctx.translate(x,y);ctx.scale(s,s);rect(-7,-9,14,13,'#a53a43');rect(-9,-6,18,7,'#d4494f');rect(-6,6,12,4,'#d4494f');rect(-3,10,6,2,'#a53a43');rect(-6,-7,9,5,'#ef6a5c');rect(-6,-12,5,4,'#4f8e4a');rect(0,-13,6,5,'#6ea354');for(let i=0;i<5;i++)rect(-5+(i%3)*5,-3+Math.floor(i/3)*6,1,2,'#f9ca78');ctx.restore()}
function tree(x,y,s=1){ctx.save();ctx.translate(Math.round(x),y);ctx.scale(s,s);rect(-4,-42,8,42,'#8b674d');rect(1,-41,3,39,'#b18b59');rect(-25,-72,50,30,'#47765c');rect(-19,-86,38,48,'#508563');rect(-12,-94,28,43,'#61986b');rect(-26,-68,45,11,'#6ea675');rect(-14,-84,24,9,'#7eaf75');rect(9,-67,19,13,'#3c6b54');ctx.restore()}
function cloud(x,y){rect(x,y,48,8,'#e7f0df');rect(x+8,y-5,25,8,'#f8f3df');rect(x+18,y-10,18,9,'#f8f3df');rect(x+29,y-3,23,8,'#e7f0df')}
function books(x,y,w=46,h=79){rect(x,y,w,h,'#795740');rect(x+3,y+3,w-6,h-5,'#4d4540');for(let r=0;r<4;r++){let yy=y+4+r*(h-6)/4;for(let j=0;j<7;j++){let cs=['#bd6468','#9abb9e','#e5bc79','#6785a0','#c790a9','#bbb0dc','#b89e7e'];let bh=10+(j*7+r*3)%5;rect(x+4+j*(w-8)/7,yy+13-bh,4,bh,cs[(j+r)%7]);rect(x+5+j*(w-8)/7,yy+10,3,1,'#f8e9cb')}rect(x,yy+15,w,3,'#ac825b')}}
function windowArt(x,y,w=70,h=78){rect(x-3,y-3,w+6,h+6,'#ad8c68');rect(x,y,w,h,'#9dc9ce');rect(x+3,y+3,w-6,15,'#c9e0db');rect(x+3,y+h-22,w-6,19,'#83a989');rect(x+w/2-2,y,4,h,'#fff0d9');rect(x,y+h/2-2,w,4,'#fff0d9');rect(x-5,y+h,w+10,5,'#bc9e77');rect(x-8,y-2,13,h+12,'#b6a997');rect(x+w-5,y-2,13,h+12,'#b6a997');rect(x-5,y,3,h+8,'#d8cbb6');rect(x+w+2,y,3,h+8,'#d8cbb6')}
function sofa(x,y,w=82,h=41){rect(x+5,y-h,w-10,h-7,'#8d6d5b');rect(x+7,y-h,w-14,10,'#a48972');rect(x,y-h+16,w,25,'#9a7b61');rect(x+8,y-h+23,w-16,10,'#bd9e82');rect(x+1,y-h+14,12,19,'#735c50');rect(x+w-13,y-h+14,12,19,'#735c50');rect(x+9,y-h+6,14,13,'#d3c2aa');rect(x+w-25,y-h+6,14,13,'#b8aaa0');rect(x+5,y-4,6,4,'#493d38');rect(x+w-11,y-4,6,4,'#493d38')}
function tv(x,y){rect(x,y,66,33,'#b58a63');for(let j=0;j<66;j+=4)rect(x+j,y+2,1,29,'#856244');rect(x+29,y+14,2,7,'#493b34');rect(x+35,y+14,2,7,'#493b34');rect(x+2,y-38,62,36,'#252c35');rect(x+5,y-35,56,29,'#476b78');rect(x+7,y-33,52,8,'#82a6a6');rect(x+12,y-15,40,2,'#577c87');rect(x+9,y-4,48,3,'#252832')}
function van(x,y){if(paintArt('prop_transit',x,y-64,112,64,true)){rect(x+12,y-66,80,3,'#ad6755');return}rect(x,y-57,103,48,'#ece9da');rect(x+5,y-61,73,8,'#f9f3e8');rect(x+77,y-49,23,24,'#a1c4c7');rect(x+82,y-44,14,17,'#557c8b');rect(x+100,y-27,11,18,'#e2dfd3');rect(x+1,y-19,109,7,'#c1c3bd');rect(x+5,y-48,65,25,'#f6f3e7');rect(x+35,y-46,1,23,'#b5b9b6');rect(x+40,y-36,6,2,'#707c80');rect(x+14,y-15,17,15,'#34353c');rect(x+85,y-15,17,15,'#34353c');rect(x+18,y-11,9,8,'#83898b');rect(x+89,y-11,9,8,'#83898b');rect(x+12,y-65,75,4,'#ae6755');for(let i=15;i<85;i+=9)rect(x+i,y-64,4,2,'#c0c1bc')}
function car(x,y){rect(x,y-24,92,16,'#525963');rect(x+17,y-39,54,18,'#555c66');rect(x+21,y-36,46,11,'#91aeb9');rect(x+42,y-36,3,11,'#414953');rect(x+1,y-20,10,4,'#efdfb9');rect(x+80,y-20,10,4,'#c45a57');rect(x+10,y-13,15,13,'#2d3038');rect(x+67,y-13,15,13,'#2d3038');rect(x+14,y-10,7,7,'#9fa5a5');rect(x+71,y-10,7,7,'#9fa5a5')}
function bike(x,y){if(paintArt('prop_yamaha',x,y-34,49,34))return;rect(x+1,y-14,14,14,'#30353e');rect(x+33,y-14,14,14,'#30353e');rect(x+5,y-10,6,6,'#969c9d');rect(x+37,y-10,6,6,'#969c9d');line(x+8,y-7,x+25,y-22,'#9ea2a0',3);line(x+25,y-22,x+40,y-7,'#9ea2a0',3);rect(x+12,y-24,23,8,'#424b55');rect(x+18,y-28,12,5,'#69727b');rect(x+10,y-27,12,3,'#262b32');line(x+31,y-29,x+40,y-10,'#b7b6ae',2);rect(x+31,y-32,8,3,'#34383e')}
function bg(){let name=world.theme==='beach'&&renderCam>world.length*.47?'coast':world.theme;let image=imgs['scenery_'+name];if(image?.complete&&image.naturalWidth){let pos=Math.floor(renderCam*.68),tile=Math.floor(pos/image.width),offset=pos%image.width;for(let j=0;j<2;j++){let xx=j*image.width-offset;ctx.save();ctx.translate(xx,0);if((tile+j)%2){ctx.translate(image.width,0);ctx.scale(-1,1);}ctx.drawImage(image,0,0);ctx.restore();}if(name==='coast'){for(let j=0;j<9;j++){let x=((j*71+t*9-renderCam*.18)%W+W)%W;rect(x,144+(j%4)*11,17,1,'#d5e0d2')}}return;}let theme=world.theme, outdoor=['bike','park'].includes(theme)||(theme==='beach'&&renderCam>world.length*.47);let sky=outdoor?'#a9cfcb':theme==='studio'?'#4b425d':theme==='stage'?'#493e57':theme==='brick'?'#c2baac':theme==='gym'?'#bcc5bf':theme==='teen'?'#c7b5c8':'#e5d8c3';rect(0,0,W,H,sky);if(outdoor){rect(0,0,W,64,'#b6d8d8');for(let i=-1;i<7;i++)cloud(i*102-(renderCam*.12%102),27+(i%3)*15);if(theme==='beach'){rect(0,124,W,92,'#75aeb5');for(let i=0;i<12;i++)rect((i*67+t*7-renderCam*.2)%W,145+(i%4)*13,34,2,'#b8d9d1');rect(0,195,W,35,'#ddc39a');for(let i=0;i<5;i++){let x=i*140-(renderCam*.45%140);rect(x,156,38,48,['#bb8271','#6b9d9e','#c2a66d'][i%3]);rect(x-4,151,46,7,'#6b5a60');rect(x+13,169,14,29,'#efe0c1')}}else{for(let i=-1;i<6;i++){let x=i*110-(renderCam*.2%110);rect(x,121+(i%2)*14,110,100,'#89aa8c');tree(x+50,202,.9+(i%3)*.15)}rect(0,198,W,30,'#a7b98a');for(let i=0;i<8;i++){let x=i*90-(renderCam*.6%90);rect(x,185,50,3,'#b78e61');rect(x,179,3,27,'#94704e');rect(x+48,179,3,27,'#94704e')}}}else{rect(0,0,W,16,'#ffffff25');rect(0,168,W,58,theme==='studio'?'#393548':theme==='stage'?'#3a3046':'#c4b5a0');rect(0,217,W,9,theme==='studio'?'#4f4657':'#a4947d');for(let i=-1;i<4;i++){let x=i*185-(renderCam*.55%185);if(theme==='house'||theme==='lounge'||theme==='teen'||theme==='beach'){windowArt(x+9,58,65,81);if(theme==='lounge'){books(x+92,99,46,118);tv(x+145,182);sofa(x+16,218,71,38)}else if(theme==='house'){rect(x+97,139,63,4,'#af8a65');line(x+105,143,x+147,216,'#89715b',3);line(x+151,143,x+110,216,'#89715b',3);rect(x+108,129,18,9,'#6b7d85');rect(x+108,126,11,4,'#d0ddd2')}else if(theme==='teen'){rect(x+94,112,65,88,'#b29aa9');rect(x+98,117,57,30,'#d6c6d6');rect(x+104,151,46,42,'#a18b9f')}else{books(x+100,100,51,118)}}else if(theme==='studio'){rect(x+12,61,64,46,'#352e43');for(let j=0;j<10;j++)rect(x+15+j*6,72+(j*9)%24,4,12+(j*7)%17,'#9ec4aa');rect(x+100,106,40,75,'#302b3a');rect(x+104,110,32,27,'#564960');rect(x+111,114,18,18,'#b79c8d');rect(x+104,145,32,30,'#564960');rect(x+111,150,18,18,'#b79c8d')}else if(theme==='brick'){rect(x,79,163,7,'#a38976');rect(x,142,163,7,'#a38976');for(let j=0;j<6;j++){let colors=['#c95a59','#e2b64e','#4b8baa','#68985a'];rect(x+5+j*24,62+(j%2)*7,19,17-(j%2)*7,colors[j%4]);rect(x+8+j*24,59+(j%2)*7,4,3,colors[j%4]);rect(x+17+j*24,59+(j%2)*7,4,3,colors[j%4])}}else if(theme==='gym'){rect(x+5,65,155,82,'#748e93');rect(x+8,68,149,76,'#a2b9bc');line(x+8,137,x+96,69,'#c9dbd7',2);rect(x+20,179,130,5,'#555b60');for(let j=0;j<5;j++){rect(x+30+j*22,169,16,12,'#394048');rect(x+27+j*22,172,22,5,'#5a6267')}}else if(theme==='stage'){rect(x,0,19,215,'#974e62');rect(x+5,0,3,215,'#b66a76');rect(x+12,0,2,215,'#713d53');rect(x+34,32,85,5,'#a88a71');rect(x+50,36,13,9,'#d7b67e');rect(x+95,36,13,9,'#d7b67e');ctx.fillStyle='#f4dd9517';ctx.beginPath();ctx.moveTo(x+56,45);ctx.lineTo(x+15,226);ctx.lineTo(x+124,226);ctx.fill()}}}rect(0,FLOOR,W,H-FLOOR,outdoor?(theme==='beach'?'#cfb184':'#79946a'):'#8a7768');rect(0,FLOOR,W,5,outdoor?'#b5c68a':'#a69888');for(let i=-1;i<30;i++){let x=i*20-(renderCam%20);rect(x,FLOOR+11,10,1,outdoor?'#8eaa75':'#a08c7b');rect(x+9,FLOOR+27,13,1,outdoor?'#8eaa75':'#76665c')}if(theme==='bike'){for(let i=0;i<8;i++)rect(i*80-(renderCam%80),FLOOR+4,35,3,'#e5ddbc')}}
// Art-only update: do not change collision boxes or progression.
function paintArt(key,x,y,w,h,flip=false) {
 const image=imgs[key];
 if (!image?.complete||!image.naturalWidth) return false;
 const px=Math.round(x), py=Math.round(y), width=Math.round(w), height=Math.round(h);
 if (flip) {
  ctx.save();
  ctx.translate(px+width,py);
  ctx.scale(-1,1);
  ctx.drawImage(image,0,0,width,height);
  ctx.restore();
 } else ctx.drawImage(image,px,py,width,height);
 return true;
}
function fitArt(key,x,y,w,h){const im=imgs[key];if(!im?.complete||!im.naturalWidth)return false;let sc=Math.min(w/im.width,h/im.height),aw=im.width*sc,ah=im.height*sc;return paintArt(key,x+(w-aw)/2,y+h-ah,aw,ah);}
const platformArt={sofa:'sofa',iron:'ironing_board',laundry:'laundry',speaker:'speaker',keyboard:'keyboard',brick:'bricks',weight:'weights',treadmill:'treadmill',ball:'exercise_ball',tv:'tv_cabinet'};
function prop(q){let x=q.x-renderCam,y=q.y,w=q.w,h=q.h;let kind=q.kind;let newArt=platformArt[kind];if(newArt&&imgs['prop_'+newArt]?.naturalWidth){let key='prop_'+newArt;rect(x,y,w,h,'#493641');rect(x+1,y+2,w-2,Math.max(1,h-2),'#8b6c56');if(kind==='speaker'){let n=Math.max(1,Math.round(w/(h*.72)));for(let j=0;j<n;j++)fitArt(key,x+j*w/n,y,w/n,h)}else if(kind==='ball'){let n=Math.max(1,Math.round(w/h));for(let j=0;j<n;j++)fitArt(key,x+j*w/n,y,w/n,h)}else if(kind==='sofa'||kind==='brick'||kind==='keyboard'||kind==='weight'||kind==='laundry'){paintArt(key,x,y,w,h)}else{fitArt(key,x,y,w,h)}rect(x,y,w,2,'#e5c896');return}let cols={brick:'#d86b59',weight:'#555961',bench:'#8c8c88',sweets:'#c886a5',speaker:'#444457',keyboard:'#555363',ramp:'#c8a275',tyre:'#434852',cone:'#d49156',book:'#9e7772',tv:'#555b63',plant:'#78956a',sofa:'#94745f',laundry:'#bda9c4',pillow:'#dbc8b9',stagebox:'#a48165',light:'#c5a45d',curtain:'#ae6b7c',box:'#b98d60',junk:'#a18e78',crate:'#a3845d',log:'#8f6c4d',ball:'#c3b6a3',controller:'#596375',robot:'#6e9d9d',cushion:'#b8a290',iron:'#9ca6a6',vacuum:'#777b8a',sock:'#ad9399',gull:'#d9d8c9',cable:'#797284',wave:'#817493',bike:'#525961',treadmill:'#676f75',shelf:'#94765a'};if(kind==='sofa'){sofa(x,y+h,w,h);return}if(kind==='tv'){tv(x,y+4);return}if(kind==='bike'){bike(x,y+h);return}if(kind==='plant'){rect(x+5,y+8,w-10,h-8,'#ba7f65');rect(x+w/2-2,y-10,4,15,'#4c805d');rect(x+5,y-7,w/2,7,'#6e9b68');rect(x+w/2,y-13,w/2-4,8,'#79a56c');return}rect(x-1,y-1,w+2,h+2,'#4b3841');rect(x,y,w,h,cols[kind]||'#ab8a70');rect(x,y,w,3,'#f9da9777');for(let j=0;j<Math.min(60,Math.floor(w*h/27));j++){let xx=2+(j*13+Math.floor(q.baseX||q.x))%Math.max(1,w-4),yy=4+(j*7)%Math.max(1,h-6);rect(x+xx,y+yy,2,1,j%2?'#ffffff16':'#00000017');}rect(x,y+h-3,w,3,'#00000025');rect(x+w-4,y+3,4,h-3,'#00000020');if(kind==='brick'){for(let j=4;j<w-3;j+=11)rect(x+j,y-3,7,3,cols.brick);line(x,y+h/2,x+w,y+h/2,'#9f4846')}else if(kind==='speaker'||kind==='robot'){rect(x+8,y+5,w-16,h-9,'#292a39');rect(x+w/2-7,y+7,14,12,'#888191');rect(x+w/2-4,y+10,8,6,'#4d485b')}else if(kind==='box'||kind==='crate'||kind==='junk'){rect(x+w/2-3,y,6,h,'#dac099');line(x+4,y+7,x+w-7,y+h-6,'#97734e')}else if(kind==='book'){for(let j=0;j<h;j+=6)rect(x+2,y+j,w-4,3,['#d7ad82','#8d9ab4','#bd787b'][Math.floor(j/6)%3])}else if(kind==='weight'||kind==='tyre'){rect(x+4,y+4,w-8,h-8,'#30343d');rect(x+w/2-5,y+7,10,h-14,'#8b9294')}else if(kind==='sweets'){for(let j=4;j<w-5;j+=10)rect(x+j,y+7,6,5,['#d96763','#e7b76c','#8dbb83'][j%3])}else if(kind==='ramp'){ctx.fillStyle='#d0ae80';ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x+w,y);ctx.lineTo(x+w,y+h);ctx.fill()}else{rect(x+5,y+6,w-10,2,'#ffffff22')}}
function gull(x,y,s=1,king=false){if(king){let name=boss?.phase===1?'dive':boss?.phase===2?'stunned':'idle';if(paintArt('gull_king_'+name,x-28*s,y-29*s,56*s,42*s)){strawberry(x-8*s,y+6*s,.68*s);return}}ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(s,s);rect(-11,-4,21,12,'#efebd9');rect(-9,-6,12,4,'#c5cacf');rect(-13,0,12,5,'#a9b4bb');rect(3,-12,11,11,'#f8f3df');rect(11,-8,3,3,'#36383c');rect(14,-5,8,3,'#d4a34f');rect(-5,8,2,5,'#b88a57');rect(4,8,2,5,'#b88a57');if(king){rect(2,-17,14,4,'#e6bd4e');rect(2,-21,3,5,'#e6bd4e');rect(8,-21,3,5,'#e6bd4e');rect(13,-21,3,5,'#e6bd4e');strawberry(-10,3,.8)}ctx.restore()}
function hazard(h){let x=h.x-renderCam,y=FLOOR;if(h.stun>levelTime){text('✦',x,y-30,'#ffdc75',12,'center');ctx.globalAlpha=.6;}else ctx.globalAlpha=1;if(h.kind==='vacuum'){if(paintArt('prop_vacuum',x-15,y-29,30,29))return;rect(x-13,y-12,26,10,'#737784');rect(x-7,y-17,11,8,'#ab8179');line(x+7,y-12,x+18,y-29,'#565964',2);rect(x-9,y-4,6,4,'#333640');rect(x+6,y-4,6,4,'#333640')}else if(h.kind==='gull'){gull(x,y-13,.8)}else if(h.kind==='squirrel'){rect(x-8,y-11,15,9,'#ae7554');rect(x+3,y-16,9,10,'#c59167');rect(x-13,y-22,7,17,'#9d684b');rect(x+8,y-13,2,2,'#40323b')}else{rect(x-12,y-13,24,12,h.kind==='wave'?'#9b91bc':'#696d78');rect(x-7,y-10,14,4,'#b6bdc2');rect(x-11,y-3,5,3,'#333740');rect(x+6,y-3,5,3,'#333740');if(h.kind==='robot')rect(x-2,y-18,4,5,'#e3b56f')}}
function drawDog(x,y,frame,face=1,alpha=1){let im=imgs[frame]||imgs.idle0;if(!im?.complete||!im.naturalWidth)return;ctx.save();ctx.globalAlpha=alpha;ctx.translate(Math.round(x),Math.round(y));ctx.scale(face*1.18,1.18*(landing>0&&alpha===1?.86:1));ctx.drawImage(im,-Math.round(im.width/2),-im.height);ctx.restore()}
function drawRalph(x,y){const frame=p&&Math.abs(p.vx)>0?'ralph_run'+Math.floor(t*10)%4:'ralph_idle0';const im=imgs[frame];if(im?.complete&&im.naturalWidth){ctx.save();ctx.translate(Math.round(x),y);ctx.scale(p?.face||1,1);ctx.drawImage(im,-Math.round(im.width/2),-im.height);ctx.restore();return;}ctx.save();ctx.translate(Math.round(x),Math.round(y));rect(-18,-17,28,14,'#90634b');rect(-14,-19,20,8,'#aa785a');rect(4,-25,17,19,'#88553c');rect(2,-23,6,16,'#654130');rect(14,-16,9,8,'#a07151');rect(16,-21,3,3,'#29252a');rect(21,-15,3,3,'#29252a');rect(-16,-5,5,5,'#82543d');rect(3,-5,5,5,'#82543d');rect(-22,-23,5,13,'#744c37');ctx.restore()}
function draw(){if(state==='menu'){if(paintArt('scenery_street',0,0,W,H))return;rect(0,0,W,H,'#9bc3b5');for(let i=0;i<8;i++)cloud(i*80,20+(i%3)*13);for(let i=0;i<8;i++)tree(i*78,214,1.25);rect(0,218,W,52,'#819d6d');for(let i=0;i<36;i++)rect((i*37)%W,225+(i*13)%40,4,2,'#becb8d');return}if(!world)return;ctx.save();if(shake>0&&!options.reduceMotion)ctx.translate(Math.sin(t*90)*2,0);bg();for(let k=0;k<32;k++){let xx=((k*73+17-Math.floor(renderCam*.42))%W+W)%W,yy=19+(k*53%143);rect(xx,yy,1+(k%3===0),1,k%2?'#ffffff12':'#493e3d0b')}for(let k=0;k<55;k++){let xx=((k*97-Math.floor(renderCam))%W+W)%W;rect(xx,232+(k*17%35),2+(k%3),1,k%2?'#ffffff13':'#342f3a14')}for(let q of world.platforms)if(!q.gone&&q.x-renderCam>-130&&q.x-renderCam<W+130){prop(q);if(q.behavior==='beat'){rect(q.x-renderCam,q.y-3,q.w,3,Math.sin(levelTime*6)>.1?'#ffe39c':'#9d7cb9');}if(q.behavior==='move')rect(q.x-renderCam,q.y+q.h-2,q.w,2,'#f6d17a');}if(world.secret&&!secrets.has(world.secret[2])&&![1,3,5,6,7,8].includes(idx)){let [sx,sy]=world.secret;let xx=sx-renderCam,yy=FLOOR-sy-12;if(xx>0&&xx<W){text('✦',xx,yy+Math.sin(t*4)*3,'#ffda73',15,'center');}}for(let q of world.props){let x=q.x-renderCam;if(x<0||x>W)continue;if(q.hit){rect(x-8,FLOOR-3,5,3,'#c7b097');rect(x+1,FLOOR-6,5,3,'#ba8b79')}else{rect(x-7,FLOOR-13,14,13,'#a97b64');rect(x-5,FLOOR-15,10,4,'#bc9e79');rect(x-3,FLOOR-20,3,6,'#6f9b6a');rect(x+1,FLOOR-19,5,4,'#7ba26e')}}
 for(let a of world.items)if(!a.taken&&a.x-renderCam>-12&&a.x-renderCam<W+12)bone(a.x-renderCam,a.y+Math.sin(t*3+a.x)*2);for(let n of world.npcs){let x=n.x-renderCam;if(x>-35&&x<W+35){human(ctx,n.name,x,FLOOR-10,.9);text(n.name==='Mum'?'Mum':n.name,x,FLOOR-58,'#4a3e42',7,'center')}}
 if(idx===0){if(dialog?.lines===world.intro&&dialog.i<7)strawberry(renderX-renderCam+18,FLOOR-7,.7);if(dialog?.lines===world.intro&&dialog.i>=7){gull(235+Math.min(100,sceneTime*12),80,1.2);strawberry(255+Math.min(100,sceneTime*12),86,.7);}van(world.length-165-renderCam,FLOOR);if(renderCam<160){rect(12-renderCam,118,38,7,'#9c7855');rect(16-renderCam,125,30,98,'#796452');rect(20-renderCam,129,22,87,'#92775e');rect(26-renderCam,136,10,11,'#4e4e50');text('44',31-renderCam,144,'#f5e4bd',7,'center');rect(40-renderCam,177,4,3,'#e5bf7d')}if(p.x<300&&(!dialog||dialog.lines!==world.intro)){let gx=265-renderCam+t*7%80;gull(gx,71,1.1);strawberry(gx+22,77,.58)}}if(idx===1)car(world.length-180-renderCam,FLOOR);if(idx>0&&idx<9&&Math.abs(p.x-gate.x)<210){let bx=gate.x+125-renderCam+(Math.sin(t*1.4)*26);gull(bx,72,1.2);strawberry(bx+20,79,.6);}if(idx===2){bike(raceX-renderCam,FLOOR-2);human(ctx,'Josh',raceX+20-renderCam,FLOOR-26,.78);if(p.x<world.length-200)text('JOSH',raceX+20-renderCam,FLOOR-78,'#694f48',8,'center')}if(idx===9&&renderCam>world.length*.47){rect(world.length-138-renderCam,133,85,6,'#866d58');for(let j=0;j<5;j++)rect(world.length-135-renderCam+j*17,139,4,87,'#987b5b')}
 for(let h of world.hazards)if(h.x-renderCam>-30&&h.x-renderCam<W+30){hazard(h);ctx.globalAlpha=1;}if(!gate.done){let x=gate.x-renderCam;if(x>-80&&x<W+80){rect(x+20,FLOOR-64,9,64,'#6d605c');rect(x+18,FLOOR-66,13,5,'#bc9d70');rect(x+20,FLOOR-44,9,4,'#d5b36b');if(idx===0){rect(x-8,FLOOR-17,9,7,'#e9be65');rect(x+1,FLOOR-15,12,3,'#d9a94c');rect(x+8,FLOOR-15,3,6,'#d9a94c');}else if(idx===9){rect(x-10,FLOOR-18,8,14,'#30343e');rect(x+2,FLOOR-18,8,14,'#30343e');rect(x-3,FLOOR-16,6,5,'#625b60');}else if(idx===7){line(x-8,FLOOR-5,x+9,FLOOR-20,'#fff0d5',3);}else rect(x-7,FLOOR-15,15,10,'#e6b451');rect(x-5,FLOOR-18,10,4,'#f5db8c');let yy=FLOOR-72+Math.sin(t*5)*3;rect(x-2,yy-5,4,10,'#ffe399');rect(x-5,yy-2,10,4,'#ffe399');rect(x-54,yy-19,108,13,'#352e39');text(gate.kind==='dash'?'ZOOMIES':gate.kind==='dance'?'DANCE':gate.kind==='football'?'GOAL':'BARK / INTERACT',x,yy-10,'#f9e3b7',8,'center')}}
 if(ball){let x=ball.x-renderCam;if(!paintArt('prop_football',x-8,FLOOR-16,16,16)){rect(x-7,FLOOR-16,14,14,'#f5eee0');rect(x-4,FLOOR-14,5,5,'#42444b');rect(x+2,FLOOR-8,4,4,'#42444b');}rect(ball.goal-renderCam,FLOOR-43,4,43,'#f6ebd9');rect(ball.goal-renderCam-35,FLOOR-43,35,3,'#f6ebd9');for(let j=0;j<4;j++)line(ball.goal-renderCam-35+j*9,FLOOR-40,ball.goal-renderCam-35+j*9,FLOOR-2,'#d2d6c7')}
 for(let a of clues){if(!a.taken&&a.x-renderCam>-20&&a.x-renderCam<W+20){const x=a.x-renderCam,y=a.y+Math.sin(t*5)*2;rect(x-7,y-7,14,14,'#f3cd72');rect(x-4,y-4,8,8,world.theme==='brick'?'#d7685b':world.theme==='studio'?'#8469b0':'#88aa75');text('✦',x,y+3,'#fff5cc',9,'center')}}
 if(ralph)drawRalph(ralph.x-renderCam,ralph.y);if(boss&&!boss.dead){let bx=boss.x-renderCam,by=122;if(boss.phase===1){bx=boss.x-155+Math.sin(boss.time/.95*Math.PI)*155-renderCam;by=FLOOR-18}else if(boss.phase===2){by=FLOOR-25;text('BARK NOW!',bx,by-38,'#fff3bd',10,'center')}else if(p.x>boss.x-220){text('GET READY TO JUMP',bx-18,by-42,'#fff3bd',8,'center')}if(boss.hp<3&&boss.phase===0){let dx=boss.x-130+Math.sin(boss.time*2)*45-renderCam,dy=45+boss.time*150;rect(dx-5,dy,10,8,boss.hp===2?'#d4a768':'#e68988');}gull(bx,by,1.95,true);if(p.x>boss.x-230){rect(160,30,160,12,'#332b3b');for(let i=0;i<boss.hp;i++)rect(166+i*50,34,45,4,'#e47366');text('SEAGULL KING',240,25,'#533f43',9,'center')}}if(boss?.dead){strawberry(world.length-135-renderCam,FLOOR-13,1.4)}
 let frame=p.bark>0?'bark':!p.ground?(p.vy<0?'jump1':'jump2'):Math.abs(p.vx)>0?'run'+Math.floor(t*11)%4:Math.floor(t*2)%2?'idle1':'idle0';if(p.dash>0){for(let i=1;i<4;i++)drawDog(renderX-renderCam-p.face*i*9,renderY,frame,p.face,.12*(4-i))}if(idx===0&&dialog?.lines===world.intro&&dialog.i<5)frame='sleep';if(idx===5&&secrets.has('Absolute Unit')&&Math.abs(p.x-880)<120){text('ABSOLUTE UNIT',renderX-renderCam,p.y-58,'#ffde9c',11,'center');}if(boss?.dead)frame='toy';if(framePose)frame=framePose;if(state==='ending'||state==='end')frame=Math.floor(t/2)%2?'sleep':'toy';drawDog(renderX-renderCam,renderY,frame,p.face,p.inv>0&&Math.floor(t*12)%2?.55:1);if(p.bark>0){let x=renderX-renderCam+p.face*25;line(x,p.y-20,x+p.face*9,p.y-23,'#f9db89',2);line(x,p.y-15,x+p.face*11,p.y-14,'#f9db89',2)}
 let exit=world.length-62-renderCam;if(exit>-20&&exit<W+40){rect(exit-10,FLOOR-33,20,33,'#8e745c');rect(exit-18,FLOOR-42,36,16,'#6f503f');text('EXIT →',exit,FLOOR-31,'#fff0c7',8,'center')}
 renderParticles();if(dialogueBubble&&dialogueBubble.until>t&&!dialog){let a=dialogueBubble,words=a.name+': '+a.line;let width=Math.min(448,Math.max(140,words.length*5.4));rect((W-width)/2,52,width,19,'#4d3542ed');rect((W-width)/2,51,width,2,'#e6bc7c');text(words,W/2,64,'#fff0ce',8,'center');}if(idx===0&&dialog?.lines===world.intro&&dialog.i===8){rect(0,84,W,44,'#30252ccd');text('OPERATION STRAWBERRY',W/2,110,'#ffe09c',17,'center');}if(dance&&!dance.done){for(let k=0;k<5;k++)rect(180+k*25,106,17,4,k<dance.i?'#f2cd71':'#624b64');}if(endingChoice){for(let j=0;j<4;j++)human(ctx,['Sandie','Adrian','George','Paul'][j],world.length-180+j*35-renderCam,FLOOR-6,.85);text('BARK TO GO HOME',W/2,95,'#fff0cc',12,'center');}
 // Parallax framing, chapter progress strip.
 rect(0,0,W,3,'#57414c');rect(0,0,W*clamp(p.x/world.length,0,1),3,'#e8b65f');ctx.restore()}
const CREDIT_SCENES=[['Jake','Sleeping with his strawberry.'],['Sandie','Taking another photo of Jake.'],['Adrian','Updating the spreadsheet.'],['Josh','One more wheelie.'],['Brendan','Uploading Jake’s new track.'],['Dave','Building a brick strawberry.'],['Dev','Lifting weights. Eating sweets.'],['George','Teaching Ralph to dance.'],['Mali','Definitely not looking at Jake photos.'],['Paul','Looking for his keys. Again.'],['Emma','Finally having a cup of tea.'],['Grandma','Still ironing.'],['Bob','Bringing the abandoned collection home.'],['Katie','Photographing the antics.'],['Mum','Enjoying the peace and quiet.'],['Adam','Packing his Pompey shirt.'],['Franklin','Scoring into a suitcase.'],['Louisa','Out for another walk.'],['Amaya','Waving goodbye.'],['Ralph','Chasing his tail.']];
function renderCredit(){let i=Math.floor(creditsTime/2.1);if(i===creditIndex)return;creditIndex=i;if(i<CREDIT_SCENES.length){let [n,l]=CREDIT_SCENES[i];$('creditName').textContent=n==='Mum'?'Adrian’s mum':n;$('creditLine').textContent=l;$('creditPortrait').src=portraits[n]||(portraits[n]=portrait(n));}else if(i===CREDIT_SCENES.length){$('creditName').textContent='One last visitor…';$('creditLine').textContent='The seagull lands outside. Jake growls without opening his eyes.';$('creditPortrait').src=ART.sleep;}else if(i===CREDIT_SCENES.length+1){$('creditName').textContent='Jake — thoughts';$('creditLine').textContent='Thought so.';$('creditPortrait').src=ART.jake_portrait;}else endCredits();}
function endCredits(){creditsVisible=false;$('credits').hidden=true;$('end').hidden=false;}
$('watchCredits').onclick=()=>{creditsVisible=true;creditsTime=0;creditIndex=-1;$('end').hidden=true;$('credits').hidden=false;renderCredit()};$('skipCredits').onclick=endCredits;
function hasInput(action) {
 for (const value of keys.values()) if (value===action) return true;
 for (const value of held.values()) if (value===action) return true;
 return false;
}
function clearInput() {
 keys.clear();
 held.clear();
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
const keymap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',
 KeyW:'jump',Space:'jump',KeyE:'bark',Enter:'bark',ShiftLeft:'dash',ShiftRight:'dash',KeyX:'dash'};
window.addEventListener('keydown',event=>{
 if (event.ctrlKey||event.metaKey||event.altKey) return;
 if (!ac) audio();
 if (event.code==='Escape'&&state==='play') {
  event.preventDefault();
  if (!event.repeat) togglePause();
  return;
 }
 if (paused||state==='menu'||state==='end') return;
 if (event.target.closest?.('input,select,textarea,button')&&['Enter','Space'].includes(event.code)) {
  // Native buttons handle keyboard activation. Suppress held repeats in dialogue.
  if (dialog&&event.repeat) event.preventDefault();
  return;
 }
 if (event.code==='KeyS'&&dialog) {
  event.preventDefault();
  if (!event.repeat) finishDialogue();
  return;
 }
 const kind=keymap[event.code];
 if (!kind) return;
 event.preventDefault();
 if (event.repeat) return;
 if (!dialog) keys.set(event.code,kind);
 if (kind!=='left'&&kind!=='right') action(kind);
});
window.addEventListener('keyup',event=>keys.delete(event.code));
window.addEventListener('blur',clearInput);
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
for (const button of controlButtons) {
 const kind=button.dataset.control;
 button.addEventListener('pointerdown',event=>{
  if (event.button!==0||paused||dialog||state!=='play') return;
  event.preventDefault();
  audio();
  try { button.setPointerCapture(event.pointerId); } catch {}
  held.set(event.pointerId,kind);
  button.classList.add('pressed');
  if (kind!=='left'&&kind!=='right') action(kind);
 });
 const release=event=>{
  held.delete(event.pointerId);
  button.classList.toggle('pressed',[...held.values()].includes(kind));
 };
 for (const type of ['pointerup','pointercancel','lostpointercapture']) button.addEventListener(type,release);
 // Keyboard and assistive-technology activation of an action button generates a zero-detail click.
 button.addEventListener('click',event=>{
  if (event.detail===0&&kind!=='left'&&kind!=='right') action(kind);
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
$('reduceMotion').onchange=event=>changeOption('reduceMotion',event.target.checked);
$('musicVolume').oninput=event=>changeOption('music',+event.target.value);
$('effectsVolume').oninput=event=>changeOption('effects',+event.target.value);
$('frameRate').onchange=event=>{
 changeOption('frameRate',event.target.value);
 nextDraw=null;
};
document.addEventListener('pointerdown',()=>{if (!ac) audio();},{once:true});
loadOptions();
$('continue').hidden=!readSave();
$('menuJake').src=ART.jake_portrait;
$('endJake').src=ART.toy;
/*__TEST__*/
requestAnimationFrame(loop);
