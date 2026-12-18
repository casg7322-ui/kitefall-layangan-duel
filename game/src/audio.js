// WebAudio synth: string plucks, wind gusts, the cut. No audio files.
let ctx=null, muted=false;
function ac(){
  if (!ctx) { try { ctx=new (window.AudioContext||window.webkitAudioContext)(); } catch { ctx=null; } }
  if (ctx && ctx.state==='suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur=0.16, type='triangle', gain=0.12, slideTo=null){
  if (muted) return; const a=ac(); if (!a) return;
  const o=a.createOscillator(), g=a.createGain(), t=a.currentTime;
  o.type=type; o.frequency.setValueAtTime(freq,t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
  g.gain.setValueAtTime(gain,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t+dur+0.02);
}
function noise(dur=0.3, gain=0.08, freq=900){
  if (muted) return; const a=ac(); if (!a) return;
  const buf=a.createBuffer(1,a.sampleRate*dur,a.sampleRate), ch=buf.getChannelData(0);
  for (let i=0;i<ch.length;i++) ch[i]=(Math.random()*2-1)*(1-i/ch.length);
  const src=a.createBufferSource(); src.buffer=buf;
  const f=a.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq;
  const g=a.createGain(); g.gain.value=gain;
  src.connect(f).connect(g).connect(a.destination); src.start();
}
export const sfx = {
  pick(){ tone(660,0.08,'triangle',0.07); },
  place(){ tone(440,0.14,'triangle',0.11,880); noise(0.12,0.03,1600); },
  undo(){ tone(520,0.1,'triangle',0.07,330); },
  reveal(){ noise(0.45,0.1,700); tone(392,0.3,'sawtooth',0.05,784); tone(1175,0.18,'triangle',0.05); },
  cut(){ noise(0.18,0.14,2600); tone(1180,0.22,'square',0.06,240); },
  hurt(){ tone(220,0.28,'sawtooth',0.09,110); },
  win(){ [523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,0.28,'triangle',0.12),i*130)); },
  lose(){ [392,330,262,196].forEach((f,i)=>setTimeout(()=>tone(f,0.32,'triangle',0.1),i*160)); },
  draft(){ tone(784,0.18,'triangle',0.1); setTimeout(()=>tone(1046,0.24,'triangle',0.1),120); },
};
export function toggleMute(){ muted=!muted; return muted; }
export function isMuted(){ return muted; }
