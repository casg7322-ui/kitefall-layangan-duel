// KITEFALL engine: pure, deterministic, no DOM. Browser and balance sim share it.
import { CARDS, CARD_BY_ID, SUITS, SUIT_ORDER, BOONS, suitBeats, counterSuit } from './cards.js';
import { RIVALS, rivalAt } from './rivals.js';

export function makeRng(seed){
  let s = 2166136261;
  for (const ch of String(seed)) { s ^= ch.charCodeAt(0); s = Math.imul(s, 16777619); }
  s >>>= 0;
  return function rng(){
    s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
export function shuffle(rng, arr){
  const a = arr.slice();
  for (let i=a.length-1;i>0;i--){ const j=Math.floor(rng()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}
const pick = (rng,arr)=>arr[Math.floor(rng()*arr.length)];

export function starterDeck(){
  // 24 kites: a spread of all four suits, two rares, no legends yet.
  const ids=[];
  for (const suit of SUIT_ORDER) for (const v of [2,3,4,5,6,8]) ids.push(`${suit}-${v}`);
  return ids;
}
export function rivalDeck(rival, duelIndex){
  const ids=[];
  for (const suit of SUIT_ORDER){
    const vals = suit===rival.fav ? [3,5,6,7,8,9] : [2,4,5,6,7];
    for (const v of vals) ids.push(`${suit}-${v}`);
  }
  if (duelIndex>=3) ids.push(`${rival.fav}-10`);
  if (duelIndex>=4) ids.push(`${counterSuit(rival.fav)}-9`);
  return ids;
}

export function newCampaign(seed='kitefall'){
  const rng = makeRng(seed);
  return {
    seed:String(seed), rng, screen:'title', duelIndex:0,
    playerLife:24, playerMaxLife:24, deck:starterDeck(),
    boons:[], mods:{ tension:6, draw:5, counter:2, weather:1, laneCap:6 },
    stats:{ rounds:0, lanesWon:0, lanesLost:0, damageDealt:0, damageTaken:0, cuts:0, duelsWon:0 },
    log:[], duel:null, draftChoices:[], lastResult:null,
  };
}

export function startDuel(state){
  const rival = rivalAt(state.duelIndex);
  const rng = state.rng;
  state.duel = {
    rival, rivalLife:rival.life, rivalMaxLife:rival.life, round:0,
    playerDeck:shuffle(rng,state.deck), playerDiscard:[],
    rivalDeck:shuffle(rng,rivalDeck(rival,state.duelIndex)), rivalDiscard:[],
    hand:[], rivalHand:[], lanes:[[],[],[]], rivalLanes:[[],[],[]],
    revealed:[false,false,false], weather:[], tension:state.mods.tension,
    rivalTension:5+Math.min(2,state.duelIndex), intent:null, phase:'commit',
    lastPlayerSuits:[], lastLanePower:[0,0,0], message:'',
  };
  state.screen='table';
  state.log = [`Duel ${state.duelIndex+1}: ${rival.name}, ${rival.title}. “${rival.quote}”`];
  nextRound(state);
  return state.duel;
}

function drawCards(state, who, n){
  const d=state.duel, deckKey=who==='player'?'playerDeck':'rivalDeck', discKey=who==='player'?'playerDiscard':'rivalDiscard';
  const hand = who==='player'?d.hand:d.rivalHand, out=[];
  for (let i=0;i<n;i++){
    if (!d[deckKey].length){ d[deckKey]=shuffle(state.rng,d[discKey]); d[discKey]=[]; }
    if (!d[deckKey].length) break;
    const id=d[deckKey].pop(); hand.push(id); out.push(id);
  }
  return out;
}

export function nextRound(state){
  const d=state.duel;
  d.round++; d.phase='commit'; d.lanes=[[],[],[]]; d.rivalLanes=[[],[],[]];
  d.revealed=[false,false,false]; d.tension=state.mods.tension;
  d.rivalTension=5+Math.min(2,state.duelIndex)+(d.round>5?1:0);
  d.weather=[0,1,2].map(()=>pick(state.rng,SUIT_ORDER));
  // fresh hands each round: unplayed kites return to the discard
  d.playerDiscard.push(...d.hand); d.hand=[];
  d.rivalDiscard.push(...d.rivalHand); d.rivalHand=[];
  drawCards(state,'player',state.mods.draw);
  drawCards(state,'rival',5);
  rivalCommit(state);
  d.intent = describeIntent(state);
  return d;
}

// ---- lane scoring -------------------------------------------------------
export function laneBreakdown(cards, foeCards, weatherSuit, mods){
  const parts=[]; let total=0;
  const base=cards.reduce((s,c)=>s+c.value,0);
  if (base){ total+=base; parts.push(`kites ${base}`); }
  const foeSuits=new Set(foeCards.map(c=>c.suit));
  let counter=0;
  for (const c of cards) if (foeSuits.has(SUITS[c.suit].beats)) counter+=mods.counter;
  counter=Math.min(counter, mods.counter*2);
  if (counter){ total+=counter; parts.push(`counter +${counter}`); }
  const bySuit={}; cards.forEach(c=>bySuit[c.suit]=(bySuit[c.suit]||0)+1);
  let swarm=0; for (const n of Object.values(bySuit)) if (n>1) swarm+=2*(n-1);
  swarm=Math.min(swarm,4);
  if (swarm){ total+=swarm; parts.push(`swarm +${swarm}`); }
  const vals=[...new Set(cards.map(c=>c.value))].sort((a,b)=>a-b);
  let run=false;
  for (let i=0;i+2<vals.length;i++) if (vals[i+1]===vals[i]+1&&vals[i+2]===vals[i]+2) run=true;
  if (run){ total+=3; parts.push('run of 3 +3'); }
  const byVal={}; cards.forEach(c=>{ (byVal[c.value]=byVal[c.value]||new Set()).add(c.suit); });
  if (Object.values(byVal).some(s=>s.size>1)){ total+=2; parts.push('royal pair +2'); }
  let weather=0; for (const c of cards) if (c.suit===weatherSuit) weather+=mods.weather;
  weather=Math.min(weather,mods.weather*2);
  if (weather){ total+=weather; parts.push(`weather +${weather}`); }
  let gust=0; for (const c of cards) if (c.effect==='gust') gust+=2;
  if (gust){ total+=gust; parts.push(`gust +${gust}`); }
  let mirror=0;
  if (cards.some(c=>c.effect==='mirror')&&foeCards.length)
    mirror=Math.floor(Math.max(...foeCards.map(c=>c.value))/2);
  if (mirror){ total+=mirror; parts.push(`mirror +${mirror}`); }
  return { total, parts };
}
export function lanePower(state, lane, side){
  const d=state.duel;
  const mine=(side==='player'?d.lanes[lane]:d.rivalLanes[lane]).map(id=>CARD_BY_ID[id]);
  const foe=(side==='player'?d.rivalLanes[lane]:d.lanes[lane]).map(id=>CARD_BY_ID[id]);
  return laneBreakdown(mine,foe,d.weather[lane],state.mods);
}

// ---- player actions -----------------------------------------------------
export function placeCard(state, handIndex, lane){
  const d=state.duel; if (!d||d.phase!=='commit') return {ok:false,why:'not committing'};
  const id=d.hand[handIndex]; if (!id) return {ok:false,why:'no card'};
  const card=CARD_BY_ID[id];
  if (card.cost>d.tension) return {ok:false,why:'not enough tension'};
  d.hand.splice(handIndex,1); d.lanes[lane].push(id); d.tension-=card.cost;
  let note=`${card.name} → lane ${lane+1}`;
  if (card.effect==='glimpse'){
    const hidden=[0,1,2].find(l=>d.rivalLanes[l].length&&!d.revealed[l]);
    if (hidden!==undefined){ d.revealed[hidden]=true; note+=`; glimpse reveals lane ${hidden+1}!`; }
  }
  return {ok:true,note};
}
export function unplaceCard(state, lane, index){
  const d=state.duel; if (!d||d.phase!=='commit') return false;
  const id=d.lanes[lane][index]; if (!id) return false;
  d.lanes[lane].splice(index,1); d.hand.push(id); d.tension+=CARD_BY_ID[id].cost;
  return true;
}

export function revealRound(state){
  const d=state.duel; if (!d||d.phase!=='commit') return null;
  d.phase='revealed'; state.stats.rounds++;
  const results=[];
  for (let lane=0;lane<3;lane++){
    const mine=lanePower(state,lane,'player'), foe=lanePower(state,lane,'rival');
    const margin=mine.total-foe.total;
    let dealt=0,taken=0;
    const myCards=d.lanes[lane].map(id=>CARD_BY_ID[id]);
    const foeCards=d.rivalLanes[lane].map(id=>CARD_BY_ID[id]);
    if (margin>0){
      dealt=Math.min(margin,state.mods.laneCap);
      if (myCards.some(c=>c.effect==='mend')) state.playerLife=Math.min(state.playerMaxLife,state.playerLife+2);
      state.stats.lanesWon++; state.stats.cuts++;
    } else if (margin<0){
      taken=Math.min(-margin,state.mods.laneCap);
      if (myCards.some(c=>c.effect==='anchor')) taken=Math.min(taken,2);
      state.stats.lanesLost++;
    }
    dealt+=myCards.filter(c=>c.effect==='strike').length;
    taken+=foeCards.filter(c=>c.effect==='strike').length;
    d.rivalLife-=dealt; state.playerLife-=taken;
    state.stats.damageDealt+=dealt; state.stats.damageTaken+=taken;
    results.push({lane,mine:mine.total,foe:foe.total,margin,dealt,taken,
      mineParts:mine.parts,foeParts:foe.parts});
  }
  d.lastPlayerSuits=d.lanes.flat().map(id=>CARD_BY_ID[id].suit);
  d.lastLanePower=results.map(r=>r.mine);
  d.playerDiscard.push(...d.lanes.flat()); d.rivalDiscard.push(...d.rivalLanes.flat());
  const summary=results.map(r=>`L${r.lane+1} ${r.mine}–${r.foe}`).join(' · ');
  state.log.unshift(`Round ${d.round}: ${summary}. Rival ${Math.max(0,d.rivalLife)} LIFE, you ${Math.max(0,state.playerLife)}.`);
  state.log=state.log.slice(0,6);
  d.lastResults=results;
  return results;
}

export function duelOutcome(state){
  const d=state.duel; if (!d) return null;
  if (d.rivalLife<=0) return 'won';
  if (state.playerLife<=0) return 'lost';
  if (d.round>=9) return (state.playerLife/state.playerMaxLife)>(d.rivalLife/d.rivalMaxLife)?'won':'lost';
  return null;
}
export function advanceAfterReveal(state){
  const outcome=duelOutcome(state);
  if (!outcome){ nextRound(state); return 'next-round'; }
  if (outcome==='lost'){ state.screen='defeat'; return 'defeat'; }
  state.stats.duelsWon++;
  if (state.duelIndex>=RIVALS.length-1){ state.screen='victory'; return 'victory'; }
  state.playerLife=Math.min(state.playerMaxLife,state.playerLife+6);
  const owned=new Set(state.boons.map(b=>b.id));
  const pool=BOONS.filter(b=>['patch','longstring','legend'].includes(b.id)||!owned.has(b.id));
  state.draftChoices=shuffle(state.rng,pool).slice(0,3);
  state.screen='draft';
  return 'draft';
}
export function applyBoon(state, boonId){
  const boon=BOONS.find(b=>b.id===boonId); if (!boon) return false;
  state.boons.push(boon);
  if (boonId==='longstring'){ state.playerMaxLife+=5; state.playerLife+=5; }
  if (boonId==='taut') state.mods.tension+=1;
  if (boonId==='razor') state.mods.counter=3;
  if (boonId==='tailwind') state.mods.weather=2;
  if (boonId==='spool') state.mods.draw+=1;
  if (boonId==='patch') state.playerLife=Math.min(state.playerMaxLife,state.playerLife+8);
  if (boonId==='steady') state.mods.laneCap=4;
  if (boonId==='legend'){
    const suit=pick(state.rng,SUIT_ORDER); state.deck.push(`${suit}-9`);
  }
  state.duelIndex++;
  startDuel(state);
  return true;
}

// ---- rival AI -----------------------------------------------------------
function allAssignments(handIds, tension){
  const out=[]; const n=handIds.length;
  const total=Math.pow(4,n);
  for (let mask=0;mask<total;mask++){
    let m=mask,cost=0; const lanes=[[],[],[]];
    for (let i=0;i<n;i++){ const slot=m%4; m=Math.floor(m/4);
      if (slot<3){ lanes[slot].push(handIds[i]); cost+=CARD_BY_ID[handIds[i]].cost; } }
    if (cost<=tension) out.push({lanes,cost});
  }
  return out;
}
function estimateLaneDamage(mine, foeEst, cap){
  const diff=mine-foeEst;
  return diff>0?Math.min(diff,cap):diff<0?-Math.min(-diff,cap):0;
}
export function rivalCommit(state){
  const d=state.duel, rival=d.rival, rng=state.rng;
  const foeEst=[0,1,2].map(l=>Math.max(3,(d.lastLanePower[l]||4)*0.8));
  const scored=allAssignments(d.rivalHand,d.rivalTension).map(a=>{
    let score=0;
    for (let lane=0;lane<3;lane++){
      const cards=a.lanes[lane].map(id=>CARD_BY_ID[id]);
      // rival guesses your suits from last round (counter habit leans harder)
      const guessSuits=d.lastPlayerSuits.length?d.lastPlayerSuits:[rival.fav];
      const fakeFoe=guessSuits.map(s=>({suit:s,value:5}));
      const power=laneBreakdown(cards,fakeFoe,d.weather[lane],{counter:2,weather:1}).total;
      score+=estimateLaneDamage(power,foeEst[lane],6);
      if (rival.habit==='spread'&&cards.length===1) score+=0.7;
      if (rival.habit==='stack'&&cards.length>=2) score+=1.1;
      if (rival.habit==='counter'&&cards.some(c=>d.lastPlayerSuits.includes(SUITS[c.suit].beats))) score+=1.4;
      if (rival.habit==='bluff'&&lane===0&&cards.length>=2) score+=0.9;
      if (rival.habit==='champion') score+=cards.length*0.25;
    }
    score-=a.cost*0.12;                       // keep some string in reserve
    score+=(rng()-0.5)*(2.2-rival.skill*1.8); // weaker rivals misread the sky
    return {a,score};
  }).sort((x,y)=>y.score-x.score);
  const best=scored[0].a;
  d.rivalLanes=best.lanes;
  const used=new Set(best.lanes.flat());
  d.rivalHand=d.rivalHand.filter(id=>!used.has(id));
  d.rivalTension-=best.cost;
  return best;
}
export function describeIntent(state){
  const d=state.duel, rival=d.rival;
  const counts=d.rivalLanes.map(l=>l.length);
  const total=counts.reduce((a,b)=>a+b,0);
  const heaviest=counts.indexOf(Math.max(...counts));
  const reads=d.lastPlayerSuits.length
    ? `${rival.name} reads your ${SUITS[d.lastPlayerSuits[0]].name} from last round`
    : `${rival.name} is watching your hands`;
  return { total, counts, heaviest,
    text:`${rival.name} commits ${total} kite${total===1?'':'s'}, heaviest at Lane ${heaviest+1}. ${reads}.` };
}

// ---- hint search (real search over every legal placement) ---------------
export function estimateRivalLane(state,lane){
  const d=state.duel;
  const known=d.revealed[lane]?d.rivalLanes[lane].map(id=>CARD_BY_ID[id]):[];
  const unknown=d.rivalLanes[lane].length-known.length;
  const knownPower=known.length?laneBreakdown(known,[],d.weather[lane],{counter:2,weather:1}).total:0;
  return knownPower+unknown*4.4+(d.intent&&d.intent.heaviest===lane&&unknown?1.5:0);
}
export function bestPlay(state){
  const d=state.duel; if (!d) return null;
  const est=[0,1,2].map(l=>estimateRivalLane(state,l));
  const placedCost=d.lanes.flat().reduce((s,id)=>s+CARD_BY_ID[id].cost,0);
  let best=null;
  for (const a of allAssignments(d.hand,d.tension)){
    const lanes=d.lanes.map((l,i)=>l.concat(a.lanes[i]));
    let score=0; const powers=[];
    for (let lane=0;lane<3;lane++){
      const cards=lanes[lane].map(id=>CARD_BY_ID[id]);
      const foeGuess=d.revealed[lane]
        ? d.rivalLanes[lane].map(id=>CARD_BY_ID[id])
        : [{suit:d.rival.fav,value:5}];
      const power=laneBreakdown(cards,foeGuess,d.weather[lane],state.mods).total;
      powers.push(power);
      score+=estimateLaneDamage(power,est[lane],state.mods.laneCap);
      score+=cards.filter(c=>c.effect==='strike').length*0.9;
      if (cards.some(c=>c.effect==='mend')&&power>est[lane]) score+=0.8;
    }
    score-=a.cost*0.15;
    if (!best||score>best.score) best={assignment:a,score,powers,est};
  }
  if (!best) return null;
  const moves=[];
  best.assignment.lanes.forEach((ids,lane)=>ids.forEach(id=>moves.push({id,lane})));
  const laneMath=[0,1,2].map(l=>`L${l+1} ${best.powers[l]} vs ~${Math.round(best.est[l])}`).join(' · ');
  const first=moves[0];
  const text=first
    ? `Play ${CARD_BY_ID[first.id].name} ${CARD_BY_ID[first.id].value} → Lane ${first.lane+1}${moves.length>1?` (+${moves.length-1} more)`:''}: ${laneMath}`
    : `Hold your kites: ${laneMath}`;
  return { ...best, moves, text, laneMath };
}

// ---- headless balance sim -------------------------------------------------
export function playCampaign(seed, mode='autopilot'){
  const state=newCampaign(seed);
  startDuel(state);
  let guard=0;
  while (!['victory','defeat'].includes(state.screen)&&guard++<300){
    if (state.screen==='draft'){
      const choice=state.draftChoices.find(b=>b.id==='taut')||state.draftChoices[0];
      applyBoon(state,choice.id); continue;
    }
    if (mode==='autopilot'){
      const hint=bestPlay(state);
      // place hinted cards (hand indices shift, so place by id)
      for (const move of hint.moves){
        const idx=state.duel.hand.indexOf(move.id);
        if (idx>=0) placeCard(state,idx,move.lane);
      }
    }
    revealRound(state);
    advanceAfterReveal(state);
  }
  return { won:state.screen==='victory', duelsWon:state.stats.duelsWon,
    rounds:state.stats.rounds, life:Math.max(0,state.playerLife), state };
}
export function simulateCampaigns(n=40, mode='autopilot'){
  let wins=0,duels=0;
  for (let i=0;i<n;i++){ const r=playCampaign(`sim-${i}`,mode); if (r.won) wins++; duels+=r.duelsWon; }
  return { n, wins, winRate:wins/n, avgDuels:duels/n };
}
