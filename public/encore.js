// Encore artwork and mechanics. Coordinates use the same 480 × 530 stage as the ranked game.
const encoreStages = [
  {name:'Maruay’s Dressing Room Raid', target:'brooches', goal:4, time:32, speed:155, sky:['#392034','#86536c','#efbd95'], hint:'Dive below the costume rails. Catch gold brooches with the crown.'},
  {name:'Bint’s First Guitar Lesson', target:'picks', goal:4, time:32, speed:160, sky:['#203547','#436477','#dda579'], hint:'Catch the picks. Match the glowing beat for 50 extra encore points.'},
  {name:'Mae Kru’s Shadow Theatre', target:'tickets', goal:5, time:36, speed:165, sky:['#4c313c','#bd8c65','#f4dca0'], hint:'Watch the shadow screen. A hanging kite means dive. A rising fan means climb.'},
  {name:'The Spicy Som Tam Sprint', target:'ingredients', goal:5, time:38, speed:168, sky:['#43332c','#a75d42','#e8b46d'], hint:'Follow the recipe above. Choose lime or chilli from each pair with your crown.'},
  {name:'Bint’s Birthday Fanmeet', target:'fan lights', goal:5, time:40, speed:172, sky:['#232335','#684057','#dda497'], hint:'Light five audience sections to unlock Bint’s birthday bow. Extra lights join your photo.'}
];
const encoreRecipe=['lime','chilli','lime','lime','chilli','lime','chilli','chilli'];
const nextIngredient=()=>encoreRecipe[levelHits%encoreRecipe.length];
const guitarBeat=()=> (travel/speed)%0.5;
const onGuitarBeat=()=>Math.min(guitarBeat(),0.5-guitarBeat())<0.10;
let lastGuitarBeat=-1;

function prepareEncoreObjects(){
  lastGuitarBeat=-1;
  if(level===7){
    objs.filter(o=>o.type==='light').forEach((o,i)=>{o.hanging=i%2===0;o.z=o.hanging?168:224});
  }
  if(level===8){
    objs.filter(o=>o.type==='cannon').forEach((o,i)=>{
      o.z=190;o.ingredient=i%2?'chilli':'lime';
      objs.push({...o,z:330,ingredient:i%2?'lime':'chilli'});
    });
  }
}
function guitarTick(){
  const beat=Math.floor(travel/speed*2);
  if(beat===lastGuitarBeat)return;
  lastGuitarBeat=beat;
  if(!musicEnabled || document.hidden || cueAudio?.state!=='running')return;
  const note=cueAudio.createOscillator(),amp=cueAudio.createGain(),now=cueAudio.currentTime;
  note.type='triangle';note.frequency.value=[330,392,494,392][beat%4];
  amp.gain.setValueAtTime(.055,now);amp.gain.exponentialRampToValueAtTime(.001,now+.16);
  note.connect(amp);amp.connect(cueAudio.destination);note.start(now);note.stop(now+.17);
  note.onended=()=>{note.disconnect();amp.disconnect()};
}
function collectEncoreTarget(o,x){
  if(level===8){
    for(const peer of objs)if(peer.x===o.x)peer.hit=true;
    if(o.ingredient!==nextIngredient()){
      reactionEmoji='🥳';reactionUntil=t+1.5;streak=0;
      event('Oops! Still need '+nextIngredient());return;
    }
  }
  hitCannon(x,o.z);
  if(level===6 && onGuitarBeat()){
    points+=50;hitLabel.label='+'+(Number(hitLabel.label)+50);event('On the beat! +50 bonus');
  }
}
function audience(x,y,width,height,count){
  const lit=Math.min(5,count);
  for(let i=0;i<5;i++){
    for(let j=0;j<8;j++){
      const u=x+width*(i+(j%4+.5)/4)/5,v=y+height*(j<4?.30:.78);
      line(u,v,u-1,v+6,i<lit?'#e8c288':'#554956',2);
      ellipse(u,v,2.6,3.5,i<lit?['#ffd388','#ffacbe','#a2ddca'][j%3]:'#635667');
    }
  }
  for(let i=5;i<count;i++)ellipse(x+(i-4)*width/4,y-3,3,4,'#fff2b2');
}
function encoreBackdrop(){
  if(level===5){
    for(let x=24;x<W;x+=86){
      g.fillStyle='#ac7978';g.fillRect(x,335,58,93);
      g.fillStyle='#654958';g.fillRect(x+5,341,48,81);
      for(let j=0;j<4;j++)ellipse(x+2,346+j*21,2.4,2.4,'#ffe0a6');
    }
  }else if(level===6){
    for(let i=0;i<6;i++)line(0,380+i*8,W,356+i*8,'#b19171',1.5);
    text(onGuitarBeat()?'♪':'♫',430,120,onGuitarBeat()?30:24,'#ffe09a');
  }else if(level===7){
    g.fillStyle='#e7c38d';g.fillRect(308,74,149,77);
    const next=objs.find(o=>o.type==='light'&&!o.hit&&o.x-travel>=X-20);
    if(next){
      text(next.hanging?'◆':'◒',382,110,28,'#503747','center');
      text(next.hanging?'↓ DIVE':'↑ CLIMB',382,138,15,'#503747','center');
    }
  }else if(level===8){
    for(let x=0;x<W;x+=32){
      g.fillStyle=x%64?'#ab504c':'#f3ca91';g.fillRect(x,60,32,15);
    }
    text('Recipe · '+nextIngredient().toUpperCase(),240,107,20,'#fff3c7','center');
  }else{
    for(let x=40;x<W;x+=100)poly([[x,60],[x+12,60],[x+68,385],[x-64,385]],'#ffffff0c');
    audience(12,397,456,48,levelHits);
  }
}
function encoreObject(o,x){
  if(o.hit)return;
  const z=o.z;
  if(o.type==='light'){
    if(level===5){
      g.fillStyle='#634851';g.fillRect(x-20,60,40,z-92);
      line(x-24,z-32,x+24,z-32,'#efcf9c',4);
      for(let k=-1;k<=1;k++)poly([[x+k*14-4,z-28],[x+k*14+4,z-28],[x+k*14+9,z+18],[x+k*14-9,z+18]],k?'#a74f68':'#e5ac94');
    }else if(level===7){
      if(o.hanging){line(x,60,x,z,'#5c4651',3);poly([[x,z-30],[x+20,z],[x,z+19],[x-20,z]],'#584151')}
      else{line(x,z,x,455,'#594151',6);ellipse(x,z,24,19,'#654957')}
    }else{
      const icon=level===6?'🎙️':level===8?'🧺':'🎈';
      text(icon,x,z+12,32,'#fff3d7','center');
    }
    return;
  }
  if(level===5){
    poly([[x,z-18],[x+15,z],[x,z+18],[x-15,z]],'#ffd37a');ellipse(x,z,6,9,'#a33a63');
  }else if(level===6){
    if(onGuitarBeat())ellipse(x,z,24,24,'#ffdf8366');
    poly([[x-14,z-10],[x,z-15],[x+14,z-10],[x+10,z+4],[x,z+16],[x-10,z+4]],'#ffe0a1');
    text('♪',x,z+4,15,'#694557','center');
  }else if(level===7){
    g.fillStyle='#ffdfa1';g.fillRect(x-19,z-10,38,20);text('★',x,z+6,16,'#875164','center');
  }else if(level===8){
    if(o.ingredient==='lime'){ellipse(x,z,14,14,'#7daf54');ellipse(x,z,10,10,'#cfe98c');line(x-7,z,x+7,z,'#eff5b2',2)}
    else{poly([[x-15,z+10],[x+1,z+4],[x+8,z-11],[x+15,z-6],[x+10,z+5],[x,z+12]],'#ff7367');line(x+10,z-8,x+13,z-15,'#99bb67',3)}
  }else{
    line(x,z+4,x-4,z+20,'#efd7b9',4);ellipse(x,z-5,8,13,'#ffcd86',.25);
  }
}
