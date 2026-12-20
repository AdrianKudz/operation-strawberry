/* Original music and synthesized sound effects. No samples or external services. */
const AUDIO=(()=>{
 let ac,master,musicGain,fxGain,output,unlock,pendingCue,track='',step=0,next=0,heldScore,muted=false,volume=.7,layers=3,musicVol=.57,fxVol=.85,noise,active=new Map(),effects=new Map();
 const sharedMotif=[0,7,12,7,4,7,12,4];
 const freq=n=>440*Math.pow(2,(n-69)/12);
 function init(){
  try {
   if(!ac){
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context) return;
    ac=new Context();
    ac.addEventListener('statechange',flushCue);
    master=ac.createGain();musicGain=ac.createGain();fxGain=ac.createGain();
    output=ac.createDynamicsCompressor();
    musicGain.connect(master);fxGain.connect(master);
    master.connect(output);output.connect(ac.destination);
    noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
    const data=noise.getChannelData(0);
    let seed=12345;
    for(let i=0;i<data.length;i++){
     seed=(seed*1664525+1013904223)>>>0;
     data[i]=(seed/4294967296)*2-1;
    }
    mix();
   }
   resume();
   return ac;
  } catch {return null}
 }
 function mix(){if(!ac)return;master.gain.setTargetAtTime(muted?0:volume,ac.currentTime,.04);musicGain.gain.setTargetAtTime(musicVol,ac.currentTime,.04);fxGain.gain.setTargetAtTime(fxVol,ac.currentTime,.04)}
 function voice(hz,at,dur,amp,type='triangle',dest=musicGain,to=null){if(!ac||ac.state!=='running'||muted||amp<=0||(dest===fxGain&&fxVol===0)||(dest===musicGain&&musicVol===0))return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(Math.max(20,hz),at);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),at+dur*.8);g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(amp,at+Math.min(.015,dur*.2));g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(g);g.connect(dest);o.start(at);o.stop(at+dur+.015);const voices=dest===musicGain?active:effects;voices.set(o,g.gain);o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect();}}
 function hiss(at,dur,amp,cut=1600,dest=fxGain,high=false){if(!ac||ac.state!=='running'||muted||(dest===fxGain&&fxVol===0)||(dest===musicGain&&musicVol===0))return;const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noise;f.type=high?'highpass':'lowpass';f.frequency.value=cut;g.gain.setValueAtTime(amp,at);g.gain.exponentialRampToValueAtTime(.0001,at+dur);n.connect(f);f.connect(g);g.connect(dest);n.start(at);n.stop(at+dur);const voices=dest===musicGain?active:effects;voices.set(n,g.gain);n.onended=()=>{voices.delete(n);n.disconnect();f.disconnect();g.disconnect();}}
 function stopVoices(voices,fade=false){
  for(const [node,gain] of voices){
   try {
    if(fade&&gain.cancelAndHoldAtTime){
     const now=ac.currentTime;
     gain.cancelAndHoldAtTime(now);
     gain.setTargetAtTime(.0001,now,.035);
     node.stop(now+.13);
    } else node.stop();
   } catch {}
  }
  if(!fade) voices.clear();
 }
 function stopScore(remember=false,fade=false){
  if(remember&&track){
   const beatStep=30/(SCORE[track]||SCORE.house).bpm;
   heldScore={name:track,step:Math.max(0,step-Number(next-beatStep>ac.currentTime))};
  } else if(!remember) heldScore=undefined;
  stopVoices(active,fade);
  next=0;track='';step=0;
 }
 function quiet(){pendingCue=null;stopScore(true);stopVoices(effects)}
 function flushCue(){
  if(ac?.state!=='running'||!pendingCue) return;
  const play=pendingCue;
  pendingCue=null;
  play();
 }
 function cue(play){
  if(!ac) return;
  pendingCue=play;
  flushCue();
 }
 function resume(){
  if (!ac) return Promise.resolve(false);
  if (ac.state==='running') return Promise.resolve(true);
  // Issue a fresh resume call inside each trusted gesture. Safari can leave
  // an earlier untrusted call pending until a new activation is delivered.
  unlock=ac.resume().then(()=>ac.state==='running',()=>false);
  return unlock;
 }
 function ready(){
  if (!ac) return Promise.resolve(false);
  if (ac.state==='running') return Promise.resolve(true);
  return new Promise(resolve=>{
   const timeout=setTimeout(()=>resolve(false),550);
   (unlock||resume()).then(value=>{clearTimeout(timeout);resolve(value);});
  });
 }
 // Original resonant dog calls. The irregular pulse, filtered breath and
 // two short formant envelopes give each sample a voiced attack and soft tail.
 const barkBuffers=new Map();
 let barkTake=0;
 function dogBark(at,dest,weight=1,style='normal'){
  if(!ac||ac.state!=='running'||muted||(dest===fxGain?fxVol===0:musicVol===0)) return;
  const variant=barkTake++%3,key=style+variant;
  let buffer=barkBuffers.get(key);
  if(!buffer){
   const rate=22050,length=style==='excited'?.31:.215;
   buffer=ac.createBuffer(1,Math.ceil(rate*length),rate);
   const data=buffer.getChannelData(0), breath=noise.getChannelData(0);
   const start={normal:388,interact:352,excited:455,story:413}[style];
   let phase=0,rough=0;
   for(let i=0;i<data.length;i++){
    const time=i/rate,s=style==='excited'&&time>.16?time-.16:time;
    const amp=(1-Math.exp(-s*235))*Math.exp(-s*(style==='interact'?24:17));
    const pitch=(start+variant*17)*(1-.39*Math.min(1,s*7));
    phase+=pitch/rate*Math.PI*2;
    rough=rough*.74+breath[(i+variant*2271)%breath.length]*.26;
    const voice=Math.sin(phase+Math.sin(phase*2)*.75+rough*2.3);
    const bright=Math.sin(phase*3.01+rough*4)*.21+Math.sin(phase*5.03)*.11;
    data[i]=amp*(voice*.45+bright+rough*.67)*Math.min(1,(length-time)*110);
   }
   barkBuffers.set(key,buffer);
  }
  const node=ac.createBufferSource(),gain=ac.createGain();
  node.buffer=buffer;gain.gain.value=.33*weight;
  node.connect(gain);gain.connect(dest);
  const playing=dest===musicGain?active:effects;
  playing.set(node,gain.gain);
  node.onended=()=>{playing.delete(node);node.disconnect();gain.disconnect();};
  node.start(at);
 }
 function toySqueak(at,dest,weight=1){
  voice(840,at,.097,.081*weight,'triangle',dest,1390);
  voice(1710,at+.015,.068,.027*weight,'sine',dest,1290);
  voice(1350,at+.083,.079,.049*weight,'triangle',dest,740);
  hiss(at,.045,.020*weight,2480,dest);
 }
 function trophy(tier,celebrate=false){
  if(!ac||ac.state!=='running'||muted||fxVol===0) return;
  const cue={bronze:[0,7,12],silver:[0,4,7,12],gold:[0,7,12,16,19],
   platinum:celebrate?[0,7,12,7,4,7,12,16,12]:[0,7,12,7,4,12]}[tier];
  if(!cue) return;
  const interval=celebrate?.13:tier==='bronze'?.082:.095;
  const at=ac.currentTime+.013;
  cue.forEach((step,index)=>{
   voice(freq(60+step),at+index*interval,.19,.048,'triangle',fxGain);
   if(tier!=='bronze') voice(freq(72+step),at+.018+index*interval,.13,.018,'sine',fxGain);
  });
  if(tier==='gold'||tier==='platinum') voice(freq(48),at,.31,.026,'sine',fxGain);
  if(tier==='platinum') toySqueak(at+cue.length*interval,fxGain,.7);
 }
 const rhythmicTracks=new Set(['bike','studio','gym','stage','boss','park']);
 const remixTracks=new Set(['studio','stage','boss']);
 function tick(name,enabled=true){
  if(!ac||ac.state!=='running'||muted) return;
  if(!enabled){if(track) stopScore(true);return;}
  const score=SCORE[name]||SCORE.house, now=ac.currentTime;
  if(name!==track){
   if(track) stopScore(false,true);
   track=name;
   step=heldScore?.name===name?heldScore.step:0;
   heldScore=undefined;
   next=now+.03;
  }
  if(next<now-.15) next=now+.02;
  const beat=60/score.bpm;
  while(next<now+.13){
   const k=step%64, bar=Math.floor(k/8), pos=k%8;
   const root=score.key+score.chords[bar];
   const third=score.mode==='minor'?3:4;
   const melody=score.key+score.melody[bar*4+Math.floor(pos/2)];
   const sound=score.sound==='chip'?'square':score.sound==='synth'?'sawtooth':'triangle';
   const lead=score.sound==='synth'||score.sound==='chip'?.042:.065;
   if(pos%2===0){
    voice(freq(melody),next,beat*.8,lead,sound);
    if(score.sound==='bell'||score.sound==='piano'){
     voice(freq(melody+12),next,beat*.32,lead*.18,'sine');
     voice(freq(melody+7),next,beat*.55,lead*.10,'sine');
    }
   }
   if(name!=='studio'||layers>=1){
    if(pos===0||pos===4){
     voice(freq(root-24+(pos===4?7:0)),next,beat*1.6,.082,'triangle');
     if(pos===0) for(const d of [0,third,7]) voice(freq(root-12+d),next,beat*3.65,.026,'sine');
    }
    if(rhythmicTracks.has(name)){
     if(pos===0||pos===4) voice(100,next,.12,.07,'sine',musicGain,43);
     if(pos===2||pos===6) hiss(next,.075,.038,2200,musicGain,true);
     hiss(next,.035,.015,6000,musicGain,true);
    }
   }
   if((name!=='studio'||layers>=2)&&pos%2===1) voice(freq(root-12+[0,third,7,third][(pos-1)/2]),next,beat*.4,.029,'triangle');
   if(remixTracks.has(name)){
    const samples=name==='studio'?layers:3;
    // The captured bark and toy become percussion at the booth, then recur
    // in George’s routine and the King’s score at their own tempos.
    if(samples>=2&&bar%2===0&&pos===2) dogBark(next,musicGain,.24);
    if(samples>=3){
     if(bar%2===0) voice(freq(score.key+sharedMotif[pos]+12),next,beat*.21,.035,'triangle');
     if(bar%4===1&&pos===6) toySqueak(next,musicGain,.28);
    }
   }
   if((name==='beach'||name==='ending')&&pos===0&&bar%2===0){
    hiss(next,beat*.9,.014,630,musicGain);
    hiss(next+beat*.36,beat*.65,.010,1510,musicGain);
   }
   step++;
   next+=beat/2;
  }
 }
 function effect(kind){if(!ac||muted)return;let at=ac.currentTime+.006;const v=(hz,dur,amp=.10,type='triangle',to=null,offset=0)=>voice(hz,at+offset,dur,amp,type,fxGain,to);if(kind==='step-soft'){hiss(at,.035,.011,560);v(92,.021,.009,'sine',66)}
 else if(kind==='step-grit'){hiss(at,.045,.019,1060);v(127,.021,.007,'sine',82)}
 else if(kind==='growl'){v(107,.27,.055,'triangle',52);hiss(at,.20,.022,470)}
 else if(kind==='iron-start'){v(400,.11,.032,'triangle',500,.035)}
 else if(kind==='keys'){v(1760,.065,.034,'triangle',1110);v(2380,.09,.028,'sine',1560,.025);v(1390,.07,.027,'triangle',930,.059)}
 else if(kind==='latch'){v(450,.055,.05,'triangle',290);hiss(at+.018,.07,.046,1890);v(174,.10,.04,'sine',117,.052)}
 else if(kind==='cloth'||kind==='feather'){hiss(at,.09,.028,kind==='cloth'?660:1620);v(164,.04,.018,'sine',98)}
 else if(kind==='brick'){v(640,.047,.052,'triangle',510);v(263,.082,.033,'triangle',136,.021)}
 else if(kind==='cardboard'){hiss(at,.14,.084,1540);v(108,.13,.045,'triangle',59)}
 else if(kind==='bass'){v(115,.18,.085,'sine',51);hiss(at,.042,.031,1240)}
 else if(kind==='gull'){
  v(780,.12,.030,'triangle',530);
  v(1070,.10,.015,'sine',690,.025);
  v(760,.12,.025,'triangle',385,.15);
  hiss(at,.19,.017,2500);
 }
 else if(kind==='switch'){v(380,.08,.055,'triangle',520);v(720,.14,.046,'sine',820,.055)}
 else if(kind==='bark-interact'||kind==='bark-excited'||kind==='bark-story') dogBark(at,fxGain,1,kind.slice(5));
 else if(kind==='record-ready'){v(620,.07,.045,'triangle');v(824,.09,.035,'sine',null,.09)}
 else if(kind==='vocal-playback'){
  v(109,.21,.046,'triangle');dogBark(at+.16,fxGain,.65,'story');v(220,.17,.039,'triangle',156,.25);
 }
 else if(kind==='wing-gust'){
  hiss(at,.32,.047,1030);
  hiss(at+.11,.38,.035,680);
  v(117,.26,.030,'sine',58);
 }
 else if(kind==='king-hit'){
  v(208,.14,.053,'triangle',116);
  v(315,.12,.028,'triangle',193,.028);
  hiss(at,.14,.041,2200);
  v(544,.18,.023,'sine',440,.086);
 }
 else if(kind==='sniff'){
  hiss(at,.07,.035,1100);
  hiss(at+.092,.074,.041,1350);
 }
 else if(kind==='cash'){v(1100,.035,.07,'triangle');v(1550,.09,.06,'sine',null,.035)}else if(kind==='mechanical'){hiss(at,.08,.08,2200);v(500,.05,.045,'square',350,.04)}else if(kind==='engine'){v(67,.62,.045,'sawtooth',132);v(134,.47,.026,'triangle',264,.035);hiss(at+.08,.38,.035,520)}else if(kind==='remix'){[104,146,196,156].forEach((n,i)=>v(n,.15,.068,'triangle',n*.82,i*.105));dogBark(at+.1,fxGain,.55);toySqueak(at+.33,fxGain,.62)}else if(kind==='fanfare'){[392,523,659,784].forEach((n,i)=>v(n,.25,.075,'triangle',null,i*.1))}else if(kind==='jump'){v(260,.15,.12,'triangle',640);v(440,.08,.025,'sine',720,.05)}else if(kind==='bark'){dogBark(at,fxGain)}else if(kind==='treat'){v(784,.09,.095,'sine');v(1175,.14,.08,'triangle',null,.055)}else if(kind==='hurt'){v(290,.19,.09,'triangle',90);hiss(at,.13,.06,600)}else if(kind==='gate'){[523,659,784,1047].forEach((n,i)=>v(n,.25,.075,'triangle',null,i*.105))}else if(kind==='dash'){hiss(at,.25,.13,850);v(150,.23,.07,'triangle',680)}else if(kind==='break'){hiss(at,.18,.16,2500);v(180,.12,.09,'triangle',80)}else if(kind==='click'){v(400,.06,.025,'triangle',500)}else if(kind==='goal'){[392,523,659,784,1047].forEach((n,i)=>v(n,.25,.08,'triangle',null,i*.10));hiss(at+.45,.55,.07,1300)}else if(kind==='boss'){v(82,.5,.11,'sawtooth',45);hiss(at,.22,.08,700)}else if(kind==='squeak'){toySqueak(at,fxGain)}else if(kind==='bounce'){v(240,.20,.075,'sine',520)}else if(kind==='splash'){hiss(at,.20,.08,2000);v(280,.08,.035,'sine',120)}else if(kind==='crowd'){hiss(at,.75,.12,1450);hiss(at+.18,.5,.08,3000)}else if(kind==='land'){v(105,.06,.025,'sine',50)}else if(kind==='checkpoint'){v(523,.15,.05);v(784,.22,.05,'triangle',null,.10)}
 else if(kind==='title'){[261.63,392,523.25,659.25].forEach((hz,i)=>v(hz,.18+i*.016,.055,'triangle',null,i*.065));v(98,.35,.05,'sine',62);hiss(at,.09,.034,760)}
 }
 return {init,tick,effect,trophy,keyboard(hz){
  if(!ac) return;
  const start=ac.currentTime+.006;
  voice(hz,start,.21,.073,'triangle',fxGain);
  voice(hz*2,start,.083,.021,'sine',fxGain);
 },stopScore,quiet,resume,ready,cue,setLayers(n){layers=n},setMuted(v){muted=v;mix();if(v)quiet()},setVolume(v){volume=v;mix()},setMusic(v){musicVol=v;mix()},setFX(v){fxVol=v;mix()},note(h,d=.1,a=.05){if(ac)voice(h,ac.currentTime+.005,d,a,'triangle',fxGain)},status(){return ac?{state:ac.state,track,step,muted}:null}};
})();
