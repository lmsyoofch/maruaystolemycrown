const puinoonPhoto=new Image();
puinoonPhoto.src='puinoon.jpg';
// Stage artwork and mechanics. Coordinates use the same 480 × 530 stage as the ranked game.
const laterStages = [
  {name:'Bint’s Dressing Room', target:'lipsticks', goal:5, time:32, speed:155, sky:['#392034','#86536c','#efbd95'], rush:'Floor racks ahead · climb over them!', hint:'Catch Bint’s red lipsticks with the crown. Dive under hanging clothes. After halfway, climb over floor racks too.'},
  {name:'Bint’s First Guitar Lesson', target:'picks', goal:5, time:32, speed:160, sky:['#203547','#436477','#dda579'], rush:'Moving picks · follow the beat!', hint:'Catch the gold guitar picks and dodge the speakers. Picks sway after halfway. Catch one on the beat for +50.'},
  {name:'Bint’s Fanmeet Photo Call', target:'cameras', goal:5, time:36, speed:165, sky:['#263447','#70465e','#d39c91'], rush:'Moving cameras · catch five!', hint:'Touch the gold cameras with the crown to snap photos. Keep Maruay clear of the microphones.'},
  {name:'The Spicy Som Tam Sprint', target:'ingredients', goal:6, time:38, speed:168, sky:['#43332c','#a75d42','#e8b46d'], rush:'Hot kitchen · wrong orders cost a heart!', hint:'Match your crown to the ingredient on the recipe card. Dodge the baskets with Maruay. A wrong ingredient breaks your combo and costs a heart after halfway.'},
  {name:'Bint’s Birthday Fanmeet', target:'light sticks', goal:6, time:40, speed:172, sky:['#232335','#684057','#dda497'], rush:'Spotlights swinging · lights are moving!', playHint:'Catch 6 pink light sticks with the crown. Dodge red spotlights.', hint:'Catch pink heart light sticks with the crown. Dodge red spotlights.'}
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
      event([travel>=routeEnd/2?'−1 LIFE · Need {0}':'Still need {0}',nextIngredient()]);return;
    }
  }
  hitCannon(x,o.z);
  if(level===7)event(['{0}{1}',['Snap! {0} photos',levelHits],levelHits>=goal?' · Goal met!':'']);
  if(level===6 && onGuitarBeat()){
    points+=50;hitLabel.label='+'+(Number(hitLabel.label)+50);event('On the beat! +50 bonus');
  }
}
function audience(x,y,width,height,count){
  const live=mode==='chase'||mode==='reunion'||mode==='aim';
  const beat=live?t*3:0;
  const glow=['#ffe0a8','#ffb5ce','#a7dfd1'];
  g.save();
  g.translate(x,y);
  g.beginPath();
  g.rect(0,0,width,height);
  g.clip();
  g.lineCap='round';
  for(let row=0;row<2;row++){
    const colour=row?'#3e3045':'#654457';
    const spacing=height*(row?.34:.27);
    const radius=spacing*.28;
    const drift=live?travel*(row?.12:.07):0;
    const first=Math.floor(drift/spacing);
    for(let i=first-1;i<first+width/spacing+2;i++){
      const phase=i*2.4+row;
      const cx=i*spacing-drift+Math.sin(phase)*radius*.35;
      const cy=height*(row?.65:.38)+radius*(.52*Math.cos(phase)+.24*Math.sin(beat+phase));
      ellipse(cx,cy,radius,radius*1.18,colour);
      ellipse(cx,cy+radius*3,radius*2.1,radius*2.18,colour);
      if(i%3!==0){
        const side=i%2===0?1:-1;
        const elbow=cx+side*radius*1.9;
        const hand=elbow+radius*.65*Math.sin(beat+phase);
        line(cx+side*radius,cy+radius*2,elbow,cy+radius*.9,colour,radius*.8);
        line(elbow,cy+radius*.9,hand,cy-radius*1.25,colour,radius*.7);
        if(i%3===1 && cx<width*Math.min(count,8)/8)
          line(hand,cy-radius*1.3,hand+side*radius*.45,cy-radius*2.5,glow[Math.abs(i+row)%3],radius*.55);
      }
    }
    g.fillStyle=colour;
    g.fillRect(0,height*(row?.91:.61),width,height);
  }
  g.restore();
}
function stageBackdrop(){
  if(level===5){
    for(let x=12-(travel*.30%116);x<W;x+=116){
      g.fillStyle='#ac7978';g.fillRect(x,335,58,93);
      g.fillStyle='#654958';g.fillRect(x+5,341,48,81);
      poly([[x+9,345],[x+35,345],[x+9,388]],'#826174');
      for(let j=0;j<3;j++)for(const edge of [2,56])ellipse(x+edge,348+j*29,2,2,'#efca9c');
    }
  }else if(level===6){
    for(let i=0;i<6;i++)line(0,380+i*8,W,356+i*8,'#b19171',1.5);

  }else if(level===7){
    for(let x=-(travel*.18%120);x<W;x+=120){
      g.fillStyle='#594454';g.fillRect(x,326,116,92);
      line(x+8,334,x+108,334,'#7f606b',2);
      poly([[x+57,354],[x+61,364],[x+72,367],[x+61,370],[x+57,380],[x+53,370],[x+42,367],[x+53,364]],'#9c7982');
    }
  }else if(level===8){
    for(let i=-1;i<17;i++){
      const x=i*32-(travel*.15%64);
      const fabric=i%2?'#a75d59':'#dcb98d';
      g.fillStyle=fabric;g.fillRect(x,60,32,10);
      ellipse(x+16,70,16,4,fabric);
    }
    const ingredient=nextIngredient();
    g.fillStyle='#fff2d9';g.fillRect(352,73,117,36);
    drawIngredient(ingredient,447,91,.62);
    text('Recipe',362,97,16,'#3a2830');
  }else{
    for(let x=40-(travel*.17%100);x<W;x+=100)poly([[x,60],[x+12,60],[x+68,385],[x-64,385]],'#ffffff0c');
    audience(0,380,W,73,levelHits);
  }
}
function drawIngredient(ingredient,x,z,scale){
  g.save();g.translate(x,z);g.scale(scale,scale);
  g.lineJoin='round';g.lineCap='round';
  if(ingredient==='lime'){
    // A cut lime shows both the green rind and the pale spokes.
    ellipse(0,0,21,21,'#28492f');ellipse(0,0,19,19,'#67b44a');
    ellipse(0,0,15,15,'#c6ec76');
    for(let i=0;i<7;i++){
      const angle=i*Math.PI*2/7+.2;
      line(0,0,14*Math.cos(angle),14*Math.sin(angle),'#ffface',2);
    }
    ellipse(0,0,3,3,'#fff6c9');
  }else{
    g.beginPath();g.moveTo(-23,10);g.bezierCurveTo(-7,12,0,0,5,-10);
    g.bezierCurveTo(9,-19,23,-12,18,-2);g.bezierCurveTo(10,15,-9,20,-23,10);
    g.closePath();g.fillStyle='#fb4353';g.fill();g.strokeStyle='#682538';g.lineWidth=2;g.stroke();
    line(12,-12,17,-20,'#38672f',5);line(17,-20,22,-20,'#38672f',4);
    line(1,7,7,1,'#ffaf93',2);
  }
  g.restore();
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
    }else if(level===6){
      g.fillStyle='#b79478';g.fillRect(x-17,z-22,34,44);
      g.fillStyle='#28333d';g.fillRect(x-15,z-20,30,40);
      ellipse(x,z-11,5,5,'#9eada7');
      ellipse(x,z+7,11,11,'#94a69e');ellipse(x,z+7,8,8,'#424a50');
      ellipse(x,z+7,4,4,'#b5b6a9');
    }else if(level===7){
      line(x-12,z+20,x+4,z-7,'#232b39',8);
      ellipse(x+6,z-8,11,14,'#392f42',.5);ellipse(x+6,z-10,9,11,'#cf8992',.5);
      line(x+1,z-12,x+12,z-6,'#7a495a',2);

    }else{
      if(level===9){
        line(x,60,x,z-14,'#584954',2);
        poly([[x-16,z-12],[x+12,z-12],[x+18,z+8],[x-10,z+13]],'#ac3d50');
        line(x-18,z-9,x-18,z-19,'#5b4050',3);
        line(x-18,z-19,x+12,z-19,'#5b4050',3);
        line(x+12,z-19,x+12,z-12,'#5b4050',3);
        ellipse(x-10,z-4,3,3,'#eab790');ellipse(x+4,z+10,13,4,'#ffe9b5',-.18);
        return;
      }
      if(level===8){
        g.beginPath();g.arc(x,z,15,Math.PI,2*Math.PI);g.strokeStyle='#ffdaa0';g.lineWidth=4;g.stroke();
        poly([[x-22,z-2],[x+22,z-2],[x+16,z+18],[x-16,z+18]],'#cd9054');
        for(let k=-1;k<=1;k++)line(x+k*9,z,x+k*7,z+15,'#704738',2);
        line(x-18,z+7,x+18,z+7,'#f7cb87',3);
        return;
      }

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
    g.fillStyle='#fff8db';g.fillRect(x+12,z-8,5,4);line(x-17,z+8,x-11,z+8,'#a76a4f',2);

  }else if(level===8){
    drawIngredient(o.ingredient,x,z,1);

  }else{
    line(x,z+5,x,z+22,'#fff0c7',6);
    g.beginPath();g.moveTo(x,z+9);g.bezierCurveTo(x-24,z-6,x-11,z-23,x,z-12);
    g.bezierCurveTo(x+11,z-23,x+24,z-6,x,z+9);g.fillStyle='#ff82ae';g.fill();g.strokeStyle='#823c60';g.lineWidth=2;g.stroke();ellipse(x-6,z-11,3,2,'#ffe0eb',-.5);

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
