/* ==================== UTILIDADES / DOM ==================== */
const RULES = { sixExtraRoll: true };
const $ = s => document.querySelector(s);
const boardEl = $('#board'), historyEl = $('#history');
const s1 = $('#s1'), s2 = $('#s2'), p1 = $('#p1'), p2 = $('#p2');
const die = $('#die'), rollLbl = $('#rollLbl'), rollBtn = $('#rollBtn');
const modal = $('#modal'), cardText = $('#cardText'), cardOk = $('#cardOk');

function addHistory({player, roll, cell, deltaPts=0}) {
  const item = document.createElement('div'); item.className='h-item';
  const sign = deltaPts>0? `+${deltaPts}` : (deltaPts<0? `${deltaPts}` : '±0');
  const cls = deltaPts>0? 'good' : (deltaPts<0? 'bad' : '');
  item.innerHTML = `<div class="tag">${player}</div><div>${roll ? `🎲 ${roll} → ` : ''}${cell}</div><div class="delta ${cls}">${sign}</div>`;
  historyEl.prepend(item);
}

/* ==================== DADO ==================== */
const faces = {1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function showFace(n){ die.querySelectorAll('.pip').forEach(p=>p.style.opacity=0); faces[n].forEach(i=>die.querySelector(`.pip[data-i="${i}"]`).style.opacity=1); }
showFace(1);
const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));
async function preSpin(finalN, ms=420){ const t0=performance.now(); let last=finalN; while(performance.now()-t0<ms){ const n=1+Math.floor(Math.random()*6); if(n!==last){ showFace(n); last=n; } await sleep(55);} showFace(finalN); }
function rollDieAnimation(n){ die.classList.remove('roll'); void die.offsetWidth; die.classList.add('roll'); rollLbl.textContent=`Salió ${n}`; }

/* ==================== RUTA SERPENTEANTE ==================== */
const ROW_SPECS = [
  {r:1,c1:1,c2:11},{r:2,c1:3,c2:12},{r:3,c1:3,c2:9},{r:4,c1:1,c2:8},
  {r:5,c1:2,c2:12},{r:6,c1:5,c2:12},{r:7,c1:2,c2:10},{r:8,c1:1,c2:8},{r:9,c1:4,c2:12},
];
const PATH=[]; ROW_SPECS.forEach((seg,i)=>{const lr=(i%2===0); if(lr){for(let c=seg.c1;c<=seg.c2;c++) PATH.push({r:seg.r,c});} else {for(let c=seg.c2;c>=seg.c1;c--) PATH.push({r:seg.r,c});}});
const SIZE=PATH.length;

/* ==================== CELDAS ==================== */
const CELLS=[]; const push=(kind,text,props={})=>CELLS.push(Object.assign({kind,text},props));
push('start','🟢 INICIO — ¡Arrancás con toda!',{points:+3,tag:'INICIO'});
push('bonus','😊 Sonrisa viral +4',{points:+4});
push('move','🙃 Te distraés: −1 y −1 casillero',{points:-1,move:-1});
push('bonus','🍀 Suma inesperada +6',{points:+6});
push('move','🛵 Ritmo: +2 casilleros',{move:+2});
push('tax','💸 Gasto hormiga −2',{points:-2});
push('bonus','🧪 Bug crítico +8',{points:+8});
push('event','😴 Siestita: perdés 1 turno',{skip:1});
push('move','🌀 Telecorto: −2 casilleros',{move:-2});
push('event','🎲 Chance ligera',{chance:true});
push('bonus','🍕 Pizza +5',{points:+5});
push('skill','🔥 Focus: próximo x2',{doubleNext:true});
push('tax','🧾 Impuestito −2',{points:-2});
push('bonus','🎁 ¡Ganaste 10! pero sin “gracias”… +5',{points:+5});
push('move','🧭 Resbalón: −3 casilleros',{move:-3});
push('bonus','🧉 Mate perfecto +4',{points:+4});
push('bad','💤 Mal dormido −3',{points:-3});
push('bonus','🎯 Mini-objetivo +6',{points:+6});
push('bad','🚧 Deploy chueco −4',{points:-4});
push('event','🎲 Chance',{chance:true});
push('move','🦄 Curva interna: −5 casilleros',{move:-5});
push('event','👻 Fantasma: swap posiciones',{swap:true});
push('bonus','🍫 Postre salvador +3',{points:+3});
push('move','🔄 Rebote táctico: +1',{move:+1});
push('event','📦 Favor al rival (give 2)',{give:2});
push('bonus','🧹 Escritorio impecable +4',{points:+4});
push('move','⚠️ Piso resbaloso: −4',{move:-4});
push('bonus','💬 Mensaje lindo +6',{points:+6});
push('event','🪙 Robás 3',{steal:3});
push('bad','🍟 Papas de más −2',{points:-2});
push('bonus','📊 Planilla impecable +5',{points:+5});
push('move','🌀 Viento en contra: −2',{move:-2});
push('event','🎉 Fiesta: +7 y perdés 1 turno',{points:+7,skip:1});
push('bonus','🛠 Ajuste fino +3',{points:+3});
push('bad','🧊 Frío polar −3',{points:-3});
push('event','🃏 Chance buff',{chance:true});
push('bonus','🥇 Racha top +8',{points:+8});
push('bad','📉 Corte de luz −2',{points:-2});
push('event','🧿 Mitad de puntos',{half:true});
push('event','🛰 Tele a casilla 10',{tp:10});
push('bad','💥 Tropiezo: −5 y −2 casilleros',{points:-5,move:-2});
push('move','🏍 Acelerón: +3',{move:+3});
push('bonus','🧪 Eureka +7',{points:+7});
push('event','🎲 Chance',{chance:true});
push('bonus','🧰 Tool bonus +6',{points:+6});
push('event','😵 Bostezo: perdés 2 turnos',{skip:2});
push('event','🤝 Intercambio amable (ambos +2)',{give:2,steal:-2});
push('move','🧭 Atajo trucho: neto −1',{move:-1});
push('bonus','🎯 HEADSHOT +9',{points:+9});
push('event','🪙 Robás 4',{steal:4});
push('event','📦 Donás 3',{give:3});
push('tax','🧨 Multa leve −2',{points:-2});
push('skill','🧠 Clutch: próximo x2',{doubleNext:true});
push('event','🎲 Chance picante',{chance:true});
push('event','🚦 Tráfico: perdés 1 turno',{skip:1});
push('bonus','💫 Bonus loco +10',{points:+10});
push('bad','🧊 Frialdad −4',{points:-4});
push('move','🪜 Subida corta: +2',{move:+2});
push('move','🪤 Trampa: −5',{move:-5});
push('event','🧩 Próximo tiro +2',{rollMod:+2});
push('event','🌫 Próximo tiro −2',{rollMod:-2});
push('event','🔁 Retroceso eco: −3',{move:-3});
push('bonus','🧁 Mimo +4',{points:+4});
push('move','↗️ Zic-zac: +1',{move:+1});
push('bad','🧯 Drama pequeño −1',{points:-1});
push('event','🧲 Atracción: tp a casilla 5',{tp:5});
push('bonus','🎵 Buen tema +6',{points:+6});
push('move','↘️ Bache: −2',{move:-2});
push('event','🃏 Chance',{chance:true});
push('move','↪️ Vuelito: +2',{move:+2});
push('bad','🥶 Resfrío −3',{points:-3});
push('event','💥 Revés: perdés 1 turno',{skip:1});
push('bonus','🧡 Buen karma +8',{points:+8});
push('move','🛑 Señal: −4',{move:-4});
push('bonus','⚡ Productividad +7',{points:+7});
push('event','🎲 Chance',{chance:true});
push('meta','🏁 META — ¡Llegaste!',{tag:'META'});
while(CELLS.length < PATH.length) CELLS.push({kind:'bonus', text:'Nada pasa, pero aprendés +1', points:+1});
if(CELLS.length > PATH.length) CELLS.length = PATH.length;

/* ==================== RENDER TABLERO ==================== */
const kindToClass = k => ({start:'start',meta:'meta',bonus:'bonus',bad:'bad',move:'move',event:'event',skill:'skill',tax:'tax'}[k]||'');
const cellEls = new Array(PATH.length);
(function renderBoard(){
  for(let i=0;i<PATH.length;i++){
    const {r,c} = PATH[i]; const el=document.createElement('div'); const kls=kindToClass(CELLS[i].kind);
    el.className='cell'+(kls?(' '+kls):''); el.id='cell-'+i;
    const tag = CELLS[i].tag || (CELLS[i].kind ? CELLS[i].kind.toUpperCase() : '');
    if(tag) el.setAttribute('data-tag', tag);
    el.title=CELLS[i].text; const short = CELLS[i].text.length>48? CELLS[i].text.slice(0,46)+'…' : CELLS[i].text;
    el.innerHTML=`<div>${short}</div><div class="mini">${i+1}/${PATH.length}</div>`;
    el.style.gridRowStart=r; el.style.gridColumnStart=c; boardEl.appendChild(el); cellEls[i]=el;
  }
})();

/* ==================== ESTADO ==================== */
const players = [
  {pos:0, pts:0, skip:0, icon:'🔴', class:'token p1', doubleNext:false, rollMod:0},
  {pos:0, pts:0, skip:0, icon:'🔵', class:'token p2', doubleNext:false, rollMod:0},
];
let turn = 0, busy=false, pendingExtraRoll=false;

function refresh(){
  cellEls.forEach(el => Array.from(el.querySelectorAll('.token')).forEach(t=>t.remove()));
  players.forEach(pl=>{ const t=document.createElement('div'); t.className=pl.class; t.textContent=pl.icon; cellEls[pl.pos].appendChild(t); });
  p1.textContent=players[0].pts+' pts'; p2.textContent=players[1].pts+' pts';
  s1.classList.toggle('active', turn===0); s2.classList.toggle('active', turn===1);
}
refresh();

/* ==================== CARTAS ==================== */
const CHANCE_DECK = [
  {title:"¡Dado Poderoso!", text:"Tirás de nuevo ahora.", effect:(pl,op)=>({extraRoll:true})},
  {title:"Caridad", text:"Donás 2 puntos (si tenés).", effect:(pl,op)=>{const d=Math.min(2,pl.pts); pl.pts-=d; op.pts+=d; return {delta:-d}}},
  {title:"Mini Jackpot", text:"+6 puntos.", effect:(pl)=>({delta:+6})},
  {title:"Multa leve", text:"−2 puntos.", effect:(pl)=>({delta:-2})},
  {title:"Día Épico", text:"Próximo aterrizaje x2.", effect:(pl)=>{pl.doubleNext=true; return {note:"x2 próximo"}}},
  {title:"Turbo", text:"Avanzás 2 ahora.", effect:(pl)=>({advance:2})},
  {title:"Mitad", text:"Te quedás con la mitad.", effect:(pl)=>{pl.pts=Math.floor(pl.pts/2); return {note:"/2"}}},
  {title:"Curioso", text:"Próximo tiro +2.", effect:(pl)=>{pl.rollMod+=2; return {note:"+2 tiro"}}},
  {title:"Denso", text:"Próximo tiro −2.", effect:(pl)=>{pl.rollMod-=2; return {note:"-2 tiro"}}},
];
function showCard(title, text){
  cardText.textContent = text; document.getElementById('cardTitle').textContent = title;
  modal.style.display='flex'; return new Promise(res=>{ const close=()=>{ modal.style.display='none'; cardOk.removeEventListener('click', close); res(); }; cardOk.addEventListener('click', close, {once:true}); });
}
async function drawChance(plIdx){
  const pl = players[plIdx], op = players[(plIdx+1)%players.length];
  const card = CHANCE_DECK[Math.floor(Math.random()*CHANCE_DECK.length)];
  await showCard('🃏 '+card.title, card.text);
  const eff = card.effect(pl, op) || {};
  if(eff.delta) pl.pts += eff.delta;
  if(eff.advance){ await moveSteps(plIdx, eff.advance); }
  refresh();
  addHistory({player: plIdx===0?'🔴 J1':'🔵 J2', roll:null, cell:`Carta: ${card.title}`, deltaPts: eff.delta||0});
  return !!eff.extraRoll;
}

/* ==================== MOVIMIENTO ==================== */
async function moveSteps(plIdx, steps){
  const pl = players[plIdx]; let remaining=steps;
  while(remaining>0){
    let next = pl.pos + 1;
    if(next >= PATH.length){ const over = next - (PATH.length-1); pl.pos = (PATH.length-1) - over; }
    else{ pl.pos = next; }
    refresh(); await sleep(170); remaining--;
  }
}

/* ==================== EFECTOS ==================== */
const clampPoints = x => Math.max(-9999, Math.min(9999, x));
function applyEffects(plIdx){
  const pl = players[plIdx], op = players[(plIdx+1)%players.length];
  const cell = CELLS[pl.pos]; const el = cellEls[pl.pos]; el.classList.add('highlight'); setTimeout(()=>el.classList.remove('highlight'), 900);
  let delta=0; let extras=[];
  if(typeof cell.points==='number'){ let add=cell.points; if(pl.doubleNext && add!==0){ add*=2; pl.doubleNext=false; extras.push('x2 aplicado'); } pl.pts=clampPoints(pl.pts+add); delta+=add; }
  if(cell.steal){ const m=Math.min(cell.steal, op.pts); op.pts-=m; pl.pts+=m; delta+=m; }
  if(cell.give){ const m=Math.min(cell.give, pl.pts); pl.pts-=m; op.pts+=m; delta-=m; }
  if(cell.half){ const before=pl.pts; pl.pts=Math.floor(pl.pts/2); delta+=(pl.pts-before); extras.push('mitad'); }
  if(cell.doubleNext){ pl.doubleNext=true; extras.push('próximo x2'); }
  if(cell.skip){ pl.skip+=cell.skip; extras.push(`pierde ${cell.skip} turno(s)`); }
  if(cell.swap){ const t=op.pos; op.pos=pl.pos; pl.pos=t; extras.push('swap'); }
  if(cell.rollMod){ pl.rollMod = Math.max(-3, Math.min(3, pl.rollMod + cell.rollMod)); extras.push((cell.rollMod>0?'+':'')+cell.rollMod+' al próximo tiro'); }
  if(Number.isInteger(cell.tp)){ pl.pos = Math.max(0, Math.min(PATH.length-1, cell.tp)); }
  if(cell.move){
    const steps=Math.abs(cell.move);
    if(cell.move>0){ for(let i=0;i<steps;i++){ let next=pl.pos+1; if(next>=PATH.length){ const over=next-(PATH.length-1); pl.pos=(PATH.length-1)-over; } else pl.pos=next; } }
    else{ for(let i=0;i<steps;i++){ let prev=pl.pos-1; if(prev<0){ pl.pos=0; break; } else pl.pos=prev; } }
  }
  refresh();
  return {delta, extra:extras.join(', '), text:cell.text};
}

/* ==================== MULTIJUGADOR (PeerJS) ==================== */
let role = 'solo';          // 'host' | 'guest' | 'solo'
let myIndex = 0;            // host=0, guest=1
let peer=null, conn=null;
const hostBtn = document.getElementById('hostBtn');
const joinBtn = document.getElementById('joinBtn');
const roomInput = document.getElementById('roomInput');
const myIdBox   = document.getElementById('myIdBox');
const netStatus = document.getElementById('netStatus');

const setStatus = t => netStatus.textContent = t;
function enableRollAccordingToTurn(){ const myTurn = turn === myIndex; rollBtn.disabled = busy || !myTurn; }
function serializeState(){ return { players: JSON.parse(JSON.stringify(players)), turn, pendingExtraRoll, rollLbl: rollLbl.textContent }; }
function applyState(state){ players[0]=state.players[0]; players[1]=state.players[1]; turn=state.turn; pendingExtraRoll=state.pendingExtraRoll||false; rollLbl.textContent = state.rollLbl || ''; refresh(); enableRollAccordingToTurn(); }
function broadcastState(){ if(role==='host' && conn && conn.open){ conn.send({type:'state', payload: serializeState()}); } }

function setupHost(){
  role='host'; myIndex=0; setStatus('Creando sala…');
  peer = new Peer();
  peer.on('open', id=>{ myIdBox.textContent = 'ID: ' + id + '\nCompartí este ID con tu rival.'; setStatus('Esperando invitado…'); });
  peer.on('connection', c=>{
    conn = c; setStatus('Invitado conectado. ¡A jugar! (vos sos J1)');
    conn.on('data', async msg=>{ if(msg.type==='req-roll'){ await takeTurnHost(); } });
    broadcastState(); enableRollAccordingToTurn();
  });
}
function setupGuest(hostId){
  role='guest'; myIndex=1; setStatus('Conectando…');
  peer = new Peer();
  peer.on('open', id=>{
    myIdBox.textContent = 'Tu ID: ' + id + '\nConectado a: ' + hostId;
    conn = peer.connect(hostId);
    conn.on('open', ()=> setStatus('Conectado. Sos J2.'));
    conn.on('data', msg=>{ if(msg.type==='state'){ applyState(msg.payload); } });
  });
}

/* Turno — Host corre lógica y sincroniza */
async function takeTurnHost(){
  if(busy) return;
  const pl = players[turn];
  if(pl.pos === PATH.length-1){ return; }
  busy=true; enableRollAccordingToTurn();

  if(pl.skip>0){
    pl.skip--;
    addHistory({player: turn===0?'🔴 J1':'🔵 J2', roll:null, cell:'⏭️ pierde turno', deltaPts:0});
    turn=(turn+1)%players.length; refresh(); busy=false; broadcastState(); enableRollAccordingToTurn(); return;
  }
  let roll = 1+Math.floor(Math.random()*6);
  let mod = pl.rollMod||0; pl.rollMod=0; const rawRoll=roll; roll = Math.max(1, Math.min(6, roll+mod));
  await preSpin(roll, 380); rollDieAnimation(roll); await sleep(400);
  await moveSteps(turn, roll);
  const res = applyEffects(turn);
  addHistory({player: turn===0?'🔴 J1':'🔵 J2', roll:`${rawRoll}${mod? (mod>0?`(+${mod})`:`(${mod})`) : ''}`, cell: res.text + (res.extra? ` (${res.extra})` : ''), deltaPts: res.delta});

  if(CELLS[players[turn].pos].chance){ const extra = await drawChance(turn); pendingExtraRoll = pendingExtraRoll || extra; }
  if(RULES.sixExtraRoll && rawRoll===6){ addHistory({player: turn===0?'🔴 J1':'🔵 J2', roll:null, cell:'🎉 ¡Sacó 6! Tira de nuevo', deltaPts:0}); pendingExtraRoll = true; }
  if(players[turn].pos === PATH.length-1){ addHistory({player: turn===0?'🔴 J1':'🔵 J2', roll:null, cell:'🏁 ¡Llegó a la META!', deltaPts:0}); rollLbl.textContent = 'Juego finalizado'; busy=false; broadcastState(); enableRollAccordingToTurn(); return; }
  if(pendingExtraRoll){ pendingExtraRoll=false; busy=false; broadcastState(); enableRollAccordingToTurn(); return; }

  turn=(turn+1)%players.length; refresh(); busy=false; broadcastState(); enableRollAccordingToTurn();
}

/* Turno — botón tira */
async function takeTurn(){
  if(role==='guest'){
    if(turn!==myIndex || busy) return;
    if(conn && conn.open){ conn.send({type:'req-roll'}); }
    return;
  }else{
    await takeTurnHost();
  }
}

/* Eventos UI */
rollBtn.addEventListener('click', takeTurn);
window.addEventListener('keydown', e=>{ if(e.code==='Space'||e.code==='Enter'){ e.preventDefault(); takeTurn(); }});
document.getElementById('hostBtn').addEventListener('click', setupHost);
document.getElementById('joinBtn').addEventListener('click', ()=>{ const id = document.getElementById('roomInput').value.trim(); if(!id){ setStatus('Pegá un ID para unirte.'); return; } setupGuest(id); });

/* INIT */
refresh(); enableRollAccordingToTurn();
