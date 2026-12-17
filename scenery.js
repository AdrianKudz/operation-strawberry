/* Authored backdrops on top of the existing walkable world. */
const COAST_START=1950, DRIVE_START=1770, BEACH_ARENA=2275;
const SCENE_SECTIONS={
 house:[[0,'house44',210,'house'],[735,'house44_hallway',393,'house'],[1735,'house44_garden',383,'park']],
 lounge:[[0,'flat',207,'lounge'],[DRIVE_START,'flat_driveway',391,'drive']],
 bike:[[0,'stunt_course',222,'bike'],[1070,'josh_stunt_course',381,'bike']],
 studio:[[0,'studio',205,'studio'],[950,'brendan_recording_booth',380,'studio']],
 brick:[[0,'brick_workshop',209,'brick'],[1040,'dave_workbench',391,'brick']],
 gym:[[0,'gym',213,'gym']],
 stage:[[0,'theatre',202,'stage']],
 teen:[[0,'bedroom',206,'teen']],
 park:[[0,'park',215,'park']],
 beach:[[0,'bob_storage',208,'beach'],[COAST_START,'coastal_promenade',361,'coast'],
        [BEACH_ARENA,'beach_arena',374,'sand']]
};
const FLOOR_STYLE={
 house:['#aa8059','wood'],lounge:['#8b7780','carpet'],bike:['#666169','tarmac'],
 drive:['#90817c','paving'],studio:['#765865','wood'],brick:['#a77851','wood'],
 gym:['#64606c','rubber'],stage:['#b88155','wood'],teen:['#867085','carpet'],
 park:['#929658','grass'],beach:['#a17c5f','wood'],coast:['#a38572','paving'],
 sand:['#cf9f6c','sand']
};
const GROUND_DEPTH=7;
const floorTiles=new Map();
// The horizontal coordinates refer to windows and fixtures in each plate.
const SCENE_LIGHTS={
 house44:[[.255,.39,-32,37,'#f8ca7635']],
 house44_hallway:[[.80,.43,-22,23,'#f9d6a32c']],
 flat:[[.88,.39,-55,58,'#fbd59743']],
 gym:[[.79,.34,-44,56,'#cfe6bb30']],
 bedroom:[[.72,.37,-28,33,'#fbe1aa35']],
 dave_workbench:[[.24,.38,33,43,'#f9d29032']],
 brendan_recording_booth:[[.47,.24,15,35,'#c676d33f'],[.64,.24,-16,42,'#e286b035']],
 theatre:[[.38,.25,24,35,'#ed9d6e39'],[.58,.24,-10,38,'#fcd08c2b']]
};
const lightTextures=new Map();

const MAX_RENDER_SCALE=4, FALLBACK_RENDER_SCALE=2;
let renderScaleX=1,renderScaleY=1, renderScaleLimit=MAX_RENDER_SCALE;
let renderLoad=0, renderHeadroom=0,renderSurfaceDirty=false;

function requestedRenderScale(width,density){
 return clamp(Math.ceil(width*density/W),1,MAX_RENDER_SCALE);
}
function resizeSurface() {
 renderSurfaceDirty=false;
 const cssWidth=c.getBoundingClientRect().width;
 if(!cssWidth) return;
 const limit=frameRate()===30?FALLBACK_RENDER_SCALE:renderScaleLimit;
 const scale=Math.min(requestedRenderScale(cssWidth,devicePixelRatio||1),limit);
 const width=W*scale,height=H*scale;
 if(c.width===width&&c.height===height) return;
 c.width=width;c.height=height;
 renderScaleX=renderScaleY=scale;
 ctx.setTransform(scale,0,0,scale,0,0);
 ctx.imageSmoothingEnabled=false;
}
// Keep the simulation independent of expensive frames. Reduce the number of
// pixels before spending consecutive updates in the lower frame-rate mode.
function sampleRenderBudget(milliseconds){
 if(state!=='play'||paused||frameRate()===30) return;
 renderLoad=milliseconds>10?renderLoad+1:Math.max(0,renderLoad-2);
 renderHeadroom=milliseconds<5.5?renderHeadroom+1:0;
 if(renderLoad>=22&&renderScaleX>FALLBACK_RENDER_SCALE){
  renderScaleLimit=renderScaleX-1;renderLoad=renderHeadroom=0;
  renderSurfaceDirty=true;
 }else if(renderHeadroom>=480&&renderScaleLimit<MAX_RENDER_SCALE){
  renderScaleLimit++;renderHeadroom=0;
  renderSurfaceDirty=true;
 }
}
function snapRenderPixel(value,scale){
 return Math.round(value*scale)/scale;
}
function paintPixels(image,x,y,w,h,flip=false) {
 const left=snapRenderPixel(x,renderScaleX);
 const top=snapRenderPixel(y,renderScaleY);
 const width=Math.max(1,Math.round(w*renderScaleX))/renderScaleX;
 const height=Math.max(1,Math.round(h*renderScaleY))/renderScaleY;
 if(flip){
  ctx.save();
  ctx.translate(left+width,top);
  ctx.scale(-1,1);
  ctx.drawImage(image,0,0,width,height);
  ctx.restore();
 }else ctx.drawImage(image,left,top,width,height);
}
function paintArt(key,x,y,w,h,flip=false) {
 const image=imgs[key];
 if(!image?.complete||!image.naturalWidth) return false;
 paintPixels(image,x,y,w,h,flip);
 return true;
}
function proportional(key,x,y,width,{center=.5,flip=false}={}) {
 const image=imgs[key];
 if (!image?.naturalWidth) return 0;
 const height=width*image.naturalHeight/image.naturalWidth;
 paintArt(key,x-width*center,y-height,width,height,flip);
 return height;
}
function makePaper(w,h) {
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d');
 g.imageSmoothingEnabled=false;
 return {canvas,g};
}
function speckle(g,x,y,w,h,count,key,colors) {
 let seed=key;
 for(let i=0;i<count;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const px=seed%w;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  g.fillStyle=colors[(seed>>>16)%colors.length];
  g.fillRect(x+px,y+seed%h,1+(seed>>>27)%3,1);
 }
}
function area(g,color,x,y,w,h){
 g.fillStyle=color;g.fillRect(x,y,w,h);
}
const FLOOR_TILE_WIDTH=512,FLOOR_TEXTURE_SCALE=2;
function makeFloor(theme,blend) {
 const [floor,material]=FLOOR_STYLE[theme];
 const height=H-FLOOR+GROUND_DEPTH;
 const {canvas,g}=makePaper(FLOOR_TILE_WIDTH*FLOOR_TEXTURE_SCALE,height*FLOOR_TEXTURE_SCALE);
 g.scale(FLOOR_TEXTURE_SCALE,FLOOR_TEXTURE_SCALE);
 area(g,floor,0,0,512,height);
 const tone=g.createLinearGradient(0,0,0,height);
 tone.addColorStop(0,'#f9cd8c29');tone.addColorStop(.23,'#fdf5eb08');tone.addColorStop(1,'#241c3569');
 area(g,tone,0,0,512,height);
 speckle(g,0,0,512,height,theme==='lounge'||theme==='teen'?1750:1100,123+
   theme.charCodeAt(0),['#ffdeb01d','#291d371f','#ffe3b42d','#522f3a28']);
 if(['wood','paving','rubber'].includes(material)){
  let row=0;
  for(let y=3;y<height;y+=8+row*2){
   area(g,'#36273566',0,y,512,1);
   area(g,'#f8c79748',0,y+1,512,1);
   const step=material==='wood'?128:32;
   for(let x=(row%3)*8;x<512;x+=step){
    area(g,'#34233154',x,y+1,1,9+row*2);
    area(g,'#f4bd8429',x+3,y+5,16,1);
   }
   row++;
  }
 }
 if(material==='tarmac'){
  for(let x=0;x<512;x+=64) area(g,'#e6c5a488',x,14,39,2);
 }
 if(material==='grass'){
  area(g,'#73743d',0,10,512,4);
  for(let x=0;x<512;x+=8){
   const y=7+(x*31)%6;
   area(g,'#59683a',x,y,3,4);area(g,'#b6b565',x+2,y-2,3,2);
  }
  area(g,'#694c3a74',0,14,512,2);
 }else if(material==='sand'){
  speckle(g,0,4,512,19,440,987,['#976e525c','#ffe1a074','#f7c3786b']);
 }else{
  area(g,'#37293673',0,12,512,1);
  area(g,'#efc59655',0,13,512,1);
 }
 // Keep the seams at world scale and put finer grain on top at native scale.
 // Generate each material once and reuse it across frames.
 const fineColors=material==='grass'?['#d8c86a62','#48593478','#a5aa5960']:
  material==='sand'?['#fff0ba64','#9b584c58','#cfab805a']:
  material==='wood'?['#f9cb8d38','#522e4249','#d99a6834']:
  ['#e0c2af38','#2c263239','#ad8e8e46'];
 g.save();
 g.setTransform(1,0,0,1,0,0);
 speckle(g,0,7,canvas.width,canvas.height-7,2800,817+theme.charCodeAt(1),fineColors);
 g.restore();
 if(material==='wood') for(let x=11;x<512;x+=39){
  const y=7+(x*11)%24;
  area(g,'#4a313644',x,y,11+(x%12),.5);
  area(g,'#f4c39248',x+3,y+.5,7,.5);
 }
 // Keep the scenery's detailed baked surface in the foreground and blend in
 // a continuous lane at foot height. The opaque variant fills cropped plates.
 if(blend){
  const mask=g.createLinearGradient(0,0,0,25);
  mask.addColorStop(0,'#0000');mask.addColorStop(.24,'#000b');
  mask.addColorStop(.53,'#000e');mask.addColorStop(1,'#0000');
  g.globalCompositeOperation='destination-in';
  area(g,mask,0,0,512,height);
 }
 return canvas;
}
function paintFloor(theme,blend){
 const key=theme+(blend?' blend':' base');
 if(!floorTiles.has(key)) floorTiles.set(key,makeFloor(theme,blend));
 const tile=floorTiles.get(key), offset=renderCam%FLOOR_TILE_WIDTH;
 const height=tile.height/FLOOR_TEXTURE_SCALE;
 for(let x=-offset;x<W;x+=FLOOR_TILE_WIDTH) paintPixels(tile,x,FLOOR-GROUND_DEPTH,FLOOR_TILE_WIDTH,height);
}
// The source floor is aligned to the engine floor with a uniform scale.
// The camera pans only within the source plate. Art never wraps or mirrors.
function scenePlate(name,floor,progress=.5,ground=FLOOR,lights=false) {
 const art=imgs['plate_'+name];
 if(!art?.naturalWidth) return;
 const scale=Math.max(W/art.naturalWidth,ground/floor);
 const width=art.naturalWidth*scale;
 const x=clamp((W-width)*progress,W-width,0),y=ground-floor*scale;
 const height=art.naturalHeight*scale;
 // One source rectangle for the whole shot keeps the sampling grid stable
 // while the destination moves across the backing surface.
 paintPixels(art,x,y,width,height);
 if(lights) paintSceneLights(name,x,y,width,height);
 return Math.min(H,snapRenderPixel(y,renderScaleY)+snapRenderPixel(height,renderScaleY));
}

function paintSceneLights(name,plateX,plateY,width,height){
 const lights=SCENE_LIGHTS[name];
 if(!lights) return;
 for(const [at,from,slant,spread,color] of lights){
  const sourceX=plateX+at*width, sourceY=plateY+from*height;
  const left=sourceX+Math.min(0,slant)-spread;
  const beamWidth=spread*2+Math.abs(slant), beamHeight=FLOOR-sourceY;
  if(left>W||left+beamWidth<0||beamHeight<0) continue;
  const key=name+at;
  if(!lightTextures.has(key)){
   const {canvas,g}=makePaper(beamWidth*2,240);
   g.scale(2,2);
   const centre=sourceX-left;
   const fade=g.createLinearGradient(0,0,0,120);
   fade.addColorStop(0,color.slice(0,-2)+'00');
   fade.addColorStop(.29,color);
   fade.addColorStop(.84,color);
   fade.addColorStop(1,color.slice(0,-2)+'00');
   g.fillStyle=fade;
   g.beginPath();g.moveTo(centre-spread*.31,0);g.lineTo(centre+spread*.29,0);
   g.lineTo(centre+slant+spread,120);g.lineTo(centre+slant-spread,120);
   g.closePath();g.fill();
   g.globalCompositeOperation='destination-in';
   const edge=g.createLinearGradient(0,0,beamWidth,0);
   edge.addColorStop(0,'#0000');edge.addColorStop(.37,'#000');
   edge.addColorStop(.63,'#000');edge.addColorStop(1,'#0000');
   area(g,edge,0,0,beamWidth,120);
   lightTextures.set(key,canvas);
  }
  paintPixels(lightTextures.get(key),left,sourceY,beamWidth,beamHeight);
  if(!reducedMotion()) for(let i=0;i<5;i++){
   const drift=(t*(.025+i*.003)+i*.19)%1;
   const px=sourceX+drift*slant+Math.sin(t*.9+i*11)*spread*.34;
   const py=sourceY+beamHeight*(.13+drift*.74);
   rect(px,py,i%2?.75:1.25,.75,'#ffe7ae74');
  }
 }
}

function drawSceneSection(sections,index) {
 const [start,name,floor,material]=sections[index];
 const end=sections[index+1]?.[0]??world.length;
 const progress=clamp((renderX-start)/Math.max(1,end-start),0,1);
 if(!imgs['plate_'+name]?.naturalWidth) rect(0,0,W,H,'#382d3c');
 const bottom=scenePlate(name,floor,progress,FLOOR,true)??0;
 if(bottom<H){
  ctx.save();
  ctx.beginPath();ctx.rect(0,bottom,W,H-bottom);ctx.clip();
  paintFloor(material,false);
  ctx.restore();
 }
 paintFloor(material,true);
}

function scenery() {
 const sections=SCENE_SECTIONS[world.theme];
 const transition=38;
 let index=0;
 while(sections[index+1]&&renderX>=sections[index+1][0]) index++;
 drawSceneSection(sections,index);
 const distance=Math.min(index?renderX-sections[index][0]:Infinity,
                         (sections[index+1]?.[0]??Infinity)-renderX);
 if(distance<transition) {
  ctx.globalAlpha=.48*(1-distance/transition);
  rect(0,0,W,H,'#382d3c');
  ctx.globalAlpha=1;
 }
}
