/* Authored backdrops on top of the existing walkable world. */
const COAST_START=1950, DRIVE_START=1770, BEACH_ARENA=2275;
const SCENE_SECTIONS={
 house:[[0,'house44',210,'house'],[735,'house44_hallway',393,'house'],[1735,'house44_garden',383,'park']],
 lounge:[[0,'flat',207,'lounge'],[DRIVE_START,'flat_driveway',391,'bike']],
 bike:[[0,'stunt_course',222,'bike'],[1070,'josh_stunt_course',381,'bike']],
 studio:[[0,'studio',205,'studio'],[950,'brendan_recording_booth',380,'studio']],
 brick:[[0,'brick_workshop',209,'brick'],[1040,'dave_workbench',391,'brick']],
 gym:[[0,'gym',213,'gym']],
 stage:[[0,'theatre',202,'stage']],
 teen:[[0,'bedroom',206,'teen']],
 park:[[0,'park',215,'park']],
 beach:[[0,'bob_storage',208,'beach'],[COAST_START,'coastal_promenade',361,'coast'],
        [BEACH_ARENA,'beach_arena',374,'coast']]
};
const FLOOR_STYLE={
 house:['#a37b54','wood'],lounge:['#777381','carpet'],bike:['#55515b','tarmac'],
 studio:['#685168','studio'],brick:['#99734f','wood'],gym:['#565768','rubber'],
 stage:['#ad7953','stage'],teen:['#7e697e','carpet'],park:['#829158','grass'],
 beach:['#a17c5f','wood'],coast:['#c39a72','sand']
};
const floorTiles=new Map();

let renderScaleX=1,renderScaleY=1;
function resizeSurface() {
 const cssWidth=c.getBoundingClientRect().width;
 if(!cssWidth) return;
 const width=clamp(Math.round(cssWidth*(devicePixelRatio||1)),240,W*3);
 const height=Math.round(width*H/W);
 if(c.width===width&&c.height===height) return;
 c.width=width;c.height=height;
 renderScaleX=width/W;renderScaleY=height/H;
 ctx.setTransform(renderScaleX,0,0,renderScaleY,0,0);
 ctx.imageSmoothingEnabled=false;
}
function paintPixels(image,x,y,w,h,flip=false) {
 const left=Math.round(x*renderScaleX)/renderScaleX;
 const top=Math.round(y*renderScaleY)/renderScaleY;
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
function paintFloor(theme) {
 const [floor,material]=FLOOR_STYLE[theme];
 const {canvas,g}=makePaper(512,H-FLOOR);
 const height=canvas.height;
 area(g,floor,0,0,512,height);
 const tone=g.createLinearGradient(0,0,0,height);
 tone.addColorStop(0,'#f9cd8c29');tone.addColorStop(.23,'#fdf5eb08');tone.addColorStop(1,'#241c3569');
 area(g,tone,0,0,512,height);
 speckle(g,0,0,512,height,theme==='lounge'||theme==='teen'?1750:1100,123+
   theme.charCodeAt(0),['#ffdeb01d','#291d371f','#ffe3b42d','#522f3a28']);
 if(['wood','stage','studio','rubber'].includes(material)){
  let row=0;
  for(let y=9;y<height;y+=8+row*2){
   area(g,'#36273561',0,y,512,1);
   area(g,'#f8c7974d',0,y+1,512,1);
   for(let x=(row%3)*24;x<512;x+=64){
    area(g,'#34233154',x,y+1,1,9+row*2);
    area(g,'#f4bd8429',x+3,y+5,16,1);
   }
   row++;
  }
 }
 if(material==='tarmac'){
  for(let x=0;x<512;x+=64) area(g,'#e6c5a4a0',x,20,39,2);
 }
 if(material==='grass'){
  for(let x=0;x<512;x+=8){
   const y=(x*31)%39;
   area(g,'#536442',x,y,3,2);area(g,'#a7ab60',x+2,y+3,3,2);
  }
 }
 area(g,'#33283150',0,0,512,1);
 area(g,'#fbd49c77',0,1,512,1);
 return canvas;
}
// The source floor is aligned to the engine floor with a uniform scale.
// The camera pans only within the source plate. Art never wraps or mirrors.
function scenePlate(name,floor,progress=.5,ground=FLOOR) {
 const art=imgs['plate_'+name];
 if(!art?.naturalWidth) return;
 const scale=Math.max(W/art.naturalWidth,ground/floor);
 const width=art.naturalWidth*scale;
 ctx.drawImage(art,Math.round((W-width)*progress),Math.round(ground-floor*scale),
               width,art.naturalHeight*scale);
}

function drawSceneSection(sections,index) {
 const [start,name,floor,material]=sections[index];
 const end=sections[index+1]?.[0]??world.length;
 const progress=clamp((renderX-start)/Math.max(1,end-start),0,1);
 if(!floorTiles.has(material)) floorTiles.set(material,paintFloor(material));
 const tile=floorTiles.get(material);
 ctx.fillStyle='#382d3c';
 ctx.fillRect(0,0,W,H);
 const offset=Math.round(renderCam)%tile.width;
 for(let x=-offset;x<W;x+=tile.width) ctx.drawImage(tile,x,FLOOR);
 scenePlate(name,floor,progress);
}

function scenery() {
 const sections=SCENE_SECTIONS[world.theme];
 const transition=38;
 let index=0;
 while(sections[index+1]&&renderX>=sections[index+1][0]+transition) index++;
 drawSceneSection(sections,index);
 const next=sections[index+1]?.[0];
 if(next!==undefined&&renderX>next-transition) {
  // Cut through a short threshold fade without moving the player or collisions.
  const amount=(renderX-next+transition)/(2*transition);
  ctx.save();
  ctx.fillStyle='#382d3c';
  ctx.globalAlpha=.48*(1-Math.abs(1-2*amount));
  if(amount>=.5){
   ctx.globalAlpha=1;
   drawSceneSection(sections,index+1);
   ctx.globalAlpha=.96*(1-amount);
  }
  ctx.fillRect(0,0,W,H);
  ctx.restore();
 }
}
