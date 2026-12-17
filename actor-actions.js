/* Body positions use the approved 128-unit pose grid. Action cels are drawn
   at 256×256 so half-unit details survive alongside the HD base art.
   Each pose is [elbowX, elbowY, wristX, wristY, propPhase]. */
const ACTOR_ACTIONS={
 Emma:{shoulder:[75,68],mask:[77,75,10,18],colors:['#2b392b','#51824c','#79a160'],prop:'can',
  frames:[[79,77,80,88,0],[84,75,86,74,0],[84,69,82,64,1],[84,66,80,60,2],[83,68,82,63,1],[83,75,85,75,0],[79,77,80,88,0]],
  ticks:[0,0,1,2,3,3,3,4,5,6,6,6]},
 Grandma:{shoulder:[75,70],mask:[77,76,9,17],colors:['#723747','#ca5378','#ea7892'],prop:'iron',
  frames:[[79,78,84,83,0],[81,79,91,83,0],[81,79,98,83,0],[80,78,92,83,0],[78,77,85,83,0]],
  ticks:[0,0,1,1,2,2,2,3,3,4,4,4]},
 Paul:{shoulder:[74,68],mask:[76,74,13,20],colors:['#26394d','#42647e','#62829a'],prop:'pocket',
  frames:[[77,78,76,88,0],[83,80,71,88,0],[83,79,71,86,0],[81,76,71,81,0],[80,75,80,74,1],[79,78,77,88,0]],
  ticks:[0,0,1,1,2,2,3,4,4,4,4,5]},
 Katie:{shoulder:[74,69],mask:[77,77,10,15],colors:['#352a25','#544035','#6f5645'],prop:'book',
  frames:[[78,79,75,78,0],[79,75,76,73,0],[78,72,73,68,1],[77,75,72,74,2],[78,79,75,78,0]],
  ticks:[0,0,0,0,1,2,2,3,4,4,4,4]},
 Sandie:{shoulder:[76,71],mask:[77,77,9,17],colors:['#9c765d','#dbc2a6','#f1dec3'],prop:null,
  frames:[[80,79,88,82,0],[85,79,96,82,0],[88,82,104,88,0],[85,82,100,93,0],[80,81,91,90,0]],
  ticks:[0,1,2,2,3,3,4,1,2,3,4,4]},
 Adrian:{shoulder:[74,65],mask:[77,73,10,15],colors:['#2c2d41','#41445a','#636980'],prop:'calculator',
  frames:[[77,77,69,82,0],[79,75,71,77,0],[78,74,71,74,1],[78,77,70,79,0]],
  ticks:[0,0,1,2,3,1,2,3,0,0]},
 George:{shoulder:[74,65],mask:[76,72,9,16],colors:['#293451','#484b70','#71739b'],prop:null,
  frames:[[80,65,87,59,0],[83,63,89,51,0],[80,60,80,48,0],[81,68,90,72,0],[78,78,82,88,0]],
  ticks:[0,1,2,2,1,0,3,4,3,0]},
 Dev:{shoulder:[78,61],mask:[80,70,16,21],colors:['#81533e','#ce9367','#efbc87'],prop:'sweet',
  frames:[[84,74,88,82,0],[87,71,80,72,0],[85,65,76,58,1],[84,64,76,57,1],[85,65,76,58,1],[87,72,83,77,0],[84,74,88,82,0],
   [91,71,89,64,2],[97,68,94,57,2],[99,65,96,52,2],[98,66,95,51,2]],
  ticks:[0,0,1,2,3,3,4,5,6,6,6,7,8,9,10,10,9,8,7,6]}
};
const actionFrames=new Map();
const ACTION_CACHE_LIMIT=32;
const ACTOR_HANDS={
 Emma:['#895a45','#e1a878','#f8cb96'], Grandma:['#9a6756','#e7a884','#ffd1af'],
 Paul:['#8c5b47','#daa17a','#f1c39b'], Katie:['#8b5948','#e7a981','#f9d1a5'],
 Sandie:['#8b5846','#e2a176','#f9c79e'], Adrian:['#794d3b','#ba805b','#dfa782'],
 George:['#8a5647','#d99d75','#f4c296'], Dev:['#8b5740','#cb8b63','#f0b78a']
};

function actionFrame(name){
 if(name==='Emma'&&(openingBeat()===1||openingBeat()===4)) return sceneTime;
 if(name==='Grandma'&&(openingBeat()>=0&&openingBeat()<5||dialog?.lines===FINALE&&dialog.i>=14)) return sceneTime*.8;
 if(name==='Paul'&&[3,12,13].includes(openingBeat())) return sceneTime;
 if(name==='Katie'&&(idx===4||idx===6)) return t*.7;
 if(name==='Sandie'&&(openingBeat()===6||dialog?.lines===FINALE&&dialog.i===8)) return sceneTime*.85;
 if(name==='Adrian'&&dialog?.lines===FINALE&&dialog.i>=10&&dialog.i<14) return sceneTime;
 if(name==='George'&&idx===6&&dance&&!dance.done) return dance.elapsed*1.18;
 if(name==='Dev'&&idx===5&&dialog?.lines===world.intro){
  return dialog.i<2 ? 1.25+Math.min(.79,sceneTime*.72) : sceneTime*.7%1.2;
 }
 return null;
}

// A stepped brush keeps sleeve and hand contours on the native pixel grid.
function pixelStroke(g,a,b,width,color){
 let [x,y]=a;
 const [endX,endY]=b,dx=Math.abs(endX-x),dy=Math.abs(endY-y);
 const sx=Math.sign(endX-x),sy=Math.sign(endY-y);
 let error=dx-dy;
 g.fillStyle=color;
 for(;;){
  g.fillRect(x-Math.floor(width/2),y-Math.floor(width/2),width,width);
  if(x===endX&&y===endY) break;
  const step=2*error;
  if(step>-dy){error-=dy;x+=sx;}
  if(step<dx){error+=dx;y+=sy;}
 }
}

function drawActionProp(g,type,x,y,phase) {
 const block=(dx,dy,w,h,color)=>{g.fillStyle=color;g.fillRect(x+dx,y+dy,w,h);};
 switch(type){
  case 'can':
   if(phase===2){
    pixelStroke(g,[x-5,y-4],[x+5,y+1],7,'#632537');
    pixelStroke(g,[x-4,y-4],[x+5,y+1],5,'#cc3745');
    pixelStroke(g,[x-3,y-5],[x+4,y-1],2,'#ef635b');
    pixelStroke(g,[x-6,y-2],[x-4,y-6],2,'#eee3d3');
    block(-2,-3,4,1,'#fff0da');block(1,-2,3,1,'#fff0da');
    block(6,0,1,4,'#bd7e79');
   }else{
    const lean=phase?-3:0;
    pixelStroke(g,[x+4+lean,y-9],[x+4,y],8,'#632537');
    pixelStroke(g,[x+4+lean,y-8],[x+4,y-1],6,'#cc3745');
    pixelStroke(g,[x+2+lean,y-8],[x+2,y-2],2,'#ef635b');
    block(1+lean,-12,6,2,'#f1e2ce');block(3+lean,-12,2,1,'#66545a');
    block(3+Math.ceil(lean/2),-5,4,1,'#fff0da');
    block(2+Math.ceil(lean/2),-4,3,1,'#fff0da');
    block(2,2,5,1,'#bd7e79');
   }
   break;
  case 'iron':
   block(1,1,14,3,'#463f51');
   block(2,-2,10,4,'#c0c1c5');
   block(5,-5,6,3,'#704e4b');
   block(7,-1,6,2,'#f3dec7');
   block(12,0,4,2,'#dfd9d0');
   break;
  case 'pocket':
   if(phase) {
    block(2,-7,8,9,'#473840');
    block(3,-8,6,1,'#937253');
    block(3,-6,6,6,'#d8a44f');
    block(4,-5,4,1,'#f6d889');
    block(4,-3,2,2,'#685147');
    block(9,-1,6,2,'#e8d6a5');
    block(10,-1,1,1,'#815c4c');block(13,-1,1,1,'#815c4c');
   }
   break;
  case 'book':
   block(-11,-4,22,10,'#3d3033');
   block(-10,-5,20,10,'#87504c');
   block(-9,-5,8,8,'#e0bc90');
   block(1,-5,8,8,'#cfa881');
   block(-8,-6,6,8,'#f7dcb0');
   block(2,-6,6,8,'#ebcca1');
   block(-1,-4,2,9,'#99735b');
   block(-7,-4,4,1,'#bd9b77');block(-7,-2,3,1,'#c7aa84');
   block(3,-3,4,1,'#bb9875');block(3,-1,3,1,'#c1a17d');
   block(-9,4,8,1,'#bd8968');block(1,4,8,1,'#aa765e');
   if(phase===1) {
    pixelStroke(g,[x+2,y-9],[x,y+2],2,'#c7a57a');
    pixelStroke(g,[x+4,y-10],[x+2,y+1],2,'#fff0ca');
    block(3,-7,1,5,'#ddc394');
   }
   if(phase===2) {
    pixelStroke(g,[x-7,y-7],[x-2,y+1],3,'#ffebc4');
    block(-8,-7,4,1,'#cba77e');
   }
   break;
  case 'calculator':
   block(-9,-2,13,8,'#343242');
   block(-8,-1,7,3,phase?'#d8e6b0':'#a4b5a0');
   block(-8,3,10,1,'#a29fad');
   break;
  case 'sweet':
   if(phase!==2){
    block(-3,-5,5,5,phase?'#e98972':'#f4ab7a');
    block(-2,-5,3,1,'#ffe2a7');
   }else{
    block(-9,-6,18,3,'#38313e');
    block(-9,-10,5,10,'#342b39');block(5,-10,5,10,'#342b39');
    block(-8,-9,3,7,'#706879');block(6,-9,3,7,'#706879');
    block(-8,-9,2,1,'#c2afb0');block(6,-9,2,1,'#c2afb0');
    block(-5,-5,10,1,'#9b8793');
   }
   break;
 }
}

function paintActionHand(g,name,x,y,phase){
 const [outline,skin,light]=ACTOR_HANDS[name];
 const pinching=name==='Emma'&&phase===2;
 g.fillStyle=outline;
 g.fillRect(x-3,y-2,6.5,4.5);
 g.fillRect(x-2.5,y-3,5,6.5);
 g.fillStyle=skin;
 g.fillRect(x-2.5,y-1.5,5.5,3.5);
 g.fillRect(x-1.5,y-2.5,4,4.5);
 g.fillStyle=light;
 g.fillRect(x-1.5,y-2.5,3,.5);
 g.fillRect(x+2,y-1.5,.5,2);
 g.fillRect(x+3,y+(pinching?-1:0),.5,1.5);
 g.fillStyle=outline;
 g.fillRect(x-.5,y+1,1.75,.5);
}

function paintActionDetails(g,name,x,y,phase){
 if(name==='Emma'){
  if(phase===2){
   g.fillStyle='#f7b5a0';g.fillRect(73.5,56,1.5,.5);
   g.fillStyle='#aa4849';g.fillRect(74,56.5,1.5,.5);
   g.fillStyle='#ffc4ae';g.fillRect(x-3.5,y-5,4,.5);
   g.fillStyle='#79707b';g.fillRect(x-6,y-4.5,1,.5);
  }else{
   const lean=phase?-3:0;
   g.fillStyle='#fff1da';g.fillRect(x+2+lean,y-11.5,4,.5);
   g.fillStyle='#f69f85';g.fillRect(x+4+lean/2,y-7.5,.5,2);
   g.fillStyle='#712d41';g.fillRect(x+5,y+.5,3,.5);
  }
 }
 if(name==='Katie'){
  g.fillStyle='#c59569';
  for(const side of [-1,1]) for(let row=0;row<3;row++)
   g.fillRect(x+side*4-2,y-4+row*1.5,3.5-row*.5,.5);
  g.fillStyle='#edbd82';g.fillRect(x+.5,y+3.5,1.5,.5);
  g.fillStyle='#b75f55';g.fillRect(x+1,y+4,1,2);
 }
}

function actorActionCel(name,base,time){
 const recipe=ACTOR_ACTIONS[name];
 const index=recipe.ticks[Math.floor(time*9)%recipe.ticks.length];
 const cacheKey=base+':'+index;
 if(actionFrames.has(cacheKey)) return actionFrames.get(cacheKey);
 const [ex,ey,x,y,phase]=recipe.frames[index], elbow=[ex,ey], wrist=[x,y];
 const blink=name==='Emma'&&phase===2||name==='Katie'&&phase===1;
 const image=imgs['hd_'+base+(blink?'_blink':'')];
 if(!image?.complete||image.naturalWidth!==256||image.naturalHeight!==256) return null;
 const {canvas,g}=makePaper(256,256);
 g.drawImage(image,0,0);
 g.scale(2,2);
 g.clearRect(...recipe.mask);
 const colors=recipe.colors;
 for(let layer=0;layer<colors.length;layer++){
  const width=10-layer*3;
  pixelStroke(g,recipe.shoulder,elbow,width,colors[layer]);
  pixelStroke(g,elbow,wrist,width,colors[layer]);
 }
 drawActionProp(g,recipe.prop,x,y,phase);
 paintActionDetails(g,name,x,y,phase);
 paintActionHand(g,name,x,y,phase);
 if(actionFrames.size>=ACTION_CACHE_LIMIT) actionFrames.delete(actionFrames.keys().next().value);
 actionFrames.set(cacheKey,canvas);
 return canvas;
}
