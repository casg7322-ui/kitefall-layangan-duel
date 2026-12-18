// KITEFALL main: input, screen flow, screenshot staging via real engine states.
import { newCampaign, startDuel, placeCard, unplaceCard, revealRound,
  advanceAfterReveal, applyBoon, bestPlay, playCampaign } from './engine.js';
import { renderScreen } from './render.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const stage=document.getElementById('stage');
const params=new URLSearchParams(location.search);
const seed=params.get('seed')||'layangan-pagi';
let state=newCampaign(seed);
let ui={ selected:null, help:false, muted:false, hint:null };
let undoStack=[];

function refreshHint(){ ui.hint = state.screen==='table'&&state.duel.phase==='commit' ? bestPlay(state) : null; }
function draw(){
  refreshHint(); ui.muted=isMuted();
  stage.innerHTML=renderScreen(state,ui);
  fit();
}
function fit(){
  const s=Math.min(innerWidth/1280, innerHeight/720);
  stage.style.transform=`translate(-50%,-50%) scale(${s})`;
}
addEventListener('resize',fit);

function doPlace(handIndex,lane){
  const id=state.duel.hand[handIndex];
  const r=placeCard(state,handIndex,lane);
  if (r.ok){ undoStack.push({id,lane}); ui.selected=null; sfx.place(); }
  draw();
}
function doReveal(){
  const results=revealRound(state);
  if (results){ undoStack=[]; ui.selected=null;
    if (results.some(r=>r.dealt>0)) sfx.cut();
    if (results.some(r=>r.taken>0)) setTimeout(()=>sfx.hurt(),180);
    sfx.reveal();
  }
  draw();
}
function doAdvance(){
  const next=advanceAfterReveal(state);
  undoStack=[]; ui.selected=null;
  if (next==='victory') sfx.win(); else if (next==='defeat') sfx.lose(); else if (next==='draft') sfx.draft();
  draw();
}
function startCampaign(newSeed){
  state=newCampaign(newSeed||seed); startDuel(state);
  undoStack=[]; ui.selected=null; sfx.draft(); draw();
}

stage.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]'); if (!el) return;
  const a=el.dataset.action;
  if (a==='start') startCampaign();
  else if (a==='restart') startCampaign(seed+'-'+Math.floor(Math.random()*9999));
  else if (a==='help'){ ui.help=!ui.help; draw(); }
  else if (a==='mute'){ toggleMute(); draw(); }
  else if (a==='pick'){
    const idx=Number(el.dataset.index);
    ui.selected=ui.selected===idx?null:idx; sfx.pick(); draw();
  }
  else if (a==='lane'){
    if (ui.selected!==null) doPlace(ui.selected,Number(el.dataset.lane));
  }
  else if (a==='unplace'){
    e.stopPropagation();
    if (unplaceCard(state,Number(el.dataset.lane),Number(el.dataset.index))){ sfx.undo(); draw(); }
  }
  else if (a==='reveal') doReveal();
  else if (a==='advance') doAdvance();
  else if (a==='boon'){
    const choice=state.draftChoices[Number(el.dataset.index)];
    if (choice){ sfx.draft(); applyBoon(state,choice.id); draw(); }
  }
});

addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if (k==='m'){ toggleMute(); draw(); return; }
  if (k==='escape'){ ui.help=false; ui.selected=null; draw(); return; }
  if (state.screen==='title'&&(k==='enter'||k===' ')){ startCampaign(); return; }
  if (state.screen==='draft'&&['1','2','3'].includes(k)){
    const choice=state.draftChoices[Number(k)-1];
    if (choice){ applyBoon(state,choice.id); draw(); } return;
  }
  if ((state.screen==='victory'||state.screen==='defeat')&&k==='enter'){ startCampaign(seed+'-again'); return; }
  if (state.screen!=='table') return;
  if (['1','2','3','4','5','6'].includes(k)){
    const idx=Number(k)-1;
    if (idx<state.duel.hand.length){ ui.selected=ui.selected===idx?null:idx; sfx.pick(); draw(); }
  }
  else if (['q','w','e'].includes(k)&&ui.selected!==null) doPlace(ui.selected,'qwe'.indexOf(k));
  else if (k==='enter'||k===' '){
    e.preventDefault();
    if (state.duel.phase==='commit') doReveal(); else doAdvance();
  }
  else if (k==='h'){ // apply the hint's first move, so H is a real teacher
    const hint=bestPlay(state);
    if (hint&&hint.moves.length){
      const idx=state.duel.hand.indexOf(hint.moves[0].id);
      if (idx>=0) doPlace(idx,hint.moves[0].lane);
    }
  }
  else if (k==='z'){
    const last=undoStack.pop();
    if (last){
      const idx=state.duel.lanes[last.lane].indexOf(last.id);
      if (idx>=0&&unplaceCard(state,last.lane,idx)) sfx.undo();
      draw();
    }
  }
});

// ---- screenshot staging: real states built through the engine -----------
function autopilotRound(){
  const hint=bestPlay(state);
  for (const m of hint.moves){
    const idx=state.duel.hand.indexOf(m.id);
    if (idx>=0) placeCard(state,idx,m.lane);
  }
  revealRound(state);
  return advanceAfterReveal(state);
}
function stageShot(name){
  document.body.classList.add('no-anim');
  if (name==='title'){ state=newCampaign(seed); }
  else if (name==='cover'){
    // Duel 3, round 3-4, a live table: win two duels for real (retry seeds
    // until the autopilot gets there with a full, readable position).
    let bestCandidate=null,bestScore=-1;
    for (let attempt=0;attempt<90;attempt++){
      state=newCampaign(`${seed}-cover-${attempt}`);
      startDuel(state);
      let guard=0;
      while (state.duelIndex<2&&guard++<80){
        if (state.screen==='draft'){
          const spool=state.draftChoices.find(b=>b.id==='spool');
          applyBoon(state,(spool||state.draftChoices[0]).id); continue;
        }
        if (state.screen!=='table') break;
        autopilotRound();
      }
      if (state.screen!=='table'||state.duelIndex!==2) continue;
      guard=0;
      while (state.duel.round<3&&guard++<10){
        if (autopilotRound()!=='next-round') break;
      }
      const d=state.duel;
      if (state.screen!=='table') continue;
      const rivalSpread=d.rivalLanes.filter(l=>l.length).length;
      const score=rivalSpread*10+(state.mods.draw>=6?30:0)+
        Math.min(d.rivalLife,16)+Math.min(state.playerLife,20)+
        bestPlay(state).moves.length*4;
      if (score>bestScore){ bestScore=score; bestCandidate=state; }
      if (rivalSpread===3&&state.mods.draw>=6&&d.rivalLife>=9&&
          state.playerLife>=14&&bestPlay(state).moves.length>=2) break;
    }
    if (bestCandidate) state=bestCandidate;
    // commit the hint's first two moves so the table shows a live decision;
    // a glimpse kite among them may reveal a rival lane for real.
    const hint=bestPlay(state);
    hint.moves.slice(0,2).forEach(m=>{
      const idx=state.duel.hand.indexOf(m.id);
      if (idx>=0) placeCard(state,idx,m.lane);
    });
    ui.selected=state.duel.hand.length?0:null;
  }
  else if (name==='victory'||name==='defeat'){
    // Real campaigns: a champion run, and a brave run that falls late
    // (3+ duels won) so the defeat screen shows the full ladder story.
    for (let attempt=0;attempt<120;attempt++){
      const r=playCampaign(`${seed}-${name}-${attempt}`,'autopilot');
      state=r.state;
      if (name==='victory'&&r.won) break;
      if (name==='defeat'&&!r.won&&r.duelsWon>=3) break;
    }
  }
  else if (name==='draft'){
    for (let attempt=0;attempt<60;attempt++){
      state=newCampaign(`${seed}-draft-${attempt}`); startDuel(state);
      let guard=0;
      while (state.screen==='table'&&guard++<20) autopilotRound();
      if (state.screen==='draft') break;
    }
  }
  draw();
}
const shot=params.get('shot');
if (shot) stageShot(shot); else draw();
