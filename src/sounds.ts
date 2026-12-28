// Sons doux : sinusoïdes avec harmonique et écho
let ctx:AudioContext|null=null
let out:GainNode
function unlock(){
  if(!ctx){ ctx=new AudioContext(); out=ctx.createGain(); out.connect(ctx.destination)
    const d=ctx.createDelay(), f=ctx.createGain(); d.delayTime.value=.14; f.gain.value=.28; out.connect(d); d.connect(f); f.connect(d); f.connect(ctx.destination) }
  if(ctx.state==='suspended') ctx.resume()
}
window.addEventListener('pointerdown',unlock)
function bell(freq:number,at:number,len:number,vol=.18){
  if(!ctx) return
  const t=ctx.currentTime+at
  for(const [m,v] of [[1,1],[2.01,.25]]){ const o=ctx.createOscillator(), g=ctx.createGain(); o.frequency.value=freq*m
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol*v,t+.015); g.gain.exponentialRampToValueAtTime(.001,t+len)
    o.connect(g).connect(out); o.start(t); o.stop(t+len) }
}
export type Sound='go'|'win'|'lose'|'next'|'end'|'tick'|'roll'
export function play(s:Sound){
  if(s==='go') [294,440,587,880].forEach((f,i)=>bell(f,i*.13,.5))
  if(s==='win') [523,659,784,988,1319].forEach((f,i)=>bell(f,i*.06,1.1,.13))
  if(s==='lose'){ bell(220,0,.6,.25); bell(208,.3,.6,.25); bell(147,.62,1.3,.3) }
  if(s==='next') bell(1175,0,.25,.1)
  if(s==='end'){ [392,523,659,784,1047].forEach((f,i)=>bell(f,i*.17,.5)); [262,330,392,523].forEach(f=>bell(f,1,2.2,.12)) }
  if(s==='tick') bell(1760,0,.08,.1)
  if(s==='roll') for(let i=0;i<36;i++) bell(75+(i%2)*8,i*.08,.09,.08+i*.007)
}
