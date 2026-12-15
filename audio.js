/* Original music and synthesized sound effects. No samples or external services. */
const AUDIO=(()=>{
 let ac,master,musicGain,fxGain,output,unlock,pendingCue,track='',step=0,next=0,muted=false,volume=.7,layers=3,musicVol=.57,fxVol=.85,noise,active=new Set(),effects=new Set();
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
 function voice(hz,at,dur,amp,type='triangle',dest=musicGain,to=null){if(!ac||ac.state!=='running'||muted||amp<=0||(dest===fxGain&&fxVol===0)||(dest===musicGain&&musicVol===0))return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(Math.max(20,hz),at);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),at+dur*.8);g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(amp,at+Math.min(.015,dur*.2));g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(g);g.connect(dest);o.start(at);o.stop(at+dur+.015);const voices=dest===musicGain?active:effects;voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect();}}
 function hiss(at,dur,amp,cut=1600,dest=fxGain,high=false){if(!ac||ac.state!=='running'||muted||(dest===fxGain&&fxVol===0)||(dest===musicGain&&musicVol===0))return;const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noise;f.type=high?'highpass':'lowpass';f.frequency.value=cut;g.gain.setValueAtTime(amp,at);g.gain.exponentialRampToValueAtTime(.0001,at+dur);n.connect(f);f.connect(g);g.connect(dest);n.start(at);n.stop(at+dur);const voices=dest===musicGain?active:effects;voices.add(n);n.onended=()=>{voices.delete(n);n.disconnect();f.disconnect();g.disconnect();}}
 function stopVoices(voices){for(const n of voices){try{n.stop()}catch{}}voices.clear()}
 function stopScore(){stopVoices(active);next=0;track='';step=0}
 function quiet(){pendingCue=null;stopScore();stopVoices(effects)}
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
 function tick(name,enabled=true){if(!ac||ac.state!=='running'||muted)return;if(!enabled){if(track)stopScore();return}const s=SCORE[name]||SCORE.house,now=ac.currentTime;if(name!==track){stopScore();track=name;next=now+.03;step=0}if(next<now-.15)next=now+.02;const beat=60/s.bpm;while(next<now+.13){let k=step%64,bar=Math.floor(k/8),pos=k%8,root=s.key+s.chords[bar];let minor=s.mode==='minor'?[0,5].includes(s.chords[bar]):[2,9].includes(s.chords[bar]);let third=minor?3:4;let melody=s.key+s.melody[bar*4+Math.floor(pos/2)];let sound=s.sound==='chip'?'square':s.sound==='synth'?'sawtooth':'triangle';let lead=s.sound==='synth'||s.sound==='chip'?.042:.065;if(pos%2===0){voice(freq(melody),next,beat*.8,lead,sound);if(s.sound==='bell'||s.sound==='piano'){voice(freq(melody+12),next,beat*.32,lead*.18,'sine');voice(freq(melody+7),next,beat*.55,lead*.10,'sine')}}if((name!=='studio'||layers>=1)&&(pos===0||pos===4)){voice(freq(root-24+(pos===4?7:0)),next,beat*1.6,.082,'triangle');if(pos===0){for(const d of [0,third,7])voice(freq(root-12+d),next,beat*3.65,.026,'sine')}}if(pos%2===1&&(name!=='studio'||layers>=2))voice(freq(root-12+[0,third,7,third][(pos-1)/2]),next,beat*.4,.029,'triangle');if(['bike','studio','gym','stage','boss','park'].includes(name)&&(name!=='studio'||layers>=1)){if(pos===0||pos===4)voice(100,next,.12,.07,'sine',musicGain,43);if(pos===2||pos===6)hiss(next,.075,.038,2200,musicGain,true);hiss(next,.035,.015,6000,musicGain,true)}if(['studio','stage','boss'].includes(name)&&(name!=='studio'||layers===3)&&bar%2===0&&pos<sharedMotif.length){
   voice(freq(s.key+sharedMotif[pos]+12),next,beat*.21,.035,'triangle');
  }
  step++;next+=beat/2}}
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
 else if(kind==='cash'){v(1100,.035,.07,'triangle');v(1550,.09,.06,'sine',null,.035)}else if(kind==='mechanical'){hiss(at,.08,.08,2200);v(500,.05,.045,'square',350,.04)}else if(kind==='engine'){v(75,.75,.07,'sawtooth',180)}else if(kind==='remix'){[130,180,260,155,310].forEach((n,i)=>{v(n,.12,.075,'sawtooth',n*.7,i*.13);hiss(at+i*.13,.06,.05,1400)})}else if(kind==='fanfare'){[392,523,659,784].forEach((n,i)=>v(n,.25,.075,'triangle',null,i*.1))}else if(kind==='jump'){v(260,.15,.12,'triangle',640);v(440,.08,.025,'sine',720,.05)}else if(kind==='bark'){v(155,.13,.12,'sawtooth',95);v(315,.11,.04,'triangle',160);hiss(at,.10,.095,1450);v(180,.095,.06,'triangle',100,.13)}else if(kind==='treat'){v(784,.09,.095,'sine');v(1175,.14,.08,'triangle',null,.055)}else if(kind==='hurt'){v(290,.19,.09,'triangle',90);hiss(at,.13,.06,600)}else if(kind==='gate'){[523,659,784,1047].forEach((n,i)=>v(n,.25,.075,'triangle',null,i*.105))}else if(kind==='dash'){hiss(at,.25,.13,850);v(150,.23,.07,'triangle',680)}else if(kind==='break'){hiss(at,.18,.16,2500);v(180,.12,.09,'triangle',80)}else if(kind==='click'){v(400,.06,.025,'triangle',500)}else if(kind==='goal'){[392,523,659,784,1047].forEach((n,i)=>v(n,.25,.08,'triangle',null,i*.10));hiss(at+.45,.55,.07,1300)}else if(kind==='boss'){v(82,.5,.11,'sawtooth',45);hiss(at,.22,.08,700)}else if(kind==='squeak'){v(950,.16,.09,'triangle',1550);v(1300,.10,.05,'sine',800,.08)}else if(kind==='bounce'){v(240,.20,.075,'sine',520)}else if(kind==='splash'){hiss(at,.20,.08,2000);v(280,.08,.035,'sine',120)}else if(kind==='crowd'){hiss(at,.75,.12,1450);hiss(at+.18,.5,.08,3000)}else if(kind==='land'){v(105,.06,.025,'sine',50)}else if(kind==='checkpoint'){v(523,.15,.05);v(784,.22,.05,'triangle',null,.10)}}
 return {init,tick,effect,stopScore,quiet,resume,ready,cue,setLayers(n){layers=n},setMuted(v){muted=v;mix();if(v)quiet()},setVolume(v){volume=v;mix()},setMusic(v){musicVol=v;mix()},setFX(v){fxVol=v;mix()},note(h,d=.1,a=.05){if(ac)voice(h,ac.currentTime+.005,d,a,'triangle',fxGain)},status(){return ac?{state:ac.state,track,step,muted}:null}};
})();
