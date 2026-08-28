(() => {
const $=id=>document.getElementById(id);
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x9bb69a,0.006);
const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,1200);
camera.position.set(0,2,8);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:"high-performance"});
renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
$("game").appendChild(renderer.domElement);

const hemi=new THREE.HemisphereLight(0xbad9ff,0x25331e,1.15); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe0aa,2.0); sun.position.set(-80,120,40); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const world=new THREE.Group(); scene.add(world), window.GAME={};
const mats={
 grass:new THREE.MeshLambertMaterial({color:0x3f6535}),
 grass2:new THREE.MeshLambertMaterial({color:0x2d512d}),
 trunk:new THREE.MeshLambertMaterial({color:0x5a3924}),
 leaf:new THREE.MeshLambertMaterial({color:0x1e4d2b}),
 leaf2:new THREE.MeshLambertMaterial({color:0x2f6834}),
 rock:new THREE.MeshLambertMaterial({color:0x65685d}),
 water:new THREE.MeshLambertMaterial({color:0x315f70,transparent:true,opacity:.72}),
 wood:new THREE.MeshLambertMaterial({color:0x70482c}),
 metal:new THREE.MeshLambertMaterial({color:0x4e5655}),
 dark:new THREE.MeshLambertMaterial({color:0x171b19}),
 house:new THREE.MeshLambertMaterial({color:0x6b6250}),
 roof:new THREE.MeshLambertMaterial({color:0x343735}),
 fire:new THREE.MeshBasicMaterial({color:0xff9b2f})
};

const ground=new THREE.Mesh(new THREE.PlaneGeometry(1000,1000),mats.grass); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; world.add(ground);

function box(x,y,z,sx,sy,sz,mat=mats.wood){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;world.add(m);return m}
function tree(x,z,scale=1){let g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);
 const t=new THREE.Mesh(new THREE.CylinderGeometry(.28,.42,4,7),mats.trunk);t.position.y=2;t.castShadow=true;g.add(t);
 const c=new THREE.Mesh(new THREE.ConeGeometry(2.1,4.2,8),mats.leaf);c.position.y=5;c.castShadow=true;g.add(c);
 const c2=new THREE.Mesh(new THREE.ConeGeometry(1.65,3.3,8),mats.leaf2);c2.position.y=6.7;c2.castShadow=true;g.add(c2);world.add(g);return g}
function rock(x,z,s=1){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.9*s,0),mats.rock);m.position.set(x,.55*s,z);m.rotation.set(Math.random(),Math.random(),Math.random());m.castShadow=true;world.add(m)}
function lake(x,z,w,d){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mats.water);m.rotation.x=-Math.PI/2;m.position.set(x,.03,z);world.add(m);}

for(let i=0;i<300;i++){let x=(Math.random()-.5)*850,z=(Math.random()-.5)*850;if(Math.hypot(x,z)<55) continue;tree(x,z,.75+Math.random()*.7)}
for(let i=0;i<90;i++){let x=(Math.random()-.5)*800,z=(Math.random()-.5)*800;rock(x,z,.5+Math.random()*1.2)}
lake(-100,-80,75,42); lake(145,130,90,55); lake(230,-180,55,32);

function house(x,z){let g=new THREE.Group();g.position.set(x,0,z);
 const b=new THREE.Mesh(new THREE.BoxGeometry(15,7,12),mats.house);b.position.y=3.5;b.castShadow=b.receiveShadow=true;g.add(b);
 const r=new THREE.Mesh(new THREE.ConeGeometry(10,4,4),mats.roof);r.rotation.y=Math.PI/4;r.position.y=9;r.scale.z=.75;r.castShadow=true;g.add(r);
 const door=new THREE.Mesh(new THREE.BoxGeometry(2.5,4.5,.2),mats.dark);door.position.set(0,2.25,6.1);g.add(door);
 world.add(g); GAME.houses.push({x,z,r:10});}
GAME.houses=[];
house(-170,-20);house(75,-150);house(180,80);house(-250,155);house(15,235);

function campfire(x,z){let g=new THREE.Group();g.position.set(x,0,z);
 for(let i=0;i<6;i++){let a=i*Math.PI/3;let l=new THREE.Mesh(new THREE.CylinderGeometry(.18,.22,2.3,6),mats.wood);l.rotation.z=Math.PI/2;l.rotation.y=a;l.position.y=.35;g.add(l)}
 const flame=new THREE.Mesh(new THREE.ConeGeometry(.55,1.6,7),mats.fire);flame.position.y=1.3;g.add(flame);
 const light=new THREE.PointLight(0xff8b35,10,18);light.position.y=2;g.add(light);world.add(g);GAME.fire={x,z,r:14};}
campfire(0,0);

GAME.player={x:0,y:1.7,z:8,hp:100,hunger:100,water:100,ammo:18,weapon:0};
GAME.inv={wood:5,stone:3,scrap:0,food:2,water:2,ammo:18};
GAME.weapons=[
 {name:"ПМ",damage:24,rate:350,mag:8,max:8},
 {name:"АК",damage:14,rate:110,mag:30,max:30},
 {name:"Дробовик",damage:48,rate:850,mag:2,max:2}
];
GAME.enemies=[];
GAME.loot=[];
GAME.houses.forEach(h=>{for(let i=0;i<4;i++) GAME.loot.push({x:h.x+(Math.random()-.5)*12,z:h.z+(Math.random()-.5)*8,type:["ammo","food","scrap","wood"][Math.floor(Math.random()*4)],taken:false})});
for(let i=0;i<35;i++)GAME.enemies.push({x:(Math.random()-.5)*650,z:(Math.random()-.5)*650,hp:60,alive:true});

let keys={},yaw=0,pitch=0,lastShot=0;
addEventListener("keydown",e=>{keys[e.code]=true;if(e.code==="KeyI")toggleInv();if(e.code==="Digit1")GAME.player.weapon=0;if(e.code==="Digit2")GAME.player.weapon=1;if(e.code==="Digit3")GAME.player.weapon=2;if(e.code==="KeyE")interact()});
addEventListener("keyup",e=>keys[e.code]=false);
renderer.domElement.addEventListener("click",()=>{if(innerWidth>900 && !GAME.started) return; if(document.pointerLockElement!==renderer.domElement)renderer.domElement.requestPointerLock?.()});
document.addEventListener("mousemove",e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0022;pitch-=e.movementY*.0022;pitch=Math.max(-1.4,Math.min(1.4,pitch))}});
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});

function toggleInv(){if(!GAME.started||GAME.dead)return;$("inventory").classList.toggle("hidden");renderInv();}
function renderInv(){let s="";for(const[k,v]of Object.entries(GAME.inv))s+=`<div class="item"><span>${k}</span><b>${v}</b></div>`;$("items").innerHTML=s;
 $("crafts").innerHTML=`<button class="craft" onclick="consume("food")">🍖 Съесть еду<small>+35 голода · клавиша F</small></button><button class="craft" onclick="consume("water")">💧 Выпить воду<small>+40 жажды · клавиша G</small></button>`+[
 ["Бинт",{wood:0,stone:0,scrap:2},"+25 HP"],
 ["Патроны",{scrap:1,wood:1},"+8 ammo"],
 ["Факел",{wood:2,scrap:1},"свет"],
 ["Аптечка",{scrap:3,food:1},"+60 HP"]
 ].map((x,i)=>`<button class="craft" onclick="craft(${i})">${x[0]}<small>${Object.entries(x[1]).map(([a,b])=>b?`${a}:${b}`:"").filter(Boolean).join(" · ")} — ${x[2]}</small></button>`).join("")}
window.craft=i=>{let rec=[{scrap:2},{scrap:1,wood:1},{wood:2,scrap:1},{scrap:3,food:1}][i];if(Object.entries(rec).every(([k,v])=>(GAME.inv[k]||0)>=v)){for(const[k,v]of Object.entries(rec))GAME.inv[k]-=v;if(i===0)GAME.player.hp=Math.min(100,GAME.player.hp+25);if(i===1)GAME.inv.ammo+=8;if(i===3)GAME.player.hp=Math.min(100,GAME.player.hp+60);toast("Создано!");renderInv()}else toast("Не хватает ресурсов")};

function toast(t){$("toast").textContent=t;$("toast").style.opacity=1;clearTimeout(window.tt);window.tt=setTimeout(()=>$("toast").style.opacity=0,1600)}
function interact(){let p=GAME.player,near=GAME.loot.find(l=>!l.taken&&Math.hypot(l.x-p.x,l.z-p.z)<3);if(near){near.taken=true;GAME.inv[near.type]=(GAME.inv[near.type]||0)+1;if(near.type==="ammo")GAME.inv.ammo+=6;toast("Найдено: "+near.type);renderInv();return}
 if(Math.hypot(GAME.fire.x-p.x,GAME.fire.z-p.z)<6)toast("Костёр: безопасная зона ночью");
 let h=GAME.houses.find(h=>Math.hypot(h.x-p.x,h.z-p.z)<12);if(h)toast("Заброшенный дом: ищи лут внутри")}

function shoot(){let now=performance.now(),w=GAME.weapons[GAME.player.weapon];if(now-lastShot<w.rate||GAME.inv.ammo<=0)return;lastShot=now;GAME.inv.ammo--;let dir=new THREE.Vector3(0,0,-1).applyEuler(new THREE.Euler(pitch,yaw,0,"YXZ"));let best=null,bd=999;
 for(const e of GAME.enemies){if(!e.alive)continue;let ep=new THREE.Vector3(e.x,1,e.z),to=ep.clone().sub(camera.position),d=to.length();if(d<60&&dir.angleTo(to.normalize())<.09&&d<bd){best=e;bd=d}}
 if(best){best.hp-=w.damage;if(best.hp<=0){best.alive=false;toast("Враг повержен")}}}
addEventListener("mousedown",e=>{if(e.button===0)shoot()});
const SAVE_KEY="forest_nights_solo_v1";
GAME.started=false; GAME.startedAt=0; GAME.dead=false; GAME.day=1;

function snapshot(){
  return {
    player:{...GAME.player},
    inv:{...GAME.inv},
    day:GAME.day,
    startedAt:GAME.startedAt
  };
}
function saveGame(){
  localStorage.setItem(SAVE_KEY,JSON.stringify(snapshot()));
  toast("Игра сохранена");
}
function loadGame(){
  try{
    const data=JSON.parse(localStorage.getItem(SAVE_KEY)||"null");
    if(!data) return false;
    Object.assign(GAME.player,data.player||{});
    Object.assign(GAME.inv,data.inv||{});
    GAME.day=data.day||1;
    GAME.startedAt=data.startedAt||performance.now();
    GAME.dead=false; GAME.started=true;
    $("menu").classList.add("hidden"); $("hud").classList.remove("hidden");
    $("crosshair").classList.remove("hidden");
    if(innerWidth<=900)$("mobile").classList.remove("hidden");
    renderInv(); updateHUD();
    toast("Сохранение загружено");
    if(innerWidth>900)renderer.domElement.requestPointerLock?.();
    return true;
  }catch(e){return false}
}
function newGame(){
  GAME.player={x:0,y:1.7,z:8,hp:100,hunger:100,water:100,ammo:18,weapon:0};
  GAME.inv={wood:5,stone:3,scrap:0,food:2,water:2,ammo:18};
  GAME.day=1; GAME.startedAt=performance.now(); GAME.dead=false; GAME.started=true;
  GAME.enemies.forEach((e,i)=>{e.alive=true;e.hp=60;e.x=(Math.random()-.5)*650;e.z=(Math.random()-.5)*650});
  localStorage.removeItem(SAVE_KEY);
  $("menu").classList.add("hidden"); $("death").classList.add("hidden");
  $("hud").classList.remove("hidden"); $("crosshair").classList.remove("hidden");
  if(innerWidth<=900)$("mobile").classList.remove("hidden");
  renderInv(); updateHUD(); toast("Выживи до следующего рассвета");
  if(innerWidth>900)renderer.domElement.requestPointerLock?.();
}
$("newGame").onclick=newGame;
$("continueGame").onclick=()=>loadGame()||newGame;
$("restart").onclick=newGame;
$("saveBtn").onclick=saveGame;
$("closeInv").onclick=toggleInv;

function updateHUD(){
  $("hp").textContent=Math.max(0,Math.round(GAME.player.hp));
  $("hunger").textContent=Math.max(0,Math.round(GAME.player.hunger));
  $("water").textContent=Math.max(0,Math.round(GAME.player.water));
  const w=GAME.weapons[GAME.player.weapon];
  $("weapon").textContent=`${w.name} · ${GAME.inv.ammo}`;
}
function consume(type){
  if(type==="food"&&GAME.inv.food>0){GAME.inv.food--;GAME.player.hunger=Math.min(100,GAME.player.hunger+35);toast("Ты поел");}
  else if(type==="water"&&GAME.inv.water>0){GAME.inv.water--;GAME.player.water=Math.min(100,GAME.player.water+40);toast("Ты попил");}
  else toast("Ничего нет");
  renderInv(); updateHUD();
}
document.addEventListener("keydown",e=>{
  if(e.code==="KeyF") consume("food");
  if(e.code==="KeyG") consume("water");
});
function update(dt){
 const p=GAME.player,s=.12*dt;
 let f=(keys.KeyW?1:0)-(keys.KeyS?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0);
 const sp=keys.ShiftLeft?8:4; const dx=(Math.sin(yaw)*f+Math.cos(yaw)*r)*sp*dt/1000,dz=(Math.cos(yaw)*f-Math.sin(yaw)*r)*sp*dt/1000;
 p.x+=dx;p.z+=dz;
 p.hunger=Math.max(0,p.hunger-dt*.002);p.water=Math.max(0,p.water-dt*.003);
 if(p.hunger<=0)p.hp=Math.max(0,p.hp-dt*.004);
 if(p.water<=0)p.hp=Math.max(0,p.hp-dt*.006);
 camera.position.set(p.x,p.y,p.z);camera.rotation.set(pitch,yaw,0,"YXZ");
 const cycle=(performance.now()-GAME.startedAt)/70000;
 GAME.day=Math.max(1,Math.floor(cycle)+1);
 const phase=(cycle%1);
 const night=phase>.58 || phase<.08;
 $("time").textContent=night?`НОЧЬ ${GAME.day}`:`ДЕНЬ ${GAME.day}`;
 const safe=Math.hypot(p.x-GAME.fire.x,p.z-GAME.fire.z)<GAME.fire.r;
 for(const e of GAME.enemies){if(!e.alive)continue;let d=Math.hypot(e.x-p.x,e.z-p.z);if(night&&!safe&&d<35){let a=Math.atan2(p.z-e.z,p.x-e.x);e.x+=Math.cos(a)*dt*.003;e.z+=Math.sin(a)*dt*.003;if(d<1.8)p.hp=Math.max(0,p.hp-dt*.012)}}
 updateHUD();
 if(p.hp<=0 && !GAME.dead){
   GAME.dead=true; GAME.started=false; localStorage.removeItem(SAVE_KEY);
   document.exitPointerLock?.(); $("death").classList.remove("hidden");
   const days=Math.max(0,Math.floor((performance.now()-GAME.startedAt)/70000));
   $("survivalTime").textContent=`Вы продержались ${days} ${days===1?"день":"дн."}.`;
 }
}
function drawEnemies(){if(GAME.enemyMeshes)GAME.enemyMeshes.forEach(m=>world.remove(m));GAME.enemyMeshes=[];for(const e of GAME.enemies)if(e.alive){let g=new THREE.Group();g.position.set(e.x,0,e.z);let body=new THREE.Mesh(new THREE.CapsuleGeometry(.45,1.1,4,8),mats.dark);body.position.y=1;body.castShadow=true;g.add(body);let eye=new THREE.Mesh(new THREE.SphereGeometry(.12,6,6),mats.fire);eye.position.set(0,1.45,.35);g.add(eye);world.add(g);GAME.enemyMeshes.push(g)}}
let last=performance.now(),enemyTick=0,saveTick=0;
function loop(){requestAnimationFrame(loop);let now=performance.now(),dt=Math.min(50,now-last);last=now;if(GAME.started){update(dt);enemyTick+=dt;saveTick+=dt;if(saveTick>10000){saveTick=0;saveGame();}if(enemyTick>250){enemyTick=0;drawEnemies()}}renderer.render(scene,camera)}
drawEnemies();

let touchStart=null;
$("stick").addEventListener("touchstart",e=>touchStart=e.touches[0]);
$("stick").addEventListener("touchmove",e=>{if(!touchStart)return;let t=e.touches[0],dx=t.clientX-touchStart.clientX,dy=t.clientY-touchStart.clientY;keys.KeyW=dy<-15;keys.KeyS=dy>15;keys.KeyA=dx<-15;keys.KeyD=dx>15});
$("stick").addEventListener("touchend",()=>{keys={}});
$("fire").onclick=shoot;$("interact").onclick=interact;$("invBtn").onclick=toggleInv;
setTimeout(()=>{$("loading").style.display="none"},500);
})();
