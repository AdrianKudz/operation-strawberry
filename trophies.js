/* The catalogue is immutable game content. Profile records hold earned state. */
const TROPHY_CATALOGUE = [
 ['adventure-begins','The Adventure Begins','Complete the opening and take control of Jake.','bronze',1],
 ['key-investigator','Key Investigator','Find and collect Paul’s missing van keys.','bronze',1],
 ['all-aboard','All Aboard','Successfully board Paul’s Transit.','bronze',1],
 ['two-wheels-good','Two Wheels Good','Complete Josh’s motorcycle section.','bronze',3],
 ['barking-mad','Barking Mad','Record all three sounds in Brendan’s studio.','bronze',4,'recordings',3],
 ['meet-master-builder','Meet the Master Builder','Meet Ian and David in the workshop.','bronze',5],
 ['brick-by-brick','Brick by Brick','Help Ian and David complete the bridge.','bronze',5],
 ['no-pain-no-treats','No Pain, No Treats','Complete four treadmill jumps in Dev’s gym challenge.','bronze',6],
 ['paws-and-applause','Paws and Applause','Complete George’s theatre performance.','bronze',7],
 ['literally-nobody-asked','Literally Nobody Asked','Bark three times near Mali at the entrance to her room.','bronze',8],
 ['sock-thief','Sock Thief','Discover the hidden sock under Mali’s bed.','bronze',8],
 ['play-up-pompey','Play Up Pompey','Score a valid goal in the football section.','bronze',9],
 ['eagle-eyes','Eagle Eyes','Locate the Seagull King through Bob’s binoculars.','bronze',10,null,1,true],
 ['beach-day','Beach Day','Reach the playable beach finale.','bronze',10,null,1,true],
 ['financial-liability','Financial Liability','Cause at least £500 of property damage in one adventure.','silver',2],
 ['model-citizen','Model Citizen','Complete the flat section without causing additional property damage.','silver',2],
 ['born-to-be-wild','Born to Be Wild','Finish Josh’s race before Josh.','silver',3],
 ['dad-joke-survivor','Dad Joke Survivor','Hear three different optional jokes from Ian.','silver',5,'jokes',3],
 ['strictly-come-barking','Strictly Come Barking','Complete George’s dance routine without an incorrect input.','silver',7],
 ['mans-best-friend','Man’s Best Friend','Bark near Ralph after scoring and share a greeting on the path beyond the stream.','silver',9],
 ['get-off-my-strawberry','Get Off My Strawberry','Defeat the Seagull King.','gold',10,null,1,true],
 ['flawless-fur','Flawless Fur','Defeat the Seagull King without taking damage during a full boss attempt.','gold',10,null,1,true],
 ['very-good-boy','A Very Good Boy','Complete the adventure and reunite with the family.','gold',10,null,1,true],
 ['super-sniffer','Super Sniffer','Discover all ten different chapter secrets across your adventures.','gold',null,'secrets',10],
 ['every-last-crumb','Every Last Crumb','Collect every dog treat in all ten chapters during a single adventure.','gold'],
 ['operation-complete','Operation Complete','Unlock all other 25 trophies.','platinum',null,'collection',25]
].map(([id,title,description,tier,chapter,progress=null,max=1,spoiler=false])=>
 Object.freeze({id,title,description,tier,chapter,progress,max,spoiler,icon:`trophy_${id}`}));
const TROPHY_INDEX = new Map(TROPHY_CATALOGUE.map(trophy=>[trophy.id,trophy]));
const PLATINUM_ID = 'operation-complete';
const TROPHY_STORAGE = 'operation-strawberry-v3-trophies';
const TROPHY_TIERS = ['bronze','silver','gold','platinum'];
const SECRET_IDS = ['ironing','television','stunt','microphone','brick-dog','mirror','dance','sock','football','remote'];
const RECORDING_IDS = ['bass','bark','squeak'];
const IAN_JOKE_IDS = ['labra-contractor','brick-wall','pause-button','dog-building-blocks'];
const PROFILE_TOKENS = {secrets:SECRET_IDS,recordings:RECORDING_IDS,jokes:IAN_JOKE_IDS};
const LEGACY_TROPHIES = {
 'Financial Liability':'financial-liability','Model Citizen':'model-citizen',
 'Race winner':'born-to-be-wild','A Very Good Boy':'very-good-boy',
 'Literally Nobody Asked':'literally-nobody-asked','Public Enemy Number One':'get-off-my-strawberry'
};
const freshTrophyProfile=()=>({version:1,earned:{},secrets:[],recordings:[],jokes:[],kingSeen:false});
let trophyProfile=freshTrophyProfile(), trophyStorageAvailable=true;
const trophyQueue=[];

function trophyProgress(trophy,profile=trophyProfile){
 if(trophy.progress==='collection') return TROPHY_CATALOGUE.filter(entry=>entry.id!==PLATINUM_ID&&Object.hasOwn(profile.earned,entry.id)).length;
 if(trophy.progress) return Math.min(trophy.max,profile[trophy.progress].length);
 return Number(Object.hasOwn(profile.earned,trophy.id));
}

function canonicalAwardDate(value){
 if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value)) return null;
 const time=Date.parse(value);
 return Number.isFinite(time)&&new Date(time).toISOString()===value?value:null;
}

function mergeTrophyProfile(target,source){
 if(!source||source.version!==1||Array.isArray(source)) return;
 for(const [field,accepted] of Object.entries(PROFILE_TOKENS)){
  if(Array.isArray(source[field])) target[field]=accepted.filter(id=>target[field].includes(id)||source[field].includes(id));
 }
 target.kingSeen ||= source.kingSeen===true;
 for(const {id} of TROPHY_CATALOGUE){
  if(!source.earned||typeof source.earned!=='object'||Array.isArray(source.earned)||!Object.hasOwn(source.earned,id)) continue;
  const value=source.earned[id];
  if(value!==null&&canonicalAwardDate(value)===null) continue;
  if(!Object.hasOwn(target.earned,id)||value&&(!target.earned[id]||value<target.earned[id])) target.earned[id]=value;
 }
}

function mergeLegacyTrophies(profile,saved){
 if(!validSave(saved)||saved.trophyEdition===1) return;
 const earned=id=>{if(!Object.hasOwn(profile.earned,id)) profile.earned[id]=null;};
 const old=names(saved.achievements), found=names(saved.secrets);
 for(const [name,id] of Object.entries(LEGACY_TROPHIES)) if(old.has(name)) earned(id);
 if(Number.isFinite(saved.damage)&&saved.damage>=500) earned('financial-liability');
 LEVELS.forEach((chapter,i)=>{
  if(found.has(chapter.secret[2])&&!profile.secrets.includes(SECRET_IDS[i])) profile.secrets.push(SECRET_IDS[i]);
 });
 if(profile.secrets.includes('sock')) earned('sock-thief');
 if(profile.secrets.includes('dance')) earned('strictly-come-barking');
 if(profile.secrets.includes('football')) earned('play-up-pompey');
 // The older v3 snapshots only prove current chapter stops, gates and ending.
 // Later chapter numbers alone do not prove how an earlier section was played.
 if(saved.version!==1) return;
 const stops=names(saved.stops);
 if(saved.idx===0){
  if(saved.introSeen===true) earned('adventure-begins');
  if(stops.has('hall')) earned('key-investigator');
 }
 if(saved.idx===3){
  for(const [i,id] of RECORDING_IDS.entries()){
   if((stops.has(id)||saved.clues?.[i]===true)&&!profile.recordings.includes(id)) profile.recordings.push(id);
  }
 }
 if(saved.idx===4&&saved.gateDone===true&&Array.isArray(saved.clues)&&[0,1,2].every(i=>saved.clues[i]===true)) earned('brick-by-brick');
 if(saved.idx===5&&stops.has('cardio')) earned('no-pain-no-treats');
 if(saved.idx===6&&saved.gateDone===true) earned('paws-and-applause');
 if(saved.idx===8&&saved.gateDone===true) earned('play-up-pompey');
 if(saved.idx===9){
  if(saved.gateDone===true) earned('eagle-eyes');
  if(saved.gateDone===true&&saved.bossIntroduced===true){
   profile.kingSeen=true;
   earned('beach-day');
   if(saved.bossHp===0) earned('get-off-my-strawberry');
  }
  if(saved.finale===true&&saved.completed===true&&saved.toyTaken===true&&saved.bossHp===0) earned('very-good-boy');
 }
}

function reconcileTrophies(profile,when=null,unlocked=[]){
 for(const entry of TROPHY_CATALOGUE){
  if(!entry.progress) continue;
  const reached=trophyProgress(entry,profile)>=entry.max;
  if(reached&&!Object.hasOwn(profile.earned,entry.id)){
   profile.earned[entry.id]=when;
   unlocked.push(entry.id);
  }else if(!reached&&entry.id!==PLATINUM_ID) delete profile.earned[entry.id];
 }
}

function saveTrophyProfile(){
 trophyStorageAvailable=writeLocal(TROPHY_STORAGE,trophyProfile);
 updateTrophyIndicators();
}

function importTrophyHistory(saved,collection=null){
 mergeTrophyProfile(trophyProfile,readLocal(TROPHY_STORAGE));
 mergeTrophyProfile(trophyProfile,collection);
 mergeLegacyTrophies(trophyProfile,saved);
 reconcileTrophies(trophyProfile);
 saveTrophyProfile();
}

function trophyProgressChanged(change){
 mergeTrophyProfile(trophyProfile,readLocal(TROPHY_STORAGE));
 reconcileTrophies(trophyProfile);
 const date=new Date().toISOString(), unlocked=[];
 if(!change(date,unlocked)) return;
 reconcileTrophies(trophyProfile,date,unlocked);
 saveTrophyProfile();
 trophyQueue.push(...unlocked);
}

function earnTrophy(id){
 const entry=TROPHY_INDEX.get(id);
 if(!entry||entry.progress||Object.hasOwn(trophyProfile.earned,id)) return;
 trophyProgressChanged((date,unlocked)=>{
  if(Object.hasOwn(trophyProfile.earned,id)) return false;
  trophyProfile.earned[id]=date;
  unlocked.push(id);
  return true;
 });
}

function recordTrophyToken(field,id){
 if(!PROFILE_TOKENS[field]?.includes(id)||trophyProfile[field].includes(id)) return;
 trophyProgressChanged(()=>{
  if(trophyProfile[field].includes(id)) return false;
  trophyProfile[field].push(id);
  return true;
 });
}

function recordKingReveal(){
 if(trophyProfile.kingSeen) return;
 trophyProgressChanged(()=>{trophyProfile.kingSeen=true;return true;});
}

function trophyMask(entry){
 if(!entry.spoiler||Object.hasOwn(trophyProfile.earned,entry.id)) return false;
 return !trophyProfile.kingSeen||entry.id==='very-good-boy';
}
