"use strict";
const SIZE = 12, START = 61, GOAL = 130, LIMIT = 30;
const directions = {up:-12, down:12, left:-1, right:1};
const keys = {arrowup:"up",w:"up",arrowdown:"down",s:"down",arrowleft:"left",a:"left",arrowright:"right",d:"right"};
const $ = id => document.getElementById(id);
const distance = (a,b) => Math.abs(a%SIZE-b%SIZE)+Math.abs(Math.floor(a/SIZE)-Math.floor(b/SIZE));
function neighbors(n) {
  const x=n%SIZE, y=Math.floor(n/SIZE), out=[];
  if(x<SIZE-1) out.push(n+1);
  if(x>0) out.push(n-1);
  if(y<SIZE-1) out.push(n+SIZE);
  if(y>0) out.push(n-SIZE);
  return out;
}
function astar(start, goal, walls) {
  const open=[{n:start,f:distance(start,goal),order:0}], cost=new Map([[start,0]]), prev=new Map();
  let order=0;
  while(open.length) {
    open.sort((a,b)=>a.f-b.f||a.order-b.order);
    const {n}=open.shift();
    if(n===goal) {
      const path=[n]; let p=n;
      while(prev.has(p)) { p=prev.get(p); path.push(p); }
      return path.reverse();
    }
    for(const next of neighbors(n)) {
      if(walls.has(next)) continue;
      const c=cost.get(n)+1;
      if(!cost.has(next)||c<cost.get(next)) {
        cost.set(next,c); prev.set(next,n);
        open.push({n:next,f:c+distance(next,goal),order:++order});
      }
    }
  }
  return [];
}
function shuffled(items) {
  for(let i=items.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1)); [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}
let game;
function restart() {
  const candidates=shuffled(Array.from({length:SIZE*SIZE},(_,i)=>i).filter(i=>i!==START&&i!==GOAL));
  const walls=new Set();
  for(const n of candidates) {
    if(walls.size===35) break;
    walls.add(n);
    if(!astar(START,GOAL,walls).length) walls.delete(n);
  }
  const barriers=new Set(shuffled(candidates.filter(n=>!walls.has(n))).slice(0,5));
  game={player:START,walls,barriers,path:astar(START,GOAL,walls),show:true,
    started:performance.now(),stunned:0,remaining:LIMIT,moves:0,blocked:0,status:"IN PROGRESS"};
  renderBoard(); renderStats();
}
function tick() {
  const now=performance.now();
  if(game.status==="IN PROGRESS") {
    game.remaining=Math.max(0,LIMIT-Math.floor((now-game.started)/1000));
    if(!game.remaining) game.status="TIME UP";
  }
  renderStats();
}
function move(dir) {
  tick();
  if(game.status!=="IN PROGRESS"||performance.now()<game.stunned) return;
  const n=game.player+directions[dir];
  if(!neighbors(game.player).includes(n)||game.walls.has(n)) {
    game.blocked++; renderStats(); return;
  }
  game.player=n; game.moves++;
  if(game.barriers.has(n)) game.stunned=performance.now()+3000;
  if(n===GOAL) game.status="ESCAPED!";
  game.path=astar(n,GOAL,game.walls);
  renderBoard(); renderStats();
}
function renderBoard() {
  const path=new Set(game.show?game.path.slice(1):[]);
  const fragment=document.createDocumentFragment();
  for(let n=0;n<SIZE*SIZE;n++) {
    const x=n%SIZE,y=Math.floor(n/SIZE),cell=document.createElement("div");
    cell.className="sp-cell "+((x+y)%2?"b":"a");
    let html="";
    if(path.has(n)) html+='<div class="sp-dot"></div>';
    if(game.walls.has(n)) {
      const kind=(x*3+y*5)%3;
      if(kind===0) html+='<div class="sp-ob sp-wall"></div>';
      else if(kind===1) html+='<div class="sp-ob sp-crate"><i></i><i></i></div>';
      else html+='<div class="sp-ob">'+[[12,15,40],[50,10,35],[27,42,45],[70,57,30]].map(([a,b,s])=>'<div class="sp-rock" style="left:'+a+'%;top:'+b+'%;width:'+s+'%;height:'+s+'%"></div>').join("")+'</div>';
    }
    if(game.barriers.has(n)) html+='<div class="sp-barrier"></div>';
    if(n===GOAL) html+='<div class="sp-goal"><div class="ring"></div><b>EXIT</b></div>';
    if(n===game.player) html+='<div class="sp-ptile"><div class="sp-av"><div class="sp-arm l"></div><div class="sp-arm r"></div><div class="sp-leg l"></div><div class="sp-leg r"></div><div class="sp-torso"></div><div class="sp-head"></div><div class="sp-hair"></div></div></div>';
    cell.innerHTML=html; fragment.appendChild(cell);
  }
  $("board").replaceChildren(fragment);
  $("board").setAttribute("aria-label","Game board. Player at column "+(game.player%SIZE+1)+", row "+(Math.floor(game.player/SIZE)+1)+".");
}
function renderStats() {
  $("time").textContent="00:"+String(game.remaining).padStart(2,"0");
  const length=Math.max(0,game.path.length-1);
  $("length").textContent=length; $("blocked").textContent=game.blocked;
  $("status").textContent=game.status;
  $("status").style.color=game.status==="ESCAPED!"?"#1be071":game.status==="TIME UP"?"#ff4658":"#ffcd41";
  $("moves").textContent="Moves: "+game.moves;
  $("attempts").textContent="Blocked attempts: "+game.blocked;
  $("route").textContent="Route remaining: "+length;
  const stun=Math.max(0,Math.ceil((game.stunned-performance.now())/1000));
  $("penalty").textContent=stun?"Movement paused: "+stun+"s":"Barrier penalty: ready";
  $("overlay").hidden=game.status==="IN PROGRESS";
  $("result").textContent=game.status==="TIME UP"?"TIME'S UP":game.status==="GAME ENDED"?"GAME ENDED":"YOU ESCAPED!";
}
function toggle() { game.show=!game.show; renderBoard(); }
function end() { if(game.status==="IN PROGRESS") game.status="GAME ENDED"; renderStats(); }
$("toggle").onclick=toggle; $("restart").onclick=restart; $("again").onclick=restart; $("end").onclick=end;
document.querySelectorAll("[data-move]").forEach(el=>el.addEventListener("click",()=>move(el.dataset.move)));
let lastMove=0;
window.addEventListener("keydown",e=>{
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  const key=e.key.toLowerCase();
  if(!keys[key]&&!["p","r","escape"].includes(key)) return;
  e.preventDefault();
  if(keys[key]) {
    const now=performance.now(); if(e.repeat&&now-lastMove<82) return;
    lastMove=now; move(keys[key]);
  } else if(!e.repeat) {
    if(key==="p") toggle(); else if(key==="r") restart(); else end();
  }
});
const legend=[
  ["#168fd1","Player","The character you control","●","player"],
  ["#16bd69","Safe zone","Reach this tile to win","✓","safe"],
  ["#667786","Wall / obstacle","Blocks movement","╱","wall"],
  ["#f3c83d","Yellow barrier","Freezes movement for 3 seconds","!","barrier"],
  ["#00cfe8","A* suggested path","AI's recommended route","···","path"]
];
for(const [color,name,desc,glyph,kind] of legend) {
  const row=document.createElement("div");
  row.className="sp-legend-entry sp-legend-"+kind;
  row.innerHTML='<div class="sp-legend-swatch" style="--legend-color:'+color+'">'+glyph+'</div><div class="sp-legend-copy"><div class="sp-legend-name">'+name+'</div><div class="sp-legend-desc">'+desc+'</div></div>';
  $("legend").appendChild(row);
}
restart(); setInterval(tick,100);
