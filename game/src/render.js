// KITEFALL rendering: bright morning-sky table, DOM cards, inline SVG art.
import { SUITS, SUIT_ORDER, CARD_BY_ID, LANES, counterSuit } from './cards.js';
import { RIVALS } from './rivals.js';
import { lanePower, estimateRivalLane } from './engine.js';
import { kiteSvg, portraitSvg, heroKitesSvg, cardBackSvg } from './art.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

export function cardHtml(id, opts={}){
  const c=CARD_BY_ID[id], s=SUITS[c.suit];
  const tags=(opts.tags||[]).map(t=>`<span class="tag tag-${t.toLowerCase()}">${t}</span>`).join('');
  return `<div class="card rarity-${c.rarity.toLowerCase()} ${opts.cls||''}" data-action="${opts.action||''}"
      data-index="${opts.index??''}" data-lane="${opts.lane??''}" style="--suit:${s.color};--suit-dark:${s.dark};--suit-soft:${s.soft}"
      title="${esc(c.name)} — ${esc(c.text)}">
    ${tags?`<div class="tags">${tags}</div>`:''}
    <div class="card-top"><span class="card-value">${c.value}</span>
      <span class="card-cost" title="tension cost">${'●'.repeat(c.cost)}<small>${c.cost}</small></span></div>
    <div class="card-art">${kiteSvg(c.suit, opts.mini?40:48)}</div>
    <div class="card-suit">${s.icon} ${s.name}</div>
    <div class="card-name">${esc(c.name)}</div>
    <div class="card-text">${esc(c.text)}</div>
    <div class="card-rarity">${c.rarity}${opts.key?` · key ${opts.key}`:''}</div>
  </div>`;
}
function faceDownHtml(revealedId){
  if (revealedId) return cardHtml(revealedId,{mini:true,cls:'mini rival-card'});
  return `<div class="card mini facedown">${cardBackSvg(46)}<div class="fd-q">?</div></div>`;
}
function lifeHtml(label, life, max, cls){
  const pct=Math.max(0,Math.min(100,life/max*100));
  return `<div class="life ${cls}"><div class="life-num">${Math.max(0,life)}</div>
    <div class="life-meta"><b>${label}</b><div class="life-bar"><i style="width:${pct}%"></i></div>
    <small>${Math.max(0,life)} / ${max} LIFE</small></div></div>`;
}
function counterWheelHtml(state){
  const rows=SUIT_ORDER.map(s=>{
    const prey=SUITS[s].beats;
    return `<div class="wheel-row"><span class="chip" style="background:${SUITS[s].color}">${SUITS[s].icon} ${SUITS[s].name}</span>
      <b>beats +${state.mods.counter}</b>
      <span class="chip" style="background:${SUITS[prey].color}">${SUITS[prey].icon} ${SUITS[prey].name}</span></div>`;
  }).join('');
  return `<section class="panel wheel"><h3>🪁 COUNTER WHEEL</h3>${rows}
    <p class="panel-note">A kite whose prey is in the lane gains +${state.mods.counter} (max +${state.mods.counter*2}).</p></section>`;
}
function combosHtml(){
  return `<section class="panel combos"><h3>✨ COMBOS</h3>
    <div><b>Swarm</b> same suit <span>+2/extra</span></div>
    <div><b>Run of 3</b> e.g. 4-5-6 <span>+3</span></div>
    <div><b>Royal pair</b> same value <span>+2</span></div>
    <div><b>Weather match</b> <span>+1 each</span></div>
    <div><b>Lane margin</b> = damage <span>cap 6</span></div></section>`;
}
function ladderHtml(state, compact=false){
  return `<div class="ladder ${compact?'compact':''}">${RIVALS.map((r,i)=>{
    const nowAt=state.screen==='draft'?state.duelIndex+1:state.duelIndex;
    const st=state.screen==='victory'||i<nowAt?'done':i===nowAt?'now':'next';
    return `<div class="rung ${st}">${portraitSvg(r,compact?34:44)}
      <div><b>${i+1}. ${r.name}</b><small>${r.title} · ${r.life} LIFE</small></div>
      <span class="rung-state">${st==='done'?'✂ CUT':st==='now'?'⚔ NOW':'🔒'}</span></div>`;
  }).join('')}</div>`;
}

export function renderTable(state, ui){
  const d=state.duel, rival=d.rival, hint=ui.hint;
  const hintIds=new Set(hint?hint.moves.map(m=>m.id):[]);
  const revealedSuits=new Set();
  d.rivalLanes.forEach((l,i)=>{ if (d.revealed[i]) l.forEach(id=>revealedSuits.add(CARD_BY_ID[id].suit)); });
  const lanes=LANES.map((lane,i)=>{
    const mine=lanePower(state,i,'player');
    const est=Math.round(estimateRivalLane(state,i));
    const real=d.phase==='revealed'?lanePower(state,i,'rival').total:null;
    const weather=SUITS[d.weather[i]];
    const rivalCards=d.rivalLanes[i].length
      ? d.rivalLanes[i].map(id=>faceDownHtml(d.revealed[i]||d.phase==='revealed'?id:null)).join('')
      : '<div class="empty-slot">no rival kite</div>';
    const myCards=d.lanes[i].length
      ? d.lanes[i].map((id,idx)=>cardHtml(id,{mini:true,cls:'mini placed',action:'unplace',lane:i,index:idx})).join('')
      : `<div class="empty-slot">${ui.selected!==null?'click to place here':'your kites land here'}</div>`;
    const verdict=d.phase==='revealed'&&d.lastResults
      ? `<div class="verdict ${d.lastResults[i].margin>0?'win':d.lastResults[i].margin<0?'lose':'tie'}">${
          d.lastResults[i].margin>0?`✂ CUT! rival −${d.lastResults[i].dealt}`:
          d.lastResults[i].margin<0?`💥 CUT DOWN −${d.lastResults[i].taken}`:'🤝 STRINGS TANGLED'}</div>`:'';
    return `<section class="lane" data-action="lane" data-lane="${i}">
      <header><b>${lane.icon} ${lane.name}</b>
        <span class="weather" style="background:${weather.color}">${weather.icon} ${weather.name} +${state.mods.weather}</span></header>
      <div class="lane-row rival-row">${rivalCards}</div>
      <div class="lane-score"><span class="score-you">${mine.total}</span>
        <span class="score-vs">YOU — ${real!==null?'RIVAL':'~EST'}</span>
        <span class="score-rival">${real!==null?real:'~'+est}</span></div>
      ${verdict}
      <div class="lane-row my-row">${myCards}</div>
      <div class="lane-parts">${mine.parts.length?esc(mine.parts.join(' · ')):'place kites: keys 1-5, then Q / W / E'}</div>
      <div class="lane-parts">${weather.icon} weather favours ${weather.name} kites · ${esc(lane.blurb)}</div>
    </section>`;
  }).join('');
  const hand=d.hand.map((id,idx)=>{
    const c=CARD_BY_ID[id], tags=[];
    if (revealedSuits.has(SUITS[c.suit].beats)||SUITS[c.suit].beats===rival.fav) tags.push('COUNTER');
    if (hintIds.has(id)) tags.push('HINT');
    if (c.cost>d.tension) tags.push('NO STRING');
    return cardHtml(id,{action:'pick',index:idx,key:idx+1,tags,
      cls:`hand-card ${ui.selected===idx?'selected':''} ${c.cost>d.tension?'unaffordable':''}`});
  }).join('');
  const tensionPips='●'.repeat(d.tension)+'○'.repeat(Math.max(0,state.mods.tension-d.tension));
  return `<div class="screen table-screen">
    <header class="topbar">
      <div class="rival-id">${portraitSvg(rival,48)}<div><b>${rival.name}</b><small>${rival.title} · favours ${SUITS[rival.fav].name}</small></div></div>
      ${lifeHtml('RIVAL',d.rivalLife,d.rivalMaxLife,'rival-life')}
      <div class="rival-hand" title="rival hand">${d.rivalHand.map(()=>`<span class="back-mini">${cardBackSvg(26)}</span>`).join('')}<small>${d.rivalHand.length} in hand</small></div>
      <div class="duel-badge">DUEL ${state.duelIndex+1}/5<br><span>ROUND ${d.round}</span></div>
      ${lifeHtml('YOU',state.playerLife,state.playerMaxLife,'your-life')}
      <div class="top-btns"><button data-action="help">? HELP</button><button data-action="mute">${ui.muted?'🔇':'🔊'} M</button></div>
    </header>
    <main class="table-grid">
      <aside class="col-left">${counterWheelHtml(state)}${combosHtml()}
        <section class="panel counts"><h3>🧵 STRINGS</h3>
          <div>Your deck <b>${d.playerDeck.length}</b> · discard <b>${d.playerDiscard.length}</b></div>
          <div>Rival deck <b>${d.rivalDeck.length}</b> · discard <b>${d.rivalDiscard.length}</b></div>
          <div>Boons <b>${state.boons.length?state.boons.map(b=>b.icon).join(' '):'none yet'}</b></div>
        </section></aside>
      <div class="lanes">${lanes}</div>
      <aside class="col-right">
        <section class="panel intent"><h3>👁 RIVAL INTENDS</h3><p>${esc(d.intent.text)}</p>
          <small>${esc(rival.habitText)}</small></section>
        <section class="panel hint"><h3>💡 BEST PLAY (H)</h3><p>${hint?esc(hint.text):'—'}</p></section>
        ${d.phase==='commit'
          ? `<button class="reveal-btn" data-action="reveal">✂ REVEAL &amp; CUT<small>Enter / Space</small></button>`
          : `<button class="reveal-btn next" data-action="advance">▶ NEXT<small>Enter / Space</small></button>`}
        <section class="panel log"><h3>📜 DUEL LOG</h3>${state.log.slice(0,2).map(l=>`<p>${esc(l)}</p>`).join('')}</section>
      </aside>
    </main>
    <footer class="handbar">
      <div class="hand-label"><b>YOUR HAND</b><span class="tension">TENSION ${tensionPips} ${d.tension}/${state.mods.tension}</span>
        <small>click / 1-5 pick · Q W E lane · Z undo · H hint</small></div>
      <div class="hand">${hand||'<div class="empty-slot big">all kites committed — REVEAL!</div>'}</div>
    </footer>
    ${ui.help?helpHtml():''}
  </div>`;
}
function helpHtml(){
  return `<div class="overlay" data-action="help"><div class="help-card">
    <h2>🪁 How KITEFALL works</h2>
    <p>Commit kites face-up to 3 sky lanes. The rival already committed face-down — read the <b>intent</b>, counter their suit, then <b>REVEAL &amp; CUT</b>.</p>
    <p>Lane power = kite values + counters + combos + weather. Win a lane and the margin cuts the rival's string (damage, cap 6). Lose it and yours is cut. First to 0 LIFE falls; 9 rounds max.</p>
    <p>Beat all <b>5 rooftop masters</b>, drafting a boon after each duel. Lose once and the campaign ends — retry from the title.</p>
    <p><b>Keys:</b> 1-5 pick · Q/W/E place · Enter reveal · H hint · Z undo · M mute · Esc close.</p>
    <button data-action="help">CLOSE</button></div></div>`;
}

export function renderTitle(state, ui){
  return `<div class="screen title-screen">
    <div class="title-left">
      <div class="title-kicker">🪁 LAYANGAN DUEL · INDONESIAN KITE-FIGHTING CARDS</div>
      <h1 class="wordmark">KITE<span>FALL</span></h1>
      <p class="tagline">Cut five champions out of a bright morning sky — one string at a time.</p>
      <div class="pills"><span>40 kite cards</span><span>4 suits · counter wheel</span><span>3 sky lanes</span>
        <span>5 named rivals</span><span>boon draft</span><span>hint engine</span></div>
      <section class="panel howto"><h3>HOW TO PLAY</h3>
        <p>1️⃣ Rival commits kites <b>face-down</b> — intent is telegraphed. 2️⃣ Spend <b>TENSION</b> to commit yours face-up across Sea Breeze, Rooftop Thermal &amp; Storm Edge. 3️⃣ <b>REVEAL</b>: lane margin = string damage. Counter suits, swarm, runs &amp; weather stack.</p>
        <p>Win a duel → draft 1 of 3 boons. Lose once → campaign over, retry. Keys 1-5 · Q/W/E · Enter · H hint · M mute.</p></section>
      <button class="start-btn" data-action="start">▶ START THE DUELS</button>
      <small class="seed-line">seed “${esc(state.seed)}” · same seed, same sky</small>
    </div>
    <div class="title-right">${heroKitesSvg()}
      <h3 class="ladder-title">🏆 THE ROOFTOP LADDER</h3>${ladderHtml(state)}
    </div>
  </div>`;
}

export function renderDraft(state){
  const beaten=RIVALS[state.duelIndex];
  return `<div class="screen draft-screen">
    <h1 class="draft-title">✂ ${beaten.name} CUT DOWN!</h1>
    <p class="draft-sub">You heal +6. Draft <b>1 of 3 boons</b> before Duel ${state.duelIndex+2} — ${RIVALS[state.duelIndex+1].name}, ${RIVALS[state.duelIndex+1].title} awaits.</p>
    <div class="boon-row">${state.draftChoices.map((b,i)=>`
      <button class="boon" data-action="boon" data-index="${i}">
        <div class="boon-icon">${b.icon}</div><b>${esc(b.name)}</b><p>${esc(b.text)}</p><small>key ${i+1}</small>
      </button>`).join('')}</div>
    <div class="draft-bottom"><div>${lifeHtml('YOU',state.playerLife,state.playerMaxLife,'your-life')}</div>
      <div class="draft-ladder">${ladderHtml(state,true)}</div></div>
  </div>`;
}

function statsHtml(state){
  const s=state.stats;
  const rows=[['Duels won',`${s.duelsWon} / 5`],['Rounds flown',s.rounds],['Lanes cut',s.lanesWon],
    ['Lanes lost',s.lanesLost],['Damage dealt',s.damageDealt],['Damage taken',s.damageTaken],
    ['Boons drafted',state.boons.length?state.boons.map(b=>`${b.icon} ${b.name}`).join(', '):'none']];
  return `<div class="stats">${rows.map(([k,v])=>`<div><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div>`;
}
export function renderVictory(state){
  return `<div class="screen end-screen victory">
    <div class="end-left"><div class="end-kicker">🏆 CHAMPION OF THE MORNING SKY</div>
      <h1 class="end-title">KITEFALL<br><span>CHAMPION!</span></h1>
      <p class="end-sub">All five strings cut. Your kite flies alone over the rooftops — seed “${esc(state.seed)}”.</p>
      ${statsHtml(state)}
      <button class="start-btn" data-action="restart">↻ FLY AGAIN (new seed)</button></div>
    <div class="end-right">${heroKitesSvg()}<h3 class="ladder-title">🏆 LADDER COMPLETE</h3>${ladderHtml(state)}</div>
  </div>`;
}
export function renderDefeat(state){
  const rival=RIVALS[state.duelIndex];
  return `<div class="screen end-screen defeat">
    <div class="end-left"><div class="end-kicker">💥 YOUR STRING IS CUT</div>
      <h1 class="end-title">KITE<br><span>DOWN!</span></h1>
      <p class="end-sub">${rival.name} ${rival.title} wins Duel ${state.duelIndex+1}. “${esc(rival.quote)}”</p>
      ${statsHtml(state)}
      <button class="start-btn" data-action="restart">↻ RETRY THE LADDER</button></div>
    <div class="end-right"><div class="defeat-portrait">${portraitSvg(rival,150)}</div>
      <h3 class="ladder-title">🪁 WHERE YOU FELL</h3>${ladderHtml(state)}</div>
  </div>`;
}
export function renderScreen(state, ui){
  if (state.screen==='title') return renderTitle(state,ui);
  if (state.screen==='draft') return renderDraft(state);
  if (state.screen==='victory') return renderVictory(state);
  if (state.screen==='defeat') return renderDefeat(state);
  return renderTable(state,ui);
}
