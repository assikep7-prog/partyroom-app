// Vibrations (Android) et confettis
import { play } from './sounds'
const PATTERNS={tap:80,turn:[200,100,200],tick:150,soft:400,lose:2500,caught:2500,start:[200,80,200,80,500],win:[150,80,150,80,400],champion:[200,100,200,100,200,100,900]}
export const buzz=(k:keyof typeof PATTERNS)=>{ navigator.vibrate?.(PATTERNS[k]) }

export function confetti(big=false){
  play('pop')
  const calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const c=document.createElement('canvas'), x=c.getContext('2d')
  if(!x) return
  c.width=innerWidth; c.height=innerHeight
  c.style.cssText='position:fixed;inset:0;z-index:60;pointer-events:none'
  document.body.append(c)
  const colors=['#2563EB','#FDBA74','#16A34A','#EC4899','#FACC15','#8B5CF6']
  const bits=Array.from({length:calm?50:big?260:130},(_,i)=>({x:Math.random()*c.width,y:-Math.random()*c.height*.7,vx:Math.random()*4-2,vy:2+Math.random()*4,r:Math.random()*6,color:colors[i%colors.length]}))
  const end=performance.now()+(big?5000:2800)
  function frame(now:number){
    x!.clearRect(0,0,c.width,c.height)
    for(const b of bits){ b.x+=b.vx; b.y+=b.vy; b.r+=.15; x!.fillStyle=b.color; x!.save(); x!.translate(b.x,b.y); x!.rotate(b.r); x!.fillRect(-4,-2,9,5*Math.abs(Math.cos(b.r))+1); x!.restore() }
    if(now<end) requestAnimationFrame(frame); else c.remove()
  }
  requestAnimationFrame(frame)
}

// chaque bouton touché vibre brièvement
window.addEventListener('click',e=>{ if((e.target as HTMLElement).closest?.('button')) buzz('tap') })
