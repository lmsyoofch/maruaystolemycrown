// Stage artwork and mechanics. Coordinates use the same 480 × 530 stage as the ranked game.
const laterStages = [
  {name:'Bint’s Dressing Room', target:'lipsticks', goal:5, time:32, speed:155, sky:['#392034','#86536c','#efbd95'], rush:'Floor racks ahead · climb over them!', hint:'Catch Bint’s red lipsticks with the crown. Dive under hanging clothes. After halfway, climb over floor racks too.'},
  {name:'Bint’s First Guitar Lesson', target:'picks', goal:5, time:32, speed:160, sky:['#203547','#436477','#dda579'], rush:'Moving picks · follow the beat!', hint:'Catch the gold guitar picks and avoid microphones. Picks sway after halfway. Catch one on the beat for +50.'},
  {name:'Bint’s Fanmeet Photo Call', target:'cameras', goal:5, time:36, speed:165, sky:['#263447','#70465e','#d39c91'], rush:'Moving cameras · catch five!', hint:'Touch the gold cameras with the crown to snap photos. Keep Maruay clear of the microphones.'},
  {name:'The Spicy Som Tam Sprint', target:'ingredients', goal:6, time:38, speed:168, sky:['#43332c','#a75d42','#e8b46d'], rush:'Hot kitchen · wrong orders cost a heart!', hint:'Wrong orders reset your combo and cost a heart after halfway. Follow the recipe above. Choose lime or chilli from each pair with your crown.'},
  {name:'Bint’s Birthday Fanmeet', target:'light sticks', goal:6, time:40, speed:172, sky:['#232335','#684057','#dda497'], rush:'Spotlights swinging · lights are moving!', hint:'Catch 6 pink heart light sticks with the crown. Keep Maruay away from the red spotlights or lose a heart.'}
];
const recipe=['lime','chilli','lime','lime','chilli','lime','chilli','chilli'];
const nextIngredient=()=>recipe[levelHits%recipe.length];
const guitarBeat=()=> (travel/speed)%0.5;
const onGuitarBeat=()=>Math.min(guitarBeat(),0.5-guitarBeat())<0.10;
let lastGuitarBeat=-1;

function prepareStageObjects(){
  lastGuitarBeat=-1;
  if(level===5){
    objs.filter(o=>o.type==='light').forEach((o,i)=>{o.floor=i>=4 && i%2===0;if(o.floor)o.base=235});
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
function collectStageTarget(o,x){
  if(level===8){
    for(const peer of objs)if(peer.x===o.x)peer.hit=true;
    if(o.ingredient!==nextIngredient()){
      if(travel>=routeEnd/2){hitLamp();if(mode==='lost')return;}
      reactionEmoji='🥳';reactionUntil=t+1.5;streak=0;
      event((travel>=routeEnd/2?'−1 LIFE · Need ':'Still need ')+nextIngredient());return;
    }
  }
  hitCannon(x,o.z);
  if(level===7)event('Snap! '+levelHits+' photos'+(levelHits>=goal?' · Goal met!':''));
  if(level===6 && onGuitarBeat()){
    points+=50;hitLabel.label='+'+(Number(hitLabel.label)+50);event('On the beat! +50 bonus');
  }
}
function audience(x,y,width,height,count){
  const lit=Math.min(6,count);
  for(let i=0;i<6;i++){
    for(let j=0;j<8;j++){
      const u=x+width*(i+(j%4+.5)/4)/6,v=y+height*(j<4?.30:.78);
      line(u,v,u-1,v+6,i<lit?'#e8c288':'#554956',2);
      ellipse(u,v,2.6,3.5,i<lit?['#ffd388','#ffacbe','#a2ddca'][j%3]:'#635667');
    }
  }
  for(let i=6;i<count;i++)ellipse(x+(i-4)*width/4,y-3,3,4,'#fff2b2');
}
function stageBackdrop(){
  if(level===5){
    for(let x=24-(travel*.30%86);x<W;x+=86){
      g.fillStyle='#ac7978';g.fillRect(x,335,58,93);
      g.fillStyle='#654958';g.fillRect(x+5,341,48,81);
      for(let j=0;j<4;j++)ellipse(x+2,346+j*21,2.4,2.4,'#ffe0a6');
    }
  }else if(level===6){
    for(let i=0;i<6;i++)line(0,380+i*8,W,356+i*8,'#b19171',1.5);
    text(onGuitarBeat()?'♪':'♫',430,120,onGuitarBeat()?30:24,'#ffe09a');
  }else if(level===7){
    for(let x=-(travel*.18%120);x<W;x+=120){
      g.fillStyle='#594454';g.fillRect(x,326,116,92);
      text('BINT',x+57,353,14,'#b9959d','center');
      text('✦',x+56,384,13,'#b9959d','center');
    }
  }else if(level===8){
    for(let x=0;x<W;x+=32){
      g.fillStyle=x%64?'#ab504c':'#f3ca91';g.fillRect(x,60,32,15);
    }
    text('Recipe · '+nextIngredient().toUpperCase(),240,107,20,'#fff3c7','center');
  }else{
    for(let x=40-(travel*.17%100);x<W;x+=100)poly([[x,60],[x+12,60],[x+68,385],[x-64,385]],'#ffffff0c');
    audience(12,397,456,48,levelHits);
  }
}
function stageObject(o,x){
  if(o.hit)return;
  const z=o.z;
  if(o.type==='light'){
    if(level===5){
      if(o.floor){
        line(x, z, x, 450,'#8a695f',5);
        line(x-20,z,x+20,z,'#e9caa7',4);
        poly([[x-15,z],[x+12,z],[x+20,z+50],[x-20,z+50]],'#c07b8c');return;
      }
      g.fillStyle='#634851';g.fillRect(x-20,60,40,z-92);
      line(x-24,z-32,x+24,z-32,'#efcf9c',4);
      for(let k=-1;k<=1;k++)poly([[x+k*14-4,z-28],[x+k*14+4,z-28],[x+k*14+9,z+18],[x+k*14-9,z+18]],k?'#a74f68':'#e5ac94');
    }else if(level===7){
      line(x-12,z+20,x+4,z-7,'#232b39',8);
      ellipse(x+6,z-8,11,14,'#ec8791',.5);
      line(x+1,z-12,x+12,z-6,'#7a495a',2);
    }else{
      if(level===9){
        line(x,60,x,z-14,'#584954',2);
        poly([[x-16,z-12],[x+12,z-12],[x+18,z+8],[x-10,z+13]],'#ac3d50');
        ellipse(x+4,z+10,13,4,'#ffe9b5',-.18);
        text('DODGE',x,z-22,12,'#ffe1d9','center');return;
      }
      const icon=level===6?'🎙️':'🧺';
      text(icon,x,z+12,32,'#fff3d7','center');
    }
    return;
  }
  if(level===5){
    g.save();g.translate(x,z);g.rotate(.22);
    g.fillStyle='#302332';g.fillRect(-9,1,18,20);
    g.fillStyle='#ecca82';g.fillRect(-8,-5,16,9);
    poly([[-6,-5],[-6,-16],[2,-25],[5,-24],[6,-20],[6,-5]],'#f73553');
    line(-4,-15,2,-21,'#ffb1ae',2);g.restore();
  }else if(level===6){
    if(onGuitarBeat())ellipse(x,z,24,24,'#ffdf8366');
    poly([[x-14,z-10],[x,z-15],[x+14,z-10],[x+10,z+4],[x,z+16],[x-10,z+4]],'#ffe0a1');
    text('♪',x,z+4,15,'#694557','center');
  }else if(level===7){
    g.fillStyle='#ffe09a';g.fillRect(x-20,z-11,40,25);g.fillRect(x-11,z-17,15,8);
    ellipse(x+2,z+1,10,10,'#34354a');ellipse(x+2,z+1,6,6,'#70abba');ellipse(x+4,z-2,2,2,'#effaf1');
    g.fillStyle='#fff8db';g.fillRect(x+12,z-8,5,4);
  }else if(level===8){
    if(o.ingredient==='lime'){ellipse(x,z,14,14,'#7daf54');ellipse(x,z,10,10,'#cfe98c');line(x-7,z,x+7,z,'#eff5b2',2)}
    else{poly([[x-15,z+10],[x+1,z+4],[x+8,z-11],[x+15,z-6],[x+10,z+5],[x,z+12]],'#ff7367');line(x+10,z-8,x+13,z-15,'#99bb67',3)}
  }else{
    line(x,z+5,x,z+22,'#fff0c7',6);
    g.beginPath();g.moveTo(x,z+9);g.bezierCurveTo(x-24,z-6,x-11,z-23,x,z-12);
    g.bezierCurveTo(x+11,z-23,x+24,z-6,x,z+9);g.fillStyle='#ff82ae';g.fill();
    text('CATCH',x,z-24,12,'#ffe6ab','center');
  }
}

// Distant landmarks and nearby ground details pass at different speeds.
function drawTravellingScenery(){
  g.save();
  const spacing=142, offset=(travel*.24)%spacing;
  for(let x=-offset;x<W+spacing;x+=spacing){
    if(level===3 || level===5){
      g.fillStyle=level===3?'#37685f':'#664555';g.fillRect(x,384,6,57);
    }else if(level===6){
      for(let fret=0;fret<3;fret++)line(x+fret*44,376,x+fret*44+2,424,'#b69d7e',2);
    }else if(level===7){
      line(x,391,x,440,'#50424d',3);ellipse(x,389,5,5,'#ae8c87');
      line(x,401,x+spacing,401,'#975c68',3);
    }else if(level===8 || level===2){
      line(x,374,x+spacing,374,'#8f6358',2);
      for(let a=0;a<3;a++)poly([[x+a*38,374],[x+a*38+9,387],[x+a*38+18,374]],'#eab48b');
    }else if(level===9){
      ellipse(x,370,10,10,'#6a475a');ellipse(x,389,16,14,'#6a475a');
    }
  }
  const edge=level===4?472:453;
  g.fillStyle=level===4?'#303349':'#674c52';g.fillRect(0,edge,W,H-edge);
  line(0,edge,W,edge,level===4?'#79798e':'#d5b58e',3);
  for(let x=-(travel*.83%75);x<W+75;x+=75){
    line(x,edge+4,x-33,H,'#987e80',2);
    if(level===4)ellipse(x+21,edge+32,12,4,'#55556b',-.15);
  }
  g.restore();
}

// Landmarks pass once per flight with open sky between them.
function drawDistantPlanet(distance){
  const drift=distance*.22;
  const worlds=[[360,147],[1030,170],[1690,125]];
  worlds.forEach(([origin,z],i)=>{
    const x=origin-drift;
    if(x< -55 || x>W+55)return;
    g.save();g.translate(x,z);
    if(i===0){
      ellipse(0,0,29,24,'#ab758b');
      g.beginPath();g.ellipse(0,0,48,7,-.32,0,Math.PI*2);
      g.strokeStyle='#dfb58d';g.lineWidth=3;g.stroke();
    }else if(i===1){
      g.beginPath();g.arc(0,0,24,0,Math.PI*2);g.clip();
      ellipse(0,0,24,24,'#9bcac4');ellipse(10,-5,24,24,'#344857');
    }else{
      ellipse(0,0,33,21,'#b98f77');
      g.beginPath();g.ellipse(0,0,33,21,0,0,Math.PI*2);g.clip();
      for(const y of [-10,2,13])line(-35,y-4,35,y+4,'#ddbc8d',3);
    }
    g.restore();
  });
}
