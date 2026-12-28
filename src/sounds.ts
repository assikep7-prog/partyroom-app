// Sons synthétisés : une signature par émotion
let ctx:AudioContext|null=null
function unlock(){
  const s=(navigator as any).audioSession; if(s) s.type='playback' // iPhone : joue aussi en mode silencieux
  ctx??=new AudioContext()
  if(ctx.state!=='running') ctx.resume()
}
for(const e of ['pointerdown','touchend','click','keydown']) window.addEventListener(e,unlock)

function tone(freq:number,at:number,len:number,type:OscillatorType='sine',vol=.2,to=freq){
  if(!ctx) return
  const t=ctx.currentTime+at, o=ctx.createOscillator(), g=ctx.createGain()
  o.type=type; o.frequency.setValueAtTime(freq,t); o.frequency.exponentialRampToValueAtTime(to,t+len)
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+len)
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+len)
}
function noise(at:number,len:number,freq:number,vol:number){
  if(!ctx) return
  const t=ctx.currentTime+at, buf=ctx.createBuffer(1,ctx.sampleRate*len,ctx.sampleRate), d=buf.getChannelData(0)
  for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length)
  const s=ctx.createBufferSource(), f=ctx.createBiquadFilter(), g=ctx.createGain()
  s.buffer=buf; f.type='bandpass'; f.frequency.value=freq; g.gain.value=vol
  s.connect(f).connect(g).connect(ctx.destination); s.start(t)
}
const applause=(at:number,n:number)=>{ for(let i=0;i<n;i++) noise(at+Math.random()*1.6,.05,1200+Math.random()*2000,.25) }

export type Sound='go'|'win'|'lose'|'next'|'end'|'tick'|'roll'|'pop'|'send'
export function play(s:Sound){
  if(s==='pop'){ noise(0,.18,900,1.2); tone(140,0,.2,'sine',.4,50); for(let i=0;i<14;i++) noise(.1+Math.random()*.6,.03,4000+Math.random()*3000,.3) }
  if(s==='go'){ [0,.3,.6].forEach(a=>tone(440,a,.15,'triangle',.25)); [523,659,784].forEach(f=>tone(f,.9,.7,'sawtooth',.09)) }
  if(s==='win'){ [523,659,784].forEach((f,i)=>tone(f,i*.11,.16,'sawtooth',.12)); [784,988,1175].forEach(f=>tone(f,.36,.8,'triangle',.14)); applause(.4,45) }
  if(s==='lose'){ if(Math.random()<.5) [311,294,277].forEach((f,i)=>tone(f,i*.42,.4,'sawtooth',.14,f*.96)), tone(262,1.26,1.1,'sawtooth',.14,196)
    else [[440,0],[415,.35],[392,.7],[262,1.15]].forEach(([f,a])=>{ tone(f,a,.9,'sine',.25); tone(f/2,a,.9,'triangle',.12) }) }
  if(s==='next') noise(0,.3,2500,.35)
  if(s==='send') tone(600,0,.09,'sine',.18,900)
  if(s==='tick'){ tone(70,0,.15,'sine',.6,45); tone(70,.22,.15,'sine',.45,45) }
  if(s==='roll'){ for(let i=0;i<45;i++) noise(i*.065,.06,220,.2+i*.025); tone(55,0,2.9,'sawtooth',.08,110) }
  if(s==='end'){ [392,523,659,784,659,784,1047].forEach((f,i)=>tone(f,i*.16,.3,'sawtooth',.11)); [523,659,784,1047].forEach(f=>tone(f,1.2,1.8,'triangle',.13)); applause(1.2,90) }
}
