// Sons de jeu générés par le navigateur
let ctx:AudioContext|null=null
const unlock=()=>{ ctx??=new AudioContext(); if(ctx.state==='suspended') ctx.resume() }
window.addEventListener('pointerdown',unlock)


function note(freq:number,at:number,len:number,type:OscillatorType='square',vol=0.12,to=freq){
  if(!ctx) return
  const t=ctx.currentTime+at, o=ctx.createOscillator(), g=ctx.createGain()
  o.type=type; o.frequency.setValueAtTime(freq,t); o.frequency.exponentialRampToValueAtTime(to,t+len)
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+len)
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+len)
}
export type Sound='go'|'win'|'lose'|'next'|'end'|'tick'|'roll'
export function play(s:Sound){
  if(s==='roll') for(let i=0;i<30;i++) note(110+i*2,i*.095,.08,'triangle',.08+i*.006)
  if(s==='go'){ note(220,0,.12); note(220,.18,.12); note(440,.36,.45,'sawtooth',.14,880) }
  if(s==='win'){ note(90,0,.35,'sine',.3,45); [523,659,784,1047].forEach((f,i)=>note(f,.3+i*.09,.3)) }
  if(s==='lose'){ note(90,0,.35,'sine',.3,45); note(300,.3,.7,'sawtooth',.14,70) }
  if(s==='next') note(400,0,.18,'square',.08,1200)
  if(s==='end'){ [392,523,659,784].forEach((f,i)=>note(f,i*.12,.25)); [523,659,784,1047].forEach(f=>note(f,.55,.9,'sawtooth',.07)) }
  if(s==='tick') note(1000,0,.06,'square',.08)
  if(s==='win'||s==='lose') navigator.vibrate?.(150)
}