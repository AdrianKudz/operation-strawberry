/* Profile presentation. Unlocks are saved independently of these views. */
let trophyFilter='all',selectedTrophy=null,showTrophySpoilers=false;
let trophyReturnFocus=null,platinumReturnFocus=null,activeTrophyToast=null;

function trophyText(tag,text,className=''){
 const node=document.createElement(tag);
 node.textContent=text;
 if(className) node.className=className;
 return node;
}

function updateTrophyIndicators(){
 const unlocked=Object.keys(trophyProfile.earned).length;
 $('trophyMenuCount').textContent=`${unlocked}/${TROPHY_CATALOGUE.length}`;
 $('trophyResultsCount').textContent=`${unlocked} of ${TROPHY_CATALOGUE.length} trophies earned`;
 for(const element of document.querySelectorAll('[data-platinum]')) element.hidden=!Object.hasOwn(trophyProfile.earned,PLATINUM_ID);
 $('trophyStorageStatus').hidden=trophyStorageAvailable;
 $('storageStatus').hidden=memorySave===null&&trophyStorageAvailable;
 if($('trophyCabinet').open) renderTrophyCabinet();
}

function trophyAwarded(entry){return Object.hasOwn(trophyProfile.earned,entry.id);}

function trophyImage(entry){
 const img=document.createElement('img');
 img.alt='';
 img.draggable=false;
 img.src=ART[entry?.icon??'trophy_sealed'];
 return img;
}

function trophyProgressLabel(entry){
 if(entry.id==='every-last-crumb') return trophyAwarded(entry)?'Earned':`${treatIds.size}/${TREAT_IDS.size} this adventure`;
 if(!entry.progress) return trophyAwarded(entry)?'Earned':'Locked';
 return `${trophyProgress(entry)}/${entry.max} · ${trophyAwarded(entry)?'Earned':'In progress'}`;
}

function showTrophyDetail(entry){
 selectedTrophy=entry?.id??null;
 const detail=$('trophyDetail');
 detail.hidden=!entry;
 $('trophyCabinet').toggleAttribute('data-detail-open',!!entry);
 for(const item of $('trophyGrid').querySelectorAll('button')) item.setAttribute('aria-pressed',String(item.dataset.trophy===selectedTrophy));
 if(!entry) return;
 const concealed=trophyMask(entry)&&!showTrophySpoilers;
 const unlocked=trophyAwarded(entry);
 detail.dataset.tier=concealed?'sealed':entry.tier;
 $('trophyDetailArt').replaceChildren(trophyImage(concealed?null:entry));
 $('trophyDetailTitle').textContent=concealed?'Hidden trophy':entry.title;
 $('trophyDetailTier').textContent=entry.tier;
 $('trophyDetailDescription').textContent=concealed?'Its requirement is a story spoiler. Use Reveal hidden trophies to see it.':entry.description;
 $('trophyDetailProgress').textContent=concealed?'Locked':trophyProgressLabel(entry);
 $('trophyDetailDate').hidden=!unlocked;
 if(unlocked){
  const date=trophyProfile.earned[entry.id];
  $('trophyDetailDate').textContent=date?`Earned ${new Date(date).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})}`:'Earned in a previous adventure';
 }
}

function renderTrophyCabinet(){
 const grid=$('trophyGrid');
 const oldScroll=grid.scrollTop;
 const earned=TROPHY_CATALOGUE.filter(trophyAwarded);
 const percent=Math.round(earned.length/TROPHY_CATALOGUE.length*100);
 $('trophySummary').textContent=`${earned.length} / ${TROPHY_CATALOGUE.length} earned · ${percent}%`;
 $('trophyMeter').value=earned.length;
 for(const tier of TROPHY_TIERS) $(`trophyCount-${tier}`).textContent=earned.filter(entry=>entry.tier===tier).length;
 for(const button of $('trophyFilters').querySelectorAll('button')) button.setAttribute('aria-pressed',String(button.dataset.filter===trophyFilter));
 $('trophySpoilers').checked=showTrophySpoilers;
 const entries=TROPHY_CATALOGUE.filter(entry=>trophyFilter==='all'||trophyAwarded(entry)===(trophyFilter==='earned'));
 grid.replaceChildren();
 if(!entries.length) grid.append(trophyText('p',trophyFilter==='earned'?'Your first trophy is waiting in the adventure.':'Every trophy in the cabinet has been earned.','trophy-empty'));
 for(const entry of entries){
  const concealed=trophyMask(entry)&&!showTrophySpoilers;
  const item=document.createElement('button'),copy=document.createElement('span');
  item.type='button';item.className='trophy-entry';item.dataset.trophy=entry.id;
  item.dataset.tier=concealed?'sealed':entry.tier;
  item.toggleAttribute('data-earned',trophyAwarded(entry));
  copy.append(trophyText('strong',concealed?'Hidden trophy':entry.title),trophyText('small',`${entry.tier} · ${concealed?'Locked':trophyProgressLabel(entry)}`));
  item.append(trophyImage(concealed?null:entry),copy);
  item.onclick=()=>{
   showTrophyDetail(entry);
   $('trophyDetailTitle').focus({preventScroll:true});
  };
  grid.append(item);
 }
 showTrophyDetail(entries.find(entry=>entry.id===selectedTrophy));
 grid.scrollTop=oldScroll;
}

function openTrophyCabinet(event){
 trophyReturnFocus=event.currentTarget;
 clearInput();
 trophyFilter='all';selectedTrophy=null;
 $('trophyCabinet').showModal();
 $('trophyGrid').scrollTop=0;
 renderTrophyCabinet();
 $('closeTrophies').focus({preventScroll:true});
}

function showPlatinumCelebration(event){
 if(!Object.hasOwn(trophyProfile.earned,PLATINUM_ID)) return;
 platinumReturnFocus=event.currentTarget;
 $('platinumModal').showModal();
 $('platinumClose').focus({preventScroll:true});
 AUDIO.trophy('platinum',true);
}

function bindTrophyPresentation(){
 for(const trigger of document.querySelectorAll('[data-open-trophies]')) trigger.onclick=openTrophyCabinet;
 for(const trigger of document.querySelectorAll('[data-platinum]')) trigger.onclick=showPlatinumCelebration;
 $('closeTrophies').onclick=()=>$('trophyCabinet').close();
 $('trophyCabinet').addEventListener('close',()=>trophyReturnFocus?.focus({preventScroll:true}));
 $('platinumClose').onclick=()=>$('platinumModal').close();
 $('platinumModal').addEventListener('close',()=>platinumReturnFocus?.focus({preventScroll:true}));
 $('closeTrophyDetail').onclick=()=>{
  const item=$('trophyGrid').querySelector(`[data-trophy="${selectedTrophy}"]`);
  showTrophyDetail(null);
  (item??$('closeTrophies')).focus({preventScroll:true});
 };
 $('trophyFilters').addEventListener('click',event=>{
  const filter=event.target.closest('button[data-filter]')?.dataset.filter;
  if(!filter) return;
  trophyFilter=filter;selectedTrophy=null;$('trophyGrid').scrollTop=0;
  renderTrophyCabinet();
 });
 $('trophySpoilers').onchange=event=>{showTrophySpoilers=event.target.checked;renderTrophyCabinet();};
 window.addEventListener('storage',event=>{
  if(event.key!==TROPHY_STORAGE||!$('trophyMenuCount')) return;
  mergeTrophyProfile(trophyProfile,readLocal(TROPHY_STORAGE));
  reconcileTrophies(trophyProfile);
  updateTrophyIndicators();
 });
}

function trophyToastAllowed(){
 if(document.hidden||paused||dialog||creditsVisible||document.querySelector('dialog[open]')) return false;
 if(state!=='play') return state==='menu'||state==='end';
 return !world.cardio&&(!dance||dance.done)&&world.boardAt===undefined&&
  (!boss?.introduced||boss.toyTaken&&(boss.caughtAt===undefined||levelTime-boss.caughtAt>1.8));
}

function tickTrophyToast(dt){
 if(!activeTrophyToast&&!trophyQueue.length) return;
 const card=$('trophyToast');
 if(!trophyToastAllowed()) {if(!card.hidden) card.hidden=true;return;}
 if(!activeTrophyToast){
  const next=trophyQueue.shift();
  if(!next) return;
  const entry=TROPHY_INDEX.get(next);
  activeTrophyToast={remaining:({bronze:4.55,silver:4.7,gold:5.25,platinum:6.1})[entry.tier]};
  $('trophyToastArt').src=ART[entry.icon];
  $('trophyToastName').textContent=entry.title;
  $('trophyToastDescription').textContent=entry.description;
  $('trophyToastTier').textContent=entry.tier;
  card.dataset.tier=entry.tier;
  AUDIO.trophy(entry.tier);
 }
 activeTrophyToast.remaining-=dt;
 if(card.hidden) card.hidden=false;
 card.toggleAttribute('data-leaving',activeTrophyToast.remaining<.26);
 if(activeTrophyToast.remaining<=0){card.hidden=true;activeTrophyToast=null;}
}
