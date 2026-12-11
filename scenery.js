/* Approved room paintings plus chapter-specific dressing and floor materials. */
const ROOM = {
 house: {wall:'#bc8a6d', trim:'#bd9380', floor:'#a37b54', material:'wood',
  panels:[[650,'window'],[1050,'panel'],[1570,'laundry'],[1970,'door']],
  props:[[540,'set_plant',38],[835,'prop_laundry',65],[1020,'prop_toolbox',52],[1250,'prop_ironing_board',108],[1700,'prop_laundry',57],[1930,'set_plant',30]]},
 lounge: {wall:'#b6a6a9', trim:'#ccb4ad', floor:'#777381', material:'carpet',
  panels:[[490,'panel'],[900,'window'],[1250,'panel'],[1530,'door']],
  props:[[500,'prop_table',106],[440,'prop_chair',49],[562,'prop_chair',48],[800,'prop_bookshelf',70],[990,'set_plant',45],[1460,'set_plant',56]]},
 bike: {wall:'#74aab0', trim:'#537c70', floor:'#55515b', material:'tarmac',
  panels:[[690,'trees'],[1200,'course'],[1660,'trees'],[2130,'course']],
  props:[[590,'set_tyres',59],[830,'set_cone',28],[1430,'set_tyres',67],[1860,'set_cone',50],[2270,'set_tyres',58]]},
 studio: {wall:'#463a53', trim:'#69526c', floor:'#685168', material:'studio',
  panels:[[522,'sound'],[782,'sound'],[1052,'sound'],[1350,'sound'],[1600,'console']],
  props:[[540,'prop_speaker',47],[724,'prop_keyboard',93],[951,'prop_speaker',62],[1120,'prop_microphone',40],[1470,'prop_stage_light',48],[1640,'prop_speaker',56]]},
 brick: {wall:'#826a79', trim:'#ad826f', floor:'#99734f', material:'wood',
  panels:[[550,'shelves'],[860,'window'],[1150,'shelves'],[1510,'panel']],
  props:[[530,'prop_bricks',92],[732,'prop_bricks',80],[1020,'prop_bookshelf',70],[1285,'prop_bricks',76],[1590,'prop_bricks',100]]},
 gym: {wall:'#5e646e', trim:'#929196', floor:'#565768', material:'rubber',
  panels:[[520,'mirror'],[910,'weights'],[1260,'mirror'],[1650,'weights']],
  props:[[530,'prop_treadmill',91],[1000,'prop_weights',91],[1270,'prop_treadmill',100],[1570,'prop_weights',82]]},
 stage: {wall:'#473045', trim:'#a76659', floor:'#ad7953', material:'stage',
  panels:[[510,'curtain'],[847,'curtain'],[1150,'sound'],[1430,'curtain']],
  props:[[492,'prop_stage_light',50],[652,'set_roadcase',68],[899,'prop_microphone',50],[1070,'prop_stage_light',66],[1350,'prop_speaker',49]]},
 teen: {wall:'#997886', trim:'#b28c9b', floor:'#7e697e', material:'carpet',
  panels:[[490,'drawers'],[840,'panel'],[1210,'door'],[1440,'panel']],
  props:[[453,'set_pillow',82],[690,'prop_laundry',65],[881,'prop_bookshelf',85],[1130,'set_plant',39],[1340,'prop_laundry',53]]},
 park: {wall:'#83b5bd', trim:'#6a8359', floor:'#829158', material:'grass',
  panels:[[530,'trees'],[1020,'pitch'],[1470,'trees'],[1720,'pitch']],
  props:[[504,'set_bench',117],[799,'set_log',62],[1190,'set_plant',43],[1550,'set_bench',115],[1780,'set_log',88]]},
 beach: {wall:'#5b4c59', trim:'#926b65', floor:'#a17c5f', material:'wood',
  panels:[[520,'shelves'],[820,'shelves'],[1140,'door'],[1435,'panel']],
  props:[[500,'set_carton',65],[645,'prop_bookshelf',82],[885,'set_roadcase',68],[1020,'set_crate',81],[1270,'prop_tv_cabinet',94]]},
 coast: {wall:'#a9697c', trim:'#da8876', floor:'#c39a72', material:'sand'}
};
const COAST_START=1950, DRIVE_START=1770;
let sceneryCache;

function resizeSurface() {
 // Keep logical coordinates unchanged. Use an integer backing scale per device
 // pixel density so drawing and sprite sampling stay aligned.
 const cssWidth=c.getBoundingClientRect().width;
 if (!cssWidth) return;
 const scale=clamp(Math.round(cssWidth*(devicePixelRatio||1)/W),1,3);
 if (c.width===W*scale) return;
 c.width=W*scale;c.height=H*scale;
 ctx.setTransform(scale,0,0,scale,0,0);
 ctx.imageSmoothingEnabled=false;
}
function paintArt(key,x,y,w,h,flip=false) {
 const image=imgs[key];
 if (!image?.complete||!image.naturalWidth) return false;
 x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
 if (flip) {
  ctx.save();
  ctx.translate(x+w,y);
  ctx.scale(-1,1);
  ctx.drawImage(image,0,0,w,h);
  ctx.restore();
 } else ctx.drawImage(image,x,y,w,h);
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
function framePiece(g,x,y,w,h,{source='scenery_house',sx=53,sy=36,sw=100,sh=127}={}) {
 area(g,'#25202e',x-5,y-5,w+10,h+15);
 area(g,'#ad7d5d',x-3,y-4,w+6,h+9);
 const image=imgs[source];
 if (image?.naturalWidth) g.drawImage(image,sx,sy,sw,sh,x,y,w,h);
 area(g,'#cc9a6a',x-8,y+h,w+16,5);
 area(g,'#59414a',x-8,y+h+5,w+16,3);
}
function windowView(g,x,y,w,h,room) {
 let config={source:'scenery_lounge',sx:393,sy:23,sw:99,sh:151};
 if(room.material==='wood') config={source:'scenery_house',sx:101,sy:23,sw:113,sh:102};
 framePiece(g,x,y,w,h,config);
}
function sceneFurniture(g,profile) {
 for(const [x,key,w] of profile.props||[]){
  const img=imgs[key];
  if (!img?.naturalWidth) continue;
  const h=Math.round(w*img.naturalHeight/img.naturalWidth);
  g.globalAlpha=.76;
  g.drawImage(img,Math.round(x-w/2),FLOOR-7-h,w,h);
  g.globalAlpha=1;
 }
}
function layering(g,x,y,w,h,alpha=.18) {
 const light=g.createRadialGradient(x+w/2,y+h*.38,5,x+w/2,y+h*.38,Math.max(w,h)*.8);
 light.addColorStop(0,'rgba(255,212,153,'+alpha+')');
 light.addColorStop(1,'rgba(255,212,153,0)');
 area(g,light,x,y,w,h);
}
function curtain(g,x,y,w,h,source) {
 const cloth=imgs[source];
 if(cloth?.naturalWidth) {
  const sx=source==='scenery_stage'?4:389;
  const sw=source==='scenery_stage'?98:43;
  const sh=source==='scenery_stage'?165:174;
  g.drawImage(cloth,sx,12,sw,sh,x,y,w,h);
 }
 area(g,'#3825325a',x,y+h-4,w,5);
}
function interiorTrim(g,room,length){
 const plain=room.material==='carpet'||room.material==='wood';
 for(let x=515;x<length;x+=330){
  layering(g,x,18,320,FLOOR-20,plain?.22:.16);
  area(g,'#4332414c',x+6,19,12,206);
  area(g,room.trim,x+5,19,3,204);
  area(g,'#fff2cc29',x+8,19,2,202);
 }
 if(plain){
  area(g,'#513b4936',514,139,length-514,71);
  area(g,room.trim,514,139,length-514,4);
  area(g,'#ffe2b743',514,140,length-514,1);
  for(let x=557;x<length;x+=77){
   area(g,'#543a4a2e',x,147,63,60);
   area(g,'#f4c4a03b',x+1,147,61,1);
   area(g,'#603f4d37',x+63,149,1,57);
  }
 } else {
  area(g,'#382a4440',514,179,length-514,29);
  area(g,'#f3b57d43',514,178,length-514,2);
 }
}
function backdropPanel(g,x,kind,room,index) {
 const y=60+index%2*12;
 if(kind==='window'){
  const width=index%2?148:125;
  windowView(g,x,y,width,111,room);
  if(room===ROOM.lounge) {
   curtain(g,x-12,y-3,25,119,'scenery_lounge');
   curtain(g,x+width-7,y-3,24,119,'scenery_lounge');
  }
  return;
 }
 if(kind==='door'){
  area(g,'#533d48',x,46,98,182);
  area(g,room.trim,x+3,46,94,177);
  area(g,'#392e38',x+12,55,74,170);
  area(g,'#58434a',x+16,59,66,162);
  area(g,'#725451',x+22,70,53,55);
  area(g,'#46333b',x+22,136,53,72);
  area(g,'#c99d60',x+68,125,12,3);
  return;
 }
 if(kind==='curtain'){
  const width=240-(index%3)*21;
  curtain(g,x,20,width,181,'scenery_stage');
  for(let i=0;i<3;i++){
   const lx=x+15+i*(width-38)/2;
   area(g,'#2d2335',lx-7,32,14,8);area(g,'#eed396',lx-5,37,10,3);
  }
  layering(g,x+14,41,width-28,158,.27);
  return;
 }
 if(kind==='mirror'){
  area(g,'#424252',x,y,210,102);
  area(g,'#b8998c',x+3,y+3,204,94);
  const shade=g.createLinearGradient(x,y,x+160,y+95);
  shade.addColorStop(0,'#899fa9');shade.addColorStop(.55,'#657787');shade.addColorStop(1,'#98a5a7');
  area(g,shade,x+7,y+7,196,85);
  for(let i=36;i<200;i+=50) area(g,'#d1cbba50',x+i,y+7,1,85);
  g.fillStyle='#ffeacb33';g.beginPath();g.moveTo(x+113,y+7);g.lineTo(x+146,y+7);
  g.lineTo(x+70,y+92);g.lineTo(x+58,y+92);g.fill();
  return;
 }
 if(kind==='shelves'||kind==='weights'){
  const w=178+index%3*25;
  area(g,'#302734',x,y,w,121);
  area(g,'#655059',x+4,y+3,w-8,113);
  const bookcase=imgs[kind==='weights'?'scenery_gym':'scenery_brick'];
  if(bookcase?.naturalWidth){
   const sx=kind==='weights'?0:60;
   g.drawImage(bookcase,sx,40,kind==='weights'?133:193,172,x+4,y+3,w-8,113);
  }
  for(let row=0;row<3;row++){
   const py=y+28+row*33;
   area(g,'#a47e66',x,py,w,6);
   area(g,'#473742',x,py+5,w,3);
   for(let n=0;n<6;n++){
    const k=(index*3+n+row)%6;
    const colors=kind==='shelves'?['#b67555','#b6585c','#6c859d','#b5996e','#73896d','#947187']
      :['#3d3946','#4e4b58','#585767','#644f67','#3b3a4a','#72666b'];
    if((n+row+index)%3===0){
     area(g,colors[k],x+10+n*23,py-16+(k%3)*4,15+k,16-(k%3)*4);
     area(g,'#eac28b66',x+13+n*23,py-11+(k%3)*3,7,2);
    }
   }
  }
  return;
 }
 if(kind==='console'){
  const studio=imgs.scenery_studio;
  if(studio?.naturalWidth){
   // The desk and its monitors are separate furnishings, grounded at the skirting.
   g.drawImage(studio,89,119,241,82,x-65,FLOOR-85,241,82);
   g.drawImage(studio,143,75,124,55,x-11,FLOOR-130,124,55);
   scenerySprite(g,'prop_speaker',x-35,FLOOR-73,32);
   scenerySprite(g,'prop_speaker',x+142,FLOOR-73,32);
  }
  return;
 }
 if(kind==='sound'){
  for(let i=0;i<6;i++){
   area(g,'#382d40',x+i*38,y,34,143);
   for(let j=0;j<8;j++) area(g,j%2?'#56435a':'#665066',x+i*38+j*4+1,y+3,2,135);
  }
  return;
 }
 if(kind==='drawers'){
  area(g,'#463342',x+6,145,175,70);
  area(g,'#997286',x+10,150,164,57);
  area(g,'#d5a7a2',x,143,187,7);
  for(let j=0;j<3;j++){
   const dy=151+j*18;
   area(g,'#bd94a0',x+15,dy,155,14);
   area(g,'#795e72',x+15,dy+13,155,1);
   for(const dx of [36,137]) {
    area(g,'#6b4e63',x+dx,dy+6,10,3);
    area(g,'#dbb4a7',x+dx+1,dy+6,8,1);
   }
  }
  scenerySprite(g,'set_plant',x+158,143,34);
  scenerySprite(g,'set_books',x+62,143,27);
  return;
 }
 if(kind==='laundry'){
  area(g,'#785441',x,y+27,205,115);
  area(g,'#ba8763',x+5,y+31,195,102);
  for(let i=0;i<3;i++){
   area(g,'#84614e',x+11+i*63,y+42,58,78);
   area(g,'#cf9b71',x+13+i*63,y+44,53,68);
   area(g,'#5a4040',x+49+i*63,y+77,13,3);
  }
  area(g,'#e1be9a',x-5,y+21,215,8);
  return;
 }
 if(room!==ROOM.lounge) framePiece(g,x,y+6,78,47,{source:'scenery_house',sx:238,sy:53,sw:86,sh:51});
}
function paintFloor(theme) {
 const room=ROOM[theme];
 const {canvas,g}=makePaper(512,H-FLOOR);
 const height=canvas.height;
 area(g,room.floor,0,0,512,height);
 const tone=g.createLinearGradient(0,0,0,height);
 tone.addColorStop(0,'#f9cd8c29');tone.addColorStop(.23,'#fdf5eb08');tone.addColorStop(1,'#241c3569');
 area(g,tone,0,0,512,height);
 speckle(g,0,0,512,height,theme==='lounge'||theme==='teen'?1750:1100,123+
   theme.charCodeAt(0),['#ffdeb01d','#291d371f','#ffe3b42d','#522f3a28']);
 if(['wood','stage','studio','rubber'].includes(room.material)){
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
 if(room.material==='tarmac'){
  for(let x=0;x<512;x+=64) area(g,'#e6c5a4a0',x,20,39,2);
 }
 if(room.material==='grass'){
  for(let x=0;x<512;x+=8){
   const y=(x*31)%39;
   area(g,'#536442',x,y,3,2);area(g,'#a7ab60',x+2,y+3,3,2);
  }
 }
 area(g,'#33283150',0,0,512,1);
 area(g,'#fbd49c77',0,1,512,1);
 return canvas;
}
function scenerySprite(g,key,x,y,w){
 const img=imgs[key];
 if(!img?.naturalWidth) return;
 const h=Math.round(w*img.naturalHeight/img.naturalWidth);
 g.drawImage(img,Math.round(x-w/2),y-h,w,h);
}
function landscape(g,width,road){
 for(let x=0;x<width;x+=140){
  const cx=x+(x*17)%126,cy=21+(x*19)%46;
  area(g,'#b9cfd1a0',cx,cy,58,4);
  area(g,'#fff6e58c',cx+9,cy-4,33,4);
  area(g,'#fbeed5a8',cx+20,cy-7,16,3);
  area(g,'#dfd9c882',cx+7,cy+4,46,2);
 }
 for(let x=20;x<width;x+=77){
  const y=193+(x*7)%12;
  g.globalAlpha=.49;
  scenerySprite(g,'set_tree_shade',x,y,84+(x*7)%54);
  g.globalAlpha=1;
 }
 area(g,'#6b885d',0,190,width,36);
 area(g,'#91a374',0,199,width,16);
 speckle(g,0,194,width,31,width*2,709,['#92a060','#677b50','#b0ab6e','#4f6c54']);
 for(let i=0,x=140;x<width;x+=148+(i++%5)*34){
  const place=206+(i*7)%12;
  scenerySprite(g,i%3?'set_tree_sun':'set_tree_shade',x,place,120+(i*47)%103);
 }
 for(let x=20;x<width;x+=52){
  area(g,road?'#5c5758':'#806448',x,191,6,24);
  area(g,road?'#b3aba0':'#c9a473',x,190,7,3);
  area(g,road?'#96958e':'#a88158',x+5,195,46,3);
  area(g,road?'#615f60':'#836953',x+5,205,46,2);
 }
 if(road){
  area(g,'#6d665b',0,217,width,9);
  area(g,'#bbb19b',0,218,width,2);
 } else {
  for(let x=15;x<width;x+=117) scenerySprite(g,'set_grasses',x,225,149);
 }
}
function drawCoast(g) {
 const start=Math.round(COAST_START*.88);
 const img=imgs.scenery_coast;
 if(img?.naturalWidth) g.drawImage(img,0,0,512,217,start,FLOOR-217,512,217);
 area(g,'#4d313e',start-12,0,17,FLOOR);
 area(g,'#c18b6e',start-9,0,5,FLOOR);
 area(g,'#3b2c3a',start-3,0,4,152);
}
function makeScenery() {
 const profile=ROOM[world.theme], coast=world.theme==='beach';
 const {canvas,g}=makePaper(world.length+W,FLOOR);
 const {material,wall,trim}=profile;
 const outdoor=['grass','tarmac'].includes(material);
 const grad=g.createLinearGradient(0,0,0,FLOOR);
 grad.addColorStop(0,outdoor?'#6ca3b5':wall);grad.addColorStop(.52,wall);
 grad.addColorStop(1,outdoor?'#8f9f7b':'#68505a');
 area(g,grad,0,0,canvas.width,FLOOR);
 speckle(g,0,0,canvas.width,FLOOR,canvas.width*4,804,['#ffebc619','#3f26381e','#09071815']);
 if(outdoor) landscape(g,canvas.width,material==='tarmac');
 else {
  area(g,'#422e3f',0,0,canvas.width,13);
  area(g,trim,0,15,canvas.width,6);
  area(g,'#3b2d3e',0,FLOOR-16,canvas.width,13);
  area(g,trim,0,FLOOR-17,canvas.width,3);
  interiorTrim(g,profile,canvas.width);
 }
 const hero=imgs['scenery_'+world.theme];
 if(hero?.naturalWidth) {
  const crop=outdoor?218:215;
  g.drawImage(hero,0,0,512,crop,0,FLOOR-crop,512,crop);
  if(outdoor){
   const img=imgs.set_tree_shade;
   if(img?.naturalWidth) scenerySprite(g,'set_tree_shade',512,211,160);
  }
 }
 if(!outdoor) profile.panels.forEach(([x,kind],index)=>backdropPanel(g,x,kind,profile,index));
 sceneFurniture(g,profile);
 if(world.theme==='lounge'){
  const edge=Math.round(DRIVE_START*.88);
  g.save();g.beginPath();g.rect(edge,0,canvas.width-edge,FLOOR);g.clip();
  const sky=g.createLinearGradient(0,0,0,FLOOR);
  sky.addColorStop(0,'#7ab3ca');sky.addColorStop(1,'#c6b589');
  area(g,sky,edge,0,canvas.width-edge,FLOOR);
  landscape(g,canvas.width,true);
  g.restore();
  area(g,'#644953',edge-8,0,9,FLOOR);
  area(g,'#e1bc9e',edge-8,0,3,FLOOR);
 }
 if(coast) drawCoast(g);
 return {theme:world.theme, canvas, floor:paintFloor(world.theme), coast:coast?paintFloor('coast'):null, drive:world.theme==='lounge'?paintFloor('bike'):null};
}
function scenery() {
 const image=imgs['scenery_'+world.theme];
 if(sceneryCache?.theme!==world.theme && image?.complete && artReady) sceneryCache=makeScenery();
 if(sceneryCache?.theme!==world.theme){
  rect(0,0,W,H,ROOM[world.theme].wall);
  return;
 }
 let sourceX=Math.round(renderCam*.88);
 // The distant pier settles as Jake reaches the beach. Foreground space
 // continues scrolling through the encounter without tiling the sunset.
 if(sceneryCache.coast) sourceX=Math.min(sourceX,Math.round(COAST_START*.88)+512-W);
 ctx.drawImage(sceneryCache.canvas,sourceX,0,W,FLOOR,0,0,W,FLOOR);
 const shift=((Math.round(renderCam)%512)+512)%512;
 for(let x=-shift;x<W;x+=512) ctx.drawImage(sceneryCache.floor,x,FLOOR);
 if(sceneryCache.coast||sceneryCache.drive) {
  const edge=Math.max(0,Math.min(W,(sceneryCache.coast?COAST_START:DRIVE_START)-Math.round(renderCam)));
  if(edge<W){
   ctx.save();ctx.beginPath();ctx.rect(edge,FLOOR,W-edge,H-FLOOR);ctx.clip();
   for(let x=-shift;x<W;x+=512) ctx.drawImage(sceneryCache.coast??sceneryCache.drive,x,FLOOR);
   ctx.restore();
  }
 }
}
