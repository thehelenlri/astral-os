const $ = id => document.getElementById(id);
const canvas = $("canvas");
const ctx = canvas.getContext("2d");
const W=800,H=450;
const green="#9de8cc",gold="#dfbb7d";
let fa=(localStorage.getItem("astral-main-language") || localStorage.getItem("astral-language"))==="fa";
let sound=false,audio;
let game=0,s={},running=false,paused=false;
let keys={},pressed={},last=0;
const tr=(en,ir)=>fa?ir:en;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rand=(a,b)=>a+Math.random()*(b-a);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

const games=[
 ["LUNAR LANDER","فرود روی ماه",
 "Land safely using your thrusters.",
 "با کنترل موتور و سوخت روی ماه فرود بیا."],
 ["DEEP SPACE INVADERS","مهاجمان فضایی",
 "Destroy enemy waves and survive.",
 "موج سفینه های دشمن را نابود کن."],
 ["BLACK HOLE ESCAPE","فرار از سیاهچاله",
 "Escape the gravitational field.",
 "از جاذبه سیاهچاله فرار کن."],
 ["MARS ROVER","مریخ نورد",
 "Collect samples and return to base.",
 "نمونه های مریخ را جمع کن و به پایگاه برگرد."],
 ["SIGNAL 1977","سیگنال ۱۹۷۷",
 "Tune mysterious radio transmissions.",
 "فرکانس سیگنال های ناشناخته را پیدا کن."],
 ["ORBITAL DOCKING","اتصال مداری",
 "Dock with the space station.",
 "سفینه را به ایستگاه فضایی متصل کن."],
 ["LOST IN SPACE","گمشده در فضا",
 "Repair your ship before oxygen runs out.",
 "قبل از اتمام اکسیژن سفینه را تعمیر کن."]
];

const stars=Array.from({length:150},()=>({
 x:rand(0,W),y:rand(0,H),r:rand(1,2.4)
}));

function beep(freq=440,duration=.08){
 if(!sound)return;
 try{
 audio=audio||new AudioContext();
 audio.resume();
 const o=audio.createOscillator();
 const g=audio.createGain();
 o.type="square";o.frequency.value=freq;
 g.gain.value=.035;
 o.connect(g);g.connect(audio.destination);
 o.start();o.stop(audio.currentTime+duration);
 }catch{}
}

function rect(x,y,w,h,color){
 ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
}
function text(t,x,y,color=green,size=15){
 ctx.fillStyle=color;
 ctx.font=size+"px monospace";
 ctx.fillText(t,x,y);
}
function circle(x,y,r,color){
 ctx.fillStyle=color;ctx.beginPath();
 ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
}
function ship(x,y,a=0,color=green,fire=false){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);
 ctx.strokeStyle=color;ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(0,-16);
 ctx.lineTo(-12,12);ctx.lineTo(0,7);
 ctx.lineTo(12,12);ctx.closePath();ctx.stroke();
 if(fire){
 ctx.fillStyle=gold;ctx.beginPath();
 ctx.moveTo(-5,12);ctx.lineTo(0,rand(22,35));
 ctx.lineTo(5,12);ctx.fill();
 }
 ctx.restore();
}
function space(){
 rect(0,0,W,H,"#050911");
 for(const p of stars)rect(p.x,p.y,p.r,p.r,"#829d9b");
}
function down(k){return !!keys[k]}
function hit(k){
 const v=pressed[k];delete pressed[k];return !!v;
}

window.addEventListener("keydown",e=>{
 if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"].includes(e.code)){
 if(!$("game").hidden)e.preventDefault();
 }
 if(!keys[e.code])pressed[e.code]=true;
 keys[e.code]=true;
 if(e.code==="Escape"&&running)togglePause();
});
window.addEventListener("keyup",e=>delete keys[e.code]);
window.addEventListener("blur",()=>{keys={};pressed={};});

document.querySelectorAll("[data-key]").forEach(b=>{
 const k=b.dataset.key;
 b.onpointerdown=e=>{
 e.preventDefault();b.setPointerCapture(e.pointerId);
 keys[k]=true;pressed[k]=true;
 };
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>delete keys[k];
});

function init(){
 keys={};pressed={};
 s={x:400,y:90,vx:0,vy:0,angle:0,
 score:0,time:0,fuel:100,life:3,
 wave:1,bullets:[],enemies:[],rocks:[],
 samples:[],cool:0,oxygen:100,
 frequency:1420,target:rand(1300,1540),
 found:0,repairs:0,code:0};

 if(game===1){
 s.y=400;
 makeWave();
 }
 if(game===2){
 s.x=80;s.y=220;s.energy=100;
 for(let i=0;i<14;i++)s.rocks.push({
 x:rand(100,780),y:rand(20,430),r:rand(8,18)
 });
 }
 if(game===3){
 s.x=65;s.y=355;
 for(let i=0;i<7;i++)s.samples.push({
 x:rand(130,760),y:rand(290,415)
 });
 for(let i=0;i<8;i++)s.rocks.push({
 x:rand(130,760),y:rand(280,420),r:12
 });
 }
 if(game===5){
 s.x=100;s.y=350;
 }
 if(game===6){
 s.x=75;s.y=220;
 s.samples=[
 {x:190,y:95},{x:390,y:355},{x:650,y:90}
 ];
 }
}

function makeWave(){
 s.enemies=[];
 for(let y=0;y<3;y++)
 for(let x=0;x<9;x++)
 s.enemies.push({x:100+x*65,y:55+y*42});
 s.direction=1;
}

function finish(win){
 running=false;paused=false;
 const key="astral-arcade-record-"+game;
 const best=Math.max(s.score,Number(localStorage.getItem(key)||0));
 localStorage.setItem(key,String(best));
 $("message").textContent=win?
 tr("MISSION COMPLETE","ماموریت موفق"):
 tr("MISSION FAILED","ماموریت ناموفق");
 $("instructions").textContent=
 tr("SCORE","امتیاز")+" "+s.score+
 " / "+tr("BEST","رکورد")+" "+best;
 $("start").textContent=tr("PLAY AGAIN","بازی دوباره");
 $("overlay").hidden=false;
 beep(win?880:110,.3);
}

function lunar(dt){
 if(down("ArrowLeft"))s.angle-=2*dt;
 if(down("ArrowRight"))s.angle+=2*dt;
 const fire=down("ArrowUp")&&s.fuel>0;
 if(fire){
 s.vx+=Math.sin(s.angle)*100*dt;
 s.vy-=Math.cos(s.angle)*100*dt;
 s.fuel=Math.max(0,s.fuel-9*dt);
 }
 s.vy+=30*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
 s.x=clamp(s.x,15,785);s.y=Math.max(15,s.y);
 space();
 ctx.fillStyle="#555c64";
 ctx.beginPath();ctx.moveTo(0,450);
 ctx.lineTo(0,380);
 for(let x=0;x<=800;x+=10)
 ctx.lineTo(x,x>310&&x<490?390:
 380+Math.sin(x*.035)*20);
 ctx.lineTo(800,450);ctx.fill();
 rect(330,387,140,4,green);
 text("LANDING ZONE",343,415);
 ship(s.x,s.y,s.angle,green,fire);
 if(s.y>=374){
 const safe=s.x>340&&s.x<460&&
 Math.abs(s.vy)<42&&Math.abs(s.vx)<22&&
 Math.abs(s.angle)<.35;
 s.score=safe?Math.round(s.fuel*10):0;
 finish(safe);
 }
}

function invaders(dt){
 s.x=clamp(s.x+
 ((down("ArrowRight")?1:0)-(down("ArrowLeft")?1:0))*260*dt,18,782);
 s.cool-=dt;
 if(down("Space")&&s.cool<=0){
 s.bullets.push({x:s.x,y:s.y-18,vy:-380});
 s.cool=.18;beep(680);
 }
 let edge=false;
 for(const e of s.enemies){
 e.x+=s.direction*(30+s.wave*12)*dt;
 if(e.x>770||e.x<30)edge=true;
 }
 if(edge){
 s.direction*=-1;
 for(const e of s.enemies)e.y+=18;
 }
 if(s.enemies.length&&Math.random()<dt*(.7+s.wave*.2)){
 const e=s.enemies[Math.floor(Math.random()*s.enemies.length)];
 s.bullets.push({x:e.x,y:e.y,vy:170});
 }
 for(const b of s.bullets){
 b.y+=b.vy*dt;
 if(b.vy<0){
 const e=s.enemies.find(e=>dist(e,b)<20);
 if(e){
 s.enemies=s.enemies.filter(v=>v!==e);
 b.dead=true;s.score+=100;beep(220);
 }
 }else if(dist(s,b)<18){
 b.dead=true;s.life--;
 }
 }
 s.bullets=s.bullets.filter(b=>!b.dead&&b.y>0&&b.y<H);
 space();
 for(const e of s.enemies){
 rect(e.x-12,e.y-8,24,16,"#bc8adf");
 rect(e.x-7,e.y-13,14,5,"#bc8adf");
 rect(e.x-7,e.y-3,4,4,"#050911");
 rect(e.x+3,e.y-3,4,4,"#050911");
 }
 for(const b of s.bullets)rect(b.x,b.y,3,12,b.vy<0?green:gold);
 ship(s.x,s.y);
 if(s.life<=0||s.enemies.some(e=>e.y>375))finish(false);
 else if(!s.enemies.length){
 s.wave++;makeWave();
 }
}

function blackhole(dt){
 const dx=400-s.x,dy=225-s.y;
 const d=Math.max(20,Math.hypot(dx,dy));
 const force=18000/(d*d);
 s.vx+=dx/d*force*dt*60;
 s.vy+=dy/d*force*dt*60;
 if(down("ArrowLeft"))s.vx-=110*dt;
 if(down("ArrowRight"))s.vx+=110*dt;
 if(down("ArrowUp"))s.vy-=110*dt;
 if(down("ArrowDown"))s.vy+=110*dt;
 if(down("Space")&&s.energy>0){
 s.vx-=dx/d*180*dt;
 s.vy-=dy/d*180*dt;s.energy-=15*dt;
 }
 s.vx*=Math.pow(.985,dt*60);
 s.vy*=Math.pow(.985,dt*60);
 s.x+=s.vx*dt;s.y+=s.vy*dt;
 space();
 for(let i=0;i<7;i++){
 ctx.strokeStyle=i%2?gold:"#a85930";
 ctx.beginPath();
 ctx.ellipse(400,225,55+i*9,28+i*7,.35,0,Math.PI*2);
 ctx.stroke();
 }
 circle(400,225,42,"#000");
 for(const r of s.rocks)circle(r.x,r.y,r.r,"#55515b");
 ship(s.x,s.y,Math.atan2(s.vx,-s.vy));
 s.score=Math.floor(s.time*10);
 if(d<48||s.rocks.some(r=>dist(r,s)<r.r+7))finish(false);
 else if(s.x<0||s.x>W||s.y<0||s.y>H){
 if(s.time>8){s.score+=1000;finish(true)}
 else{
 s.x=clamp(s.x,15,785);
 s.y=clamp(s.y,15,435);
 s.vx*=.3;s.vy*=.3;
 }
 }
}

function rover(dt){
 const dx=(down("ArrowRight")?1:0)-(down("ArrowLeft")?1:0);
 const dy=(down("ArrowDown")?1:0)-(down("ArrowUp")?1:0);
 const nx=clamp(s.x+dx*120*dt,15,785);
 const ny=clamp(s.y+dy*120*dt,275,430);
 if(!s.rocks.some(r=>dist(r,{x:nx,y:ny})<r.r+10)){
 s.x=nx;s.y=ny;
 }
 s.fuel-=dt*(dx||dy?.8:.1);
 space();
 rect(0,260,W,190,"#70412e");
 for(let i=0;i<20;i++){
 rect(i*43,280+Math.sin(i*12)*35,30,4,"#945a3c");
 }
 rect(20,320,75,65,"#293c40");
 text("BASE",34,350);
 for(const r of s.rocks)circle(r.x,r.y,r.r,"#3c2925");
 for(const p of s.samples){
 rect(p.x-5,p.y-5,10,10,gold);
 }
 if(hit("Space")){
 const p=s.samples.find(p=>dist(p,s)<30);
 if(p){
 s.samples=s.samples.filter(v=>v!==p);
 s.score+=150;beep(880);
 }
 }
 rect(s.x-15,s.y-8,30,16,"#c6c6b8");
 rect(s.x-8,s.y-15,16,8,"#a4a79a");
 circle(s.x-10,s.y+9,7,"#111");
 circle(s.x+10,s.y+9,7,"#111");
 if(s.fuel<=0)finish(false);
 else if(!s.samples.length&&s.x<95&&s.y>320&&s.y<385){
 s.score+=500;finish(true);
 }
}

function signal(dt){
 if(down("ArrowLeft"))s.frequency-=35*dt;
 if(down("ArrowRight"))s.frequency+=35*dt;
 if(down("ArrowUp"))s.frequency+=5*dt;
 if(down("ArrowDown"))s.frequency-=5*dt;
 s.frequency=clamp(s.frequency,1280,1560);
 const error=Math.abs(s.frequency-s.target);
 const strength=Math.max(0,1-error/90);
 rect(0,0,W,H,"#071510");
 for(let x=0;x<W;x+=40)rect(x,0,1,H,"#16362a");
 for(let y=0;y<H;y+=40)rect(0,y,W,1,"#16362a");
 ctx.strokeStyle=green;ctx.lineWidth=2;
 ctx.beginPath();
 for(let x=0;x<W;x+=3){
 const y=220+Math.sin(x*.08+s.time*4)*
 (8+strength*65)+rand(-18,18)*(1-strength);
 if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
 }
 ctx.stroke();
 text(s.frequency.toFixed(2)+" MHz",30,55,gold,28);
 text("SIGNAL "+Math.round(strength*100)+"%",30,90);
 text("PACKETS "+s.found+"/5",30,390);
 rect(30,110,300,9,"#17372a");
 rect(30,110,300*strength,9,green);
 if(hit("Space")){
 if(error<3){
 s.found++;s.score+=200;beep(1200,.2);
 s.target=rand(1300,1540);
 }else{
 s.score=Math.max(0,s.score-25);beep(100);
 }
 }
 if(s.found>=5)finish(true);
}

function docking(dt){
 const dx=(down("ArrowRight")?1:0)-(down("ArrowLeft")?1:0);
 const dy=(down("ArrowDown")?1:0)-(down("ArrowUp")?1:0);
 s.vx+=dx*55*dt;s.vy+=dy*55*dt;
 if(down("Space")){
 s.vx*=Math.pow(.92,dt*60);
 s.vy*=Math.pow(.92,dt*60);
 }
 s.x+=s.vx*dt;s.y+=s.vy*dt;
 s.fuel-=dt*(Math.abs(dx)+Math.abs(dy))*.8;
 space();
 rect(540,125,170,70,"#768b92");
 rect(585,60,65,200,"#a8b8b8");
 rect(470,75,100,35,"#314e82");
 rect(665,75,100,35,"#314e82");
 rect(515,150,25,22,green);
 ctx.strokeStyle=green;ctx.strokeRect(475,130,45,65);
 text("DOCK",478,120);
 ship(s.x,s.y,Math.PI/2);
 const speed=Math.hypot(s.vx,s.vy);
 text("VELOCITY "+speed.toFixed(1),20,30);
 if(s.x>475&&s.x<520&&s.y>140&&s.y<185&&speed<12){
 s.score=1000+Math.round(s.fuel*5);finish(true);
 }else if((s.x>530&&s.y>110&&s.y<210)||
 s.x<0||s.x>W||s.y<0||s.y>H||s.fuel<=0)finish(false);
}

const walls=[
 {x:250,y:0,w:18,h:170},
 {x:250,y:260,w:18,h:190},
 {x:520,y:0,w:18,h:250},
 {x:520,y:330,w:18,h:120}
];

function lost(dt){
 const dx=(down("ArrowRight")?1:0)-(down("ArrowLeft")?1:0);
 const dy=(down("ArrowDown")?1:0)-(down("ArrowUp")?1:0);
 const nx=clamp(s.x+dx*125*dt,15,785);
 const ny=clamp(s.y+dy*125*dt,15,435);
 if(!walls.some(w=>nx>w.x-10&&nx<w.x+w.w+10&&
 ny>w.y-10&&ny<w.y+w.h+10)){
 s.x=nx;s.y=ny;
 }
 s.oxygen-=dt*1.1;
 rect(0,0,W,H,"#111b24");
 for(let x=0;x<W;x+=40)rect(x,0,1,H,"#25333b");
 for(let y=0;y<H;y+=40)rect(0,y,W,1,"#25333b");
 for(const w of walls)rect(w.x,w.y,w.w,w.h,"#65747b");
 for(const p of s.samples){
 rect(p.x-13,p.y-13,26,26,"#813e39");
 rect(p.x-7,p.y-7,14,14,gold);
 }
 rect(735,195,45,65,"#31574a");
 text("EXIT",735,185);
 if(hit("Space")){
 const p=s.samples.find(p=>dist(p,s)<38);
 if(p){
 s.samples=s.samples.filter(v=>v!==p);
 s.repairs++;s.score+=300;beep(660);
 }
 }
 rect(s.x-8,s.y-10,16,20,"#d4d7ce");
 rect(s.x-6,s.y-8,12,8,"#36596c");
 if(s.oxygen<=0)finish(false);
 else if(s.repairs===3&&s.x>735&&s.y>195&&s.y<260){
 s.score+=500;finish(true);
 }
}

const engines=[lunar,invaders,blackhole,rover,signal,docking,lost];

function hud(){
 const labels=[
 tr("FUEL","سوخت")+": "+Math.ceil(s.fuel)+"% / V: "+s.vy.toFixed(1),
 tr("LIVES","جان")+": "+s.life+" / "+tr("WAVE","موج")+": "+s.wave,
 tr("ENERGY","انرژی")+": "+Math.ceil(s.energy||0)+"%",
 tr("BATTERY","باتری")+": "+Math.ceil(s.fuel)+"% / "+tr("SAMPLES","نمونه ها")+": "+(7-s.samples.length)+"/7",
 tr("SIGNALS","سیگنال ها")+": "+s.found+"/5",
 tr("FUEL","سوخت")+": "+Math.ceil(s.fuel)+"%",
 tr("OXYGEN","اکسیژن")+": "+Math.ceil(s.oxygen)+"% / "+tr("REPAIRS","تعمیرات")+": "+s.repairs+"/3"
 ];
 $("hud").textContent=tr("SCORE","امتیاز")+": "+s.score+
 "  |  "+labels[game]+"  |  "+Math.floor(s.time)+"s";
}

function loop(now){
 const dt=Math.min(.033,(now-last)/1000||0);
 last=now;
 if(running&&!paused){
 s.time+=dt;
 engines[game](dt);
 hud();
 }
 requestAnimationFrame(loop);
}

function openGame(i){
 game=i;init();running=false;paused=false;
 $("menu").hidden=true;
 $("game").hidden=false;
 $("overlay").hidden=false;
 $("gameTitle").textContent=games[i][fa?1:0];
 $("message").textContent=games[i][fa?1:0];
 const hints=[
 ["Arrows: rotate and thrust. Land slowly on the green platform.",
 "کلیدهای جهت دار: چرخش و موتور. به آرامی روی سکوی سبز فرود بیا."],
 ["Left / Right: move. Space: fire.",
 "چپ و راست: حرکت. اسپیس: شلیک."],
 ["Arrows: steer. Space: boost. Survive 8 seconds, then escape.",
 "جهت ها: حرکت. اسپیس: تقویت موتور. پس از ۸ ثانیه فرار کن."],
 ["Arrows: drive. Space: collect nearby samples. Return to base.",
 "جهت ها: حرکت. اسپیس: جمع آوری نمونه نزدیک. سپس بازگشت به پایگاه."],
 ["Left / Right: tune. Up / Down: fine tune. Space: capture at maximum strength.",
 "چپ و راست: فرکانس. بالا و پایین: تنظیم دقیق. اسپیس: ثبت سیگنال قوی."],
 ["Arrows: thrust. Space: brake. Approach the green docking port slowly.",
 "جهت ها: موتور. اسپیس: ترمز. به آرامی به درگاه سبز نزدیک شو."],
 ["Arrows: explore. Space: repair nearby terminals. Find the exit.",
 "جهت ها: حرکت. اسپیس: تعمیر سیستم نزدیک. سپس خروج از سفینه."]
 ];
 $("instructions").textContent=hints[i][fa?1:0];
 $("start").textContent=tr("START MISSION","شروع ماموریت");
 space();hud();
}

function begin(){
 init();running=true;paused=false;
 $("overlay").hidden=true;
 beep(440);
}

function togglePause(){
 if(!running)return;
 paused=!paused;
 $("overlay").hidden=!paused;
 if(paused){
 $("message").textContent=tr("PAUSED","توقف بازی");
 $("instructions").textContent="";
 $("start").textContent=tr("RESUME","ادامه");
 }
}

$("start").onclick=()=>{
 if(paused)togglePause();else begin();
};
$("pause").onclick=togglePause;
$("restart").onclick=begin;
$("back").onclick=()=>{
 running=false;paused=false;
 $("game").hidden=true;$("menu").hidden=false;
 renderMenu();
};
$("fullscreen").onclick=()=>{
 if(document.fullscreenElement)document.exitFullscreen();
 else $("game").requestFullscreen?.();
};
$("sound").onclick=()=>{
 sound=!sound;
 $("sound").textContent=sound?"♫ ON":"♫ OFF";
 beep(550);
};

function thumbnail(c,i){
 const g=c.getContext("2d");
 g.fillStyle="#070e17";g.fillRect(0,0,320,145);
 for(let j=0;j<65;j++){
 g.fillStyle="#75968e";
 g.fillRect((j*73)%320,(j*37)%145,1,1);
 }
 g.strokeStyle=i===2?gold:green;
 g.lineWidth=2;
 if(i===2){
 for(let j=0;j<7;j++){
 g.beginPath();g.ellipse(160,70,30+j*7,15+j*4,.3,0,Math.PI*2);g.stroke();
 }
 }else if(i===4){
 g.beginPath();
 for(let x=0;x<320;x++){
 const y=70+Math.sin(x*.17)*Math.exp(-Math.pow((x-160)/65,2))*48;
 if(x===0)g.moveTo(x,y);else g.lineTo(x,y);
 }
 g.stroke();
 }else if(i===3||i===0){
 g.fillStyle=i===3?"#8b4c32":"#737b83";
 g.fillRect(0,105,320,40);
 g.strokeRect(135,70,45,30);
 g.strokeRect(140,100,8,8);
 g.strokeRect(168,100,8,8);
 }else if(i===1){
 for(let y=0;y<3;y++)for(let x=0;x<7;x++)
 g.strokeRect(48+x*35,15+y*25,17,12);
 g.strokeRect(150,115,20,15);
 }else{
 g.strokeRect(80,30,160,80);
 g.strokeRect(140,10,40,120);
 g.strokeRect(25,60,45,20);
 }
}

function renderMenu(){
 document.documentElement.lang=fa?"fa":"en";
 $("language").textContent=fa?"EN":"FA";
 $("subtitle").textContent=tr("SEVEN MISSIONS. ONE UNIVERSE.","هفت ماموریت، یک جهان");
 $("home").textContent=tr("⌂ OBSERVATORY","⌂ بازگشت به رصدخانه");
 $("catalog").replaceChildren();
 games.forEach((g,i)=>{
 const card=document.createElement("article");
 card.className="cartridge";
 const preview=document.createElement("canvas");
 preview.width=320;preview.height=145;
 thumbnail(preview,i);
 const label=document.createElement("small");
 label.textContent="CARTRIDGE / 0"+(i+1);
 const title=document.createElement("h3");
 title.textContent=g[fa?1:0];
 const desc=document.createElement("p");
 desc.textContent=g[fa?3:2];
 const record=document.createElement("p");
 record.textContent=tr("BEST","رکورد")+": "+
 (localStorage.getItem("astral-arcade-record-"+i)||0);
 const button=document.createElement("button");
 button.textContent=tr("▶ START GAME","▶ شروع بازی");
 button.onclick=()=>openGame(i);
 card.append(preview,label,title,desc,record,button);
 $("catalog").append(card);
 });
}

$("language").onclick=()=>{
 fa=!fa;
 localStorage.setItem("astral-language",fa?"fa":"en"); localStorage.setItem("astral-main-language",fa?"fa":"en");
 renderMenu();
 if(!$("game").hidden)openGame(game);
};
setInterval(()=>{
 $("clock").textContent=new Date().toISOString().slice(11,19)+" UTC";
},1000);
renderMenu();
requestAnimationFrame(loop);

// ASTRAL INVADERS V5.2

let invaderMouse = null;
let invaderFiring = false;
let invaderParticles = [];

canvas.style.touchAction = "none";

function aimInvader(e) {
    const bounds = canvas.getBoundingClientRect();
    invaderMouse = clamp(
        (e.clientX - bounds.left) * W / bounds.width,
        18, W - 18
    );
}

canvas.addEventListener("pointermove", e => {
    if(game !== 1 || !running || paused) return;
    aimInvader(e);
});

canvas.addEventListener("pointerdown", e => {
    if(game !== 1 || !running || paused) return;
    if(e.pointerType === "mouse" && e.button !== 0) return;

    e.preventDefault();
    aimInvader(e);
    invaderFiring = true;
    canvas.setPointerCapture(e.pointerId);
});

function stopInvaderFire() {
    invaderFiring = false;
}

window.addEventListener("pointerup", stopInvaderFire);
window.addEventListener("pointercancel", stopInvaderFire);
canvas.addEventListener("lostpointercapture", stopInvaderFire);
window.addEventListener("blur", stopInvaderFire);

const oldArcadeInit = init;

init = function() {
    oldArcadeInit();
    invaderMouse = null;
    invaderFiring = false;
    invaderParticles = [];
};

const enemySprites = [
 [
  "00011111000",
  "00112221100",
  "01122222110",
  "11121112111",
  "11122222111",
  "01111111110",
  "01010101010",
  "10000000001"
 ],
 [
  "10000000001",
  "11000100011",
  "11101110111",
  "01112221110",
  "00122222100",
  "01111111110",
  "11001010011",
  "10001010001"
 ],
 [
  "00001110000",
  "00012221000",
  "10012221001",
  "11011111011",
  "11111111111",
  "01121212110",
  "00111111100",
  "00100000100"
 ]
];

function drawInvader(e) {
    const type = e.type || 0;
    const sprite = enemySprites[type];
    const colors = ["#b77aff","#ed626f","#63e7bd"];
    const color = colors[type];
    const pixel = 3;

    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 7;

    sprite.forEach((row,y) => {
        [...row].forEach((p,x) => {
            if(p === "0") return;

            rect(
                e.x + (x-5.5)*pixel,
                e.y + (y-4)*pixel,
                pixel,pixel,
                p === "2" ? "#e5faff" : color
            );
        });
    });

    ctx.shadowBlur = 0;

    const flame = 3 + Math.sin(s.time*20+e.x)*2;

    rect(e.x-9,e.y+13,3,flame,"#f8bc65");
    rect(e.x+6,e.y+13,3,flame,"#f8bc65");

    ctx.restore();
}

function drawPlayerShip() {
    const x = s.x;
    const y = s.y;

    ctx.save();
    ctx.shadowColor = "#79e9dc";
    ctx.shadowBlur = 9;

    rect(x-3,y-20,6,32,"#b7d6d8");
    rect(x-6,y-12,12,22,"#759caa");
    rect(x-3,y-12,6,10,"#8effe7");

    rect(x-16,y+2,10,12,"#4d728d");
    rect(x+6,y+2,10,12,"#4d728d");

    rect(x-20,y+7,5,7,"#b7d6d8");
    rect(x+15,y+7,5,7,"#b7d6d8");

    rect(x-11,y+10,5,7,"#91c7d1");
    rect(x+6,y+10,5,7,"#91c7d1");

    rect(x-10,y+17,3,rand(4,12),"#ffb65c");
    rect(x+7,y+17,3,rand(4,12),"#ffb65c");

    ctx.restore();
}

function invaderExplosion(x,y,color) {
    for(let i=0;i<24;i++) {
        invaderParticles.push({
            x,y,
            vx:rand(-130,130),
            vy:rand(-130,130),
            life:rand(.2,.7),
            size:rand(2,5),
            color
        });
    }
}

function drawInvaderParticles(dt) {
    for(const p of invaderParticles) {
        p.x += p.vx*dt;
        p.y += p.vy*dt;
        p.life -= dt;

        ctx.globalAlpha = clamp(p.life*2,0,1);
        rect(p.x,p.y,p.size,p.size,p.color);
    }

    ctx.globalAlpha = 1;

    invaderParticles = invaderParticles.filter(
        p => p.life > 0
    );
}

makeWave = function() {
    s.enemies = [];

    for(let y=0;y<3;y++) {
        for(let x=0;x<9;x++) {
            s.enemies.push({
                x:100+x*65,
                y:55+y*45,
                type:y
            });
        }
    }

    s.direction = 1;
};

engines[1] = function(dt) {

    const left = down("ArrowLeft");
    const right = down("ArrowRight");

    if(left || right) {
        invaderMouse = null;
        s.x += ((right?1:0)-(left?1:0))*300*dt;
    } else if(invaderMouse !== null) {
        s.x += (invaderMouse-s.x)*Math.min(1,dt*15);
    }

    s.x = clamp(s.x,22,W-22);
    s.cool -= dt;

    if((down("Space") || invaderFiring) && s.cool<=0) {
        s.bullets.push({
            x:s.x-8,y:s.y-18,vy:-520
        });

        s.bullets.push({
            x:s.x+8,y:s.y-18,vy:-520
        });

        s.cool = .15;
        beep(720,.035);
    }

    let edge = false;

    for(const e of s.enemies) {
        e.x += s.direction*(35+s.wave*13)*dt;
        if(e.x>775 || e.x<25) edge=true;
    }

    if(edge) {
        s.direction *= -1;

        for(const e of s.enemies) {
            e.x = clamp(e.x,25,775);
            e.y += 15;
        }
    }

    if(s.enemies.length &&
       Math.random()<dt*(.9+s.wave*.2)) {

        const e = s.enemies[
            Math.floor(Math.random()*s.enemies.length)
        ];

        s.bullets.push({
            x:e.x,y:e.y+12,vy:190
        });
    }

    for(const b of s.bullets) {
        b.y += b.vy*dt;

        if(b.vy<0) {
            const e = s.enemies.find(
                e => dist(e,b)<21
            );

            if(e) {
                invaderExplosion(
                    e.x,e.y,
                    ["#b77aff","#ed626f","#63e7bd"][e.type]
                );

                s.enemies = s.enemies.filter(v=>v!==e);
                b.dead = true;
                s.score += 100;
                beep(180,.07);
            }
        } else if(dist(s,b)<19) {
            b.dead = true;
            s.life--;

            invaderExplosion(s.x,s.y,"#ff9566");
            beep(90,.12);
        }
    }

    s.bullets = s.bullets.filter(
        b=>!b.dead && b.y>0 && b.y<H
    );

    space();

    for(const e of s.enemies) drawInvader(e);

    for(const b of s.bullets) {
        const color = b.vy<0 ? "#65fff1" : "#ff765c";

        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;

        rect(b.x-1,b.y,3,15,color);
        rect(b.x,b.y+2,1,10,"#ffffff");

        ctx.restore();
    }

    drawPlayerShip();
    drawInvaderParticles(dt);

    if(s.life<=0 || s.enemies.some(e=>e.y>375)) {
        invaderFiring = false;
        finish(false);
    } else if(!s.enemies.length) {
        s.wave++;
        makeWave();
    }
};

const previousOpenGame = openGame;

openGame = function(i) {
    previousOpenGame(i);

    canvas.style.cursor = i===1 ? "crosshair" : "default";

    if(i===1) {
        $("instructions").textContent = tr(
            "Move your mouse to steer. Hold left click to fire twin lasers. Keyboard: arrows and Space.",
            "با حرکت موس سفینه را هدایت کن. کلیک چپ را نگه دار تا لیزر دوتایی شلیک شود. کلیدهای جهت دار و اسپیس نیز فعال هستند."
        );
    }
};

// END ASTRAL INVADERS V5.2


// ASTRAL INVADERS V5.3 CAMPAIGN

const campaign = [
 ["FIRST CONTACT","اولین برخورد"],
 ["PHANTOM FLEET","ناوگان اشباح"],
 ["RED ALERT","هشدار قرمز"],
 ["DARK SECTOR","منطقه تاریک"],
 ["THE GUARDIAN","نگهبان فضایی"],
 ["ALIEN INVASION","تهاجم بیگانگان"],
 ["COSMIC WAR","جنگ کیهانی"],
 ["DEATH ZONE","منطقه مرگ"],
 ["FINAL FRONTIER","آخرین مرز"],
 ["THE MOTHERSHIP","سفینه مادر"]
];

let stageTimer = 0;
let stageMessage = "";
let boss = null;
let bossCooldown = 0;

const campaignInit = init;

init = function() {
    stageTimer = 0;
    stageMessage = "";
    boss = null;
    bossCooldown = 0;
    campaignInit();
};

makeWave = function() {

    s.enemies = [];
    s.bullets = [];
    s.direction = 1;

    boss = null;
    bossCooldown = 0;

    stageTimer = 2.8;

    stageMessage =
        tr("STAGE","مرحله") + " " +
        String(s.wave).padStart(2,"0") +
        " / " + campaign[s.wave-1][fa?1:0];

    if(s.wave === 5 || s.wave === 10) {

        boss = {
            x:400,
            y:100,
            hp:s.wave===5?60:120,
            maxHp:s.wave===5?60:120,
            direction:1
        };

        return;
    }

    const rows = s.wave < 4 ? 3 : 4;
    const cols = Math.min(12,8+Math.floor(s.wave/2));
    const spacing = 52;
    const startX = (W-(cols-1)*spacing)/2;

    for(let y=0;y<rows;y++) {
        for(let x=0;x<cols;x++) {

            s.enemies.push({
                x:startX+x*spacing,
                y:45+y*42,
                type:(y+s.wave-1)%3
            });

        }
    }
};

function drawBoss() {

    const x = boss.x;
    const y = boss.y;

    const color = s.wave===10
        ? "#ed526c"
        : "#b77aff";

    ctx.save();

    ctx.shadowColor = color;
    ctx.shadowBlur = 18;

    rect(x-90,y-12,180,24,color);
    rect(x-65,y-28,130,56,"#566879");
    rect(x-40,y-42,80,84,color);

    rect(x-22,y-24,44,48,"#172333");
    rect(x-12,y-12,24,24,"#ffffff");

    rect(x-105,y+5,35,18,"#8395a6");
    rect(x+70,y+5,35,18,"#8395a6");

    rect(x-65,y+28,16,rand(8,20),"#ff9b52");
    rect(x+49,y+28,16,rand(8,20),"#ff9b52");

    ctx.restore();

    rect(200,18,400,9,"#34232c");
    rect(200,18,400*boss.hp/boss.maxHp,9,color);

    text(
        tr("BOSS HEALTH","سلامت غول")+
        " / "+boss.hp,
        200,45,gold,13
    );
}

function nextCampaignStage() {

    s.bullets = [];
    boss = null;
    invaderFiring = false;

    if(s.wave >= 10) {

        s.score += 5000;

        finish(true);

        $("message").textContent = tr(
            "GALAXY SAVED",
            "کهکشان نجات یافت"
        );

        $("instructions").textContent += tr(
            " / ALL 10 STAGES COMPLETED",
            " / هر ۱۰ مرحله تکمیل شد"
        );

        return;
    }

    s.score += 500;
    s.life = Math.min(5,s.life+1);
    s.wave++;

    makeWave();

    beep(880,.2);
}

function drawStageMessage() {

    rect(0,0,W,H,"#050911");

    ctx.save();

    ctx.textAlign = "center";

    text(
        s.wave===5 || s.wave===10
            ? tr("WARNING / BOSS DETECTED","هشدار / غول فضایی")
            : tr("NEXT MISSION","ماموریت بعدی"),
        W/2,155,"#ed7777",18
    );

    text(stageMessage,W/2,215,gold,23);

    text(
        tr("GET READY","آماده باش")+
        " / "+Math.ceil(stageTimer),
        W/2,270,green,17
    );

    rect(250,300,300,5,"#243c3c");

    rect(
        250,300,
        300*clamp(1-stageTimer/2.8,0,1),
        5,green
    );

    ctx.restore();
}

engines[1] = function(dt) {

    if(stageTimer>0) {

        stageTimer -= dt;

        drawStageMessage();

        return;
    }

    const left = down("ArrowLeft");
    const right = down("ArrowRight");

    if(left || right) {

        invaderMouse = null;

        s.x += ((right?1:0)-(left?1:0))*300*dt;

    } else if(invaderMouse !== null) {

        s.x += (invaderMouse-s.x)*Math.min(1,dt*15);
    }

    s.x = clamp(s.x,22,W-22);

    s.cool -= dt;

    if((down("Space") || invaderFiring) && s.cool<=0) {

        s.bullets.push({
            x:s.x-8,y:s.y-18,vy:-520
        });

        s.bullets.push({
            x:s.x+8,y:s.y-18,vy:-520
        });

        s.cool = .15;

        beep(720,.035);
    }

    if(boss) {

        boss.x += boss.direction*(75+s.wave*8)*dt;

        if(boss.x>680 || boss.x<120) {
            boss.x = clamp(boss.x,120,680);
            boss.direction *= -1;
        }

        bossCooldown -= dt;

        if(bossCooldown<=0) {

            const count = s.wave===10?5:3;

            for(let i=0;i<count;i++) {

                s.bullets.push({
                    x:boss.x,
                    y:boss.y+40,
                    vx:(i-(count-1)/2)*65,
                    vy:170+s.wave*9
                });

            }

            bossCooldown = s.wave===10?.45:.8;
        }

    } else {

        let edge = false;

        for(const e of s.enemies) {

            e.x += s.direction*(28+s.wave*11)*dt;

            if(e.x>775 || e.x<25) edge=true;
        }

        if(edge) {

            s.direction *= -1;

            for(const e of s.enemies) {

                e.x = clamp(e.x,25,775);
                e.y += 12+s.wave;
            }
        }

        if(s.enemies.length &&
           Math.random()<dt*(.7+s.wave*.35)) {

            const e = s.enemies[
                Math.floor(Math.random()*s.enemies.length)
            ];

            s.bullets.push({
                x:e.x,
                y:e.y+12,
                vy:150+s.wave*14
            });
        }
    }

    s.invulnerable = Math.max(
        0,(s.invulnerable||0)-dt
    );

    for(const b of s.bullets) {

        b.y += b.vy*dt;
        b.x += (b.vx||0)*dt;

        if(b.vy<0) {

            if(boss &&
               Math.abs(b.x-boss.x)<100 &&
               Math.abs(b.y-boss.y)<40) {

                boss.hp--;
                b.dead = true;
                s.score += 20;

                if(boss.hp<=0) {

                    for(let i=0;i<8;i++) {

                        invaderExplosion(
                            boss.x+rand(-80,80),
                            boss.y+rand(-30,30),
                            "#ff9b52"
                        );
                    }

                    boss = null;
                    s.score += 2500;

                    break;
                }

            } else {

                const e = s.enemies.find(
                    e=>dist(e,b)<21
                );

                if(e) {

                    invaderExplosion(
                        e.x,e.y,
                        ["#b77aff","#ed626f","#63e7bd"][e.type]
                    );

                    s.enemies = s.enemies.filter(v=>v!==e);

                    b.dead = true;
                    s.score += 100;

                    beep(180,.07);
                }
            }

        } else if(dist(s,b)<19) {

            b.dead = true;

            if(s.invulnerable<=0) {

                s.life--;
                s.invulnerable = 1.5;

                invaderExplosion(s.x,s.y,"#ff9566");

                beep(90,.12);
            }
        }
    }

    s.bullets = s.bullets.filter(
        b=>!b.dead &&
        b.y>0 && b.y<H &&
        b.x>0 && b.x<W
    );

    space();

    if(boss) drawBoss();

    for(const e of s.enemies) drawInvader(e);

    for(const b of s.bullets) {

        const color = b.vy<0
            ? "#65fff1"
            : "#ff765c";

        ctx.save();

        ctx.shadowColor = color;
        ctx.shadowBlur = 12;

        rect(b.x-1,b.y,3,15,color);
        rect(b.x,b.y+2,1,10,"#ffffff");

        ctx.restore();
    }

    if(!s.invulnerable ||
       Math.floor(s.time*12)%2===0) {

        drawPlayerShip();
    }

    drawInvaderParticles(dt);

    text(
        "STAGE "+s.wave+"/10",
        20,H-15,gold,12
    );

    if(s.life<=0 ||
       s.enemies.some(e=>e.y>375)) {

        invaderFiring = false;

        finish(false);

    } else if(!boss && !s.enemies.length) {

        nextCampaignStage();
    }
};

const previousCampaignHud = hud;

hud = function() {

    if(game!==1) {

        previousCampaignHud();

        return;
    }

    $("hud").textContent =
        tr("SCORE","امتیاز")+": "+s.score+
        " | "+
        tr("LIVES","جان")+": "+s.life+
        " | "+
        tr("STAGE","مرحله")+": "+s.wave+"/10"+
        " | "+
        campaign[s.wave-1][fa?1:0];
};

// END ASTRAL INVADERS V5.3


// ASTRAL INVADERS V5.4 MANUAL NEXT LEVEL

let waitingForNextLevel = false;

const v54PreviousNext = nextCampaignStage;
const v54PreviousInit = init;
const v54PreviousStart = $("start").onclick;

const levelDetails = document.createElement("div");

levelDetails.style.cssText = `
    color:#dfbb7d;
    border:1px solid #38574f;
    padding:15px 25px;
    margin:10px;
    line-height:2;
    text-align:center;
    white-space:pre-line;
`;

levelDetails.hidden = true;

$("overlay").insertBefore(
    levelDetails,
    $("start")
);

const arcadeMenuButton = document.createElement("button");

arcadeMenuButton.style.marginTop = "12px";
arcadeMenuButton.hidden = true;

$("overlay").appendChild(arcadeMenuButton);

function clearLevelScreen() {
    waitingForNextLevel = false;
    levelDetails.hidden = true;
    arcadeMenuButton.hidden = true;
}

init = function() {
    clearLevelScreen();
    v54PreviousInit();
};

arcadeMenuButton.onclick = function() {
    clearLevelScreen();
    $("back").click();
};

nextCampaignStage = function() {

    if(s.wave >= 10) {
        clearLevelScreen();
        v54PreviousNext();
        return;
    }

    running = false;
    paused = false;
    waitingForNextLevel = true;

    invaderFiring = false;
    keys = {};
    pressed = {};
    s.bullets = [];

    $("message").textContent = tr(
        "STAGE COMPLETE",
        "مرحله با موفقیت تکمیل شد"
    );

    $("message").style.color = "#9de8cc";

    $("instructions").textContent = tr(
        "Mission accomplished. Continue when ready.",
        "ماموریت انجام شد. هر زمان آماده بودی ادامه بده."
    );

    levelDetails.textContent =
        tr("SCORE","امتیاز") + ": " + s.score +
        "\n" +
        tr("LIVES","جان") + ": " + s.life +
        "\n" +
        tr("NEXT LEVEL","مرحله بعدی") +
        ": " + (s.wave+1) + "/10" +
        "\n" +
        campaign[s.wave][fa?1:0];

    levelDetails.hidden = false;

    $("start").textContent = tr(
        "NEXT LEVEL",
        "مرحله بعدی"
    ) + " ▶";

    arcadeMenuButton.textContent = tr(
        "BACK TO ARCADE",
        "بازگشت به منوی بازی ها"
    );

    arcadeMenuButton.hidden = false;
    $("overlay").hidden = false;

    beep(880,.25);
};

$("start").onclick = function() {

    if(game === 1 && waitingForNextLevel) {

        clearLevelScreen();

        keys = {};
        pressed = {};
        invaderFiring = false;

        $("overlay").hidden = true;

        v54PreviousNext();

        running = true;
        paused = false;

        return;
    }

    v54PreviousStart();
};

const v54PreviousBack = $("back").onclick;

$("back").onclick = function() {
    clearLevelScreen();
    v54PreviousBack();
};

// END ASTRAL INVADERS V5.4


// ASTRAL DEAD STATION V5.5

(() => {

const DS = {
    level:1,
    waiting:false,
    aimX:400,
    aimY:225,
    firing:false,
    walls:[],
    aliens:[],
    cards:[],
    supplies:[],
    bullets:[],
    particles:[],
    stains:[],
    player:null,
    exit:null,
    elapsed:0,
    intro:0,
    cooldown:0,
    damage:0,
    score:0,
    collected:0,
    required:0
};

const missions = [
    ["ARRIVAL","ورود به ایستگاه"],
    ["CREW QUARTERS","اقامتگاه خدمه"],
    ["MEDICAL BAY","بخش پزشکی"],
    ["RESEARCH LAB","آزمایشگاه تحقیقاتی"],
    ["CONTAINMENT","بخش قرنطینه"],
    ["REACTOR CORE","هسته راکتور"],
    ["COMMUNICATIONS","مرکز ارتباطات"],
    ["THE NEST","لانه موجودات"],
    ["LOCKDOWN","قرنطینه کامل"],
    ["LAST ESCAPE","آخرین فرار"]
];

games[2] = [
    "DEAD STATION",
    "ایستگاه متروکه",
    "Explore the abandoned station. Find security cards and survive.",
    "ایستگاه متروکه را کاوش کن، کارت های امنیتی را پیدا کن و زنده بمان."
];

const DSoldInit = init;
const DSoldOpen = openGame;
const DSoldHud = hud;
const DSoldStart = $("start").onclick;
const DSoldBack = $("back").onclick;
const DSoldThumbnail = thumbnail;

function dsRect(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
}

function dsDistance(a,b) {
    return Math.hypot(a.x-b.x,a.y-b.y);
}

function dsBlocked(x,y,r=9) {

    if(x-r<18 || x+r>W-18 ||
       y-r<18 || y+r>H-18) return true;

    return DS.walls.some(w =>
        x+r>w.x &&
        x-r<w.x+w.w &&
        y+r>w.y &&
        y-r<w.y+w.h
    );
}

function dsMove(entity,dx,dy,r=9) {

    if(!dsBlocked(entity.x+dx,entity.y,r))
        entity.x+=dx;

    if(!dsBlocked(entity.x,entity.y+dy,r))
        entity.y+=dy;
}

function dsFreePosition(minDistance=100) {

    for(let i=0;i<500;i++) {

        const p={
            x:rand(35,W-35),
            y:rand(35,H-35)
        };

        if(!dsBlocked(p.x,p.y,17) &&
           dsDistance(p,DS.player)>minDistance &&
           !DS.cards.some(c=>dsDistance(c,p)<35) &&
           !DS.aliens.some(a=>dsDistance(a,p)<35) &&
           !DS.supplies.some(a=>dsDistance(a,p)<35) &&
           dsDistance(p,DS.exit)>35) {

            return p;
        }
    }

    return {x:700,y:225};
}

function dsWall(x,y,w,h) {
    DS.walls.push({x,y,w,h});
}

function dsBuildMap() {

    DS.walls=[];

    const layout=(DS.level-1)%5;
    const shift=DS.level>5?25:0;

    if(layout===0) {

        dsWall(190,18,18,135+shift);
        dsWall(190,245+shift,18,187-shift);

        dsWall(390,18,18,200-shift);
        dsWall(390,310-shift,18,122+shift);

        dsWall(590,18,18,110+shift);
        dsWall(590,220+shift,18,212-shift);

    } else if(layout===1) {

        dsWall(130,125,230,18);
        dsWall(440,125,230,18);

        dsWall(130,300,230,18);
        dsWall(440,300,230,18);

        dsWall(380,18,18,60+shift);
        dsWall(380,365-shift,18,67+shift);

    } else if(layout===2) {

        dsWall(175,70,100,100);
        dsWall(175,280,100,100);

        dsWall(365,175,100,100);

        dsWall(560,70,100,100);
        dsWall(560,280,100,100);

        if(shift) dsWall(340,40,150,18);

    } else if(layout===3) {

        dsWall(150,18,18,280-shift);
        dsWall(300,150+shift,18,282-shift);

        dsWall(450,18,18,280-shift);
        dsWall(600,150+shift,18,282-shift);

    } else {

        dsWall(170,90,430,18);
        dsWall(170,340,430,18);

        dsWall(170,108,18,65+shift);
        dsWall(170,255+shift,18,85-shift);

        dsWall(582,108,18,65+shift);
        dsWall(582,255+shift,18,85-shift);

        dsWall(330,185,120,75);
    }
}

function dsLoadLevel(level,keepScore=false) {

    DS.level=level;

    if(!keepScore) DS.score=0;

    DS.waiting=false;
    DS.firing=false;

    DS.elapsed=0;
    DS.intro=2.5;
    DS.cooldown=0;
    DS.damage=0;
    DS.collected=0;

    DS.aliens=[];
    DS.cards=[];
    DS.supplies=[];
    DS.bullets=[];
    DS.particles=[];
    DS.stains=[];

    DS.player={
        x:55,
        y:225,
        hp:100,
        oxygen:100,
        ammo:45+level*5,
        angle:0,
        moving:false
    };

    DS.exit={x:755,y:225};

    DS.aimX=400;
    DS.aimY=225;

    DS.required=2+Math.floor((level-1)/3);

    dsBuildMap();

    for(let i=0;i<DS.required;i++) {

        DS.cards.push(dsFreePosition(130));
    }

    for(let i=0;i<3+level;i++) {

        const p=dsFreePosition(180);

        DS.aliens.push({
            ...p,
            hp:2+Math.floor(level/4),
            speed:25+level*4+rand(0,12),
            angle:0,
            phase:rand(0,6.28),
            path:[],
            repath:0
        });
    }

    for(let i=0;i<5;i++) {

        DS.supplies.push({
            ...dsFreePosition(75),
            type:i%3
        });
    }

    s.score=DS.score;
    s.time=0;
}

function dsAim(e) {

    const b=canvas.getBoundingClientRect();

    DS.aimX=(e.clientX-b.left)*W/b.width;
    DS.aimY=(e.clientY-b.top)*H/b.height;
}

canvas.addEventListener("pointermove",e=>{

    if(game===2 && running && !paused)
        dsAim(e);
});

canvas.addEventListener("pointerdown",e=>{

    if(game!==2 || !running || paused) return;

    if(e.pointerType==="mouse" && e.button!==0)
        return;

    e.preventDefault();

    dsAim(e);
    DS.firing=true;

    canvas.setPointerCapture(e.pointerId);
});

function dsStopFire() {
    DS.firing=false;
}

window.addEventListener("pointerup",dsStopFire);
window.addEventListener("pointercancel",dsStopFire);
window.addEventListener("blur",dsStopFire);
canvas.addEventListener("lostpointercapture",dsStopFire);

const dsKeyboard={};

window.addEventListener("keydown",e=>{

    if(game===2 && !$("game").hidden) {

        if(["KeyW","KeyA","KeyS","KeyD"].includes(e.code))
            e.preventDefault();

        dsKeyboard[e.code]=true;
    }
});

window.addEventListener("keyup",e=>{
    delete dsKeyboard[e.code];
});

window.addEventListener("blur",()=>{
    Object.keys(dsKeyboard).forEach(
        k=>delete dsKeyboard[k]
    );
});

function dsBurst(x,y,color,count=12) {

    for(let i=0;i<count;i++) {

        DS.particles.push({
            x,y,
            vx:rand(-75,75),
            vy:rand(-75,75),
            life:rand(.15,.55),
            color
        });
    }
}

function dsShoot() {

    const p=DS.player;

    if(p.ammo<=0 || DS.cooldown>0) return;

    p.ammo--;
    DS.cooldown=.18;

    const a=p.angle;

    DS.bullets.push({
        x:p.x+Math.cos(a)*16,
        y:p.y+Math.sin(a)*16,
        vx:Math.cos(a)*470,
        vy:Math.sin(a)*470,
        life:1.6
    });

    dsBurst(
        p.x+Math.cos(a)*17,
        p.y+Math.sin(a)*17,
        "#ffce76",5
    );

    beep(130,.045);
}

// Grid pathfinding for enemy navigation

function dsFindPath(start,end) {

    const size=20;
    const cols=40;
    const rows=22;

    const sx=clamp(Math.floor(start.x/size),0,cols-1);
    const sy=clamp(Math.floor(start.y/size),0,rows-1);

    const ex=clamp(Math.floor(end.x/size),0,cols-1);
    const ey=clamp(Math.floor(end.y/size),0,rows-1);

    const first=sy*cols+sx;
    const goal=ey*cols+ex;

    const queue=[first];
    const parent=new Map([[first,-1]]);

    let head=0;

    while(head<queue.length) {

        const current=queue[head++];

        if(current===goal) {

            const result=[];

            let n=current;

            while(n!==first && n!==-1) {

                result.push({
                    x:(n%cols)*size+10,
                    y:Math.floor(n/cols)*size+10
                });

                n=parent.get(n);
            }

            return result.reverse();
        }

        const x=current%cols;
        const y=Math.floor(current/cols);

        for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {

            const nx=x+dx;
            const ny=y+dy;

            if(nx<0 || nx>=cols || ny<0 || ny>=rows)
                continue;

            const next=ny*cols+nx;

            if(parent.has(next)) continue;

            if(dsBlocked(nx*size+10,ny*size+10,9))
                continue;

            parent.set(next,current);
            queue.push(next);
        }
    }

    return [];
}

function dsUpdate(dt) {

    const p=DS.player;

    DS.elapsed+=dt;
    DS.cooldown=Math.max(0,DS.cooldown-dt);
    DS.damage=Math.max(0,DS.damage-dt);

    p.oxygen=Math.max(0,p.oxygen-dt*(.22+DS.level*.035));

    let dx=
        (down("ArrowRight")||dsKeyboard.KeyD?1:0)-
        (down("ArrowLeft")||dsKeyboard.KeyA?1:0);

    let dy=
        (down("ArrowDown")||dsKeyboard.KeyS?1:0)-
        (down("ArrowUp")||dsKeyboard.KeyW?1:0);

    const length=Math.hypot(dx,dy)||1;

    p.moving=!!(dx||dy);

    dsMove(p,dx/length*120*dt,dy/length*120*dt,9);

    p.angle=Math.atan2(
        DS.aimY-p.y,
        DS.aimX-p.x
    );

    if(DS.firing || down("Space"))
        dsShoot();

    for(const a of DS.aliens) {

        const distance=dsDistance(a,p);

        if(distance<250 || DS.elapsed>15) {

            a.repath-=dt;

            if(a.repath<=0) {

                a.path=dsFindPath(a,p);
                a.repath=.6+rand(0,.3);
            }

            if(a.path.length &&
               dsDistance(a,a.path[0])<8)
                a.path.shift();

            const target=a.path[0]||p;

            a.angle=Math.atan2(
                target.y-a.y,
                target.x-a.x
            );

            dsMove(
                a,
                Math.cos(a.angle)*a.speed*dt,
                Math.sin(a.angle)*a.speed*dt,
                9
            );
        }

        if(distance<21 && DS.damage<=0) {

            p.hp-=12;
            DS.damage=.8;

            dsBurst(p.x,p.y,"#a82e3c",14);
            beep(65,.18);
        }
    }

    for(const b of DS.bullets) {

        b.x+=b.vx*dt;
        b.y+=b.vy*dt;
        b.life-=dt;

        if(dsBlocked(b.x,b.y,1)) {

            b.life=0;
            dsBurst(b.x,b.y,"#b7b7aa",4);
            continue;
        }

        const alien=DS.aliens.find(
            a=>a.hp>0 && dsDistance(a,b)<14
        );

        if(alien) {

            b.life=0;
            alien.hp--;

            dsBurst(alien.x,alien.y,"#79bd54",8);

            if(alien.hp<=0) {

                DS.score+=150;

                DS.stains.push({
                    x:alien.x,
                    y:alien.y,
                    r:rand(7,15)
                });

                dsBurst(alien.x,alien.y,"#7da94d",20);
                beep(85,.12);
            }
        }
    }

    DS.aliens=DS.aliens.filter(a=>a.hp>0);
    DS.bullets=DS.bullets.filter(b=>b.life>0);

    DS.cards=DS.cards.filter(c=>{

        if(dsDistance(c,p)<20) {

            DS.collected++;
            DS.score+=300;
            beep(1000,.12);

            return false;
        }

        return true;
    });

    DS.supplies=DS.supplies.filter(item=>{

        if(dsDistance(item,p)<19) {

            if(item.type===0)
                p.hp=Math.min(100,p.hp+35);

            if(item.type===1)
                p.ammo+=30;

            if(item.type===2)
                p.oxygen=Math.min(100,p.oxygen+40);

            beep(650,.12);

            return false;
        }

        return true;
    });

    for(const particle of DS.particles) {

        particle.x+=particle.vx*dt;
        particle.y+=particle.vy*dt;
        particle.life-=dt;
    }

    DS.particles=DS.particles.filter(
        particle=>particle.life>0
    );

    s.score=DS.score;

    if(p.hp<=0 || p.oxygen<=0) {

        DS.firing=false;

        finish(false);

        $("message").textContent=tr(
            "SIGNAL LOST",
            "ارتباط قطع شد"
        );

        return;
    }

    if(DS.collected>=DS.required &&
       dsDistance(p,DS.exit)<25) {

        dsComplete();
    }
}

function dsDrawFloor() {

    dsRect(0,0,W,H,"#151c22");

    for(let y=0;y<H;y+=32) {

        for(let x=0;x<W;x+=32) {

            dsRect(
                x+1,y+1,30,30,
                (x+y)%64===0?"#222c32":"#1c252c"
            );

            dsRect(x+3,y+3,2,2,"#485158");
            dsRect(x+27,y+27,2,2,"#10171c");
        }
    }

    dsRect(0,0,W,18,"#49535b");
    dsRect(0,H-18,W,18,"#49535b");
    dsRect(0,0,18,H,"#49535b");
    dsRect(W-18,0,18,H,"#49535b");

    for(let i=0;i<7;i++) {

        const x=65+i*110;

        dsRect(x,19,25,5,"#923b39");

        ctx.save();

        ctx.globalAlpha=.12+
            Math.sin(DS.elapsed*4+i)*.06;

        circle(x+12,30,24,"#b92c26");

        ctx.restore();
    }

    for(const stain of DS.stains) {

        circle(stain.x,stain.y,stain.r,"#283e23");
        circle(stain.x+5,stain.y-4,4,"#526b31");
    }

    for(const w of DS.walls) {

        dsRect(w.x+5,w.y+6,w.w,w.h,"#080d12");

        dsRect(w.x,w.y,w.w,w.h,"#515f65");

        dsRect(w.x+3,w.y+3,w.w-6,w.h-6,"#303d45");

        dsRect(w.x,w.y,w.w,3,"#77878b");

        for(let y=w.y+10;y<w.y+w.h-4;y+=25) {

            dsRect(w.x+4,y,4,3,"#899b9d");
        }
    }

    const unlocked=DS.collected>=DS.required;

    dsRect(735,196,45,58,"#4c585e");

    dsRect(
        740,201,35,48,
        unlocked?"#215f43":"#52282e"
    );

    dsRect(
        746,208,23,4,
        unlocked?"#75ffb5":"#ff4c53"
    );

    text("EXIT",741,190,"#b5c5b7",11);
}

function dsDrawAlien(a) {

    ctx.save();

    ctx.translate(a.x,a.y);
    ctx.rotate(a.angle+Math.PI/2);

    const step=Math.sin(
        DS.elapsed*12+a.phase
    )*4;

    dsRect(-14,-7,7,4,"#465b39");
    dsRect(7,-7,7,4,"#465b39");

    dsRect(-15,1+step,8,4,"#60764a");
    dsRect(7,1-step,8,4,"#60764a");

    dsRect(-12,10-step,5,7,"#394a30");
    dsRect(7,10+step,5,7,"#394a30");

    dsRect(-8,-9,16,24,"#637c4d");
    dsRect(-5,-15,10,9,"#8da368");

    dsRect(-6,-13,4,3,"#ff4e3e");
    dsRect(2,-13,4,3,"#ff4e3e");

    dsRect(-3,-8,6,16,"#33472c");
    dsRect(-2,10,4,10,"#6b8052");

    ctx.restore();
}

function dsDrawPlayer() {

    const p=DS.player;

    ctx.save();

    ctx.translate(p.x,p.y);
    ctx.rotate(p.angle+Math.PI/2);

    const step=p.moving?
        Math.sin(DS.elapsed*16)*3:0;

    dsRect(-7,8+step,5,7,"#818d8f");
    dsRect(2,8-step,5,7,"#818d8f");

    dsRect(-9,-5,18,16,"#a7b3b0");
    dsRect(-12,-2,4,10,"#657a80");
    dsRect(8,-2,4,10,"#657a80");

    dsRect(-7,-12,14,13,"#d6ddd4");
    dsRect(-5,-10,10,7,"#356c73");
    dsRect(-3,-9,5,2,"#b8e3db");

    dsRect(-5,5,10,6,"#687b81");

    dsRect(7,-15,4,18,"#293238");
    dsRect(7,-17,4,4,"#a8b8b8");

    ctx.restore();
}

function dsLighting() {

    const p=DS.player;

    ctx.save();

    ctx.fillStyle="rgba(0,0,0,.91)";
    ctx.fillRect(0,0,W,H);

    // Restore visibility with a radial flashlight
    // using an offscreen darkness layer.

    ctx.restore();

    const light=dsLightCanvas;
    const g=light.getContext("2d");

    g.clearRect(0,0,W,H);

    g.globalCompositeOperation="source-over";
    g.fillStyle="rgba(0,0,0,.91)";
    g.fillRect(0,0,W,H);

    g.globalCompositeOperation="destination-out";

    const near=g.createRadialGradient(
        p.x,p.y,15,
        p.x,p.y,65
    );

    near.addColorStop(0,"rgba(0,0,0,1)");
    near.addColorStop(1,"rgba(0,0,0,0)");

    g.fillStyle=near;
    g.fillRect(0,0,W,H);

    const radius=200;
    const spread=.48;
    const rays=50;

    g.beginPath();
    g.moveTo(p.x,p.y);

    for(let i=0;i<=rays;i++) {

        const a=p.angle-spread+
            i/rays*spread*2;

        let distance=radius;

        for(let d=8;d<radius;d+=4) {

            if(dsBlocked(
                p.x+Math.cos(a)*d,
                p.y+Math.sin(a)*d,
                0
            )) {

                distance=d;
                break;
            }
        }

        g.lineTo(
            p.x+Math.cos(a)*distance,
            p.y+Math.sin(a)*distance
        );
    }

    g.closePath();

    const beam=g.createRadialGradient(
        p.x,p.y,20,
        p.x,p.y,radius
    );

    beam.addColorStop(0,"rgba(0,0,0,1)");
    beam.addColorStop(.55,"rgba(0,0,0,.95)");
    beam.addColorStop(1,"rgba(0,0,0,.05)");

    g.fillStyle=beam;
    g.fill();

    g.globalCompositeOperation="source-over";
}

const dsLightCanvas=document.createElement("canvas");
dsLightCanvas.width=W;
dsLightCanvas.height=H;

function dsRender() {

    dsDrawFloor();

    for(const c of DS.cards) {

        ctx.save();

        ctx.shadowColor="#e9b65f";
        ctx.shadowBlur=10;

        dsRect(c.x-8,c.y-5,16,10,"#d8b15f");
        dsRect(c.x-5,c.y-2,7,3,"#443d29");
        dsRect(c.x+4,c.y-3,2,6,"#f7dfa3");

        ctx.restore();
    }

    for(const item of DS.supplies) {

        const color=[
            "#d05c61",
            "#d8b16a",
            "#65c9d4"
        ][item.type];

        dsRect(item.x-7,item.y-7,14,14,color);

        dsRect(item.x-4,item.y-1,8,2,"#e7e8d9");

        if(item.type===0)
            dsRect(item.x-1,item.y-4,2,8,"#e7e8d9");
    }

    for(const a of DS.aliens)
        dsDrawAlien(a);

    for(const b of DS.bullets) {

        ctx.strokeStyle="#ffe6a1";
        ctx.lineWidth=2;

        ctx.beginPath();
        ctx.moveTo(b.x,b.y);

        ctx.lineTo(
            b.x-b.vx*.025,
            b.y-b.vy*.025
        );

        ctx.stroke();
    }

    for(const p of DS.particles) {

        ctx.globalAlpha=clamp(p.life*3,0,1);

        dsRect(p.x,p.y,3,3,p.color);
    }

    ctx.globalAlpha=1;

    dsDrawPlayer();

    // Preserve the rendered scene before building lighting.

    ctx.save();

    const scene=dsSceneCanvas.getContext("2d");

    scene.clearRect(0,0,W,H);
    scene.drawImage(canvas,0,0);

    dsLighting();

    ctx.clearRect(0,0,W,H);
    ctx.drawImage(dsSceneCanvas,0,0);
    ctx.drawImage(dsLightCanvas,0,0);

    ctx.restore();

    if(DS.damage>.45) {

        dsRect(
            0,0,W,H,
            "rgba(140,0,0,.17)"
        );
    }

    text(
        "ASTRAL-09 / SECTOR "+
        String(DS.level).padStart(2,"0"),
        28,35,"#9de8cc",11
    );

    const unlocked=DS.collected>=DS.required;

    text(
        unlocked?
        tr("EXIT UNLOCKED","خروج باز شد"):
        tr("FIND SECURITY CARDS","کارت های امنیتی را پیدا کن"),
        28,H-27,
        unlocked?"#75ffb5":"#dfbb7d",12
    );

    // Direction indicator for the nearest objective.

    const p=DS.player;

    const target=unlocked?
        DS.exit:
        [...DS.cards].sort(
            (a,b)=>dsDistance(a,p)-dsDistance(b,p)
        )[0];

    if(target) {

        const angle=Math.atan2(
            target.y-p.y,
            target.x-p.x
        );

        ctx.save();

        ctx.translate(W-48,48);
        ctx.rotate(angle);

        ctx.strokeStyle="#dfbb7d";
        ctx.lineWidth=2;

        ctx.beginPath();
        ctx.moveTo(-10,0);
        ctx.lineTo(10,0);
        ctx.lineTo(4,-5);
        ctx.moveTo(10,0);
        ctx.lineTo(4,5);
        ctx.stroke();

        ctx.restore();
    }
}

const dsSceneCanvas=document.createElement("canvas");
dsSceneCanvas.width=W;
dsSceneCanvas.height=H;

function dsComplete() {

    DS.firing=false;

    DS.score+=1000;
    s.score=DS.score;

    const previous=Number(
        localStorage.getItem("astral-dead-station-level")||0
    );

    localStorage.setItem(
        "astral-dead-station-level",
        String(Math.max(previous,DS.level))
    );

    if(DS.level>=10) {

        DS.waiting=false;

        finish(true);

        $("message").textContent=tr(
            "ESCAPE SUCCESSFUL",
            "فرار موفقیت آمیز بود"
        );

        $("instructions").textContent=tr(
            "You escaped ASTRAL-09. All 10 sectors completed. Score: ",
            "از ایستگاه فرار کردی. هر ۱۰ مرحله تکمیل شد. امتیاز: "
        )+DS.score;

        return;
    }

    running=false;
    paused=false;

    DS.waiting=true;

    $("message").textContent=tr(
        "SECTOR CLEARED",
        "مرحله تکمیل شد"
    );

    $("instructions").textContent=
        tr("SCORE","امتیاز")+": "+DS.score+
        " | "+
        tr("NEXT SECTOR","مرحله بعدی")+": "+
        missions[DS.level][fa?1:0];

    $("start").textContent=tr(
        "NEXT LEVEL",
        "مرحله بعدی"
    )+" >";

    $("overlay").hidden=false;

    beep(880,.2);
}

engines[2]=function(dt) {

    if(DS.intro>0) {

        DS.intro-=dt;

        dsRender();

        dsRect(0,0,W,H,"rgba(0,0,0,.82)");

        ctx.save();
        ctx.textAlign="center";

        text(
            "DEAD STATION / "+
            String(DS.level).padStart(2,"0"),
            W/2,170,"#9de8cc",23
        );

        text(
            missions[DS.level-1][fa?1:0],
            W/2,225,"#dfbb7d",25
        );

        text(
            tr("SIGNAL UNSTABLE","ارتباط ناپایدار"),
            W/2,275,"#d05c61",15
        );

        ctx.restore();

        return;
    }

    dsUpdate(dt);
    dsRender();
};

init=function() {

    DS.waiting=false;
    DS.firing=false;

    DSoldInit();

    if(game===2) dsLoadLevel(1);
};

hud=function() {

    if(game!==2) {

        DSoldHud();
        return;
    }

    const p=DS.player;

    if(!p) return;

    $("hud").textContent=
        tr("LEVEL","مرحله")+": "+DS.level+"/10"+
        " | "+
        tr("HEALTH","جان")+": "+Math.max(0,p.hp)+"%"+
        " | "+
        tr("OXYGEN","اکسیژن")+": "+Math.ceil(p.oxygen)+"%"+
        " | "+
        tr("AMMO","مهمات")+": "+p.ammo+
        " | "+
        tr("CARDS","کارت ها")+": "+
        DS.collected+"/"+DS.required+
        " | "+
        tr("SCORE","امتیاز")+": "+DS.score;
};

openGame=function(i) {

    DSoldOpen(i);

    if(i===2) {

        canvas.style.cursor="crosshair";

        $("message").textContent=tr(
            "DEAD STATION",
            "ایستگاه متروکه"
        );

        $("instructions").textContent=tr(
            "1986. ASTRAL-09 has gone silent. Move with WASD or arrows. Aim the flashlight with your mouse. Hold left click or Space to shoot. Collect all security cards and reach the exit.",
            "سال ۱۹۸۶. ارتباط ایستگاه قطع شده است. با WASD یا کلیدهای جهت دار حرکت کن. چراغ قوه را با موس هدایت کن. با کلیک چپ یا اسپیس شلیک کن. تمام کارت های امنیتی را جمع کن و به خروجی برس."
        );

        $("start").textContent=tr(
            "ENTER STATION",
            "ورود به ایستگاه"
        );

        dsRender();
        hud();
    }
};

$("start").onclick=function() {

    if(game===2 && DS.waiting) {

        dsLoadLevel(DS.level+1,true);

        keys={};
        pressed={};

        $("overlay").hidden=true;

        running=true;
        paused=false;

        return;
    }

    DSoldStart();
};

$("back").onclick=function() {

    DS.waiting=false;
    DS.firing=false;

    DSoldBack();
};

thumbnail=function(c,i) {

    if(i!==2) {

        DSoldThumbnail(c,i);
        return;
    }

    const g=c.getContext("2d");

    g.fillStyle="#080d12";
    g.fillRect(0,0,320,145);

    for(let x=0;x<320;x+=20) {

        for(let y=0;y<145;y+=20) {

            g.fillStyle="#192329";
            g.fillRect(x+1,y+1,18,18);
        }
    }

    g.fillStyle="#4a555d";
    g.fillRect(40,0,12,100);
    g.fillRect(140,50,12,95);
    g.fillRect(250,0,12,100);

    g.fillStyle="#a5b7b6";
    g.fillRect(87,90,12,17);

    g.fillStyle="#6ca6ad";
    g.fillRect(89,90,8,5);

    g.fillStyle="rgba(180,230,190,.18)";

    g.beginPath();
    g.moveTo(94,90);
    g.lineTo(65,10);
    g.lineTo(138,10);
    g.closePath();
    g.fill();

    g.fillStyle="#c93b40";
    g.fillRect(200,40,4,3);
    g.fillRect(210,40,4,3);

    g.fillStyle="#d6b87d";
    g.font="11px monospace";

    g.fillText("ASTRAL-09",12,135);
    g.fillText("NO SIGNAL",238,135);
};



// DEAD STATION V5.6 ALIEN ATTACK

const ds56Load = dsLoadLevel;
const ds56Update = dsUpdate;
const ds56Render = dsRender;
const ds56DrawAlien = dsDrawAlien;

let acidShots = [];

dsLoadLevel = function(level,keepScore=false) {

    ds56Load(level,keepScore);

    acidShots = [];

    DS.aliens.forEach((a,i)=>{

        a.kind = i%3;
        a.attackTimer = rand(.5,2);
        a.warning = 0;
        a.dash = 0;
        a.baseSpeed = a.speed;

        if(a.kind===1) {
            a.hp += 1;
        }

        if(a.kind===2) {
            a.speed *= .85;
            a.baseSpeed = a.speed;
        }
    });
};

function ds56CanSee(a,p) {

    const distance = dsDistance(a,p);
    const steps = Math.ceil(distance/5);

    for(let i=1;i<steps;i++) {

        const t=i/steps;

        if(dsBlocked(
            a.x+(p.x-a.x)*t,
            a.y+(p.y-a.y)*t,
            1
        )) return false;
    }

    return true;
}

function ds56Damage(amount) {

    if(DS.damage>0) return;

    DS.player.hp -= amount;
    DS.damage = .65;

    dsBurst(
        DS.player.x,
        DS.player.y,
        "#b92c38",
        18
    );

    beep(55,.15);
}

dsUpdate = function(dt) {

    const p = DS.player;

    for(const a of DS.aliens) {

        if(a.hp<=0) continue;

        const distance = dsDistance(a,p);
        const visible = ds56CanSee(a,p);

        a.attackTimer -= dt;

        if(a.dash>0) {

            a.dash -= dt;
            a.speed = a.baseSpeed*3.1;

            if(distance<24) {
                ds56Damage(22);
                a.dash=0;
            }

        } else {

            a.speed=a.baseSpeed;
        }

        if(a.warning>0) {

            a.warning -= dt;
            a.speed = 0;

            if(a.warning<=0) {

                if(a.kind===1) {

                    a.dash=.65;

                } else if(a.kind===2 && visible) {

                    const angle=Math.atan2(
                        p.y-a.y,
                        p.x-a.x
                    );

                    acidShots.push({
                        x:a.x,
                        y:a.y,
                        vx:Math.cos(angle)*165,
                        vy:Math.sin(angle)*165,
                        life:2.5
                    });

                    beep(95,.08);

                } else if(distance<30) {

                    ds56Damage(16);
                }

                a.attackTimer=Math.max(
                    .65,
                    2.4-DS.level*.13
                );
            }

        } else if(a.attackTimer<=0 && visible) {

            if(a.kind===0 && distance<32) {
                a.warning=.35;
            }

            if(a.kind===1 && distance<150) {
                a.warning=.45;
            }

            if(a.kind===2 && distance<230) {
                a.warning=.55;
            }
        }
    }

    for(const b of acidShots) {

        b.x += b.vx*dt;
        b.y += b.vy*dt;
        b.life -= dt;

        if(dsBlocked(b.x,b.y,3)) {

            b.life=0;
            dsBurst(b.x,b.y,"#83ef38",8);

        } else if(dsDistance(b,p)<14) {

            b.life=0;

            ds56Damage(14);

            dsBurst(p.x,p.y,"#83ef38",12);
        }
    }

    acidShots=acidShots.filter(b=>b.life>0);

    ds56Update(dt);
};

dsDrawAlien = function(a) {

    ds56DrawAlien(a);

    ctx.save();

    ctx.translate(a.x,a.y);
    ctx.rotate(a.angle+Math.PI/2);

    if(a.kind===1) {

        dsRect(-12,-5,4,14,"#a34c3d");
        dsRect(8,-5,4,14,"#a34c3d");

    } else if(a.kind===2) {

        dsRect(-9,0,18,8,"#547b25");
        dsRect(-4,1,8,5,"#a2ed43");
    }

    if(a.warning>0) {

        ctx.shadowColor="#ff3020";
        ctx.shadowBlur=14;

        dsRect(-7,-14,5,4,"#ff3020");
        dsRect(2,-14,5,4,"#ff3020");

        ctx.shadowBlur=0;

        ctx.strokeStyle="rgba(255,60,30,.65)";
        ctx.lineWidth=1;

        ctx.beginPath();
        ctx.arc(0,0,20,0,Math.PI*2);
        ctx.stroke();
    }

    ctx.restore();
};

dsRender = function() {

    ds56Render();

    for(const b of acidShots) {

        ctx.save();

        ctx.shadowColor="#78ff24";
        ctx.shadowBlur=10;

        circle(b.x,b.y,4,"#9cf43c");
        circle(b.x,b.y,2,"#e1ff9c");

        ctx.restore();
    }

    if(DS.damage>.4) {

        const glow=ctx.createRadialGradient(
            W/2,H/2,H*.25,
            W/2,H/2,W*.65
        );

        glow.addColorStop(0,"rgba(150,0,0,0)");
        glow.addColorStop(1,"rgba(180,0,0,.55)");

        ctx.fillStyle=glow;
        ctx.fillRect(0,0,W,H);
    }
};

// END DEAD STATION V5.6 ALIEN ATTACK

renderMenu();

})();

// END ASTRAL DEAD STATION V5.5





// ASTRAL JETPACK ASTRONAUT V5.8

(() => {

games[3] = [
    "JETPACK ASTRONAUT",
    "فضانورد سرگردان",
    "Rescue stranded astronauts and return to the mothership.",
    "فضانوردان گرفتار را نجات بده و به سفینه مادر برگرد."
];

const oldInit=init;
const oldOpen=openGame;
const oldHud=hud;
const oldStart=$("start").onclick;
const oldBack=$("back").onclick;
const oldThumbnail=thumbnail;

const J={
    level:1,
    score:0,
    time:0,
    waiting:false,
    player:null,
    rocks:[],
    survivors:[],
    supplies:[],
    particles:[],
    rescued:0,
    required:0,
    damage:0,
    mouse:false,
    mx:400,
    my:225
};

const sectors=[
    ["LOST SIGNAL","سیگنال گمشده","#75b8d7"],
    ["LUNAR DEBRIS","آوار ماه","#b4c3ce"],
    ["BROKEN SATELLITE","ماهواره آسیب دیده","#dfbb7d"],
    ["NEBULA RESCUE","نجات در سحابی","#b980df"],
    ["MARS ORBIT","مدار مریخ","#d98159"],
    ["SATURN FIELD","میدان زحل","#e1bd80"],
    ["SOLAR STORM","طوفان خورشیدی","#ee7259"],
    ["DARK SECTOR","منطقه تاریک","#777be0"],
    ["DEEP SPACE","اعماق فضا","#6ed9ba"],
    ["FINAL RESCUE","آخرین عملیات نجات","#e9d8a0"]
];

const JK={};

window.addEventListener("keydown",e=>{
    if(game!==3) return;
    JK[e.code]=true;
    if(["KeyW","KeyA","KeyS","KeyD"].includes(e.code))
        e.preventDefault();
});

window.addEventListener("keyup",e=>{
    delete JK[e.code];
});

function jAim(e){

    const b=canvas.getBoundingClientRect();

    J.mx=(e.clientX-b.left)*W/b.width;
    J.my=(e.clientY-b.top)*H/b.height;
}

canvas.addEventListener("pointermove",e=>{
    if(game===3) jAim(e);
});

canvas.addEventListener("pointerdown",e=>{

    if(game!==3 || !running || paused) return;
    if(e.pointerType==="mouse" && e.button!==0) return;

    jAim(e);
    J.mouse=true;

    e.preventDefault();

    canvas.setPointerCapture(e.pointerId);
});

function jRelease(){
    J.mouse=false;
}

window.addEventListener("pointerup",jRelease);
window.addEventListener("pointercancel",jRelease);
canvas.addEventListener("lostpointercapture",jRelease);

window.addEventListener("blur",()=>{

    J.mouse=false;

    Object.keys(JK).forEach(k=>delete JK[k]);
});

const stars=Array.from({length:190},()=>({
    x:Math.random()*W,
    y:Math.random()*H,
    r:rand(.4,1.8),
    alpha:rand(.2,.9)
}));

function jr(x,y,w,h,c){

    ctx.fillStyle=c;
    ctx.fillRect(x,y,w,h);
}

function jc(x,y,r,c){

    ctx.fillStyle=c;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
}

function jp(points,c){

    ctx.fillStyle=c;
    ctx.beginPath();

    points.forEach((p,i)=>{
        if(i===0) ctx.moveTo(p[0],p[1]);
        else ctx.lineTo(p[0],p[1]);
    });

    ctx.closePath();
    ctx.fill();
}

function jt(value,x,y,c,size=12){

    ctx.fillStyle=c;
    ctx.font=size+"px monospace";
    ctx.fillText(value,x,y);
}

function jd(a,b){
    return Math.hypot(a.x-b.x,a.y-b.y);
}

function jPosition(){

    for(let i=0;i<200;i++){

        const p={
            x:rand(210,W-50),
            y:rand(65,H-45)
        };

        if(!J.survivors.some(a=>jd(a,p)<45) &&
           !J.supplies.some(a=>jd(a,p)<45) &&
           !J.rocks.some(a=>jd(a,p)<a.r+30))
            return p;
    }

    return {x:W-70,y:H/2};
}

function jLoad(level,keep=false){

    J.level=level;

    if(!keep) J.score=0;

    J.time=0;
    J.waiting=false;
    J.damage=0;
    J.mouse=false;
    J.rescued=0;

    J.required=2+Math.floor((level-1)/2);

    J.rocks=[];
    J.survivors=[];
    J.supplies=[];
    J.particles=[];

    J.player={
        x:135,
        y:H/2,
        vx:0,
        vy:0,
        angle:0,
        hp:100,
        fuel:100,
        oxygen:100,
        thrust:false
    };

    for(let i=0;i<J.required;i++){

        J.survivors.push({
            ...jPosition(),
            phase:rand(0,6.28)
        });
    }

    for(let i=0;i<5;i++){

        J.supplies.push({
            ...jPosition(),
            type:i%3
        });
    }

    for(let i=0;i<5+level*2;i++){

        const p=jPosition();
        const r=rand(12,27);

        J.rocks.push({
            ...p,
            r,
            vx:rand(-18,18)*(1+level*.12),
            vy:rand(-18,18)*(1+level*.12),
            angle:rand(0,6.28),
            spin:rand(-.8,.8),
            shape:Array.from(
                {length:9},
                ()=>rand(.75,1.15)
            )
        });
    }

    s.score=J.score;
    s.time=0;
}

function jBurst(x,y,color,count=15){

    for(let i=0;i<count;i++){

        J.particles.push({
            x,y,
            vx:rand(-80,80),
            vy:rand(-80,80),
            life:rand(.2,.7),
            color
        });
    }
}

function jComplete(){

    J.score+=1000;
    s.score=J.score;

    J.mouse=false;

    try{

        const best=Number(
            localStorage.getItem("astral-jetpack-best")||0
        );

        localStorage.setItem(
            "astral-jetpack-best",
            String(Math.max(best,J.score))
        );

    }catch(e){}

    if(J.level===10){

        finish(true);

        $("message").textContent=tr(
            "ALL ASTRONAUTS RESCUED",
            "تمام فضانوردان نجات یافتند"
        );

        return;
    }

    J.waiting=true;

    running=false;
    paused=false;

    $("message").textContent=tr(
        "RESCUE COMPLETE",
        "عملیات نجات موفق بود"
    );

    $("instructions").textContent=
        tr("NEXT SECTOR","منطقه بعدی")+
        ": "+sectors[J.level][fa?1:0]+
        " | "+tr("SCORE","امتیاز")+
        ": "+J.score;

    $("start").textContent=tr(
        "NEXT LEVEL",
        "مرحله بعدی"
    )+" >";

    $("overlay").hidden=false;

    beep(900,.2);
}

function jUpdate(dt){

    const p=J.player;

    J.time+=dt;
    J.damage=Math.max(0,J.damage-dt);

    let dx=
        (down("ArrowRight")||JK.KeyD?1:0)-
        (down("ArrowLeft")||JK.KeyA?1:0);

    let dy=
        (down("ArrowDown")||JK.KeyS?1:0)-
        (down("ArrowUp")||JK.KeyW?1:0);

    if(J.mouse || down("Space")){

        const a=Math.atan2(
            J.my-p.y,
            J.mx-p.x
        );

        dx=Math.cos(a);
        dy=Math.sin(a);
    }

    p.thrust=!!(dx||dy) && p.fuel>0;

    if(p.thrust){

        const len=Math.hypot(dx,dy)||1;

        dx/=len;
        dy/=len;

        p.angle=Math.atan2(dy,dx);

        p.vx+=dx*155*dt;
        p.vy+=dy*155*dt;

        p.fuel=Math.max(
            0,p.fuel-dt*3.2
        );

        if(Math.random()<dt*40){

            J.particles.push({
                x:p.x-Math.cos(p.angle)*15,
                y:p.y-Math.sin(p.angle)*15,
                vx:-Math.cos(p.angle)*85+rand(-15,15),
                vy:-Math.sin(p.angle)*85+rand(-15,15),
                life:rand(.15,.45),
                color:Math.random()<.5?
                    "#79ddff":"#ffb25d"
            });
        }
    }

    p.vx*=Math.pow(.72,dt);
    p.vy*=Math.pow(.72,dt);

    const speed=Math.hypot(p.vx,p.vy);

    if(speed>175){

        p.vx*=175/speed;
        p.vy*=175/speed;
    }

    p.x+=p.vx*dt;
    p.y+=p.vy*dt;

    if(p.x<18 || p.x>W-18)
        p.vx*=-.45;

    if(p.y<25 || p.y>H-18)
        p.vy*=-.45;

    p.x=clamp(p.x,18,W-18);
    p.y=clamp(p.y,25,H-18);

    p.oxygen=Math.max(
        0,p.oxygen-dt*(.55+J.level*.04)
    );

    // Brake and stabilize

    if(JK.KeyB){

        p.vx*=Math.pow(.04,dt);
        p.vy*=Math.pow(.04,dt);
    }

    // Moving asteroids

    for(const a of J.rocks){

        a.x+=a.vx*dt;
        a.y+=a.vy*dt;
        a.angle+=a.spin*dt;

        if(a.x<180+a.r || a.x>W-a.r)
            a.vx*=-1;

        if(a.y<45+a.r || a.y>H-a.r)
            a.vy*=-1;

        a.x=clamp(a.x,180+a.r,W-a.r);
        a.y=clamp(a.y,45+a.r,H-a.r);

        const d=jd(a,p);

        if(d<a.r+11 && J.damage<=0){

            p.hp-=18;
            J.damage=.9;

            const angle=Math.atan2(
                p.y-a.y,p.x-a.x
            );

            p.vx=Math.cos(angle)*95;
            p.vy=Math.sin(angle)*95;

            jBurst(p.x,p.y,"#ff925b",24);

            beep(65,.15);
        }
    }

    // Rescue astronauts

    J.survivors=J.survivors.filter(a=>{

        if(jd(a,p)<27){

            J.rescued++;
            J.score+=500;

            p.oxygen=Math.min(
                100,p.oxygen+8
            );

            jBurst(a.x,a.y,"#8bffcc",22);

            beep(1000,.12);

            return false;
        }

        return true;
    });

    // Collect supplies

    J.supplies=J.supplies.filter(a=>{

        if(jd(a,p)<22){

            if(a.type===0)
                p.fuel=Math.min(100,p.fuel+45);

            if(a.type===1)
                p.oxygen=Math.min(100,p.oxygen+40);

            if(a.type===2)
                p.hp=Math.min(100,p.hp+35);

            J.score+=100;

            jBurst(a.x,a.y,"#d7eac5",10);

            beep(750,.1);

            return false;
        }

        return true;
    });

    // Mothership recharge zone

    const dock={x:100,y:H/2};

    if(jd(p,dock)<55){

        p.fuel=Math.min(
            100,p.fuel+dt*22
        );

        p.oxygen=Math.min(
            100,p.oxygen+dt*15
        );

        if(J.rescued>=J.required){

            jComplete();
            return;
        }
    }

    for(const a of J.particles){

        a.x+=a.vx*dt;
        a.y+=a.vy*dt;
        a.life-=dt;
    }

    J.particles=J.particles.filter(
        a=>a.life>0
    );

    s.score=J.score;

    if(p.hp<=0 || p.oxygen<=0){

        J.mouse=false;

        finish(false);

        $("message").textContent=tr(
            "RESCUE FAILED",
            "عملیات نجات ناموفق بود"
        );
    }
}

function jAstronaut(x,y,angle,scale=1,rescue=false){

    ctx.save();

    ctx.translate(x,y);
    ctx.rotate(angle+Math.PI/2);
    ctx.scale(scale,scale);

    const step=Math.sin(J.time*8)*2;

    // Jetpack

    jr(-12,0,5,14,"#687b89");
    jr(7,0,5,14,"#687b89");

    jr(-11,11,3,5,"#c0d0d5");
    jr(8,11,3,5,"#c0d0d5");

    // Legs

    jr(-7,10,5,9+step,"#aebac0");
    jr(2,10,5,9-step,"#aebac0");

    jr(-8,17+step,7,4,"#5a6a75");
    jr(1,17-step,7,4,"#5a6a75");

    // Spacesuit

    jr(-9,-5,18,17,
        rescue?"#d6b679":"#c7d4d7");

    jr(-13,-3,4,12,"#8b9da7");
    jr(9,-3,4,12,"#8b9da7");

    jr(-5,1,10,7,"#657a87");

    jr(-3,3,2,2,"#8cffb7");
    jr(1,3,2,2,"#e8c278");

    // Helmet

    jr(-8,-16,16,13,"#e1e7df");
    jr(-6,-18,12,3,"#b8c5c8");

    jr(-6,-14,12,8,"#234e69");
    jr(-4,-13,7,2,"#8de1e8");

    if(!rescue && J.player.thrust){

        const flame=rand(9,20);

        jp([
            [-11,15],
            [-7,15],
            [-9,15+flame]
        ],"#71d9ff");

        jp([
            [7,15],
            [11,15],
            [9,15+flame]
        ],"#ffb25e");
    }

    ctx.restore();
}

function jRock(a){

    ctx.save();

    ctx.translate(a.x,a.y);
    ctx.rotate(a.angle);

    const points=a.shape.map((r,i)=>{

        const angle=i/a.shape.length*Math.PI*2;

        return [
            Math.cos(angle)*a.r*r,
            Math.sin(angle)*a.r*r
        ];
    });

    jp(points,"#665d70");

    jp([
        [-a.r*.7,-a.r*.3],
        [-a.r*.3,-a.r*.8],
        [a.r*.5,-a.r*.5],
        [a.r*.1,a.r*.1]
    ],"#93899b");

    jc(
        a.r*.25,
        a.r*.25,
        a.r*.28,
        "#49434f"
    );

    jc(
        -a.r*.35,
        a.r*.15,
        a.r*.15,
        "#4e4656"
    );

    ctx.restore();
}

function jShip(){

    const y=H/2;

    // Solar panels

    jr(15,y-85,45,48,"#344b65");
    jr(15,y+37,45,48,"#344b65");

    for(let i=0;i<5;i++){

        jr(18+i*8,y-82,1,42,"#7e9ba8");
        jr(18+i*8,y+40,1,42,"#7e9ba8");
    }

    jr(32,y-37,10,74,"#a1adb1");

    // Main hull

    jp([
        [15,y-25],
        [75,y-34],
        [112,y-20],
        [125,y],
        [112,y+20],
        [75,y+34],
        [15,y+25]
    ],"#aab8bc");

    jr(20,y-16,65,32,"#657985");
    jr(25,y-11,48,22,"#334b5b");

    jr(78,y-17,25,34,"#c4cfce");

    // Docking port

    jr(100,y-12,20,24,"#263d43");

    const ready=J.rescued>=J.required;

    jr(
        112,y-8,6,16,
        ready?"#76ffab":"#dfbd72"
    );

    ctx.save();

    ctx.strokeStyle=ready?
        "#76ffab":"#dfbd7260";

    ctx.setLineDash([5,6]);

    ctx.beginPath();
    ctx.arc(100,y,55,0,Math.PI*2);
    ctx.stroke();

    ctx.restore();

    jt(
        tr("MOTHERSHIP","سفینه مادر"),
        18,y-99,"#9de8cc",11
    );

    jt(
        ready?
        tr("RETURN HERE","به اینجا برگرد"):
        tr("REFUEL","سوخت گیری"),
        18,y+105,"#dfbb7d",11
    );
}

function jRender(){

    const p=J.player;
    const color=sectors[J.level-1][2];

    jr(0,0,W,H,"#050812");

    // Nebula background

    const g=ctx.createRadialGradient(
        W*.75,H*.3,5,
        W*.75,H*.3,H*.8
    );

    g.addColorStop(0,color+"30");
    g.addColorStop(.5,color+"12");
    g.addColorStop(1,color+"00");

    ctx.fillStyle=g;
    ctx.fillRect(0,0,W,H);

    for(const a of stars){

        ctx.globalAlpha=a.alpha;

        jr(a.x,a.y,a.r,a.r,"#c0d3de");
    }

    ctx.globalAlpha=1;

    // Distant planet

    const planet=ctx.createRadialGradient(
        W*.78,H*.19,5,
        W*.83,H*.23,85
    );

    planet.addColorStop(0,color);
    planet.addColorStop(1,"#111525");

    ctx.fillStyle=planet;

    ctx.beginPath();
    ctx.arc(W*.83,H*.23,65,0,Math.PI*2);
    ctx.fill();

    jShip();

    for(const a of J.rocks)
        jRock(a);

    for(const a of J.survivors){

        const y=a.y+
            Math.sin(J.time*2+a.phase)*3;

        ctx.save();

        ctx.strokeStyle="#dfbb7d";

        ctx.globalAlpha=
            .4+Math.sin(J.time*4+a.phase)*.2;

        ctx.beginPath();
        ctx.arc(a.x,y,25,0,Math.PI*2);
        ctx.stroke();

        ctx.restore();

        jAstronaut(
            a.x,y,
            Math.sin(J.time+a.phase)*.2,
            .75,true
        );

        jt(
            "SOS",
            a.x-10,y-30,
            "#ffbc6e",10
        );
    }

    for(const a of J.supplies){

        const c=[
            "#6edcff",
            "#7ce6b0",
            "#ed827a"
        ][a.type];

        jr(a.x-9,a.y-9,18,18,"#293943");
        jr(a.x-7,a.y-7,14,14,c);

        jt(
            ["F","O","+"][a.type],
            a.x-4,a.y+4,
            "#0a1921",12
        );
    }

    for(const a of J.particles){

        ctx.globalAlpha=clamp(a.life*3,0,1);

        jr(a.x,a.y,3,3,a.color);
    }

    ctx.globalAlpha=1;

    jAstronaut(
        p.x,p.y,p.angle,1.05
    );

    // Status bars

    const bars=[
        [tr("HEALTH","سلامت"),p.hp,"#e77972"],
        [tr("OXYGEN","اکسیژن"),p.oxygen,"#7ce6b0"],
        [tr("FUEL","سوخت"),p.fuel,"#6edcff"]
    ];

    bars.forEach((b,i)=>{

        const x=18+i*130;

        jr(x,12,118,35,"#0a111bdd");

        jt(
            b[0]+" "+Math.ceil(Math.max(0,b[1]))+"%",
            x+6,25,b[2],10
        );

        jr(x+6,32,106,5,"#283540");

        jr(
            x+6,32,
            106*clamp(b[1]/100,0,1),
            5,b[2]
        );
    });

    jt(
        tr("RESCUED","نجات یافته")+
        " "+J.rescued+"/"+J.required,
        W-165,25,"#dfbb7d",12
    );

    jt(
        sectors[J.level-1][fa?1:0],
        W-165,42,color,11
    );

    // Objective indicator

    const target=J.rescued>=J.required?
        {x:100,y:H/2}:
        [...J.survivors].sort(
            (a,b)=>jd(a,p)-jd(b,p)
        )[0];

    if(target){

        const a=Math.atan2(
            target.y-p.y,
            target.x-p.x
        );

        ctx.save();

        ctx.translate(W-35,H-35);
        ctx.rotate(a);

        jp([
            [15,0],
            [-8,-7],
            [-3,0],
            [-8,7]
        ],"#dfbb7d");

        ctx.restore();
    }

    if(J.damage>.5){

        jr(0,0,W,H,"rgba(170,20,20,.17)");
    }

    if(J.rescued>=J.required){

        ctx.save();

        ctx.textAlign="center";

        jt(
            tr(
                "RETURN TO MOTHERSHIP",
                "به سفینه مادر برگرد"
            ),
            W/2,H-15,
            "#8bffbb",13
        );

        ctx.restore();
    }
}


// ASTRAL ALIEN ENCOUNTER V5.9

const alienLoad = jLoad;
const alienUpdate = jUpdate;
const alienRender = jRender;
const alienComplete = jComplete;

const AL = {
    enemies:[],
    bullets:[],
    hostile:[],
    cooldown:0,
    kills:0,
    boss:false
};

let alienFire = false;

window.addEventListener("keydown",e=>{
    if(game===3 && e.code==="KeyF"){
        alienFire=true;
        e.preventDefault();
    }
});

window.addEventListener("keyup",e=>{
    if(e.code==="KeyF") alienFire=false;
});

window.addEventListener("blur",()=>{
    alienFire=false;
});

canvas.addEventListener("contextmenu",e=>{
    if(game===3) e.preventDefault();
});

canvas.addEventListener("pointerdown",e=>{
    if(game===3 && e.button===2){
        jAim(e);
        alienFire=true;
        e.preventDefault();
    }
});

window.addEventListener("pointerup",e=>{
    if(e.button===2) alienFire=false;
});

window.addEventListener("pointercancel",()=>{
    alienFire=false;
});

function alienSpawn(type){

    const p=jPosition();

    const boss=type===3;

    return {
        ...p,
        type,
        hp:[2,4,6,40][type],
        maxHp:[2,4,6,40][type],
        r:[13,18,21,48][type],
        speed:[30,45,65,20][type],
        phase:rand(0,6.28),
        fire:rand(1,3)
    };
}

jLoad=function(level,keep=false){

    alienLoad(level,keep);

    AL.enemies=[];
    AL.bullets=[];
    AL.hostile=[];
    AL.cooldown=0;
    AL.kills=0;
    AL.boss=level===10;

    alienFire=false;

    if(level>=3){

        const count=2+Math.floor((level-3)*1.3);

        for(let i=0;i<count;i++){

            let type=0;

            if(level>=5 && i%2===0)
                type=1;

            if(level>=7 && i%3===0)
                type=2;

            AL.enemies.push(
                alienSpawn(type)
            );
        }
    }

    if(level===10){

        AL.enemies.push(
            alienSpawn(3)
        );
    }
};

jComplete=function(){

    if(AL.enemies.some(a=>a.type===3))
        return;

    alienComplete();
};

function alienDamage(amount){

    const p=J.player;

    if(J.damage>0) return;

    p.hp-=amount;
    J.damage=.65;

    jBurst(
        p.x,p.y,
        "#ff526e",18
    );

    beep(90,.12);
}

function alienShoot(a,angle){

    const speed=a.type===3?145:105;

    AL.hostile.push({
        x:a.x,
        y:a.y,
        vx:Math.cos(angle)*speed,
        vy:Math.sin(angle)*speed,
        life:6
    });
}

jUpdate=function(dt){

    alienUpdate(dt);

    if(!running || paused || !J.player)
        return;

    const p=J.player;

    AL.cooldown=Math.max(
        0,AL.cooldown-dt
    );

    // Player laser

    if((alienFire || JK.KeyF) &&
        AL.cooldown<=0){

        const angle=Math.atan2(
            J.my-p.y,
            J.mx-p.x
        );

        AL.bullets.push({
            x:p.x+Math.cos(angle)*18,
            y:p.y+Math.sin(angle)*18,
            vx:Math.cos(angle)*390,
            vy:Math.sin(angle)*390,
            life:2
        });

        AL.cooldown=.17;

        beep(480,.035);
    }

    // Enemy AI

    for(const a of AL.enemies){

        const dx=p.x-a.x;
        const dy=p.y-a.y;

        const d=Math.hypot(dx,dy)||1;
        const angle=Math.atan2(dy,dx);

        const safeDistance=
            a.type===0?0:
            a.type===3?180:115;

        if(d>safeDistance){

            a.x+=dx/d*a.speed*dt;
            a.y+=dy/d*a.speed*dt;
        }

        if(a.type>0){

            a.x+=Math.cos(
                J.time*2+a.phase
            )*12*dt;

            a.y+=Math.sin(
                J.time*2+a.phase
            )*22*dt;

            a.fire-=dt;

            if(a.fire<=0 && d<450){

                alienShoot(a,angle);

                if(a.type===3){

                    alienShoot(a,angle-.28);
                    alienShoot(a,angle+.28);
                }

                a.fire=a.type===3?
                    .65:rand(1.3,2.8);
            }
        }

        a.x=clamp(a.x,a.r,W-a.r);
        a.y=clamp(a.y,a.r+45,H-a.r);

        if(d<a.r+13){

            alienDamage(
                [10,15,22,30][a.type]
            );

            p.vx=Math.cos(angle)*100;
            p.vy=Math.sin(angle)*100;
        }
    }

    // Player bullets

    for(const b of AL.bullets){

        b.x+=b.vx*dt;
        b.y+=b.vy*dt;
        b.life-=dt;

        for(const a of AL.enemies){

            if(a.hp<=0) continue;

            if(Math.hypot(
                b.x-a.x,b.y-a.y
            )<a.r){

                a.hp--;
                b.life=0;

                jBurst(
                    b.x,b.y,
                    "#7affbd",5
                );

                break;
            }
        }
    }

    AL.enemies=AL.enemies.filter(a=>{

        if(a.hp>0) return true;

        J.score+=a.type===3?5000:250;

        AL.kills++;

        jBurst(
            a.x,a.y,
            a.type===3?
                "#ff945e":"#a4ff79",
            a.type===3?100:25
        );

        beep(160,.15);

        return false;
    });

    AL.bullets=AL.bullets.filter(b=>
        b.life>0 &&
        b.x>0 && b.x<W &&
        b.y>0 && b.y<H
    );

    // Hostile projectiles

    for(const b of AL.hostile){

        b.x+=b.vx*dt;
        b.y+=b.vy*dt;
        b.life-=dt;

        if(Math.hypot(
            b.x-p.x,b.y-p.y
        )<13){

            alienDamage(12);

            b.life=0;
        }
    }

    AL.hostile=AL.hostile.filter(b=>
        b.life>0 &&
        b.x>0 && b.x<W &&
        b.y>0 && b.y<H
    );

    s.score=J.score;

    if(p.hp<=0){

        alienFire=false;

        finish(false);

        $("message").textContent=tr(
            "ALIEN ATTACK / MISSION FAILED",
            "حمله بیگانگان / شکست ماموریت"
        );
    }
};

function drawAlien(a){

    ctx.save();

    ctx.translate(a.x,a.y);

    const bob=Math.sin(
        J.time*7+a.phase
    )*2;

    ctx.translate(0,bob);

    if(a.type===0){

        // Green alien

        jr(-8,-12,16,19,"#71bd65");
        jr(-12,-7,24,10,"#8ed478");
        jr(-6,-15,12,4,"#a4df83");

        jr(-8,-6,6,7,"#091c19");
        jr(2,-6,6,7,"#091c19");

        jr(-6,-5,2,2,"#eaffb9");
        jr(4,-5,2,2,"#eaffb9");

        jr(-3,4,6,2,"#355c39");

        jr(-12,6,5,9,"#548e50");
        jr(7,6,5,9,"#548e50");

    }else if(a.type===1){

        // Alien saucer

        jr(-10,-12,20,10,"#9d78cc");
        jr(-7,-15,14,4,"#d1aaff");

        jp([
            [-25,0],
            [-14,-7],
            [14,-7],
            [25,0],
            [15,8],
            [-15,8]
        ],"#77659e");

        jr(-18,0,36,5,"#bfa3df");

        for(let i=-15;i<=15;i+=10){

            jr(i,2,4,3,
                Math.sin(J.time*8+i)>0?
                "#9affd1":"#53416c"
            );
        }

        jr(-6,8,12,4,"#76dcff");

    }else if(a.type===2){

        // Alien hunter

        jr(-11,-17,22,25,"#b94b70");
        jr(-16,-11,32,12,"#d96883");

        jr(-9,-7,7,5,"#ffdf89");
        jr(2,-7,7,5,"#ffdf89");

        jr(-5,3,10,5,"#361c35");

        for(let i=0;i<5;i++){

            const x=-12+i*6;

            jr(
                x,8,4,
                12+Math.sin(
                    J.time*8+i
                )*5,
                "#8f385d"
            );
        }

    }else{

        // Final alien mothership

        jp([
            [-55,0],
            [-40,-23],
            [-20,-33],
            [20,-33],
            [40,-23],
            [55,0],
            [40,22],
            [-40,22]
        ],"#473c63");

        jr(-37,-16,74,32,"#66557f");
        jr(-26,-23,52,10,"#9180a8");

        jr(-45,0,90,8,"#aa5c79");

        jc(0,0,16,"#301c35");

        jc(
            0,0,
            9+Math.sin(J.time*8)*3,
            "#ff536b"
        );

        jr(-35,17,14,9,"#f7a16d");
        jr(21,17,14,9,"#f7a16d");

        for(let i=-36;i<=36;i+=12){

            jr(i,-10,5,3,"#a9ffce");
        }
    }

    // Enemy health bar

    const width=a.type===3?100:30;

    jr(
        -width/2,-a.r-13,
        width,4,"#292435"
    );

    jr(
        -width/2,-a.r-13,
        width*Math.max(0,a.hp/a.maxHp),
        4,"#ef6578"
    );

    ctx.restore();
}

jRender=function(){

    alienRender();

    for(const a of AL.enemies)
        drawAlien(a);

    // Green player lasers

    ctx.save();

    ctx.shadowBlur=8;
    ctx.shadowColor="#75ffbb";

    for(const b of AL.bullets){

        ctx.strokeStyle="#8affc7";
        ctx.lineWidth=2;

        ctx.beginPath();

        ctx.moveTo(b.x,b.y);

        ctx.lineTo(
            b.x-b.vx*.035,
            b.y-b.vy*.035
        );

        ctx.stroke();
    }

    // Enemy lasers

    ctx.shadowColor="#ff456d";

    for(const b of AL.hostile){

        jc(b.x,b.y,3.5,"#ff5679");
        jc(b.x,b.y,1.5,"#ffe4b2");
    }

    ctx.restore();

    if(J.level>=3){

        jt(
            tr("ALIENS","بیگانگان")+
            ": "+AL.enemies.length+
            " | "+tr("KILLS","حذف شده")+
            ": "+AL.kills,
            18,59,"#f08091",11
        );
    }

    const boss=AL.enemies.find(
        a=>a.type===3
    );

    if(boss){

        const bw=Math.min(300,W*.45);
        const bx=(W-bw)/2;

        jr(bx,H-35,bw,8,"#352035");

        jr(
            bx,H-35,
            bw*boss.hp/boss.maxHp,
            8,"#ff536b"
        );

        ctx.save();

        ctx.textAlign="center";

        jt(
            tr(
                "ALIEN MOTHERSHIP",
                "سفینه مادر بیگانگان"
            ),
            W/2,H-42,
            "#ff8598",12
        );

        ctx.restore();
    }

    if(J.level>=3 && J.time<4){

        ctx.save();

        ctx.textAlign="center";

        jt(
            tr(
                "WARNING / ALIEN PRESENCE",
                "هشدار / حضور موجودات فضایی"
            ),
            W/2,H*.25,
            "#ff657c",16
        );

        ctx.restore();
    }
};

// END ASTRAL ALIEN ENCOUNTER V5.9

engines[3]=function(dt){

    dt=Math.min(dt,.05);

    jUpdate(dt);
    jRender();
};

init=function(){

    oldInit();

    if(game===3)
        jLoad(1);
};

hud=function(){

    if(game!==3){

        oldHud();
        return;
    }

    if(!J.player) return;

    $("hud").textContent=
        tr("LEVEL","مرحله")+": "+J.level+"/10"+
        " | "+
        tr("SCORE","امتیاز")+": "+J.score+
        " | "+
        tr("RESCUED","نجات یافته")+": "+
        J.rescued+"/"+J.required;
};

openGame=function(i){

    oldOpen(i);

    if(i===3){

        if(!J.player) jLoad(1);

        canvas.style.cursor="crosshair";

        $("message").textContent=tr(
            "JETPACK ASTRONAUT",
            "فضانورد سرگردان"
        );

        $("instructions").textContent=tr(
            "Hold left click to fly toward the cursor, or use WASD and arrows. Press B to brake. Rescue all astronauts, avoid asteroids and return to the mothership. Refuel near the ship.",
            "کلیک چپ را نگه دار تا به سمت نشانگر موس پرواز کنی. با WASD یا کلیدهای جهت دار هم حرکت کن. با B ترمز کن. فضانوردان را نجات بده و به سفینه مادر برگرد. نزدیک سفینه سوخت گیری کن."
        );

        $("start").textContent=tr(
            "BEGIN RESCUE",
            "شروع عملیات نجات"
        );

        jRender();
        hud();
    }
};

$("start").onclick=function(){

    if(game===3 && J.waiting){

        jLoad(J.level+1,true);

        $("overlay").hidden=true;

        running=true;
        paused=false;

        return;
    }

    oldStart();
};

$("back").onclick=function(){

    J.waiting=false;
    J.mouse=false;

    oldBack();
};

thumbnail=function(c,i){

    if(i!==3){

        oldThumbnail(c,i);
        return;
    }

    const g=c.getContext("2d");
    const w=c.width;
    const h=c.height;

    g.fillStyle="#080c18";
    g.fillRect(0,0,w,h);

    for(let j=0;j<90;j++){

        g.fillStyle="#91a9bc";

        g.fillRect(
            Math.random()*w,
            Math.random()*h,1,1
        );
    }

    g.fillStyle="#39485e";

    g.beginPath();
    g.arc(w*.83,h*.3,h*.24,0,Math.PI*2);
    g.fill();

    g.save();

    g.translate(w*.45,h*.5);
    g.rotate(.6);

    g.fillStyle="#c7d4d7";
    g.fillRect(-10,-10,20,24);
    g.fillRect(-8,-25,16,16);

    g.fillStyle="#285975";
    g.fillRect(-6,-22,12,8);

    g.fillStyle="#899ba4";
    g.fillRect(-16,-5,6,19);
    g.fillRect(10,-5,6,19);
    g.fillRect(-9,14,6,12);
    g.fillRect(3,14,6,12);

    g.fillStyle="#75dcff";
    g.fillRect(-15,14,4,20);
    g.fillRect(11,14,4,20);

    g.restore();

    g.fillStyle="#dfbb7d";
    g.font="11px monospace";

    g.fillText("RESCUE / 1986",10,17);
    g.fillText("SOS",w*.77,h*.8);
};

renderMenu();

})();

// END ASTRAL JETPACK ASTRONAUT V5.8


// ASTRAL ALIEN PLANET V6.0

(() => {

games[4] = [
    "ALIEN PLANET",
    "سیاره ناشناخته",
    "Explore hostile planets and fight alien creatures.",
    "سیارات ناشناخته را کاوش کن و با موجودات فضایی مبارزه کن."
];

const oldInit = init;
const oldOpen = openGame;
const oldHud = hud;
const oldStart = $("start").onclick;
const oldBack = $("back").onclick;
const oldThumbnail = thumbnail;

const P = {
    level:1,
    score:0,
    time:0,
    camera:0,
    waiting:false,
    player:null,
    platforms:[],
    enemies:[],
    crystals:[],
    bullets:[],
    hostile:[],
    particles:[],
    heals:[],
    collected:0,
    required:0,
    world:3000,
    fire:false,
    mx:500,
    my:200,
    cooldown:0,
    damage:0,
    jumpLock:false
};

const PK = {};

const worlds = [
    ["CRASH SITE","محل سقوط","#805d72"],
    ["ALIEN FOREST","جنگل بیگانگان","#487c69"],
    ["CRYSTAL CAVES","غارهای کریستالی","#665b9b"],
    ["TOXIC VALLEY","دره سمی","#7c9850"],
    ["THE GUARDIAN","نگهبان سیاره","#ad536b"],
    ["FROZEN WORLD","دنیای یخی","#6899bd"],
    ["RED DESERT","صحرای سرخ","#b77350"],
    ["ANCIENT RUINS","ویرانه های باستانی","#9b8764"],
    ["DARK FOREST","جنگل تاریک","#465a81"],
    ["ALIEN QUEEN","ملکه بیگانگان","#a35a9e"],
    ["VOLCANIC CORE","هسته آتشفشانی","#d16b46"],
    ["LOST CIVILIZATION","تمدن گمشده","#558f91"],
    ["SHADOW PLANET","سیاره سایه ها","#69517d"],
    ["FINAL FRONTIER","آخرین مرز","#8c647a"],
    ["OVERLORD","فرمانروای بیگانگان","#c34c5b"]
];

window.addEventListener("keydown",e=>{
    if(game!==4) return;

    PK[e.code]=true;

    if([
        "KeyW","KeyA","KeyD","KeyF",
        "Space","ArrowUp","ArrowLeft","ArrowRight"
    ].includes(e.code)){
        e.preventDefault();
    }
});

window.addEventListener("keyup",e=>{
    delete PK[e.code];
});

function pAim(e){
    const b=canvas.getBoundingClientRect();
    P.mx=(e.clientX-b.left)*W/b.width;
    P.my=(e.clientY-b.top)*H/b.height;
}

canvas.addEventListener("pointermove",e=>{
    if(game===4) pAim(e);
});

canvas.addEventListener("pointerdown",e=>{
    if(game!==4 || !running || paused) return;
    if(e.pointerType==="mouse" && e.button!==0) return;

    pAim(e);
    P.fire=true;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
});

window.addEventListener("pointerup",()=>{
    P.fire=false;
});

window.addEventListener("pointercancel",()=>{
    P.fire=false;
});

canvas.addEventListener("lostpointercapture",()=>{
    P.fire=false;
});

window.addEventListener("blur",()=>{
    P.fire=false;
    Object.keys(PK).forEach(k=>delete PK[k]);
});

function pr(x,y,w,h,c){
    ctx.fillStyle=c;
    ctx.fillRect(x,y,w,h);
}

function pc(x,y,r,c){
    ctx.fillStyle=c;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
}

function pt(t,x,y,c,size=12){
    ctx.fillStyle=c;
    ctx.font=size+"px monospace";
    ctx.fillText(t,x,y);
}

function pp(points,c){
    ctx.fillStyle=c;
    ctx.beginPath();

    points.forEach((a,i)=>{
        if(i===0) ctx.moveTo(a[0],a[1]);
        else ctx.lineTo(a[0],a[1]);
    });

    ctx.closePath();
    ctx.fill();
}

function pBurst(x,y,color,n=18){
    for(let i=0;i<n;i++){
        P.particles.push({
            x,y,
            vx:rand(-100,100),
            vy:rand(-140,40),
            life:rand(.2,.8),
            color
        });
    }
}

function pEnemy(x,y,type){

    const boss=type===3;

    const hp=boss?
        25+P.level*3:
        2+type+Math.floor(P.level/5);

    return {
        x,y,type,
        hp,
        maxHp:hp,
        r:boss?38:14+type*3,
        speed:boss?40:32+type*16+P.level*2,
        fire:rand(1,3),
        phase:rand(0,6.28),
        facing:1
    };
}

function pLoad(level,keep=false){

    P.level=level;

    if(!keep) P.score=0;

    P.time=0;
    P.camera=0;
    P.waiting=false;
    P.fire=false;
    P.cooldown=0;
    P.damage=0;
    P.jumpLock=false;

    P.world=2400+level*170;
    P.collected=0;
    P.required=4+Math.floor(level/3);

    P.platforms=[];
    P.enemies=[];
    P.crystals=[];
    P.bullets=[];
    P.hostile=[];
    P.particles=[];
    P.heals=[];

    const ground=H-55;

    P.player={
        x:85,
        y:ground-16,
        vx:0,
        vy:0,
        hp:100,
        grounded:true,
        facing:1
    };

    // Continuous terrain

    P.platforms.push({
        x:0,
        y:ground,
        w:P.world,
        h:55,
        ground:true
    });

    // Elevated platforms

    for(let x=220;x<P.world-220;x+=190){

        const y=ground-rand(65,125);

        P.platforms.push({
            x,y,
            w:rand(80,145),
            h:15,
            ground:false
        });
    }

    // Energy crystals

    for(let i=0;i<P.required;i++){

        const x=300+
            i*(P.world-650)/Math.max(1,P.required-1);

        P.crystals.push({
            x,
            y:ground-25,
            phase:rand(0,6.28)
        });
    }

    // Alien population

    for(let x=420;x<P.world-300;x+=Math.max(115,300-level*11)){

        let type=0;

        if(level>=3 && Math.random()<.45)
            type=1;

        if(level>=7 && Math.random()<.35)
            type=2;

        const a=pEnemy(x,ground,type);

        a.y=ground-a.r;

        P.enemies.push(a);
    }

    // Boss encounters

    if(level%5===0){

        const a=pEnemy(P.world-250,ground,3);

        a.y=ground-a.r;

        P.enemies.push(a);
    }

    // Medical supplies

    for(let x=650;x<P.world-200;x+=700){

        P.heals.push({
            x,
            y:ground-18
        });
    }

    s.score=P.score;
    s.time=0;
}

function pDamage(amount){

    if(P.damage>0) return;

    P.player.hp-=amount;
    P.damage=.85;

    pBurst(
        P.player.x,
        P.player.y,
        "#ff657c",
        20
    );

    beep(75,.12);
}

function pComplete(){

    P.score+=1000;
    s.score=P.score;

    P.fire=false;

    try{

        const best=Number(
            localStorage.getItem("astral-planet-best")||0
        );

        localStorage.setItem(
            "astral-planet-best",
            String(Math.max(best,P.score))
        );

        const unlocked=Math.min(15,P.level+1);

        localStorage.setItem(
            "astral-planet-level",
            String(Math.max(
                unlocked,
                Number(localStorage.getItem(
                    "astral-planet-level"
                )||1)
            ))
        );

    }catch(e){}

    if(P.level===15){

        finish(true);

        $("message").textContent=tr(
            "PLANET CONQUERED",
            "سیاره فتح شد"
        );

        return;
    }

    P.waiting=true;
    running=false;
    paused=false;

    $("message").textContent=tr(
        "MISSION COMPLETE",
        "ماموریت موفق بود"
    );

    $("instructions").textContent=
        tr("NEXT WORLD","منطقه بعدی")+
        ": "+worlds[P.level][fa?1:0]+
        " | "+tr("SCORE","امتیاز")+
        ": "+P.score;

    $("start").textContent=tr(
        "NEXT LEVEL",
        "مرحله بعدی"
    )+" >";

    $("overlay").hidden=false;

    beep(900,.2);
}

function pUpdate(dt){

    const p=P.player;

    P.time+=dt;
    P.damage=Math.max(0,P.damage-dt);
    P.cooldown=Math.max(0,P.cooldown-dt);

    const ground=H-55;

    const dx=
        (down("ArrowRight")||PK.KeyD?1:0)-
        (down("ArrowLeft")||PK.KeyA?1:0);

    if(dx) p.facing=dx;

    p.vx=dx*165;

    const jump=
        down("ArrowUp")||
        down("Space")||
        PK.KeyW||
        PK.Space;

    if(jump && p.grounded && !P.jumpLock){

        p.vy=-370;
        p.grounded=false;

        beep(240,.04);
    }

    P.jumpLock=!!jump;

    const previousBottom=p.y+16;

    p.vy+=680*dt;

    p.x+=p.vx*dt;
    p.y+=p.vy*dt;

    p.x=clamp(p.x,18,P.world-18);

    p.grounded=false;

    // Platform collisions

    for(const a of P.platforms){

        if(
            p.vy>=0 &&
            previousBottom<=a.y+2 &&
            p.y+16>=a.y &&
            p.x+10>a.x &&
            p.x-10<a.x+a.w
        ){
            p.y=a.y-16;
            p.vy=0;
            p.grounded=true;
        }
    }

    if(p.y>H+60){

        pDamage(25);

        p.x=Math.max(85,p.x-150);
        p.y=ground-16;
        p.vy=0;
    }

    // Side scrolling camera

    const target=clamp(
        p.x-W*.36,
        0,
        Math.max(0,P.world-W)
    );

    P.camera+=(target-P.camera)*
        Math.min(1,dt*7);

    // Automatic laser fire

    if((P.fire||PK.KeyF) && P.cooldown<=0){

        const angle=P.fire?
            Math.atan2(
                P.my-p.y,
                P.mx+P.camera-p.x
            ):
            p.facing===1?0:Math.PI;

        const power=1+Math.floor((P.level-1)/5);

        const spread=P.level>=11?
            [-.12,0,.12]:
            P.level>=6?[-.055,.055]:[0];

        for(const offset of spread){

            const a=angle+offset;

            P.bullets.push({
                x:p.x+Math.cos(a)*15,
                y:p.y+Math.sin(a)*15,
                vx:Math.cos(a)*460,
                vy:Math.sin(a)*460,
                life:1.6,
                power
            });
        }

        P.cooldown=P.level>=6?.14:.20;

        beep(440,.025);
    }

    // Enemy intelligence

    for(const a of P.enemies){

        const dx=p.x-a.x;
        const dy=p.y-a.y;
        const d=Math.hypot(dx,dy);

        if(Math.abs(dx)>W*1.25)
            continue;

        a.facing=dx>=0?1:-1;

        const distance=a.type===0?0:
            a.type===3?150:110;

        if(Math.abs(dx)>distance){

            a.x+=Math.sign(dx)*a.speed*dt;
        }

        if(a.type===2){

            a.y=ground-75+
                Math.sin(P.time*3+a.phase)*35;

        }else{

            a.y=ground-a.r;
        }

        a.x=clamp(a.x,120,P.world-50);

        if(d<a.r+13){

            pDamage(a.type===3?25:12);
        }

        if(a.type>0){

            a.fire-=dt;

            if(a.fire<=0 && d<450){

                const angle=Math.atan2(dy,dx);

                const shots=a.type===3?
                    [-.24,0,.24]:[0];

                for(const offset of shots){

                    const b=angle+offset;

                    P.hostile.push({
                        x:a.x,
                        y:a.y,
                        vx:Math.cos(b)*150,
                        vy:Math.sin(b)*150,
                        life:4
                    });
                }

                a.fire=a.type===3?
                    .85:rand(1.3,2.7);
            }
        }
    }

    // Player projectile collisions

    for(const b of P.bullets){

        b.x+=b.vx*dt;
        b.y+=b.vy*dt;
        b.life-=dt;

        for(const a of P.enemies){

            if(a.hp<=0) continue;

            if(Math.hypot(
                b.x-a.x,
                b.y-a.y
            )<a.r){

                a.hp-=b.power;
                b.life=0;

                pBurst(b.x,b.y,"#a4ffc5",5);

                break;
            }
        }
    }

    P.enemies=P.enemies.filter(a=>{

        if(a.hp>0) return true;

        P.score+=a.type===3?5000:200;

        pBurst(
            a.x,a.y,
            a.type===3?"#ff986e":"#99e879",
            a.type===3?80:22
        );

        beep(130,.1);

        return false;
    });

    P.bullets=P.bullets.filter(b=>
        b.life>0 &&
        b.x>0 &&
        b.x<P.world &&
        b.y>0 &&
        b.y<H
    );

    // Hostile projectiles

    for(const b of P.hostile){

        b.x+=b.vx*dt;
        b.y+=b.vy*dt;
        b.life-=dt;

        if(Math.hypot(
            b.x-p.x,b.y-p.y
        )<14){

            pDamage(10);
            b.life=0;
        }
    }

    P.hostile=P.hostile.filter(b=>
        b.life>0 &&
        b.x>0 &&
        b.x<P.world &&
        b.y>0 &&
        b.y<H
    );

    // Collect crystals

    P.crystals=P.crystals.filter(a=>{

        if(Math.hypot(
            a.x-p.x,a.y-p.y
        )<28){

            P.collected++;
            P.score+=300;

            pBurst(a.x,a.y,"#8cf9ef",22);

            beep(850,.09);

            return false;
        }

        return true;
    });

    // Health packs

    P.heals=P.heals.filter(a=>{

        if(p.hp<100 && Math.hypot(
            a.x-p.x,a.y-p.y
        )<25){

            p.hp=Math.min(100,p.hp+35);

            pBurst(a.x,a.y,"#a4ffb9",15);

            return false;
        }

        return true;
    });

    // Particle effects

    for(const a of P.particles){

        a.x+=a.vx*dt;
        a.y+=a.vy*dt;
        a.vy+=100*dt;
        a.life-=dt;
    }

    P.particles=P.particles.filter(a=>a.life>0);

    s.score=P.score;

    if(p.hp<=0){

        P.fire=false;

        finish(false);

        $("message").textContent=tr(
            "MISSION FAILED",
            "ماموریت ناموفق بود"
        );

        return;
    }

    const bossAlive=P.enemies.some(a=>a.type===3);

    if(
        p.x>P.world-100 &&
        P.collected>=P.required &&
        !bossAlive
    ){
        pComplete();
    }
}

const pStars=Array.from({length:140},()=>({
    x:Math.random()*W,
    y:Math.random()*H*.65,
    r:rand(.5,1.8)
}));

function pAstronaut(){

    const p=P.player;

    ctx.save();

    ctx.translate(p.x,p.y);
    ctx.scale(p.facing,1);

    if(P.damage>0 &&
       Math.floor(P.time*15)%2===0){

        ctx.globalAlpha=.4;
    }

    const walk=p.grounded && p.vx!==0?
        Math.sin(P.time*15)*4:0;

    // Backpack

    pr(-14,-9,7,18,"#667987");
    pr(-13,-7,4,12,"#98a9af");

    // Legs

    pr(-7,7,6,9+walk,"#c0c8c8");
    pr(2,7,6,9-walk,"#c0c8c8");

    pr(-8,14+walk,8,4,"#52616d");
    pr(1,14-walk,8,4,"#52616d");

    // Suit

    pr(-9,-7,18,16,"#d1d9d4");
    pr(-6,-3,10,8,"#73858e");

    pr(-4,-1,2,2,"#aaffbf");
    pr(0,-1,2,2,"#dfbd78");

    // Helmet

    pr(-9,-21,18,14,"#dce4df");
    pr(-7,-23,14,3,"#aab8bc");

    pr(-3,-18,11,8,"#244f69");
    pr(0,-17,7,2,"#86dfe9");

    // Arm and laser rifle

    pr(7,-4,8,6,"#b5c3c6");
    pr(10,-6,15,5,"#556e7a");
    pr(22,-5,4,3,"#81e8c1");

    if(P.cooldown>.12){

        pp([
            [26,-6],
            [34,-3],
            [26,0]
        ],"#a5ffce");
    }

    ctx.restore();
}

function pDrawEnemy(a){

    ctx.save();

    ctx.translate(a.x,a.y);
    ctx.scale(a.facing,1);

    const bob=Math.sin(
        P.time*9+a.phase
    )*2;

    if(a.type===0){

        // Green crawling alien

        pr(-13,-9,26,18,"#598e50");
        pr(-10,-15,20,13,"#8bcf70");

        pr(-8,-9,6,5,"#172821");
        pr(3,-9,6,5,"#172821");

        pr(-7,-8,2,2,"#dcffa1");
        pr(4,-8,2,2,"#dcffa1");

        pr(-12,7,6,7+bob,"#486c43");
        pr(6,7,6,7-bob,"#486c43");

    }else if(a.type===1){

        // Armored shooter

        pr(-14,-14,28,25,"#8a557f");
        pr(-11,-20,22,10,"#b981a8");

        pr(-9,-14,18,5,"#ef6f8e");

        pr(-17,-5,7,14,"#514460");
        pr(10,-5,7,14,"#514460");

        pr(12,-5,14,5,"#a8a2b3");

        pr(-11,10,8,8+bob,"#66516e");
        pr(3,10,8,8-bob,"#66516e");

    }else if(a.type===2){

        // Flying alien

        pp([
            [-25,-4],
            [-9,-13],
            [9,-13],
            [25,-4],
            [13,10],
            [-13,10]
        ],"#6b7b9f");

        pr(-8,-16,16,12,"#b4a1db");
        pr(-5,-13,10,5,"#e98cab");

        pr(-17,0,34,4,"#84e1d7");
        pr(-6,10,12,5+bob,"#71c6f4");

    }else{

        // Giant alien boss

        pr(-28,-28,56,48,"#733d61");
        pr(-22,-39,44,21,"#a55b79");

        pr(-17,-26,12,8,"#ffcf80");
        pr(5,-26,12,8,"#ffcf80");

        pr(-12,-7,24,12,"#351e38");

        for(let i=0;i<5;i++){

            pr(
                -25+i*11,
                18,
                7,
                18+Math.sin(P.time*6+i)*5,
                "#8b426b"
            );
        }

        pc(
            0,-1,
            7+Math.sin(P.time*5)*2,
            "#ff5f79"
        );
    }

    ctx.restore();

    const bw=a.type===3?80:30;

    pr(
        a.x-bw/2,
        a.y-a.r-12,
        bw,4,"#342735"
    );

    pr(
        a.x-bw/2,
        a.y-a.r-12,
        bw*Math.max(0,a.hp/a.maxHp),
        4,"#ed6e80"
    );
}

function pRender(){

    const p=P.player;
    const color=worlds[P.level-1][2];
    const ground=H-55;

    pr(0,0,W,H,"#080b17");

    const sky=ctx.createLinearGradient(0,0,0,H);

    sky.addColorStop(0,"#080b17");
    sky.addColorStop(1,color+"70");

    ctx.fillStyle=sky;
    ctx.fillRect(0,0,W,H);

    // Parallax stars

    for(const a of pStars){

        const x=((a.x-P.camera*.06)%W+W)%W;

        pr(x,a.y,a.r,a.r,"#a8b8ce");
    }

    // Distant planet - ASTRAL PLANET V6.1

    const px=W*.78-P.camera*.006;
    const py=H*.25;
    const radius=Math.min(W*.115,H*.21);

    ctx.save();
    ctx.translate(px,py);
    ctx.scale(radius/100,radius/100);

    const earth=P.level<=5;
    const saturn=P.level>=11;

    const atmosphere=earth?
        "#65b9ff":
        saturn?"#e8c38b":"#e58b65";

    // Atmospheric glow

    const halo=ctx.createRadialGradient(
        0,0,85,0,0,115
    );

    halo.addColorStop(0,atmosphere+"00");
    halo.addColorStop(.4,atmosphere+"55");
    halo.addColorStop(1,atmosphere+"00");

    pc(0,0,115,halo);

    // Saturn rear rings

    if(saturn){

        ctx.save();
        ctx.rotate(-.35);

        for(let i=0;i<9;i++){

            ctx.strokeStyle=
                i%2?"#b69c76":"#dfc99e";

            ctx.lineWidth=2;
            ctx.beginPath();

            ctx.ellipse(
                0,0,
                126+i*5,
                31+i*2,
                0,0,Math.PI*2
            );

            ctx.stroke();
        }

        ctx.restore();
    }

    // Planet clipping

    ctx.save();

    ctx.beginPath();
    ctx.arc(0,0,100,0,Math.PI*2);
    ctx.clip();

    const surface=ctx.createRadialGradient(
        -38,-45,5,0,0,115
    );

    surface.addColorStop(
        0,
        earth?"#68b5ec":
        saturn?"#e7d0a4":"#eaa17c"
    );

    surface.addColorStop(
        .65,
        earth?"#245c99":
        saturn?"#b69a72":"#a94e37"
    );

    surface.addColorStop(
        1,
        earth?"#102b50":
        saturn?"#6b5545":"#502b30"
    );

    pc(0,0,100,surface);

    if(earth){

        // North America

        pp([
            [-90,-65],[-57,-83],
            [-30,-65],[-17,-47],
            [-34,-25],[-49,-17],
            [-43,3],[-62,-5],
            [-77,-28],[-94,-35]
        ],"#739b76");

        // South America

        pp([
            [-45,12],[-20,18],
            [-7,36],[-24,67],
            [-35,86],[-47,52],
            [-58,31]
        ],"#668c64");

        // Europe and Asia

        pp([
            [12,-65],[48,-85],
            [83,-69],[100,-40],
            [77,-17],[52,-22],
            [39,-38],[16,-26],
            [1,-43]
        ],"#8b9e70");

        // Africa

        pp([
            [12,-16],[39,-19],
            [57,2],[42,37],
            [23,55],[9,27],
            [-2,4]
        ],"#b3a67a");

        // Australia

        pp([
            [62,52],[87,43],
            [99,62],[78,79],
            [55,69]
        ],"#a79b70");

        // Polar ice

        pp([
            [-90,-100],[90,-100],
            [60,-84],[10,-91],
            [-40,-80]
        ],"#d8e6e8");

        // Animated cloud bands

        ctx.lineCap="round";

        for(let i=0;i<8;i++){

            const y=-78+i*22;

            ctx.strokeStyle=
                "rgba(235,247,255,.55)";

            ctx.lineWidth=3+i%3;

            ctx.beginPath();

            ctx.moveTo(-110,y);

            ctx.bezierCurveTo(
                -55,y-20,
                35,y+18,
                110,y-5
            );

            ctx.stroke();
        }

    
        // ASTRAL EARTH HD V6.2

        if (!window.astralEarthHD) {
            window.astralEarthHD = new Image();
            window.astralEarthHD.src =
                "/arcade/assets/earth-hd.jpg";
        }

        const earthHD = window.astralEarthHD;

        if (
            earthHD.complete &&
            earthHD.naturalWidth > 0
        ) {

            ctx.save();

            ctx.beginPath();
            ctx.arc(0,0,100,0,Math.PI*2);
            ctx.clip();

            const size = Math.min(
                earthHD.naturalWidth,
                earthHD.naturalHeight
            );

            ctx.imageSmoothingEnabled = true;

            ctx.drawImage(
                earthHD,
                (earthHD.naturalWidth-size)/2,
                (earthHD.naturalHeight-size)/2,
                size,size,
                -110,-110,220,220
            );

            const night = ctx.createLinearGradient(
                -100,-60,100,65
            );

            night.addColorStop(0,"#00000000");
            night.addColorStop(.55,"#00000000");
            night.addColorStop(1,"#020817bb");

            ctx.fillStyle = night;
            ctx.fillRect(-100,-100,200,200);

            ctx.restore();

            ctx.save();

            ctx.shadowColor = "#579fff";
            ctx.shadowBlur = 12;
            ctx.strokeStyle = "#83caff88";
            ctx.lineWidth = 1.5;

            ctx.beginPath();
            ctx.arc(0,0,100,0,Math.PI*2);
            ctx.stroke();

            ctx.restore();
        }

    }else if(saturn){

        // Gas giant atmospheric bands

        for(let i=0;i<22;i++){

            pr(
                -110,-100+i*10,
                220,4+i%4,
                i%2?"#ddc49b66":"#806c5966"
            );
        }

    }else{

        // Mars-like rocky surface

        pc(-30,-20,32,"#b85d45");
        pc(45,28,25,"#793c32");
        pc(-55,52,15,"#914735");
        pc(27,-60,18,"#c77d57");

        pp([
            [-95,-10],[-45,-25],
            [0,-5],[35,-20],
            [80,5],[100,20],
            [40,12],[-20,25],
            [-65,10]
        ],"#783c3866");

        pc(-12,-92,25,"#d9b8a0");
    }

    // Day and night shading

    const shade=ctx.createLinearGradient(
        -90,-60,100,80
    );

    shade.addColorStop(0,"#ffffff15");
    shade.addColorStop(.5,"#00000000");
    shade.addColorStop(1,"#030611dd");

    pr(-100,-100,200,200,shade);

    ctx.restore();

    // Saturn front rings

    if(saturn){

        ctx.save();
        ctx.rotate(-.35);

        for(let i=0;i<9;i++){

            ctx.strokeStyle=
                i%2?"#b69c76":"#dfc99e";

            ctx.lineWidth=2;
            ctx.beginPath();

            ctx.ellipse(
                0,0,
                126+i*5,
                31+i*2,
                0,0,Math.PI
            );

            ctx.stroke();
        }

        ctx.restore();
    }

    ctx.restore();

    // Distant mountains

    for(let i=-1;i<Math.ceil(W/130)+2;i++){

        const x=i*130-(P.camera*.18%130);
        const h=65+(Math.sin(i*2.7)+1)*45;

        pp([
            [x,ground],
            [x+55,ground-h],
            [x+100,ground-h*.45],
            [x+145,ground]
        ],"#25283b");
    }

    // Alien landscape

    for(let i=-1;i<Math.ceil(W/95)+2;i++){

        const x=i*95-(P.camera*.4%95);
        const h=25+(Math.sin(i*3.4)+1)*22;

        pr(x,ground-h,5,h,"#33423e");

        pp([
            [x-16,ground-h+8],
            [x+2,ground-h-20],
            [x+20,ground-h+8]
        ],color+"90");
    }

    ctx.save();
    ctx.translate(-P.camera,0);

    // Terrain and platforms

    for(const a of P.platforms){

        if(
            a.x+a.w<P.camera ||
            a.x>P.camera+W
        ) continue;

        pr(a.x,a.y,a.w,a.h,"#252b35");
        pr(a.x,a.y,a.w,5,color);
        pr(a.x,a.y+5,a.w,3,"#a0a9a955");

        const start=Math.max(
            a.x,
            Math.floor(P.camera/28)*28
        );

        for(let x=start;x<Math.min(
            a.x+a.w,P.camera+W+28
        );x+=28){

            pr(
                x,
                a.y+9,
                12,3,
                "#3b414a"
            );
        }
    }

    // Crashed spaceship at starting area

    pp([
        [15,ground-5],
        [25,ground-48],
        [65,ground-65],
        [115,ground-30],
        [120,ground-5]
    ],"#66727d");

    pr(35,ground-43,32,14,"#263d55");
    pr(70,ground-18,38,10,"#3b454e");

    // Crystals

    for(const a of P.crystals){

        const y=a.y+
            Math.sin(P.time*3+a.phase)*4;

        ctx.save();

        ctx.shadowBlur=14;
        ctx.shadowColor="#75e8d9";

        pp([
            [a.x,y-13],
            [a.x+9,y-2],
            [a.x,y+12],
            [a.x-9,y-2]
        ],"#6cdbd1");

        pp([
            [a.x,y-13],
            [a.x,y+12],
            [a.x-9,y-2]
        ],"#b2fff0");

        ctx.restore();
    }

    // Health supplies

    for(const a of P.heals){

        pr(a.x-10,a.y-10,20,20,"#c5d5c7");
        pr(a.x-3,a.y-7,6,14,"#d65d70");
        pr(a.x-7,a.y-3,14,6,"#d65d70");
    }

    // Exit portal

    const exit=P.world-65;

    const ready=
        P.collected>=P.required &&
        !P.enemies.some(a=>a.type===3);

    pr(exit-23,ground-83,46,83,"#52636d");

    pr(
        exit-16,
        ground-76,
        32,76,
        ready?"#246c64":"#4d293b"
    );

    for(let i=0;i<7;i++){

        pr(
            exit-14,
            ground-73+i*10,
            28,3,
            ready?"#7af5c3":"#b95d72"
        );
    }

    pt(
        ready?tr("EXIT","خروج"):
        tr("LOCKED","قفل"),
        exit-22,
        ground-93,
        ready?"#8affc7":"#ff8b9b",
        12
    );

    for(const a of P.enemies){

        if(
            a.x>P.camera-80 &&
            a.x<P.camera+W+80
        ) pDrawEnemy(a);
    }

    // Player lasers

    ctx.save();

    ctx.shadowBlur=8;
    ctx.shadowColor="#9bffca";

    for(const b of P.bullets){

        ctx.strokeStyle="#a5ffcf";
        ctx.lineWidth=2;

        ctx.beginPath();
        ctx.moveTo(b.x,b.y);
        ctx.lineTo(
            b.x-b.vx*.035,
            b.y-b.vy*.035
        );
        ctx.stroke();
    }

    ctx.shadowColor="#ff536e";

    for(const b of P.hostile){

        pc(b.x,b.y,4,"#ff617d");
        pc(b.x,b.y,1.5,"#ffddb2");
    }

    ctx.restore();

    for(const a of P.particles){

        ctx.globalAlpha=clamp(a.life*3,0,1);

        pr(a.x,a.y,3,3,a.color);
    }

    ctx.globalAlpha=1;

    pAstronaut();

    ctx.restore();

    // HUD

    pr(0,0,W,48,"#080e18dd");

    pt(
        tr("HEALTH","سلامت")+" "+
        Math.max(0,Math.ceil(p.hp))+"%",
        15,17,"#ed8190",11
    );

    pr(15,24,125,6,"#352c3a");

    pr(
        15,24,
        125*clamp(p.hp/100,0,1),
        6,"#ed8190"
    );

    pt(
        tr("CRYSTALS","کریستال ها")+
        " "+P.collected+"/"+P.required,
        155,18,"#8ce9d5",11
    );

    pt(
        tr("WEAPON","سلاح")+" MK-"+
        (1+Math.floor((P.level-1)/5)),
        155,33,"#dfbc80",10
    );

    pt(
        worlds[P.level-1][fa?1:0],
        W-180,18,"#d5c5b4",11
    );

    // Level progress

    pr(0,H-6,W,6,"#19252c");

    pr(
        0,H-6,
        W*p.x/P.world,
        6,"#7ac7ad"
    );

    const boss=P.enemies.find(a=>a.type===3);

    if(boss && Math.abs(boss.x-p.x)<W){

        const bw=Math.min(280,W*.5);

        pr(
            (W-bw)/2,
            57,bw,7,"#392738"
        );

        pr(
            (W-bw)/2,
            57,bw*boss.hp/boss.maxHp,
            7,"#ff657c"
        );

        ctx.save();
        ctx.textAlign="center";

        pt(
            tr("BOSS ENCOUNTER","نبرد با غول"),
            W/2,80,"#ff8499",13
        );

        ctx.restore();
    }

    if(P.damage>.65){

        pr(0,0,W,H,"rgba(180,30,50,.14)");
    }
}

engines[4]=function(dt){

    if(!P.player) pLoad(1);

    pUpdate(Math.min(dt,.05));
    pRender();
};

init=function(){

    oldInit();

    if(game===4) pLoad(1);
};

hud=function(){

    if(game!==4){

        oldHud();
        return;
    }

    if(!P.player) return;

    $("hud").textContent=
        tr("LEVEL","مرحله")+": "+P.level+"/15"+
        " | "+tr("SCORE","امتیاز")+": "+P.score+
        " | "+tr("CRYSTALS","کریستال ها")+": "+
        P.collected+"/"+P.required;
};

openGame=function(i){

    oldOpen(i);

    if(i!==4) return;

    pLoad(1);

    canvas.style.cursor="crosshair";

    $("message").textContent=tr(
        "ALIEN PLANET",
        "سیاره ناشناخته"
    );

    $("instructions").textContent=tr(
        "Move with A/D or arrows. Jump with W or Space. Hold left mouse to shoot. Collect every crystal and reach the exit. Defeat bosses on levels 5, 10 and 15.",
        "با A و D یا کلیدهای جهت دار حرکت کن. با W یا Space بپر. کلیک چپ را نگه دار تا شلیک کنی. تمام کریستال ها را جمع کن و به خروجی برس. غول های مراحل ۵، ۱۰ و ۱۵ را شکست بده."
    );

    $("start").textContent=tr(
        "BEGIN EXPLORATION",
        "شروع ماجراجویی"
    );

    // Resume saved unlocked level

    const previous=$("planet-resume");

    if(previous) previous.remove();

    let saved=1;

    try{

        saved=clamp(
            Number(localStorage.getItem(
                "astral-planet-level"
            )||1)||1,
            1,15
        );

    }catch(e){}

    if(saved>1){

        const resume=document.createElement("button");

        resume.id="planet-resume";

        resume.textContent=tr(
            "CONTINUE / LEVEL ",
            "ادامه بازی / مرحله "
        )+saved;

        resume.style.margin="8px";

        resume.onclick=()=>{

            pLoad(saved);

            $("overlay").hidden=true;

            running=true;
            paused=false;

            resume.remove();
        };

        $("start").insertAdjacentElement(
            "afterend",resume
        );
    }

    pRender();
    hud();
};

$("start").onclick=function(){

    const resume=$("planet-resume");

    if(resume) resume.remove();

    if(game===4 && P.waiting){

        pLoad(P.level+1,true);

        $("overlay").hidden=true;

        running=true;
        paused=false;

        return;
    }

    oldStart();
};

$("back").onclick=function(){

    P.fire=false;
    P.waiting=false;

    const resume=$("planet-resume");

    if(resume) resume.remove();

    oldBack();
};

thumbnail=function(c,i){

    if(i!==4){

        oldThumbnail(c,i);
        return;
    }

    const g=c.getContext("2d");
    const w=c.width;
    const h=c.height;

    g.fillStyle="#101324";
    g.fillRect(0,0,w,h);

    for(let j=0;j<65;j++){

        g.fillStyle="#a2b4c6";

        g.fillRect(
            Math.random()*w,
            Math.random()*h*.7,
            1,1
        );
    }

    g.fillStyle="#695d91";

    g.beginPath();
    g.arc(w*.8,h*.27,h*.2,0,Math.PI*2);
    g.fill();

    g.fillStyle="#3d4651";
    g.fillRect(0,h*.78,w,h*.22);

    g.fillStyle="#648e78";
    g.fillRect(0,h*.78,w,4);

    const x=w*.27;
    const y=h*.64;

    g.fillStyle="#d6ded8";
    g.fillRect(x-9,y-12,18,22);
    g.fillRect(x-8,y-25,16,13);

    g.fillStyle="#285675";
    g.fillRect(x-3,y-22,10,7);

    g.fillStyle="#8b9ca4";
    g.fillRect(x-7,y+10,5,12);
    g.fillRect(x+2,y+10,5,12);

    g.fillStyle="#8dca72";
    g.fillRect(w*.72-13,y-12,26,24);

    g.fillStyle="#16251d";
    g.fillRect(w*.72-8,y-6,5,6);
    g.fillRect(w*.72+3,y-6,5,6);

    g.fillStyle="#a2ffce";
    g.fillRect(x+18,y-5,w*.23,2);

    g.fillStyle="#dfbd80";
    g.font="10px monospace";
    g.fillText("UNKNOWN WORLD / 1986",8,15);
};

renderMenu();

})();

// END ASTRAL ALIEN PLANET V6.0





// ASTRAL PLANET COLLAPSE V7.1

(() => {

games[5]=[
    "PLANET COLLAPSE",
    "فروپاشی سیاره",
    "Escape before the planet explodes.",
    "قبل از نابودی سیاره به سفینه نجات برس."
];

const oldInit=init;
const oldOpen=openGame;
const oldHud=hud;
const oldStart=$("start").onclick;
const oldBack=$("back").onclick;
const oldThumbnail=thumbnail;

const C={
    level:1,
    score:0,
    time:0,
    limit:60,
    camera:0,
    world:0,
    lava:0,
    shake:0,
    waiting:false,
    player:null,
    platforms:[],
    meteors:[],
    particles:[],
    spawn:0,
    jump:false
};

const keysC={};

const planets=[
    ["VOLCANIC MOON","ماه آتشفشانی","#e66b38"],
    ["CRIMSON WORLD","دنیای سرخ","#db4057"],
    ["TOXIC PLANET","سیاره سمی","#8cae54"],
    ["FROZEN CORE","هسته یخ زده","#649fd0"],
    ["DYING STAR","ستاره در حال مرگ","#e7ae4f"]
];

window.addEventListener("keydown",e=>{

    if(game!==5) return;

    keysC[e.code]=true;

    if([
        "Space","KeyW","ArrowUp",
        "KeyA","KeyD",
        "ArrowLeft","ArrowRight"
    ].includes(e.code)){
        e.preventDefault();
    }
});

window.addEventListener("keyup",e=>{
    delete keysC[e.code];
});

window.addEventListener("blur",()=>{

    Object.keys(keysC).forEach(
        k=>delete keysC[k]
    );
});

function r(x,y,w,h,c){

    ctx.fillStyle=c;
    ctx.fillRect(x,y,w,h);
}

function ball(x,y,rad,c){

    ctx.fillStyle=c;
    ctx.beginPath();
    ctx.arc(x,y,rad,0,Math.PI*2);
    ctx.fill();
}

function poly(points,c){

    ctx.fillStyle=c;
    ctx.beginPath();

    points.forEach(([x,y],i)=>{

        if(i===0) ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
    });

    ctx.closePath();
    ctx.fill();
}

function txt(t,x,y,c,size=12){

    ctx.fillStyle=c;
    ctx.font=size+"px monospace";
    ctx.fillText(t,x,y);
}

function explosion(x,y,color,n=25){

    for(let i=0;i<n;i++){

        C.particles.push({
            x,y,
            vx:rand(-170,170),
            vy:rand(-230,40),
            life:rand(.3,1.2),
            color,
            size:rand(2,6)
        });
    }
}

function load(level,keep=false){

    C.level=level;

    if(!keep) C.score=0;

    C.time=0;
    C.camera=0;
    C.world=2300+level*180;

    C.limit=Math.ceil(
        C.world/105+20
    );

    C.lava=H+45;
    C.shake=0;
    C.waiting=false;
    C.spawn=.8;
    C.jump=false;

    C.meteors=[];
    C.particles=[];
    C.platforms=[];

    C.player={
        x:65,
        y:H-115,
        vx:0,
        vy:0,
        grounded:false,
        jumps:0,
        facing:1
    };

    Object.keys(keysC).forEach(
        k=>delete keysC[k]
    );

    C.platforms.push({
        x:0,
        y:H-85,
        w:230,
        h:100,
        fragile:false,
        crack:0
    });

    let x=230;
    let y=H-85;

    while(x<C.world-320){

        const gap=rand(
            45,
            Math.min(115,65+level*3)
        );

        x+=gap;

        y=clamp(
            y+rand(-48,30),
            H-190,
            H-80
        );

        const w=rand(105,185);

        C.platforms.push({
            x,y,w,
            h:H-y+60,
            fragile:Math.random()<
                Math.min(.65,.12+level*.025),
            crack:0,
            gone:false
        });

        x+=w;
    }

    C.world=x+260;

    C.platforms.push({
        x:x+55,
        y:H-100,
        w:250,
        h:150,
        fragile:false,
        crack:0
    });

    C.exit=x+220;

    s.score=C.score;
    s.time=0;
}

function fail(reason){

    C.waiting=false;

    explosion(
        C.player.x,
        C.player.y,
        "#ff8950",45
    );

    C.shake=15;

    finish(false);

    $("message").textContent=reason;

    $("start").textContent=tr(
        "TRY AGAIN",
        "تلاش دوباره"
    );
}

function complete(){

    C.score+=1000+
        Math.max(0,
            Math.floor(C.limit-C.time)*50
        );

    s.score=C.score;

    try{

        const unlocked=Math.min(
            20,C.level+1
        );

        localStorage.setItem(
            "astral-collapse-level",
            String(Math.max(
                unlocked,
                Number(localStorage.getItem(
                    "astral-collapse-level"
                )||1)
            ))
        );

        localStorage.setItem(
            "astral-collapse-best",
            String(Math.max(
                C.score,
                Number(localStorage.getItem(
                    "astral-collapse-best"
                )||0)
            ))
        );

    }catch(e){}

    if(C.level===20){

        finish(true);

        $("message").textContent=tr(
            "ESCAPE SUCCESSFUL",
            "فرار موفقیت آمیز بود"
        );

        return;
    }

    C.waiting=true;
    running=false;
    paused=false;

    $("message").textContent=tr(
        "PLANET ESCAPED",
        "فرار از سیاره موفق بود"
    );

    $("instructions").textContent=tr(
        "The next planet is more unstable.",
        "سیاره بعدی ناپایدارتر و خطرناک تر است."
    );

    $("start").textContent=tr(
        "NEXT LEVEL",
        "مرحله بعدی"
    )+" >";

    $("overlay").hidden=false;
}

function update(dt){

    const p=C.player;

    C.time+=dt;

    C.shake=Math.max(
        0,C.shake-dt*20
    );

    const left=
        keysC.KeyA||
        down("ArrowLeft");

    const right=
        keysC.KeyD||
        down("ArrowRight");

    const jump=
        keysC.Space||
        keysC.KeyW||
        down("Space")||
        down("ArrowUp");

    p.vx=((right?1:0)-
        (left?1:0))*225;

    if(p.vx!==0)
        p.facing=Math.sign(p.vx);

    if(jump&&!C.jump&&p.jumps<2){

        p.vy=p.jumps===0?-365:-320;
        p.jumps++;
        p.grounded=false;

        explosion(
            p.x,p.y+15,
            "#a6a7a4",7
        );
    }

    C.jump=!!jump;

    const oldY=p.y;

    p.vy+=850*dt;

    p.x=clamp(
        p.x+p.vx*dt,
        15,C.world+20
    );

    p.y+=p.vy*dt;

    p.grounded=false;

    for(const a of C.platforms){

        if(a.gone) continue;

        if(
            p.vy>=0&&
            oldY+17<=a.y+2&&
            p.y+17>=a.y&&
            p.x+10>a.x&&
            p.x-10<a.x+a.w
        ){

            p.y=a.y-17;
            p.vy=0;
            p.grounded=true;
            p.jumps=0;

            if(a.fragile)
                a.crack+=dt;
        }

        if(a.crack>.7){

            a.gone=true;

            C.shake=5;

            explosion(
                a.x+a.w/2,
                a.y,
                "#c47a52",35
            );
        }
    }

    C.camera=clamp(
        p.x-W*.28,
        0,
        Math.max(0,C.world-W+80)
    );

    // Rising lava

    C.lava=H+45-
        Math.min(
            120,
            C.time*(1.3+C.level*.07)
        );

    // Meteor shower

    C.spawn-=dt;

    if(C.spawn<=0){

        C.spawn=Math.max(
            .35,
            1.65-C.level*.055
        );

        const target=p.x+
            rand(-140,W*.65);

        C.meteors.push({
            x:target+rand(40,100),
            y:-65,
            vx:rand(-110,-45),
            vy:rand(160,260)+C.level*5,
            size:rand(8,19)
        });
    }

    for(const m of C.meteors){

        m.x+=m.vx*dt;
        m.y+=m.vy*dt;

        if(Math.random()<.6){

            C.particles.push({
                x:m.x,
                y:m.y,
                vx:rand(-25,25),
                vy:rand(-90,-20),
                life:.35,
                color:"#f98c36",
                size:rand(2,5)
            });
        }

        if(Math.hypot(
            p.x-m.x,p.y-m.y
        )<m.size+10){

            fail(tr(
                "METEOR IMPACT",
                "برخورد شهاب سنگ"
            ));

            return;
        }

        for(const a of C.platforms){

            if(a.gone) continue;

            if(
                m.x>a.x&&
                m.x<a.x+a.w&&
                m.y+m.size>=a.y
            ){

                explosion(
                    m.x,a.y,
                    "#ff8c43",24
                );

                C.shake=7;

                if(a.fragile)
                    a.crack+=.4;

                m.dead=true;
                break;
            }
        }
    }

    C.meteors=C.meteors.filter(
        m=>!m.dead&&m.y<H+100
    );

    for(const a of C.particles){

        a.x+=a.vx*dt;
        a.y+=a.vy*dt;
        a.vy+=180*dt;
        a.life-=dt;
    }

    C.particles=C.particles.filter(
        a=>a.life>0
    );

    if(p.y+14>C.lava){

        fail(tr(
            "LAVA ENGULFED THE ASTRONAUT",
            "فضانورد در مواد مذاب گرفتار شد"
        ));

        return;
    }

    if(C.time>=C.limit){

        fail(tr(
            "PLANET DESTROYED",
            "سیاره نابود شد"
        ));

        return;
    }

    if(
        p.x>C.exit-25&&
        p.grounded
    ){
        complete();
    }
}

const starsC=Array.from(
    {length:100},()=>({
        x:Math.random()*W,
        y:Math.random()*H*.6,
        size:rand(1,2)
    })
);

function astronaut(){

    const p=C.player;

    ctx.save();

    ctx.translate(p.x,p.y);
    ctx.scale(p.facing,1);

    const walk=
        p.grounded&&p.vx!==0?
        Math.sin(C.time*19)*4:0;

    // Oxygen backpack

    r(-15,-11,8,21,"#66757c");
    r(-14,-8,4,14,"#a3b4b6");

    // Legs

    r(-8,7,6,9+walk,"#c6cfcc");
    r(2,7,6,9-walk,"#c6cfcc");

    r(-9,14+walk,8,4,"#485961");
    r(1,14-walk,8,4,"#485961");

    // Spacesuit

    r(-9,-8,18,17,"#d4dcd5");
    r(-6,-4,12,8,"#7c9097");

    r(-4,-2,3,3,"#92ffc5");
    r(1,-2,3,3,"#f0a34d");

    // Helmet

    r(-10,-23,20,15,"#e0e5dc");
    r(-7,-25,14,3,"#9fadb1");
    r(-3,-20,11,9,"#315c78");
    r(0,-19,7,2,"#8edce9");

    // Arms

    r(-12,-5,5,12,"#adbab9");
    r(8,-5,5,12,"#adbab9");

    ctx.restore();
}

function rocket(x,y){

    ctx.save();

    ctx.translate(x,y);

    poly([
        [-15,-55],
        [0,-83],
        [15,-55],
        [15,-8],
        [-15,-8]
    ],"#c4cece");

    r(-10,-48,20,18,"#315875");
    r(-7,-45,14,4,"#85c9db");

    poly([
        [-15,-30],
        [-30,-5],
        [-15,-10]
    ],"#b25d53");

    poly([
        [15,-30],
        [30,-5],
        [15,-10]
    ],"#b25d53");

    r(-10,-8,20,8,"#65737a");

    r(-6,-25,12,13,"#39484e");

    r(-3,-23,6,3,"#8bffbd");

    ctx.restore();
}

function render(){

    const theme=planets[
        Math.min(
            4,
            Math.floor((C.level-1)/4)
        )
    ];

    const color=theme[2];

    const sky=ctx.createLinearGradient(
        0,0,0,H
    );

    sky.addColorStop(0,"#100e20");
    sky.addColorStop(.55,"#38202e");
    sky.addColorStop(1,color);

    r(0,0,W,H,sky);

    // Distant stars

    for(const a of starsC){

        const x=(
            (a.x-C.camera*.035)%W+W
        )%W;

        r(
            x,a.y,
            a.size,a.size,
            "#d9c8b7"
        );
    }

    // Dying sun

    const sx=W*.78-C.camera*.015;
    const sy=H*.25;

    const glow=ctx.createRadialGradient(
        sx,sy,15,sx,sy,105
    );

    glow.addColorStop(0,color);
    glow.addColorStop(.4,color+"88");
    glow.addColorStop(1,color+"00");

    ball(sx,sy,105,glow);
    ball(sx,sy,47,"#ffc58a");
    ball(sx-8,sy-10,32,"#ffe2a6");

    // Distant mountain ranges

    for(let layer=0;layer<3;layer++){

        const width=150+layer*40;

        for(let i=-1;i<W/width+3;i++){

            const x=i*width-
                C.camera*(.08+layer*.09)%width;

            const h=65+
                Math.abs(
                    Math.sin(i*2.7+layer)
                )*95;

            poly([
                [x,H],
                [x+width*.42,H-h-layer*22],
                [x+width,H]
            ],[
                "#392633",
                "#452b35",
                "#503037"
            ][layer]);
        }
    }

    // Volcano

    const volcano=W*.72-
        C.camera*.12%W;

    poly([
        [volcano-140,H],
        [volcano-35,H*.37],
        [volcano+35,H*.37],
        [volcano+150,H]
    ],"#30232c");

    poly([
        [volcano-20,H*.37],
        [volcano+15,H*.37],
        [volcano+5,H*.59],
        [volcano+38,H*.73],
        [volcano+15,H*.86],
        [volcano-15,H*.62]
    ],"#e85d32");

    // Eruption and smoke

    for(let i=0;i<18;i++){

        const t=(
            C.time*.35+i/18
        )%1;

        const x=volcano+
            Math.sin(i*3+t*4)*t*65;

        const y=H*.37-t*160;

        ball(
            x,y,
            8+t*15,
            i%3===0?
            "#d66c3855":"#392e3966"
        );
    }

    ctx.save();

    if(C.shake>0){

        ctx.translate(
            rand(-C.shake,C.shake),
            rand(-C.shake,C.shake)
        );
    }

    ctx.translate(-C.camera,0);

    // Rocky terrain

    for(const a of C.platforms){

        if(a.gone) continue;

        if(
            a.x+a.w<C.camera||
            a.x>C.camera+W
        ) continue;

        r(a.x,a.y,a.w,a.h,"#302a31");
        r(a.x,a.y,a.w,5,"#a76c51");
        r(a.x,a.y+5,a.w,4,"#63463d");

        for(let x=a.x+8;x<a.x+a.w-8;x+=25){

            r(
                x,
                a.y+13,
                12,4,
                "#49383b"
            );

            poly([
                [x,a.y+20],
                [x+8,a.y+33],
                [x+3,a.y+48]
            ],"#6b3b37");
        }

        if(a.fragile){

            ctx.strokeStyle=
                a.crack>.3?
                "#ff743e":"#ad674d";

            ctx.lineWidth=2;

            ctx.beginPath();

            ctx.moveTo(
                a.x+a.w*.45,a.y
            );

            ctx.lineTo(
                a.x+a.w*.55,a.y+14
            );

            ctx.lineTo(
                a.x+a.w*.42,a.y+27
            );

            ctx.lineTo(
                a.x+a.w*.62,a.y+50
            );

            ctx.stroke();
        }
    }

    // Rescue rocket

    const last=C.platforms[
        C.platforms.length-1
    ];

    rocket(C.exit,last.y);

    txt(
        tr("RESCUE","نجات"),
        C.exit-25,
        last.y-100,
        "#9affc2",12
    );

    // Falling meteors

    for(const m of C.meteors){

        const fire=ctx.createLinearGradient(
            m.x,m.y,
            m.x+35,m.y-75
        );

        fire.addColorStop(0,"#fff1a4");
        fire.addColorStop(.3,"#ff8b38");
        fire.addColorStop(1,"#e54b2700");

        poly([
            [m.x-m.size,m.y],
            [m.x+40,m.y-85],
            [m.x+m.size,m.y]
        ],fire);

        ball(
            m.x,m.y,
            m.size,"#b75135"
        );

        ball(
            m.x-3,m.y-3,
            m.size*.55,"#ffb05b"
        );
    }

    // Debris and sparks

    for(const a of C.particles){

        ctx.globalAlpha=Math.min(
            1,a.life*3
        );

        r(
            a.x,a.y,
            a.size,a.size,
            a.color
        );
    }

    ctx.globalAlpha=1;

    astronaut();

    ctx.restore();

    // Lava ocean

    const lava=ctx.createLinearGradient(
        0,C.lava,0,H+60
    );

    lava.addColorStop(0,"#ffcf64");
    lava.addColorStop(.15,"#ff792f");
    lava.addColorStop(1,"#8b2033");

    ctx.fillStyle=lava;
    ctx.beginPath();
    ctx.moveTo(0,H+60);

    for(let x=0;x<=W;x+=5){

        ctx.lineTo(
            x,
            C.lava+
            Math.sin(x*.045+C.time*4)*5+
            Math.sin(x*.09-C.time*2)*3
        );
    }

    ctx.lineTo(W,H+60);
    ctx.closePath();
    ctx.fill();

    // Lava sparks

    for(let i=0;i<28;i++){

        const x=(i*97+C.time*12)%W;

        const y=C.lava-
            ((C.time*25+i*17)%65);

        r(x,y,2,3,"#ffbe64");
    }

    // HUD

    r(0,0,W,48,"#100e18ed");

    const remaining=Math.max(
        0,Math.ceil(C.limit-C.time)
    );

    txt(
        tr("TIME LEFT","زمان باقی مانده")+
        ": "+remaining,
        14,18,
        remaining<10?
        "#ff5d70":"#ffd08a",12
    );

    r(14,26,135,6,"#392b33");

    r(
        14,26,
        135*remaining/C.limit,
        6,"#ed9554"
    );

    txt(
        tr("DISTANCE","مسافت")+
        ": "+Math.floor(
            C.player.x/C.exit*100
        )+"%",
        175,18,"#d5c7bb",12
    );

    txt(
        theme[fa?1:0],
        W-165,18,
        "#e5aa80",11
    );

    txt(
        tr("PLANET UNSTABLE","سیاره ناپایدار"),
        175,34,
        "#e97764",10
    );

    r(0,H-5,W,5,"#34262d");

    r(
        0,H-5,
        W*clamp(
            C.player.x/C.exit,0,1
        ),
        5,"#e9ad67"
    );

    // Retro scanlines

    for(let y=48;y<H;y+=4){

        r(
            0,y,W,1,
            "rgba(0,0,0,.1)"
        );
    }
}

engines[5]=function(dt){

    if(!C.player) load(1);

    update(Math.min(dt,.05));
    render();
};

init=function(){

    oldInit();

    if(game===5) load(1);
};

hud=function(){

    if(game!==5){

        oldHud();
        return;
    }

    if(!C.player) return;

    $("hud").textContent=
        tr("LEVEL","مرحله")+": "+
        C.level+"/20"+
        " | "+
        tr("SCORE","امتیاز")+": "+
        C.score;
};

function removeResume(){

    const el=$("collapse-resume");

    if(el) el.remove();
}

openGame=function(i){

    removeResume();

    oldOpen(i);

    if(i!==5) return;

    load(1);

    canvas.style.cursor="default";

    $("gameTitle").textContent=tr(
        "PLANET COLLAPSE",
        "فروپاشی سیاره"
    );

    $("message").textContent=tr(
        "THE PLANET IS DYING",
        "سیاره در حال نابودی است"
    );

    $("instructions").textContent=tr(
        "A/D or arrows: move. Space: jump. Press twice to double jump. Avoid meteors, collapsing ground and rising lava. Reach the rescue rocket.",
        "با A و D یا جهت ها حرکت کن. اسپیس برای پرش و دوبار اسپیس برای پرش دوبل. از شهاب سنگ ها و زمین در حال فروپاشی فرار کن و به سفینه نجات برس."
    );

    $("start").textContent=tr(
        "BEGIN ESCAPE",
        "شروع فرار"
    );

    let saved=1;

    try{

        saved=clamp(
            Number(localStorage.getItem(
                "astral-collapse-level"
            )||1)||1,
            1,20
        );

    }catch(e){}

    if(saved>1){

        const b=document.createElement(
            "button"
        );

        b.id="collapse-resume";

        b.textContent=tr(
            "CONTINUE / LEVEL ",
            "ادامه / مرحله "
        )+saved;

        b.style.margin="8px";

        b.onclick=()=>{

            load(saved);

            $("overlay").hidden=true;

            running=true;
            paused=false;

            removeResume();
        };

        $("start").insertAdjacentElement(
            "afterend",b
        );
    }

    render();
    hud();
};

$("start").onclick=function(){

    removeResume();

    if(game===5){

        const next=C.waiting?
            Math.min(20,C.level+1):
            C.level;

        const keep=C.waiting;

        load(next,keep);

        $("overlay").hidden=true;

        running=true;
        paused=false;

        return;
    }

    oldStart();
};

$("back").onclick=function(){

    C.waiting=false;

    removeResume();

    oldBack();
};

thumbnail=function(c,i){

    if(i!==5){

        oldThumbnail(c,i);
        return;
    }

    const g=c.getContext("2d");
    const w=c.width;
    const h=c.height;

    const sky=g.createLinearGradient(
        0,0,0,h
    );

    sky.addColorStop(0,"#191426");
    sky.addColorStop(1,"#b74838");

    g.fillStyle=sky;
    g.fillRect(0,0,w,h);

    g.fillStyle="#ffb875";

    g.beginPath();
    g.arc(w*.8,h*.25,h*.18,0,Math.PI*2);
    g.fill();

    g.fillStyle="#352731";

    g.beginPath();
    g.moveTo(w*.35,h);
    g.lineTo(w*.65,h*.25);
    g.lineTo(w*.76,h*.25);
    g.lineTo(w,h);
    g.fill();

    g.fillStyle="#f76a36";

    g.fillRect(
        w*.67,h*.25,8,h*.55
    );

    g.fillStyle="#403239";
    g.fillRect(0,h*.72,w*.48,h*.28);

    g.fillStyle="#ff823d";
    g.fillRect(0,h*.91,w,h*.09);

    const x=w*.25;
    const y=h*.64;

    g.fillStyle="#d7dfd8";
    g.fillRect(x-8,y-10,16,19);
    g.fillRect(x-8,y-23,16,12);

    g.fillStyle="#38617c";
    g.fillRect(x-2,y-20,9,7);

    g.fillStyle="#ffbd75";

    for(let j=0;j<5;j++){

        const mx=w*.45+j*23;
        const my=12+j*7;

        g.fillRect(mx,my,5,5);
        g.fillRect(mx+4,my-10,2,12);
    }

    g.fillStyle="#ffd2a0";
    g.font="10px monospace";
    g.fillText("ESCAPE / 1986",8,15);
};

renderMenu();

})();

// END ASTRAL PLANET COLLAPSE V7.1


// ASTRAL UFO 1986 V7.2

(() => {

games[6]=[
    "UFO 1986",
    "بشقاب پرنده",
    "Abduct objects and escape Earth.",
    "اشیای زمینی را جذب کن و از زمین فرار کن."
];

const oldInit=init;
const oldOpen=openGame;
const oldHud=hud;
const oldStart=$("start").onclick;
const oldBack=$("back").onclick;
const oldThumbnail=thumbnail;

const U={
    level:1,
    score:0,
    hp:100,
    energy:100,
    collected:0,
    required:5,
    time:0,
    camera:0,
    world:0,
    x:150,
    y:130,
    vx:0,
    vy:0,
    beam:false,
    fire:false,
    waiting:false,
    hurt:0,
    shake:0,
    objects:[],
    enemies:[],
    bullets:[],
    particles:[],
    buildings:[],
    trees:[]
};

const UK={};

const locations=[
    ["NEVADA FARMLAND","مزارع نوادا"],
    ["DESERT HIGHWAY","بزرگراه صحرا"],
    ["SMALL TOWN","شهر کوچک"],
    ["MILITARY ZONE","منطقه نظامی"],
    ["AREA 51","منطقه ۵۱"]
];

window.addEventListener("keydown",e=>{

    if(game!==6) return;

    UK[e.code]=true;

    if([
        "KeyW","KeyA","KeyS","KeyD",
        "Space","ArrowUp","ArrowDown",
        "ArrowLeft","ArrowRight"
    ].includes(e.code)){
        e.preventDefault();
    }
});

window.addEventListener("keyup",e=>{
    delete UK[e.code];
});

canvas.addEventListener("pointerdown",e=>{

    if(game===6&&running&&!paused&&e.button===0)
        U.fire=true;
});

window.addEventListener("pointerup",()=>{
    U.fire=false;
});

window.addEventListener("pointercancel",()=>{
    U.fire=false;
});

window.addEventListener("blur",()=>{

    U.fire=false;

    Object.keys(UK).forEach(
        k=>delete UK[k]
    );
});

function ur(x,y,w,h,c){

    ctx.fillStyle=c;
    ctx.fillRect(x,y,w,h);
}

function uc(x,y,r,c){

    ctx.fillStyle=c;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
}

function ue(x,y,rx,ry,c){

    ctx.fillStyle=c;
    ctx.beginPath();

    ctx.ellipse(
        x,y,rx,ry,0,0,Math.PI*2
    );

    ctx.fill();
}

function up(points,c){

    ctx.fillStyle=c;
    ctx.beginPath();

    points.forEach(([x,y],i)=>{

        if(i===0) ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
    });

    ctx.closePath();
    ctx.fill();
}

function ut(t,x,y,c,size=12){

    ctx.fillStyle=c;
    ctx.font=size+"px monospace";
    ctx.fillText(t,x,y);
}

function burst(x,y,color,n=18){

    for(let i=0;i<n;i++){

        U.particles.push({
            x,y,
            vx:rand(-120,120),
            vy:rand(-140,80),
            life:rand(.3,.9),
            color,
            size:rand(2,5)
        });
    }
}

function load(level,keep=false){

    U.level=level;

    if(!keep) U.score=0;

    U.hp=100;
    U.energy=100;
    U.collected=0;

    U.required=5+Math.floor(
        (level-1)*.65
    );

    U.time=0;
    U.camera=0;
    U.world=2400+level*150;

    U.x=150;
    U.y=130;
    U.vx=0;
    U.vy=0;

    U.beam=false;
    U.fire=false;
    U.waiting=false;
    U.hurt=0;
    U.shake=0;

    U.objects=[];
    U.enemies=[];
    U.bullets=[];
    U.particles=[];
    U.buildings=[];
    U.trees=[];

    Object.keys(UK).forEach(
        k=>delete UK[k]
    );

    const ground=H-55;

    // Farm animals and vehicles

    for(let i=0;i<U.required+8;i++){

        const type=i%3===0?1:0;

        U.objects.push({
            x:rand(180,U.world-120),
            y:ground-12,
            type,
            vx:rand(12,28)*
                (Math.random()<.5?-1:1),
            lift:0,
            phase:rand(0,6.28)
        });
    }

    // Houses and barns

    for(let x=250;x<U.world;x+=240){

        U.buildings.push({
            x:x+rand(-40,40),
            w:rand(55,100),
            h:rand(35,90),
            type:Math.floor(rand(0,3))
        });
    }

    // Trees

    for(let x=70;x<U.world;x+=95){

        U.trees.push({
            x:x+rand(-20,20),
            h:rand(30,65)
        });
    }

    // Military units

    const count=2+Math.floor(level*.55);

    for(let i=0;i<count;i++){

        const helicopter=
            level>=4&&i%3===0;

        U.enemies.push({
            x:rand(450,U.world-80),
            y:helicopter?
                rand(95,H*.45):
                ground-12,
            type:helicopter?1:0,
            cool:rand(2,5),
            vx:rand(15,35),
            phase:rand(0,6.28)
        });
    }

    s.score=U.score;
    s.time=0;
}

function damage(amount){

    if(U.hurt>0) return;

    U.hp-=amount;
    U.hurt=.75;
    U.shake=9;

    burst(U.x,U.y,"#ff7955",20);
}

function complete(){

    U.score+=1000+
        Math.ceil(U.hp)*10;

    s.score=U.score;

    U.beam=false;
    U.fire=false;

    try{

        localStorage.setItem(
            "astral-ufo-level",
            String(Math.max(
                Math.min(20,U.level+1),
                Number(localStorage.getItem(
                    "astral-ufo-level"
                )||1)
            ))
        );

        localStorage.setItem(
            "astral-ufo-best",
            String(Math.max(
                U.score,
                Number(localStorage.getItem(
                    "astral-ufo-best"
                )||0)
            ))
        );

    }catch(e){}

    if(U.level===20){

        finish(true);

        $("message").textContent=tr(
            "EARTH MISSION COMPLETE",
            "ماموریت زمین تکمیل شد"
        );

        return;
    }

    U.waiting=true;
    running=false;
    paused=false;

    $("message").textContent=tr(
        "ABDUCTION COMPLETE",
        "ماموریت جذب تکمیل شد"
    );

    $("instructions").textContent=tr(
        "Military resistance will increase.",
        "مقاومت نیروهای نظامی بیشتر خواهد شد."
    );

    $("start").textContent=tr(
        "NEXT LEVEL",
        "مرحله بعدی"
    )+" >";

    $("overlay").hidden=false;
}

function update(dt){

    U.time+=dt;

    U.hurt=Math.max(0,U.hurt-dt);
    U.shake=Math.max(0,U.shake-dt*20);

    const ground=H-55;

    const dx=
        (UK.KeyD||down("ArrowRight")?1:0)-
        (UK.KeyA||down("ArrowLeft")?1:0);

    const dy=
        (UK.KeyS||down("ArrowDown")?1:0)-
        (UK.KeyW||down("ArrowUp")?1:0);

    U.vx+=(dx*210-U.vx)*
        Math.min(1,dt*5);

    U.vy+=(dy*175-U.vy)*
        Math.min(1,dt*5);

    U.x=clamp(
        U.x+U.vx*dt,
        35,U.world-35
    );

    U.y=clamp(
        U.y+U.vy*dt,
        80,ground-65
    );

    U.camera=clamp(
        U.x-W*.42,
        0,
        Math.max(0,U.world-W)
    );

    U.beam=!!(
        (UK.Space||
        down("Space")||
        U.fire)&&U.energy>2
    );

    if(U.beam){

        U.energy=Math.max(
            0,U.energy-dt*15
        );

    }else{

        U.energy=Math.min(
            100,U.energy+dt*9
        );
    }

    // Abduction system

    for(const a of U.objects){

        const distance=Math.abs(
            a.x-U.x
        );

        const width=18+
            Math.max(0,a.y-U.y)*.23;

        if(
            U.beam&&
            a.y>U.y&&
            distance<width
        ){

            a.lift+=dt;

            a.x+=(U.x-a.x)*
                Math.min(1,dt*3);

            a.y-=105*dt;

            if(a.y<U.y+16){

                a.dead=true;
                U.collected++;

                U.score+=
                    a.type===1?300:200;

                burst(
                    U.x,U.y+10,
                    "#8affb7",22
                );
            }

        }else{

            a.lift=0;

            a.y=Math.min(
                ground-12,
                a.y+125*dt
            );

            if(a.y>=ground-12){

                a.x+=a.vx*dt;

                if(
                    a.x<40||
                    a.x>U.world-40
                ) a.vx*=-1;
            }
        }
    }

    U.objects=U.objects.filter(
        a=>!a.dead
    );

    // Military AI

    for(const a of U.enemies){

        const dx=U.x-a.x;
        const dy=U.y-a.y;
        const distance=Math.hypot(dx,dy);

        if(Math.abs(dx)<W*.85){

            a.x+=Math.sign(dx)*
                a.vx*dt;

            if(a.type===1){

                a.y+=Math.sin(
                    U.time*2+a.phase
                )*dt*25;
            }

            a.cool-=dt;

            if(a.cool<=0){

                a.cool=Math.max(
                    .9,
                    3.8-U.level*.11
                );

                const angle=Math.atan2(
                    dy,dx
                );

                const speed=
                    135+U.level*6;

                U.bullets.push({
                    x:a.x,
                    y:a.y-8,
                    vx:Math.cos(angle)*speed,
                    vy:Math.sin(angle)*speed,
                    life:5
                });
            }

            if(
                a.type===1&&distance<35
            ) damage(15);
        }

        // Abduct military vehicles

        if(
            U.level>=8&&
            U.beam&&
            a.type===0&&
            Math.abs(a.x-U.x)<
                18+(a.y-U.y)*.23
        ){

            a.y-=55*dt;

            a.x+=(U.x-a.x)*dt*2;

            if(a.y<U.y+20){

                a.dead=true;
                U.collected++;
                U.score+=500;

                burst(
                    a.x,a.y,
                    "#8affb7",25
                );
            }

        }else if(a.type===0){

            a.y=Math.min(
                ground-12,
                a.y+95*dt
            );
        }
    }

    U.enemies=U.enemies.filter(
        a=>!a.dead
    );

    // Incoming missiles

    for(const b of U.bullets){

        b.x+=b.vx*dt;
        b.y+=b.vy*dt;
        b.life-=dt;

        if(Math.hypot(
            b.x-U.x,b.y-U.y
        )<25){

            b.life=0;
            damage(12);
        }
    }

    U.bullets=U.bullets.filter(
        b=>b.life>0&&
        b.y>0&&b.y<H
    );

    for(const p of U.particles){

        p.x+=p.vx*dt;
        p.y+=p.vy*dt;
        p.life-=dt;
    }

    U.particles=U.particles.filter(
        p=>p.life>0
    );

    s.score=U.score;

    if(U.hp<=0){

        U.beam=false;
        U.fire=false;

        finish(false);

        $("message").textContent=tr(
            "UFO DESTROYED",
            "بشقاب پرنده نابود شد"
        );

        $("start").textContent=tr(
            "TRY AGAIN",
            "تلاش دوباره"
        );

        return;
    }

    if(U.collected>=U.required)
        complete();
}

const uStars=Array.from(
    {length:170},()=>({
        x:Math.random()*W,
        y:Math.random()*H*.65,
        r:rand(.6,1.8),
        phase:rand(0,6.28)
    })
);

function cow(a){

    ctx.save();

    ctx.translate(a.x,a.y);
    ctx.scale(a.vx<0?-1:1,1);

    const walk=Math.sin(
        U.time*8+a.phase
    )*3;

    // Cow body

    ur(-15,-10,28,15,"#d9d7c9");

    ur(-12,-9,9,7,"#3d4040");
    ur(1,-2,8,7,"#34393b");

    // Head

    ur(10,-15,12,12,"#e3ddd0");
    ur(17,-9,8,6,"#bc9c9b");

    ur(16,-12,2,2,"#242b30");

    // Horns and ears

    ur(10,-18,3,5,"#c4b799");
    ur(20,-18,3,5,"#c4b799");

    // Legs

    ur(-12,5,4,8+walk,"#c7c6ba");
    ur(6,5,4,8-walk,"#c7c6ba");

    ur(-12,11+walk,5,3,"#444849");
    ur(6,11-walk,5,3,"#444849");

    ur(-19,-8,5,3,"#c7c6ba");
    ur(-20,-8,3,10,"#c7c6ba");

    ctx.restore();
}

function car(a){

    ctx.save();
    ctx.translate(a.x,a.y);

    const color=[
        "#b85e64",
        "#638da3",
        "#c5a26d"
    ][Math.floor(a.phase)%3];

    ur(-20,-6,40,13,color);

    up([
        [-13,-6],
        [-7,-17],
        [9,-17],
        [16,-6]
    ],color);

    ur(-5,-14,12,7,"#385564");

    uc(-12,8,6,"#182026");
    uc(12,8,6,"#182026");

    uc(-12,8,2,"#879496");
    uc(12,8,2,"#879496");

    ur(17,-3,4,4,"#ffe5a0");
    ur(-21,-3,4,4,"#ee6574");

    ctx.restore();
}

function military(a){

    ctx.save();
    ctx.translate(a.x,a.y);

    if(a.type===0){

        // Tank

        ur(-22,0,44,12,"#323e39");
        ur(-19,-8,38,12,"#617454");
        ur(-12,-15,24,10,"#81916a");

        const angle=Math.atan2(
            U.y-a.y,U.x-a.x
        );

        ctx.save();
        ctx.rotate(angle);
        ur(0,-3,29,6,"#9da58a");
        ctx.restore();

        for(let i=0;i<5;i++){

            uc(
                -16+i*8,6,4,
                "#65746a"
            );
        }

    }else{

        // Helicopter

        ue(0,0,23,12,"#62766b");
        ue(11,-3,11,8,"#3b6271");

        ur(-42,-3,27,5,"#7e8d7e");
        ur(-43,-12,5,20,"#7e8d7e");

        ur(-2,-18,4,9,"#aab7a8");

        const rotor=28+
            Math.sin(U.time*45)*12;

        ur(
            -rotor,-19,
            rotor*2,3,"#c4d2cb"
        );

        ur(-13,15,28,3,"#8b9b95");
        ur(-9,9,3,7,"#8b9b95");
        ur(9,9,3,7,"#8b9b95");

        uc(0,9,2,"#ff5269");
    }

    ctx.restore();
}

function saucer(){

    ctx.save();

    ctx.translate(U.x,U.y);

    ctx.rotate(U.vx*.00045);

    if(U.hurt>0&&
        Math.floor(U.time*18)%2===0){

        ctx.globalAlpha=.4;
    }

    // Engine glow

    const glow=ctx.createRadialGradient(
        0,10,3,0,10,45
    );

    glow.addColorStop(
        0,"#85ffb9aa"
    );

    glow.addColorStop(
        1,"#85ffb900"
    );

    uc(0,10,45,glow);

    // Metallic hull

    ue(0,5,37,11,"#485b67");
    ue(0,0,39,12,"#a3b8bd");
    ue(0,-4,34,8,"#d2e0dc");

    ue(0,7,23,6,"#536a72");

    // Glass dome

    const glass=ctx.createLinearGradient(
        0,-25,0,0
    );

    glass.addColorStop(0,"#9be5d2");
    glass.addColorStop(.5,"#437e81");
    glass.addColorStop(1,"#244d59");

    ctx.fillStyle=glass;
    ctx.beginPath();

    ctx.ellipse(
        0,-7,19,17,
        0,Math.PI,Math.PI*2
    );

    ctx.fill();

    // Alien pilot

    ue(0,-12,8,10,"#91c38b");

    ue(-3,-13,2.5,4,"#152e31");
    ue(3,-13,2.5,4,"#152e31");

    // Dome reflection

    ue(-9,-17,4,6,"#c7fff166");

    // Animated navigation lights

    for(let i=0;i<7;i++){

        const x=-27+i*9;

        const on=
            Math.floor(U.time*9+i)%3!==0;

        uc(
            x,4,2.8,
            on?"#9affc2":"#526b66"
        );
    }

    ue(
        0,12,11,3,
        U.beam?"#d1ffe1":"#7bbba7"
    );

    ctx.restore();
}

function render(){

    const ground=H-55;

    const theme=Math.min(
        4,Math.floor((U.level-1)/4)
    );

    // Night sky

    const sky=ctx.createLinearGradient(
        0,0,0,H
    );

    sky.addColorStop(0,"#070b1c");

    sky.addColorStop(
        .65,
        ["#18283c","#302638",
         "#263044","#222e35",
         "#33263e"][theme]
    );

    sky.addColorStop(1,"#465052");

    ur(0,0,W,H,sky);

    // Stars

    for(const a of uStars){

        const x=(
            (a.x-U.camera*.035)%W+W
        )%W;

        ctx.globalAlpha=.65+
            Math.sin(U.time+a.phase)*.3;

        ur(
            x,a.y,a.r,a.r,
            "#d6e4eb"
        );
    }

    ctx.globalAlpha=1;

    // Moon

    const mx=W*.79-U.camera*.008;
    const my=H*.21;

    const moonGlow=ctx.createRadialGradient(
        mx,my,25,mx,my,90
    );

    moonGlow.addColorStop(
        0,"#d8e4e355"
    );

    moonGlow.addColorStop(
        1,"#d8e4e300"
    );

    uc(mx,my,90,moonGlow);
    uc(mx,my,43,"#c8d1cc");

    uc(mx-14,my-9,11,"#a6b1b1");
    uc(mx+15,my+13,8,"#aab7b7");
    uc(mx+10,my-19,5,"#b2bdbb");
    uc(mx-18,my+17,6,"#aab5b4");

    // Mountain layers

    for(let layer=0;layer<3;layer++){

        const step=145+layer*45;

        for(let i=-1;i<W/step+3;i++){

            const x=i*step-
                U.camera*(.08+layer*.09)%step;

            const height=50+
                Math.abs(
                    Math.sin(i*2.7+layer)
                )*85;

            up([
                [x,ground],
                [x+step*.45,
                 ground-height-layer*20],
                [x+step,ground]
            ],[
                "#202b3d",
                "#24343d",
                "#283c40"
            ][layer]);
        }
    }

    ctx.save();

    if(U.shake>0){

        ctx.translate(
            rand(-U.shake,U.shake),
            rand(-U.shake,U.shake)
        );
    }

    ctx.translate(-U.camera,0);

    // Houses and barns

    for(const a of U.buildings){

        if(
            a.x+a.w<U.camera||
            a.x>U.camera+W
        ) continue;

        const y=ground-a.h;

        ur(
            a.x,y,a.w,a.h,
            a.type===0?
            "#59444a":"#414a50"
        );

        up([
            [a.x-8,y],
            [a.x+a.w/2,y-30],
            [a.x+a.w+8,y]
        ],"#292d39");

        ur(
            a.x+a.w*.4,
            ground-28,
            a.w*.2,28,
            "#252d36"
        );

        for(let j=0;j<2;j++){

            const x=a.x+10+
                j*(a.w-30);

            ur(
                x,y+12,15,14,
                "#d5b87b"
            );

            ur(
                x+7,y+12,2,14,
                "#665b4b"
            );
        }
    }

    // Trees

    for(const a of U.trees){

        if(
            a.x<U.camera-40||
            a.x>U.camera+W+40
        ) continue;

        ur(
            a.x-3,
            ground-a.h,
            6,a.h,
            "#42443b"
        );

        uc(
            a.x,ground-a.h,
            18,"#263e3a"
        );

        uc(
            a.x-10,ground-a.h+8,
            13,"#304a40"
        );

        uc(
            a.x+10,ground-a.h+5,
            12,"#354c43"
        );
    }

    // Terrain

    ur(
        U.camera-20,ground,
        W+40,55,"#253b36"
    );

    ur(
        U.camera-20,ground,
        W+40,4,"#64765a"
    );

    // Country road

    ur(
        U.camera-20,ground+12,
        W+40,30,"#353c43"
    );

    for(
        let x=Math.floor(
            U.camera/60
        )*60;
        x<U.camera+W+60;
        x+=60
    ){

        ur(
            x,ground+26,
            28,3,"#9b9378"
        );
    }

    // Tractor beam

    if(U.beam){

        const length=ground-U.y;
        const width=18+length*.23;

        const beam=ctx.createLinearGradient(
            0,U.y,0,ground
        );

        beam.addColorStop(
            0,"#c1ffddbb"
        );

        beam.addColorStop(
            .5,"#65ffa755"
        );

        beam.addColorStop(
            1,"#43fca52b"
        );

        up([
            [U.x-10,U.y+10],
            [U.x+10,U.y+10],
            [U.x+width,ground],
            [U.x-width,ground]
        ],beam);

        for(let i=0;i<8;i++){

            const t=(
                U.time*.8+i/8
            )%1;

            const y=ground-t*length;

            ue(
                U.x,y,
                8+(1-t)*width,
                3,"#a4ffca44"
            );
        }

        for(let i=0;i<25;i++){

            const t=(
                U.time*.7+i/25
            )%1;

            const y=ground-t*length;

            const x=U.x+
                Math.sin(i*5+t*4)*
                width*(1-t)*.8;

            ur(
                x,y,2,3,
                "#baffd2"
            );
        }
    }

    // Ground objects

    for(const a of U.objects){

        if(
            a.x<U.camera-50||
            a.x>U.camera+W+50
        ) continue;

        if(a.type===0) cow(a);
        else car(a);
    }

    for(const a of U.enemies){

        if(
            a.x>U.camera-80&&
            a.x<U.camera+W+80
        ) military(a);
    }

    // Missiles

    for(const b of U.bullets){

        ctx.strokeStyle="#ff8565";
        ctx.lineWidth=2;

        ctx.beginPath();
        ctx.moveTo(b.x,b.y);

        ctx.lineTo(
            b.x-b.vx*.07,
            b.y-b.vy*.07
        );

        ctx.stroke();

        uc(b.x,b.y,3,"#ffe3a2");
    }

    for(const p of U.particles){

        ctx.globalAlpha=Math.min(
            1,p.life*3
        );

        ur(
            p.x,p.y,
            p.size,p.size,p.color
        );
    }

    ctx.globalAlpha=1;

    saucer();

    ctx.restore();

    // HUD

    ur(0,0,W,48,"#09121bed");

    ut(
        tr("HULL","سلامت سفینه")+" "+
        Math.max(0,Math.ceil(U.hp))+"%",
        12,17,"#e28b98",11
    );

    ur(12,25,105,6,"#382c38");

    ur(
        12,25,
        105*Math.max(0,U.hp)/100,
        6,"#e4788c"
    );

    ut(
        tr("ENERGY","انرژی")+" "+
        Math.ceil(U.energy)+"%",
        135,17,"#a5e3b4",11
    );

    ur(135,25,105,6,"#263c37");

    ur(
        135,25,
        105*U.energy/100,
        6,"#83d8aa"
    );

    ut(
        tr("ABDUCTED","جذب شده")+
        " "+U.collected+"/"+U.required,
        260,18,"#e2c38a",11
    );

    ut(
        locations[theme][fa?1:0],
        W-170,18,"#a6becb",11
    );

    if(U.beam){

        ut(
            tr("TRACTOR BEAM ACTIVE",
               "اشعه جذب فعال است"),
            260,34,"#92ffc1",10
        );
    }

    if(U.hurt>.5){

        ur(
            0,0,W,H,
            "rgba(190,30,50,.12)"
        );
    }

    // CRT scanlines

    for(let y=48;y<H;y+=4){

        ur(
            0,y,W,1,
            "rgba(0,0,0,.1)"
        );
    }
}

engines[6]=function(dt){

    update(Math.min(dt,.05));
    render();
};

init=function(){

    oldInit();

    if(game===6) load(1);
};

hud=function(){

    if(game!==6){

        oldHud();
        return;
    }

    $("hud").textContent=
        tr("LEVEL","مرحله")+": "+
        U.level+"/20"+
        " | "+
        tr("SCORE","امتیاز")+": "+
        U.score+
        " | "+
        tr("OBJECTS","اشیا")+": "+
        U.collected+"/"+U.required;
};

function removeResume(){

    const el=$("ufo-resume");

    if(el) el.remove();
}

openGame=function(i){

    removeResume();

    oldOpen(i);

    if(i!==6) return;

    load(1);

    canvas.style.cursor="default";

    $("gameTitle").textContent=tr(
        "UFO 1986",
        "بشقاب پرنده"
    );

    $("message").textContent=tr(
        "EARTH INVASION / 1986",
        "ورود به زمین / ۱۹۸۶"
    );

    $("instructions").textContent=tr(
        "WASD or arrows: fly. Hold Space or left mouse button to activate the tractor beam. Abduct cows and cars. Avoid military missiles.",
        "با WASD یا جهت ها پرواز کن. اسپیس یا کلیک چپ را نگه دار تا اشعه جذب فعال شود. گاوها و ماشین ها را جذب کن و از موشک های نظامی فرار کن."
    );

    $("start").textContent=tr(
        "BEGIN ABDUCTION",
        "شروع ماموریت"
    );

    let saved=1;

    try{

        saved=clamp(
            Number(localStorage.getItem(
                "astral-ufo-level"
            )||1)||1,
            1,20
        );

    }catch(e){}

    if(saved>1){

        const b=document.createElement(
            "button"
        );

        b.id="ufo-resume";

        b.textContent=tr(
            "CONTINUE / LEVEL ",
            "ادامه / مرحله "
        )+saved;

        b.style.margin="8px";

        b.onclick=()=>{

            load(saved);

            $("overlay").hidden=true;

            running=true;
            paused=false;

            removeResume();
        };

        $("start").insertAdjacentElement(
            "afterend",b
        );
    }

    render();
    hud();
};

$("start").onclick=function(){

    removeResume();

    if(game===6){

        const next=U.waiting?
            Math.min(20,U.level+1):
            U.level;

        const keep=U.waiting;

        load(next,keep);

        $("overlay").hidden=true;

        running=true;
        paused=false;

        return;
    }

    oldStart();
};

$("back").onclick=function(){

    U.fire=false;
    U.beam=false;
    U.waiting=false;

    removeResume();

    oldBack();
};

thumbnail=function(c,i){

    if(i!==6){

        oldThumbnail(c,i);
        return;
    }

    const g=c.getContext("2d");
    const w=c.width;
    const h=c.height;

    g.fillStyle="#10192c";
    g.fillRect(0,0,w,h);

    for(let j=0;j<75;j++){

        g.fillStyle="#bdceda";

        g.fillRect(
            Math.random()*w,
            Math.random()*h*.7,
            1,1
        );
    }

    // Moon

    g.fillStyle="#c9d4cd";

    g.beginPath();

    g.arc(
        w*.82,h*.2,
        h*.15,0,Math.PI*2
    );

    g.fill();

    // Ground

    g.fillStyle="#30483e";

    g.fillRect(
        0,h*.8,w,h*.2
    );

    // Beam

    g.fillStyle="#76ffc34d";

    g.beginPath();
    g.moveTo(w*.46,h*.36);
    g.lineTo(w*.54,h*.36);
    g.lineTo(w*.75,h*.8);
    g.lineTo(w*.25,h*.8);
    g.closePath();
    g.fill();

    // Saucer

    g.fillStyle="#a6bdbf";

    g.beginPath();

    g.ellipse(
        w*.5,h*.32,
        w*.17,h*.09,
        0,0,Math.PI*2
    );

    g.fill();

    g.fillStyle="#72b4b0";

    g.beginPath();

    g.ellipse(
        w*.5,h*.24,
        w*.08,h*.12,
        0,Math.PI,Math.PI*2
    );

    g.fill();

    for(let j=0;j<5;j++){

        g.fillStyle="#aaffc5";

        g.fillRect(
            w*.38+j*w*.06,
            h*.34,4,3
        );
    }

    // Cow

    const x=w*.5;
    const y=h*.7;

    g.fillStyle="#d8d8ca";
    g.fillRect(x-13,y-8,25,13);
    g.fillRect(x+10,y-13,10,11);

    g.fillStyle="#414748";
    g.fillRect(x-9,y-7,7,7);
    g.fillRect(x+2,y,6,5);

    g.fillStyle="#d8d8ca";
    g.fillRect(x-10,y+5,4,8);
    g.fillRect(x+5,y+5,4,8);

    g.fillStyle="#9de9bd";
    g.font="10px monospace";

    g.fillText("EARTH / 1986",8,15);
};

renderMenu();

})();

// END ASTRAL UFO 1986 V7.2


// ASTRAL COVERS V7.3

(() => {

const cache = [];

const titles = [
    ["LUNAR","LANDER"],
    ["DEEP SPACE","INVADERS"],
    ["DEAD","STATION"],
    ["JETPACK","ASTRONAUT"],
    ["ALIEN","PLANET"],
    ["PLANET","COLLAPSE"],
    ["UFO","1986"]
];

const colors = [
    "#86cde9",
    "#f8b96c",
    "#e55e50",
    "#8cd9e5",
    "#b9a2ff",
    "#ff9251",
    "#a1ffc2"
];

function createCover(index){

    const c=document.createElement("canvas");
    c.width=960;
    c.height=435;

    const g=c.getContext("2d");
    const W=c.width;
    const H=c.height;
    const accent=colors[index];

    let seed=1986+index*137;

    function random(){
        seed=(seed*1664525+1013904223)>>>0;
        return seed/4294967296;
    }

    function range(a,b){
        return a+random()*(b-a);
    }

    function rect(x,y,w,h,color){
        g.fillStyle=color;
        g.fillRect(x,y,w,h);
    }

    function circle(x,y,r,color){
        g.fillStyle=color;
        g.beginPath();
        g.arc(x,y,r,0,Math.PI*2);
        g.fill();
    }

    function ellipse(x,y,rx,ry,color){
        g.fillStyle=color;
        g.beginPath();
        g.ellipse(x,y,rx,ry,0,0,Math.PI*2);
        g.fill();
    }

    function polygon(points,color){
        g.fillStyle=color;
        g.beginPath();
        points.forEach(([x,y],i)=>{
            if(i===0)g.moveTo(x,y);
            else g.lineTo(x,y);
        });
        g.closePath();
        g.fill();
    }

    function line(x,y,x2,y2,color,width=2){
        g.strokeStyle=color;
        g.lineWidth=width;
        g.beginPath();
        g.moveTo(x,y);
        g.lineTo(x2,y2);
        g.stroke();
    }

    function glow(x,y,r,color){
        const a=g.createRadialGradient(x,y,0,x,y,r);
        a.addColorStop(0,color+"aa");
        a.addColorStop(1,color+"00");
        circle(x,y,r,a);
    }

    function planet(x,y,r,color,light){

        glow(x,y,r*1.35,color);

        g.save();
        g.beginPath();
        g.arc(x,y,r,0,Math.PI*2);
        g.clip();

        const surface=g.createLinearGradient(
            x-r,y-r,x+r,y+r
        );

        surface.addColorStop(0,light);
        surface.addColorStop(.45,color);
        surface.addColorStop(1,"#070b19");

        rect(x-r,y-r,r*2,r*2,surface);

        for(let j=0;j<90;j++){

            ellipse(
                x+range(-r,r),
                y+range(-r,r),
                range(8,r*.45),
                range(2,12),
                j%2?"#ffffff12":"#00000018"
            );
        }

        const shade=g.createLinearGradient(
            x-r,y,x+r,y+r
        );

        shade.addColorStop(0,"#00000000");
        shade.addColorStop(.55,"#00000010");
        shade.addColorStop(1,"#000000df");

        rect(x-r,y-r,r*2,r*2,shade);

        g.restore();

        g.strokeStyle=light+"88";
        g.lineWidth=2;
        g.beginPath();
        g.arc(x,y,r,Math.PI,Math.PI*1.8);
        g.stroke();
    }

    function mountains(y,color,amplitude,step){

        const p=[[0,H],[0,y]];

        for(let x=0;x<=W+step;x+=step){
            p.push([x,y-range(0,amplitude)]);
        }

        p.push([W,H]);
        polygon(p,color);
    }

    function astronaut(x,y,size,angle=0){

        g.save();
        g.translate(x,y);
        g.rotate(angle);
        g.scale(size,size);

        rect(-29,-22,19,65,"#53616c");
        rect(-25,-17,9,47,"#a4b7bc");

        polygon([
            [-17,20],[-2,20],[-4,62],
            [-22,62]
        ],"#b6c1c5");

        polygon([
            [2,20],[17,20],[23,62],
            [6,62]
        ],"#d8dfdc");

        rect(-24,58,22,10,"#414e5c");
        rect(5,58,24,10,"#414e5c");

        rect(-21,-25,42,53,"#d4d8d2");
        rect(-17,-18,34,32,"#83959e");

        rect(-11,-12,22,15,"#263e4a");
        rect(-8,-9,6,5,"#a4ffca");
        rect(2,-9,6,5,"#efab65");

        rect(-34,-21,14,42,"#b8c5c6");
        rect(21,-21,14,42,"#d5dcd6");

        circle(0,-43,27,"#697b87");
        circle(-2,-46,24,"#e2e5dc");

        const glass=g.createLinearGradient(
            -20,-60,20,-28
        );

        glass.addColorStop(0,"#b9e8ed");
        glass.addColorStop(.35,"#3d758e");
        glass.addColorStop(1,"#111c31");

        ellipse(4,-45,21,17,glass);
        ellipse(-3,-53,11,4,"#e1ffff88");

        line(-18,20,18,20,"#495866",5);

        g.restore();
    }

    function fighter(x,y,size,color,angle=0){

        g.save();
        g.translate(x,y);
        g.rotate(angle);
        g.scale(size,size);

        glow(0,28,42,color);

        polygon([
            [-9,18],[0,62],[9,18]
        ],color);

        polygon([
            [0,-42],[-12,-5],
            [-46,25],[-15,18],
            [0,30],[15,18],
            [46,25],[12,-5]
        ],"#a6bac7");

        polygon([
            [0,-42],[0,30],
            [15,18],[46,25],[12,-5]
        ],"#526879");

        ellipse(0,-9,8,17,"#182c43");
        ellipse(-2,-13,3,9,color);

        rect(-17,15,7,10,color);
        rect(10,15,7,10,color);

        g.restore();
    }

    // Cinematic space background

    const sky=g.createLinearGradient(0,0,W,H);

    sky.addColorStop(0,"#050813");
    sky.addColorStop(.5,"#101a2d");
    sky.addColorStop(1,accent+"55");

    rect(0,0,W,H,sky);

    for(let j=0;j<28;j++){
        glow(
            range(250,W),
            range(0,H),
            range(30,170),
            accent+""
        );
    }

    for(let j=0;j<330;j++){

        const x=range(0,W);
        const y=range(0,H);
        const s=range(.5,2.4);

        rect(x,y,s,s,
            j%7===0?accent:"#d3e2ef88"
        );

        if(j%45===0){
            line(x-5,y,x+5,y,"#ffffff66");
            line(x,y-5,x,y+5,"#ffffff66");
        }
    }

    // 01 / Lunar Lander

    if(index===0){

        planet(760,95,100,"#377da4","#b5e5e9");

        mountains(345,"#3b4658",85,95);
        mountains(405,"#626e7a",65,65);

        for(let j=0;j<25;j++){
            ellipse(
                range(0,W),range(380,450),
                range(8,50),range(3,12),
                "#29364366"
            );
        }

        glow(665,320,100,"#ffb05a");

        polygon([
            [643,270],[665,410],[688,270]
        ],"#f6a14c88");

        polygon([
            [653,270],[665,365],[678,270]
        ],"#fff2bc");

        polygon([
            [610,190],[637,155],[690,155],
            [718,190],[705,255],[622,255]
        ],"#c3cdd0");

        polygon([
            [665,155],[690,155],[718,190],
            [705,255],[665,255]
        ],"#647782");

        rect(633,178,61,28,"#25485d");
        rect(640,183,43,5,"#9cdae9");

        rect(625,224,80,40,"#b49a65");

        line(633,250,592,320,"#b5c3c7",8);
        line(697,250,739,320,"#b5c3c7",8);

        rect(573,317,40,9,"#d8cbb1");
        rect(721,317,40,9,"#d8cbb1");

        rect(645,262,40,15,"#59636a");
    }

    // 02 / Deep Space Invaders

    if(index===1){

        planet(790,115,130,"#744c62","#f6b77d");

        for(let row=0;row<3;row++){

            for(let col=0;col<4;col++){

                const x=490+col*125;
                const y=55+row*75;

                fighter(x,y,.55,"#ff726d",Math.PI);
            }
        }

        for(let j=0;j<9;j++){

            const x=range(460,930);
            const y=range(50,350);

            glow(x,y,25,"#ff8549");
            line(x,y,x-30,y+65,"#ffb57d",3);
        }

        fighter(680,330,1.8,"#8ce9ff",-.25);

        line(655,265,580,80,"#aaffee",5);
        line(695,265,710,70,"#aaffee",4);
    }

    // 03 / Dead Station

    if(index===2){

        rect(390,0,570,H,"#111820");

        polygon([
            [390,0],[650,155],[650,280],
            [390,H]
        ],"#3a4449");

        polygon([
            [960,0],[790,155],[790,280],
            [960,H]
        ],"#30373e");

        polygon([
            [390,H],[650,280],[790,280],
            [960,H]
        ],"#202b30");

        rect(650,155,140,125,"#070a10");

        for(let j=0;j<7;j++){

            const t=j/7;
            const y=280+t*t*155;

            line(390,y,960,y,"#485359",3);
        }

        for(let j=0;j<4;j++){

            const x=450+j*130;

            rect(x,18,75,12,"#c64c45");
            glow(x+35,35,75,"#ff4038");
        }

        polygon([
            [700,255],[940,130],[960,335]
        ],"#d3e5b92b");

        astronaut(655,285,1.35,-.1);

        circle(847,202,5,"#ff554c");
        circle(871,202,5,"#ff554c");

        glow(859,202,30,"#e53a3a");
    }

    // 04 / Jetpack Astronaut

    if(index===3){

        planet(825,190,180,"#3b6787","#a8d9e8");

        g.save();
        g.translate(665,230);
        g.rotate(.45);

        glow(-24,100,95,"#5bdcff");

        polygon([
            [-40,25],[-25,155],[-10,25]
        ],"#48bdf6aa");

        polygon([
            [-34,25],[-25,112],[-16,25]
        ],"#e4ffff");

        g.restore();

        astronaut(665,230,2,.45);

        for(let j=0;j<12;j++){

            const x=range(400,950);
            const y=range(0,435);

            line(x,y,x-45,y+65,"#b5dce955",2);
        }
    }

    // 05 / Alien Planet

    if(index===4){

        planet(790,100,140,"#645aa0","#cfc3f4");

        mountains(340,"#34304e",125,110);
        mountains(390,"#3e4955",70,55);

        for(let j=0;j<18;j++){

            const x=range(400,950);
            const y=range(350,435);
            const h=range(15,70);

            polygon([
                [x-12,y],[x,y-h],
                [x+15,y-20],[x+10,y]
            ],j%2?"#8b7eb5":"#496d80");
        }

        astronaut(610,290,1.5,.04);

        rect(642,270,85,13,"#687b89");
        rect(720,273,15,6,"#aaffdf");

        line(735,276,880,276,"#aaffdf",4);

        ellipse(860,330,36,45,"#607e52");
        ellipse(860,289,31,24,"#93b66d");

        ellipse(848,285,7,10,"#151d24");
        ellipse(872,285,7,10,"#151d24");
    }

    // 06 / Planet Collapse

    if(index===5){

        planet(830,85,120,"#e45c38","#ffd28a");

        mountains(370,"#502b35",125,85);

        polygon([
            [460,410],[735,90],
            [800,90],[960,410]
        ],"#3c2931");

        polygon([
            [748,90],[782,90],
            [766,180],[805,245],
            [777,330],[825,435],
            [730,435],[748,315],
            [720,230]
        ],"#ff6b35");

        glow(765,110,130,"#ff773a");

        for(let j=0;j<22;j++){

            const x=range(420,960);
            const y=range(0,300);

            line(x,y,x+55,y-95,"#f68a4d66",7);
            circle(x,y,range(3,10),"#ffc16c");
        }

        rect(0,400,W,35,"#e96232");
        rect(0,400,W,5,"#ffdc83");

        polygon([
            [450,355],[690,355],
            [670,405],[460,405]
        ],"#4a3638");

        astronaut(605,258,1.5,.18);

        for(let j=0;j<35;j++){
            circle(
                range(400,960),
                range(340,435),
                range(1,4),
                "#ffc96c"
            );
        }
    }

    // 07 / UFO 1986

    if(index===6){

        planet(850,85,65,"#9baeb4","#e5eee6");

        mountains(345,"#203b40",95,90);
        mountains(405,"#28483e",40,60);

        polygon([
            [570,175],[710,175],
            [870,420],[430,420]
        ],"#72ffad30");

        polygon([
            [605,175],[675,175],
            [760,420],[520,420]
        ],"#8bffc344");

        for(let j=0;j<10;j++){

            const y=200+j*20;
            ellipse(640,y,40+j*10,5,"#baffd344");
        }

        glow(640,170,160,"#72ffb5");

        ellipse(640,165,155,39,"#4d727c");
        ellipse(640,150,155,37,"#a4bdc1");
        ellipse(640,138,125,23,"#d1e4df");

        const glass=g.createLinearGradient(
            0,65,0,145
        );

        glass.addColorStop(0,"#b4e8d5");
        glass.addColorStop(1,"#305d69");

        ellipse(640,116,68,57,glass);
        ellipse(640,153,151,23,"#a0b7bc");

        ellipse(640,170,70,12,"#52767d");

        for(let j=0;j<9;j++){

            const x=520+j*30;
            glow(x,160,14,"#85ffb5");
            circle(x,160,5,"#caffdf");
        }

        // Cow in tractor beam

        rect(615,312,65,35,"#deddd0");
        rect(671,299,27,29,"#e3dfd2");

        rect(620,314,22,17,"#444b4c");
        rect(653,331,17,14,"#444b4c");

        rect(620,345,9,22,"#c6c8bc");
        rect(662,345,9,22,"#c6c8bc");

        rect(688,318,15,9,"#b9a6a2");

        rect(680,306,4,4,"#252c30");
    }

    // Typography and vintage print finish

    const fade=g.createLinearGradient(0,0,620,0);

    fade.addColorStop(0,"#050912f5");
    fade.addColorStop(.55,"#050912bc");
    fade.addColorStop(1,"#05091200");

    rect(0,0,W,H,fade);

    rect(28,27,4,43,accent);

    g.textAlign="left";
    g.textBaseline="alphabetic";

    g.font="bold 16px monospace";
    g.fillStyle=accent;

    g.fillText("ASTRAL ARCADE",45,44);

    g.font="12px monospace";
    g.fillStyle="#a5b3b8";

    g.fillText(
        "CARTRIDGE / 0"+(index+1),
        45,65
    );

    const words=titles[index];

    g.font="900 59px Arial";
    g.shadowColor="#000000";
    g.shadowBlur=12;

    g.fillStyle="#e0e6df";
    g.fillText(words[0],36,184,440);

    g.fillStyle=accent;
    g.fillText(words[1],36,248,440);

    g.shadowBlur=0;

    rect(39,271,80,4,accent);

    g.font="bold 15px monospace";
    g.fillStyle="#c1ccca";
    g.fillText("SPACE SERIES / 1986",39,305);

    g.font="12px monospace";
    g.fillStyle=accent;

    g.fillText(
        "INSERT COIN  /  PRESS START",
        39,390
    );

    // Film grain

    for(let j=0;j<16000;j++){

        rect(
            range(0,W),
            range(0,H),
            range(.5,2),
            range(.5,2),
            j%2?"#ffffff09":"#00000010"
        );
    }

    // CRT scanlines

    for(let y=0;y<H;y+=4){
        rect(0,y,W,1,"#00000020");
    }

    g.strokeStyle=accent+"55";
    g.lineWidth=2;
    g.strokeRect(8,8,W-16,H-16);

    return c;
}

thumbnail=function(c,i){

    if(!cache[i]){
        cache[i]=createCover(i);
    }

    c.width=960;
    c.height=435;

    const g=c.getContext("2d");

    g.drawImage(cache[i],0,0);
};

renderMenu();

})();

// END ASTRAL COVERS V7.3
