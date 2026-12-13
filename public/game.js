const $=id=>document.getElementById(id),canvas=$('stage'),g=canvas.getContext('2d');
const W=480,H=530,X=164,face=new Image();face.src='default-face.png';
const renderScale=2;
canvas.width=W*renderScale;canvas.height=H*renderScale;
g.scale(renderScale,renderScale);
g.imageSmoothingQuality='high';
let custom=null,mode='intro',t=0,travel=0,y=170,vy=0,held=false,angle=0,spin=0,bumps=0,pops=0,particles=[],flash=0,subtitle='',notice=0,last=0,objs=[],dropX,dropY,dropVX,dropVY,headX=155,result='',landingOffset=0,landingTilt=0;
const levels=[
  {name:'Crown Runway',target:'cannons',goal:2,time:30,speed:145,sky:['#392037','#985368','#efc191'],hint:'Fly below the lamps. Swing the crown into the pink cannons.'},
  {name:'Mae Kru’s Moon Garden',target:'lotuses',goal:3,time:35,speed:156,sky:['#13233d','#23535c','#93b59a'],hint:'The lanterns bob up and down. Brush the glowing lotuses with the crown.'},
  {name:'Birthday Balloon Bash',target:'gifts',goal:4,time:40,speed:172,sky:['#392850','#a05988','#f9bb8c'],hint:'Balloons rise from below. Fly over them and dip the crown into the gifts.'},
  {name:'Bint’s Pharmacy Shift',target:'mortar bowls',goal:4,time:40,speed:178,sky:['#194849','#5c9b8e','#d9dbaf'],hint:'Gather the mortar bowls. Steer around the bouncing delivery crates.'},
  {name:'Orbit of the Crown',target:'stars',goal:5,time:45,speed:180,sky:['#080d26','#171f42','#343758'],hint:'Gravity is lighter here. Dodge the asteroids and catch gold stars.'}
];
const rankedLevels=levels.length;
levels.push(...laterStages);
const totalTargets=8*levels.length;
const pastCheckpoint=()=>level>=rankedLevels;
const isFinalStage=()=>level===levels.length-1;
let level=0, levelHits=0, lives=3, routeEnd=4350, speed=145, goal=2;
const stage=()=>levels[level];
function showLife(){
  showLabel($('life'),['{0} {1} {2}/3','Lives','♥'.repeat(lives)+'♡'.repeat(3-lives),lives]);
  $('life').style.color=lives<=1?'#ff9eaa':'#ffccd4';
}
let reactionEmoji="", reactionUntil=0;
let hitLabel=null;
function setupLevel(){
  $('stage').focus({preventScroll:true});
  lastBonus=0;hitLabel=null;
  reactionUntil=0;
  const set=stage();speed=set.speed;goal=set.goal;routeEnd=set.time*speed;
  travel=levelHits=streak=vy=spin=angle=0; y=170;held=false;mode='chase';particles=[];
  objs=Array.from({length:16},(_,i)=>{
    const target=i%2===1;
    const base=target?[350,235,315,208,360,270,220,320][Math.floor(i/2)]+Math.random()*10:level===2?200+Math.random()*85:130+Math.random()*105;
    return {x:510+i*(routeEnd-550)/16,z:base,base,phase:Math.random()*6.28,type:target?'cannon':'light',hit:false};
  });
  if(pastCheckpoint())prepareStageObjects();
  showLabel($('levelName'),['{0}/{1} · {2}',level+1,levels.length,set.name]);$('gate').hidden=true;
  showLabel($('tip'),set.playHint || ['{0} Collect {1} of 8 {2}.',set.hint,goal,set.target]);showLife();
}
function clearLevel(){
  points+=250;
  saveBest();
  recordRun('L'+(level+1)+' · Cleared');
}
function advance(){
  clearLevel();
  level++;
  mode='gate';held=false;$('gate').hidden=false;
  showLabel($('nextName'),['Level {0} · {1}',level+1,stage().name]);
  showLabel($('nextLevel'),['Start Level {0} ▸',level+1]);
  showLabel($('brief'),['{0} points · Next goal: {1} of 8 {2}.',points,stage().goal,stage().target]);
}
$('nextLevel').onclick=setupLevel;
$('guide').ontoggle=$('ranks').ontoggle=()=>{held=false;};
let points=0, streak=0, aimTime=0, best=0, lastBonus=0;
try {best=Number(localStorage.getItem('maruay-best-v1'))||0} catch {}
const boardKey='maruay-top-ten-v1';
let playerName='Maruay', board=[];
function loadBoard(){
  try {
    const stored=JSON.parse(localStorage.getItem(boardKey)||'[]');
    if(Array.isArray(stored)) board=stored.filter(r=>r && typeof r.player==='string' && Number.isFinite(r.score)).slice(0,20);
  } catch {}
}
let shownRuns=[];
function displayBoard(entries){
  shownRuns=entries;
  const rows=$('rows');
  rows.replaceChildren();
  entries.forEach((run,index)=>{
    const row=document.createElement('tr');
    for(const value of [index+1,run.player,run.score,run.cannons+'/'+(run.total||6),maruayLanguage.finishLabel(run.finish)]){
      const cell=document.createElement('td');cell.textContent=value;row.append(cell);
    }
    rows.append(row);
  });
  rows.parentElement.hidden=!entries.length;
}
let runId,revision;
function recordRun(finish){
  loadBoard();
  const entry={id:runId,revision:++revision,player:playerName,score:points,cannons:pops,total:totalTargets,finish};
  board=board.filter(row=>row.id!==runId);
  board.push(entry);
  board.sort((a,b)=>b.score-a.score);
  board=board.slice(0,20);
  try {localStorage.setItem(boardKey,JSON.stringify(board))} catch {}
  syncScores(entry);
}
let refreshNumber=0;
let pending=0;
let failedPost=false;
async function syncScores(entry){
  if(!entry && pending)return;
  const request=++refreshNumber;
  if(entry)pending++;
  try{
    const response=await fetch('/api/leaderboard',entry?{
      method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify(entry)
    }:{cache:'no-store'});
    if(!response.ok)throw Error();
    const data=await response.json();
    if(entry)failedPost=false;
    if(request!==refreshNumber)return;
    showLabel($('ranks').querySelector('caption'),'Worldwide Top 20');
    displayBoard(data.runs);
    showLabel($('rankNote'),failedPost?'Your last score could not be posted.':data.runs.length?'Highest score first.':'Be the first to finish a run!');
  }catch{
    if(entry)failedPost=true;
    if(request!==refreshNumber)return;
    displayBoard(board);
    showLabel($('ranks').querySelector('caption'),'Scores on this device');
    showLabel($('rankNote'),'Worldwide scores unavailable. Showing this device’s results.');
  }finally{if(entry)pending--;}
}
loadBoard();
showLabel($('rankNote'),'Loading worldwide scores…');
syncScores();
$('ranks').addEventListener('toggle',()=>{if($('ranks').open)syncScores()});
function saveBest(){
  best=Math.max(best,points);
  try {localStorage.setItem('maruay-best-v1',String(best))} catch {}
}
function lose(reason,hint){
  mode='lost'; held=false; saveBest();recordRun('L'+(level+1)+' · '+reason);
  showLabel($('reason'),reason);
  showLabel($('recap'),['{0}{1}',['{0} points · {1}/{2} targets',points,pops,totalTargets],pastCheckpoint()?'':[' · Best {0}',best]]);
  $('loss').hidden=false; $('cast').hidden=false; $('drop').hidden=true;
  showLabel($('tip'),hint);
  lastBonus=0;result=reason;showFinalPhoto();
}
function hitLamp(){
  reactionEmoji='😱';reactionUntil=t+1.5;
  hitLabel={label:'−1 ♥',x:X,z:y,until:t+1,colour:'#ffc6d2'};
  bumps++; lives--;showLife();streak=0; vy=210; spin+=2;
  if(lives===0) lose('Out of hearts!','Hold to climb. Release to dive past hazards.');
  else event(['−1 LIFE   ·   {0} left   ·   Combo lost',lives]);
}
function hitCannon(x,z){
  reactionEmoji='🥳';reactionUntil=t+1.5;
  pops++;levelHits++;streak++;
  const reward=100*streak;
  const previousScore=points;
  points+=reward; burst(x,z);
  if(streak%3===0 && lives<3){lives++;showLife();event(['♥ Heart restored!  +{0}',reward])}
  else if(streak%3===0){points+=150;event(['Full hearts bonus!  +{0}',reward+150])}
  else event(['{0}{1}',['Combo ×{0}   +{1}',streak,reward],levelHits===goal?' · Goal met!':'']);
  hitLabel={label:'+'+(points-previousScore),x,z,until:t+1,colour:'#ffe49a'};
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function text(s,x,y,size,col='#fff2cd',align='left'){g.fillStyle=col;g.font='bold '+size+'px system-ui';g.textAlign=align;g.fillText(tr(s),x,y,align==='center'?(y>=400&&['photo','lost'].includes(mode)?396:448):align==='right'?142:x>350?70:295)}
function ellipse(x,y,rx,ry,c,rot=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,Math.PI*2);g.fill()}
function poly(points,c){g.fillStyle=c;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
function line(x,y,u,v,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
function crown(x,z,tilt=0,scale=1){g.save();g.translate(x,z);g.rotate(tilt);g.scale(scale,scale);poly([[-22,-12],[-10,-5],[0,-19],[10,-5],[22,-12],[16,10],[-16,10]],'#ffc951');g.fillStyle='#be712b';g.fillRect(-17,6,34,5);ellipse(0,0,4,5,'#d54954');for(const a of [-21,0,21])ellipse(a,a===0?-19:-12,2.4,2.4,'#ffefa8');g.restore()}
function bird(){g.save();g.translate(X,y);g.rotate(clamp(vy/850,-.32,.34));poly([[-17,5],[-49,21],[-25,1],[-52,8],[-16,-7]],'#802f42');ellipse(0,0,26,17,'#70c983');ellipse(16,-10,14,14,'#a2dd83');ellipse(22,-12,5,5,'#fcf1ce');ellipse(23,-12,2,2,'#182b30');poly([[27,-12],[38,-7],[29,0]],'#e0ac59');ellipse(-8,held?-11:0,18,7,'#359482',Math.sin(t*(held?21:7))*.55+.18);line(-4,13,-1,20,'#d9af76',3);g.restore()}
const lightFace=new Image(), confettiFace=new Image();
lightFace.src='sad-reaction.jpg';
confettiFace.src='confetti-reaction.jpg';
function activeFace(){
  if(custom||t>=reactionUntil)return null;
  return reactionEmoji==='😱'?lightFace:confettiFace;
}
// Square crops in source pixels keep the eyes and mouth visible at game size.
const memeCrops=new Map([
  [face,[22,18,428]],
  [puinoonPhoto,[225,6,1720]],
  [confettiFace,[56,0,248]]
]);
function portrait(x,z,r,reaction=null){
  const img=reaction?.naturalWidth?reaction:custom||face;
  g.save();g.beginPath();g.arc(x,z,r,0,Math.PI*2);g.clip();
  g.fillStyle='#be806e';g.fillRect(x-r,z-r,r*2,r*2);
  if(img.complete&&img.naturalWidth){
    const side=Math.min(img.naturalWidth,img.naturalHeight);
    const [left,top,size]=memeCrops.get(img)||[(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side];
    g.drawImage(img,left,top,size,size,x-r,z-r,r*2,r*2);

  }
  g.restore();
}
function bint(x,z,reaction=activeFace(),partner=false){
  g.save();g.translate(x,z);
  const skin='#dfad94';
  // Heels peek out below the scalloped hem.
  const stride=mode==='chase' && level>=2?Math.sin(travel/16):0;
  ellipse(-9+stride*9,79+stride*3,5,2.5,'#704454');ellipse(11-stride*9,79-stride*3,5,2.5,'#704454');
  g.lineCap='round';g.lineJoin='round';
  line(-15,34,-21,48,skin,6);line(-21,48,-15,57,skin,5);
  ellipse(-15,57,3,4,skin,-.4);
  if(reaction===confettiFace && confettiFace.naturalWidth){
    // Join the bent arm to the hand already visible at the portrait edge.
    line(15,34,23,43,skin,6);line(23,43,17,24,skin,5);
  }else{
    g.save();g.translate(15,34);g.rotate(.08*Math.sin(t*5));
    line(0,0,10,8,skin,6);line(10,8,18,-4,skin,5);
    ellipse(19,-6,3.4,5,skin,.4);g.restore();
  }
  g.fillStyle=skin;g.fillRect(-5,24,10,11);
  const silk=g.createLinearGradient(-20,0,22,0);
  silk.addColorStop(0,partner?'#567798':'#ad566d');silk.addColorStop(.46,partner?'#c2e2ef':'#f3b6bc');silk.addColorStop(1,partner?'#789eb6':'#c7738a');
  g.fillStyle=silk;g.beginPath();g.moveTo(-16,32);
  g.quadraticCurveTo(-10,29,-6,31);g.quadraticCurveTo(0,39,7,31);
  g.quadraticCurveTo(12,29,16,32);g.bezierCurveTo(18,41,9,45,10,50);
  g.bezierCurveTo(12,59,20,67,23,74);g.quadraticCurveTo(10,80,1,76);
  g.quadraticCurveTo(-14,81,-25,74);g.bezierCurveTo(-16,65,-10,56,-10,50);
  g.bezierCurveTo(-9,45,-18,40,-16,32);g.closePath();g.fill();
  poly([[10,31],[15,32],[-9,51],[-11,47]],'#ffe2a3');
  ellipse(-9,50,2.4,2.4,'#cb9148');
  g.strokeStyle='#ae5c76';g.lineWidth=1.2;g.beginPath();g.moveTo(-5,54);
  g.quadraticCurveTo(-7,65,-15,74);g.moveTo(5,56);g.quadraticCurveTo(7,66,13,73);g.stroke();
  g.restore();portrait(x,z,31,reaction);
}
function crownPos(){return {x:X+54*Math.sin(angle),z:y+18+54*Math.cos(angle)}}
function burst(x,z){for(let i=0;i<52;i++)particles.push({x,z,vx:(Math.random()-.5)*300,vy:-50-Math.random()*205,c:['#ffd46b','#ff8caa','#68cbb6'][i%3],life:1+Math.random()})}
function event(s){subtitle=s;notice=1.6;flash=.12}
function startRun(){
  $('snap').disabled=false;
  runId=crypto.randomUUID();revision=0;

  showLabel($('retry'),'Start again ▸');
  showLabel($('again'),'Play again');
mode='chase';piano.currentTime=0;startSoundtrack();showLabel($('snap'),'📸 Game photo');playerName=$('alias').value.trim()||'Maruay';$('album').open=$('guide').open=$('ranks').open=false; points=streak=lastBonus=0;aimTime=6;$('loss').hidden=true;t=travel=vy=angle=spin=bumps=pops=flash=notice=0;y=170;held=false;particles=[];level=0;lives=3;setupLevel();$('intro').hidden=$('again').hidden=$('cast').hidden=$('drop').hidden=true;canvas.focus()}
function releaseCrown(){if(maruayLanguage.paused()||mode!=='aim'||$('guide').open||$('ranks').open)return;const p=crownPos();dropX=p.x;dropY=p.z;dropVX=54*Math.cos(angle)*spin;dropVY=Math.max(20,vy*.35);mode='drop';held=false;$('drop').hidden=true;showLabel($('tip'),'Camera ready…')}
let reunionTime=0;
function drawPair(progress, floorY=357){
  const x=80+progress*146;
  const headY=floorY-81;
  const step=Math.abs(Math.sin(progress*Math.PI*6))*1.4;
  ellipse(x,floorY,22,3,'rgba(38,22,35,.35)');
  ellipse(284,floorY,22,3,'rgba(38,22,35,.35)');
  bint(x,headY-step,null);
  if(lastBonus)crown(x+landingOffset*.35,headY-29-step,landingTilt,.85);
  g.save();g.translate(284,headY);g.scale(-1,1);bint(0,0,puinoonPhoto,true);g.restore();
}
function drawReunion(){
  background();drawTravellingScenery();
  const progress=Math.min(1,reunionTime/2.2);
  drawPair(progress,474);
  if(progress===1)text('Happy birthday, Bint!',240,195,24,'#ffe7b5','center');
}
function finish(){const gap=dropX-headX;result=Math.abs(gap)<22?'Crowned to perfection!':Math.abs(gap)<62?'The sideways coronation':'Maruay kept the crown!';lastBonus=Math.abs(gap)<22?600:Math.abs(gap)<62?200:0;points+=lastBonus;saveBest();recordRun(lastBonus===600?'Perfect':lastBonus===200?'Sideways':'Missed');landingOffset=clamp(gap,-115,115);landingTilt=Math.abs(gap)<22?gap*.007:Math.sign(gap)*.65;mode='reunion';reunionTime=0;held=false;showLabel($('tip'),['{0} Landing +{1} · Total {2} points',result,lastBonus,points]);$('snap').disabled=true;}
function update(dt){if(maruayLanguage.paused()||$('album').open||$('snap').disabled||$('booth').open||$('guide').open||$('ranks').open||!['chase','aim','drop'].includes(mode))return;t+=dt;flash-=dt;notice-=dt;
vy=clamp(vy+(held?-490:380)*(level===4?.65:1)*dt,-220,220);y=clamp(y+vy*dt,65,318);if((y===65&&vy<0)||(y===318&&vy>0))vy=0;
spin+=(-8*angle-1.1*spin+(held?2:-2)+Math.sin(t*4)*1.7)*dt;angle=clamp(angle+spin*dt,-1,1);
if(mode==='chase'){
  const before=travel;
  travel+=speed*dt;
  if(pastCheckpoint() && before<routeEnd/2 && travel>=routeEnd/2)event(stage().rush);
  if(level===6)guitarTick();
  if(before<routeEnd-speed*3 && travel>=routeEnd-speed*3 && levelHits>=goal)event(isFinalStage()?'3 SECONDS TO THE CROWN DROP':'Next level in 3 seconds!');
  const p=crownPos();
  for(const o of objs){
    const x=o.x-travel;
    if(o.hit)continue;
    if(level>0 && o.type==='light')o.z=o.base+Math.sin(t*(level===2?2:1.5)+o.phase)*(level===2?48:36);
    if(level===9 && o.type==='light' && o.x>routeEnd/2)o.z=o.base+Math.sin(t*2.5+o.phase)*65;
    if(pastCheckpoint() && o.type==='cannon' && o.x>routeEnd/2 && level!==8)
      o.z=o.base+Math.sin(t*2.4+o.phase)*20;
    if(o.type==='light'&&Math.abs(x-X)<35&&(level===5?(o.floor?y>o.z-30:y<o.z+30):level>=2?Math.abs(y-o.z)<34:y<o.z+20)){
      o.hit=true;hitLamp();if(mode==='lost')return;
    }
    if(o.type==='cannon'){
      if(Math.hypot(x-p.x,o.z-p.z)<(level===7?32:42)){o.hit=true;if(pastCheckpoint())collectStageTarget(o,x);else hitCannon(x,o.z)}
      else if(x<X-100){o.hit=true;streak=0}
    }
  }
  if(travel>=routeEnd){
    if(levelHits<goal){lose('Target missed!', ['You collected {0} of the {1} required {2}.',levelHits,goal,stage().target]);return}
    if(!isFinalStage()){advance();return}
    aimTime=6;
    clearLevel();mode='aim';$('drop').hidden=false;
    showLabel($('tip'),'Drop now! Tap Drop the crown or press Enter before the 6 seconds run out.');
    playDropChirp();
    event('STAGE OPEN · DROP THE CROWN');
  }
}
else{headX=196+106*Math.sin(t*1.65);
if(mode==='aim'){
  aimTime-=dt;
  if(aimTime<=0){lose('Missed the curtain call!', 'Drop the crown within six seconds.');return}
}
if(mode==='drop'){dropVY+=560*dt;dropY+=dropVY*dt;dropX+=dropVX*dt;if(dropY>=396){finish();return}}}
for(const p of particles){p.x+=p.vx*dt;p.z+=p.vy*dt;p.vy+=260*dt;p.life-=dt}particles=particles.filter(p=>p.life>0)}

function background(){const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,stage().sky[0]);grad.addColorStop(.65,stage().sky[1]);grad.addColorStop(1,stage().sky[2]);g.fillStyle=grad;g.fillRect(0,0,W,H);
if(pastCheckpoint()){stageBackdrop();return}
if(level===3){
  // Low shelves sit beneath the flight path.
  for(let i=0;i<9;i++){
    const x=i*64-travel*.18%64;
    g.fillStyle='#477d75';g.fillRect(x,424,62,54);
    g.fillStyle='#6c9d8b';g.fillRect(x+2,426,58,50);
    g.fillStyle='#d2c5a1';g.fillRect(x+21,435,20,7);
    line(x+25,452,x+37,452,'#365f5a',3);
  }
  for(let row=0;row<2;row++)for(let i=0;i<12;i++){
    const x=i*50-travel*.18%50,z=122+row*230;
    g.fillStyle='#549188';g.fillRect(x,z,16,26);g.fillRect(x+4,z-6,8,6);
    line(x-5,z+28,x+46,z+28,'#376e6b',5);
  }
  return;
}
if(level===4){
  for(let i=0;i<65;i++)ellipse((i*97+480-travel*.16%480)%480,64+i*63%445,1.6,1.6,'#d7e7fa');
  const stars=[[52,110],[66,121],[78,94],[92,118],[109,101],[102,132],[61,136],[52,110]];
  for(let i=1;i<stars.length;i++){
    const [x,z]=stars[i], [px,pz]=stars[i-1];
    line(px,pz,x,z,'#9c8259',1);
    ellipse(x,z,2.2,2.2,'#ead19a');
  }
  drawDistantPlanet(travel);
  return;
}
if(level===1)ellipse(382,113,32,32,'#f6e2b0');if(level===2){for(let i=0;i<9;i++)poly([[i*60,88],[i*60+17,110],[i*60+33,88]],i%2?'#ffbc86':'#e78fa6')}for(let i=0;i<13;i++){let x=(i*79-travel*.18)%550;if(x<0)x+=550;ellipse(x,50+((i*47)%140),2,2,'#ffe6a4')}for(let i=0;i<7;i++){let x=(i*133-travel*.33)%800;if(x<0)x+=800;poly([[x-120,395],[x-35,246+(i%3)*24],[x+50,395]],'#345a62')}g.fillStyle='#924f58';g.fillRect(0,454,W,76);for(let i=0;i<9;i++)line((i*88-travel*.6%88)-82,530,i*88-travel*.6%88,454,'#c78073',2);line(0,455,W,455,'#edc48b',5)}
function keepsakeCaption(){
  if(mode==='lost'){
    if(result==='Out of hearts!')return 'Sending Bint an emergency hug.';
    if(result==='Target missed!')return 'Maruay demands an encore.';
    return 'Fashionably late for my own coronation.';
  }
  if(lastBonus===600)return 'Birthday crown? Fits like a dream.';
  if(lastBonus===200)return 'It’s called a statement angle.';
  return 'Have you checked the bird?';
}
function drawResultCard(){background();g.fillStyle='#fff0cb';g.fillRect(28,28,424,474);g.fillStyle='#754b63';g.fillRect(42,42,396,326);for(let i=0;i<44;i++)ellipse(50+(i*73)%375,60+(i*59)%280,3,5,['#e8b36b','#d890a1','#9fcab4'][i%3],i);if(mode==='photo' && level===9){
  if(lastBonus===600){
    audience(58,339,364,20,levelHits);
    g.save();
    g.translate(390,90);
    g.scale(.65,.65);
    g.translate(-X,-y);
    bird();
    g.restore();
  }
  g.save();
  g.translate(240,172);
  g.scale(2.12,2.12);
  g.translate(-255,-276);
  drawPair(1);
  g.restore();
}else{
  portrait(240,222,86,!custom&&(mode==='lost'||(mode==='photo'&&lastBonus===0))?lightFace:null);
  if(lastBonus>0 && level!==9)crown(240+landingOffset,153,landingTilt,1.8);
}
text('BINT’S 33RD BIRTHDAY',240,402,16,'#744c50','center');text(result,240,439,25,'#312b31','center');text(['{0} points  ·  {1}/{2} targets  ·  Landing +{3}',points,pops,totalTargets,lastBonus],240,464,15,'#67464a','center');text(keepsakeCaption(),240,489,14,'#884b60','center');}
function showFinalPhoto(){


  showLabel($('snap'),'View portrait');
  drawResultCard();
  takePhoto();
}
function draw(){if(mode==='reunion'){drawReunion();return}if(mode==='intro'){drawInvitation();return}if(mode==='photo'||mode==='lost'){drawResultCard();return}background();
if(level>=2)drawTravellingScenery();
if(mode==='chase'||mode==='intro'){bint(77+Math.sin(t*4)*12,394+Math.sin(t*9)*5);for(const o of objs){let x=o.x-travel;if(x< -40||x>520)continue;if(pastCheckpoint()){stageObject(o,x);continue}if(level>=3){
  if(o.hit)continue;
  if(o.type==='light'){
    if(level===3){g.fillStyle='#af7051';g.fillRect(x-16,o.z-15,32,30);line(x-14,o.z-12,x+14,o.z+12,'#f8d29c',4)}
    else{ellipse(x,o.z,21,17,'#a597a7',o.phase);ellipse(x-6,o.z-5,5,4,'#665d75');ellipse(x+8,o.z+5,4,3,'#665d75')}
  }else if(level===3){
    line(x+3,o.z+4,x+16,o.z-14,'#fcdfab',7);ellipse(x,o.z+4,18,10,'#fff1d4');line(x-17,o.z,x+17,o.z,'#9bdacf',4);
  }else{
    const tips=Array.from({length:10},(_,i)=>{const r=i%2?8:19,a=i*Math.PI/5-Math.PI/2;return [x+r*Math.cos(a),o.z+r*Math.sin(a)]});
    poly(tips,'#ffd570');
  }
  continue;
}
if(level===2 && o.type==='light'){line(x,o.z+16,x+3,o.z+56,'#ddd0c2',2);ellipse(x,o.z,19,25,o.hit?'#856f86':'#df5776');continue}
if(level===1 && o.type==='light'){line(x,0,x,o.z,'#584752',2);ellipse(x,o.z,19,24,o.hit?'#986d72':'#ffbb6c');continue}
if(level>0 && o.type==='cannon'){if(!o.hit){if(level===1){for(let n=-1;n<=1;n++)ellipse(x+n*9,o.z,8,15,'#ffc2dd',n*.7);ellipse(x,o.z+9,8,5,'#ffdf83')}else{g.fillStyle='#ffd67d';g.fillRect(x-14,o.z-13,28,27);g.fillStyle='#c74866';g.fillRect(x-3,o.z-13,6,27);g.fillRect(x-15,o.z-8,30,5)}}continue}
if(o.type==='light'){line(x,0,x,o.z,'#181f2a',3);poly([[x-13,o.z-13],[x+12,o.z-13],[x+18,o.z+8],[x-18,o.z+8]],o.hit?'#916c67':'#293341');ellipse(x,o.z+9,16,4,'#ffdb85')}else{line(x,454,x,o.z+12,'#a58a77',4);g.save();g.translate(x,o.z);g.rotate(-.45);g.fillStyle=o.hit?'#776773':'#e7808c';g.fillRect(-10,-12,20,30);g.fillStyle='#ffe4aa';g.fillRect(-12,-13,24,6);g.restore()}}}else{bint(headX,422+(level===9?7*Math.sin(t*2)**2:0))}
bird();const p=crownPos();if(mode==='drop')crown(dropX,dropY,angle);else{line(X,y+16,p.x,p.z-8,'#e6c693',2);crown(p.x,p.z,angle)}
if(hitLabel && t<hitLabel.until){
  const age=1-(hitLabel.until-t);
  const x=clamp(hitLabel.x,35,W-35),z=Math.max(80,hitLabel.z-28-age*19);
  g.save();g.lineWidth=3;g.strokeStyle='#26323d';g.textAlign='center';g.font='bold 17px system-ui';
  g.strokeText(hitLabel.label,x,z);text(hitLabel.label,x,z,17,hitLabel.colour,'center');g.restore();
}
for(const p of particles)ellipse(p.x,p.z,3,5,p.c,p.life*4);
if(mode!=='intro'){g.fillStyle='#132934ed';g.fillRect(0,0,W,60);
const remaining=Math.max(0,Math.ceil((routeEnd-travel)/speed));
const status=mode==='chase'?[isFinalStage()?'Drop window in {0}s':'Level end in {0}s',remaining]:mode==='aim'?['DROP NOW · {0}s',Math.ceil(aimTime)]:'Crown away!';
text(status,14,26,17);

text(['{0} pts',points],464,26,18,'#ffe194','right');
text(['{0}/{1} {2}{3}',levelHits,goal,stage().target,levelHits>=goal?' · Goal met':''],15,54,14);
text(['Chain ×{0}',streak],464,54,14,'#fff2cd','right');g.fillStyle='#ffffff42';g.fillRect(15,34,450,3);g.fillStyle='#ffd587';g.fillRect(15,34,450*Math.min(1,travel/routeEnd),3);if(notice>0){text(subtitle,240,490,20,'#fff3ce','center');}}if(flash>0){g.fillStyle=(String(subtitle).startsWith('−1 LIFE')?'rgba(255,52,75,':'rgba(255,246,205,')+Math.min(.35,flash*3)+')';g.fillRect(0,0,W,H)}}
function loop(now){const dt=Math.min((now-last)/1000,.033);last=now;
if(mode==='reunion'){
  if(!maruayLanguage.paused() && !$('guide').open && !$('ranks').open)reunionTime+=dt;
  if(reunionTime>=3.6){
    mode='photo';$('snap').disabled=false;$('again').hidden=$('cast').hidden=false;showFinalPhoto();
  }
}else update(dt);if(mode!=='photo'&&mode!=='lost'&&mode!=='gate')draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
const nicknameKey='maruay-public-nickname';
try{$('alias').value=localStorage.getItem(nicknameKey)||''}catch{}
function positionNamePrompt(){
  const view=window.visualViewport;
  if(!view)return;
  const style=$('namePrompt').style;
  style.setProperty('--name-mid',(view.offsetTop+view.height/2)+'px');
  style.setProperty('--name-height',view.height+'px');
}
for(const type of ['resize','scroll']){
  window.visualViewport?.addEventListener(type,()=>{if($('namePrompt').open)positionNamePrompt()});
}
$('closeName').onclick=()=>$('namePrompt').close();
function promptForName(){
  if($('namePrompt').open)return;
  $('runName').value=$('alias').value;
  positionNamePrompt();
  $('namePrompt').showModal();
}
function launchWithName(name){
  if(!$('namePrompt').open)return;
  $('alias').value=name;
  try{localStorage.setItem(nicknameKey,name)}catch{}
  $('namePrompt').close();
  startRun();
}
$('nameForm').onsubmit=e=>{
  e.preventDefault();
  launchWithName($('runName').value.trim().slice(0,18)||'Maruay');
};
$('useMaruay').onclick=()=>launchWithName('Maruay');
$('play').onclick=$('again').onclick=$('retry').onclick=promptForName;
$('drop').onclick=releaseCrown;
canvas.onpointerdown=e=>{
  if(!e.isPrimary || !['chase','aim'].includes(mode))return;
  e.preventDefault();
  canvas.setPointerCapture(e.pointerId);
  held=true;
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(e.isPrimary)held=false;
};
for(const type of ['selectstart','contextmenu','dragstart']){
  canvas.addEventListener(type,e=>e.preventDefault());
}
canvas.addEventListener('touchmove',e=>{
  if(e.cancelable)e.preventDefault();
},{passive:false});
onkeydown=e=>{if(maruayLanguage.paused()||e.target.closest('button,input,select,summary,dialog')||$('album').open||$('booth').open||$('guide').open||$('ranks').open||!['chase','aim'].includes(mode))return;if(e.code==='Space'){e.preventDefault();held=true}if(e.key==='Enter'&&mode==='aim'){e.preventDefault();releaseCrown()}};onkeyup=e=>{if(e.code==='Space')held=false};onblur=()=>held=false;

function drawInvitation(){
  const wash=g.createLinearGradient(0,0,W,H);
  wash.addColorStop(0,'#442e44');wash.addColorStop(.62,'#965269');wash.addColorStop(1,'#d98c87');
  g.fillStyle=wash;g.fillRect(0,0,W,H);
  for(let i=0;i<55;i++)ellipse((i*137)%W,(i*73)%H,1.6,2.8,i%2?'#f5cfa2':'#edb2bb',i);
  const bounds=canvas.getBoundingClientRect();
  const letterTop=document.querySelector('.invitation').getBoundingClientRect().top;
  const sky=(letterTop-bounds.top)*H/Math.max(1,bounds.height);
  $("tapMaruay").style.height=Math.max(0,letterTop-bounds.top-4)+"px";
  const scale=Math.min(1.15,Math.max(0,(sky-16)/92));
  g.save();
  g.translate(W-66,sky/2-14*scale+Math.sin(Date.now()/420)*2);
  g.scale(scale,scale);
  if($('flyingCrown').hidden){
    line(-1,19,-8,39,'#ffdb9f',2);
    crown(-8,46,-.14,.72);
  }
  g.save();g.translate(-X,-y);bird();g.restore();
  g.restore();
}
// Keep the source for re-editing. Only the confirmed square is used in the game.
(()=>{
  const dialog=$('faceEditor'),preview=$('facePreview'),pen=preview.getContext('2d');
  const zoom=$('faceZoom'),apply=$('faceApply'),help=$('faceHelp');
  const size=preview.width,pointers=new Map();
  let saved=null,draft=null,revision=0,busy=false;
  function paint(){
    const img=draft?.image||face;
    if(!img.naturalWidth)return;
    let crop=memeCrops.get(face);
    if(draft){
      const side=Math.min(img.naturalWidth,img.naturalHeight)/draft.scale;
      draft.cx=clamp(draft.cx,side/2,img.naturalWidth-side/2);
      draft.cy=clamp(draft.cy,side/2,img.naturalHeight-side/2);
      crop=[draft.cx-side/2,draft.cy-side/2,side];
      zoom.value=draft.scale;
      $('faceAmount').value=draft.scale.toFixed(1)+'×';
      zoom.setAttribute('aria-valuetext',Math.round(draft.scale*100)+'%');
    }
    pen.fillStyle='#be806e';pen.fillRect(0,0,size,size);
    pen.imageSmoothingQuality='high';
    pen.drawImage(img,...crop,crop[2],0,0,size,size);
  }
  function setBusy(value){
    busy=value;
    apply.disabled=zoom.disabled=$('faceReset').disabled=value;
    pointers.clear();
  }
  function edit(value){
    setBusy(false);
    draft=value?{...value}:null;
    $('faceTools').hidden=dialog.querySelector('.faceActions').hidden=!draft;
    $('faceOriginal').disabled=!draft&&!saved;
    preview.tabIndex=draft?0:-1;
    preview.classList.toggle('draggable',!!draft);
    showLabel(help,draft?'Pinch or use the slider to zoom. Drag to centre your face.':'Choose a photo to make your own meme. It stays on this device.');
    paint();
  }
  function centred(image){
    return {image,scale:1,cx:image.naturalWidth/2,cy:image.naturalHeight/2};
  }
  $('cast').onclick=()=>{
    revision++;held=false;edit(saved);dialog.showModal();dialog.scrollTop=0;
  };
  face.addEventListener('load',()=>{if(dialog.open&&!draft)paint()});
  dialog.onclose=()=>{
    if(dialog.open)return;
    revision++;pointers.clear();draft=null;
    $('file').value='';pen.clearRect(0,0,size,size);
  };
  $('faceCancel').onclick=()=>dialog.close();
  $('faceChoose').onclick=()=>$('file').click();
  $('file').onchange=async e=>{
    const file=e.target.files[0];
    if(!file)return;
    e.target.value='';
    const request=++revision,img=new Image(),url=URL.createObjectURL(file);
    setBusy(true);showLabel(help,'Opening photo…');
    try{
      img.src=url;await img.decode();
      if(!img.naturalWidth||!img.naturalHeight)throw Error();
      if(request===revision&&dialog.open)edit(centred(img));
    }catch{
      if(request===revision&&dialog.open){
        setBusy(false);showLabel(help,'Couldn’t open this photo. Try a JPEG or PNG.');
      }
    }finally{URL.revokeObjectURL(url)}
  };
  $('faceReset').onclick=()=>edit(centred(draft.image));
  zoom.oninput=()=>{if(draft&&!busy){draft.scale=Number(zoom.value);paint()}};
  function gesture(){
    const [a,b=a]=pointers.values();
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.hypot(b.x-a.x,b.y-a.y)};
  }
  preview.onpointerdown=e=>{
    if(!draft||busy||pointers.size>=2||e.button!==0)return;
    e.preventDefault();preview.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  preview.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    const before=gesture(),r=preview.getBoundingClientRect();
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const after=gesture(),unit=Math.min(draft.image.naturalWidth,draft.image.naturalHeight)/r.width;
    const old=draft.scale;
    if(before.span>1&&after.span>1)draft.scale=clamp(old*after.span/before.span,1,4);
    // Keep the same source point under the centre of the two fingers.
    for(const [axis,mid] of [['x',r.left+r.width/2],['y',r.top+r.height/2]]){
      draft['c'+axis]+=unit*((before[axis]-mid)/old-(after[axis]-mid)/draft.scale);
    }
    paint();
  };
  preview.onlostpointercapture=preview.onpointerup=preview.onpointercancel=e=>pointers.delete(e.pointerId);
  preview.oncontextmenu=e=>e.preventDefault();
  preview.onkeydown=e=>{
    const delta={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!draft||!delta||busy)return;
    e.preventDefault();
    const step=Math.min(draft.image.naturalWidth,draft.image.naturalHeight)/draft.scale*(e.shiftKey ? .1 : .02);
    draft.cx-=step*delta[0];draft.cy-=step*delta[1];paint();
  };
  function confirmFace(img){
    custom=img;saved=img?{...draft}:null;
    const cameo=document.querySelector('.cameo'),loss=document.querySelector('#loss img');
    cameo.style.backgroundImage=img?'url("'+img.src+'")':'';
    cameo.style.backgroundSize=img?'cover':'';
    loss.src=img?img.src:'sad-reaction.jpg';
    loss.alt=tr(img?'Your meme face':'Bint crying');
    if(mode==='photo'||mode==='lost')drawResultCard();
    dialog.close();
  }
  $('faceOriginal').onclick=()=>confirmFace(null);
  apply.onclick=async()=>{
    if(!draft){confirmFace(null);return}
    const request=++revision,img=new Image();
    setBusy(true);
    try{
      img.src=preview.toDataURL('image/png');await img.decode();
      if(request===revision&&dialog.open)confirmFace(img);
    }catch{
      if(request===revision&&dialog.open){
        setBusy(false);showLabel(help,'Couldn’t apply this photo. Please try another one.');
      }
    }
  };
})();
let photoFile=null,photoURL='';
function homePostcard(){
  const sheet=document.createElement('canvas');sheet.width=W*renderScale;sheet.height=H*renderScale;
  const ctx=sheet.getContext('2d');ctx.scale(renderScale,renderScale);ctx.imageSmoothingQuality='high';
  ctx.fillStyle='#fff1d9';ctx.fillRect(0,0,W,H);
  ctx.drawImage(canvas,16,16,448,347);
  const img=custom||face;
  if(img.naturalWidth){
    const side=Math.min(img.naturalWidth,img.naturalHeight);
    ctx.save();ctx.beginPath();ctx.arc(211,198,90,0,Math.PI*2);ctx.clip();
    const crop=memeCrops.get(img)||[0,0,side];
    ctx.drawImage(img,...crop,crop[2],121,108,180,180);ctx.restore();
  }
  ctx.fillStyle='#613648';ctx.textAlign='center';ctx.font='italic bold 37px Georgia';ctx.fillText(tr('Happy 33rd, Bint!'),240,420,440);
  ctx.font='18px Georgia';ctx.fillText(tr('With love (and your crown), Maruay'),240,460,440);return sheet;
}
async function takePhoto(){
  if($('booth').open||$('snap').disabled)return;
  held=false;$('snap').disabled=true;
  try{
    const final=mode==='lost'||mode==='photo';
    if((mode==='intro'||final)&&!custom)await face.decode();
    if(final)drawResultCard();
    showLabel($('photoTitle'),final?(lastBonus?'Bint’s crowned portrait':'Bint’s crownless portrait'):'Birthday photo');
    const shot=mode==='intro'?homePostcard():canvas;
    const blob=await new Promise((resolve,reject)=>shot.toBlob(b=>b?resolve(b):reject(Error()),'image/png'));
    const photo={title:$('photoTitle').textContent, created:Date.now(), blob};
    await displayPhoto(photo);

  }catch{showLabel($('tip'),'The photo could not be created. Tap Take a game photo to try again.')}
  finally{$('snap').disabled=false}
}
async function displayPhoto(photo){
  const filename='Maruay-'+new Date(photo.created).toISOString().replace(/[:.]/g,'-')+'.png';
  const reader=new FileReader();
  const imageSource=await new Promise((resolve,reject)=>{
    reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(photo.blob);
  });
  if(photoURL)URL.revokeObjectURL(photoURL);
  photoURL=URL.createObjectURL(photo.blob);
  photoFile=typeof File==='function'?new File([photo.blob],filename,{type:'image/png'}):null;
  showLabel($('photoTitle'),photo.title);
  $('print').src=imageSource;
  $('download').href=photoURL;$('download').download=filename;
  showLabel($('photoHint'),'');
  if(!$('booth').open)$('booth').showModal();
}
$('snap').onclick=takePhoto;
$('closePhoto').onclick=()=>$('booth').close();

const piano=$('piano'), musicButton=$('music');
let musicEnabled=true;
try{musicEnabled=localStorage.getItem('maruay-music')!=='off'}catch{}
piano.volume=.45;
function showMusicState(){
  showLabel(musicButton,musicEnabled?'♫ Music on':'♫ Music off');
  musicButton.setAttribute('aria-pressed',String(musicEnabled));
}
let cueAudio;
function playDropChirp(){
  if(!musicEnabled || document.hidden || cueAudio?.state!=='running')return;
  const tone=cueAudio.createOscillator(),volume=cueAudio.createGain(),now=cueAudio.currentTime;
  tone.frequency.setValueAtTime(820,now);
  tone.frequency.exponentialRampToValueAtTime(1440,now+.16);
  volume.gain.setValueAtTime(.001,now);
  volume.gain.exponentialRampToValueAtTime(.065,now+.02);
  volume.gain.exponentialRampToValueAtTime(.001,now+.20);
  tone.connect(volume);volume.connect(cueAudio.destination);
  tone.onended=()=>{tone.disconnect();volume.disconnect()};
  tone.start(now);tone.stop(now+.21);
}
function startSoundtrack(){
  if(musicEnabled && navigator.userActivation?.isActive){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(Audio){try{cueAudio??=new Audio();if(cueAudio.state==='suspended')cueAudio.resume().catch(()=>{})}catch{}}
  }
  if(mode==='intro'||!musicEnabled||!piano.paused)return;
  piano.play().catch(()=>{
    if(musicEnabled&&piano.paused&&!document.hidden){
      showLabel(musicButton,'♫ Play music');
      musicButton.setAttribute('aria-pressed','false');
    }
  });
}
musicButton.onclick=()=>{
  musicEnabled=musicButton.getAttribute('aria-pressed')!=='true';
  try{localStorage.setItem('maruay-music',musicEnabled?'on':'off')}catch{}
  showMusicState();
  if(musicEnabled)startSoundtrack();else piano.pause();
};
showMusicState();
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)piano.pause();
  else if(mode!=='intro')startSoundtrack();
});

$('download').onclick=async e=>{
  const link=e.currentTarget;
  if(typeof window.showSaveFilePicker==='function' && photoFile){
    e.preventDefault();
    try{
      const handle=await window.showSaveFilePicker({suggestedName:link.download,types:[{description:tr('PNG picture'),accept:{'image/png':['.png']}}]});
      const writer=await handle.createWritable();
      await writer.write(photoFile);
      await writer.close();
      showLabel($('photoHint'),['File saved as {0}',handle.name]);
    }catch(err){if(err.name!=='AbortError')fallbackDownload(link)}
    return;
  }
  if(navigator.maxTouchPoints>0 && photoFile && navigator.canShare?.({files:[photoFile]})){
    e.preventDefault();
    try{await navigator.share({files:[photoFile]})}
    catch(err){if(err.name!=='AbortError')fallbackDownload(link)}
    return;
  }
  showLabel($('photoHint'),['Check Downloads for {0}.',link.download]);
};
function fallbackDownload(link){
  const a=document.createElement('a');
  a.href=link.href;a.download=link.download;document.body.append(a);a.click();a.remove();
  showLabel($('photoHint'),['Check Downloads for {0}.',link.download]);
}

$('tapMaruay').onclick=()=>{
  const sprite=$('flyingCrown');
  const intro=$('intro').getBoundingClientRect();
  const cameo=document.querySelector('.cameo').getBoundingClientRect();
  const board=canvas.getBoundingClientRect();
  const sky=document.querySelector('.invitation').getBoundingClientRect().top-board.top;
  const scale=Math.min(1.15,Math.max(0,(sky*H/board.height-16)/92));
  const startX=board.left+(W-66-8*scale)*board.width/W;
  const startY=board.top+sky/2+32*scale*board.height/H;
  const endX=cameo.left+cameo.width/2;
  const endY=cameo.top+4;
  sprite.hidden=false;
  sprite.style.left=(endX-intro.left)+'px';
  sprite.style.top=(endY-intro.top)+'px';
  sprite.getAnimations().forEach(anim=>anim.cancel());
  const dx=startX-endX,dy=startY-endY;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    sprite.animate([{transform:'translate(-50%,-50%) translate('+dx+'px,'+dy+'px) rotate(-14deg)'},{transform:'translate(-50%,-50%) rotate(6deg)'}],{duration:650,easing:'cubic-bezier(.45,.01,.8,1)'});
  }
  showLabel($('tapMaruay'),'Drop again ↻');
};

showLabel($('levelName'),['{0}/{1} · {2}',1,levels.length,levels[0].name]);

showLife();
window.addEventListener('maruaylanguage',()=>{
  held=false;
  $('loss').querySelector('img').alt=tr(custom?'Your meme face':'Bint crying');
  if(shownRuns.length)displayBoard(shownRuns);
  if(mode==='photo'||mode==='lost')drawResultCard();
  else if(mode!=='gate')draw();
});
