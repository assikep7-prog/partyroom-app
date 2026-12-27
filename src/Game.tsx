import { useEffect, useRef, useState } from 'react'
import Ad from './Ad'
import { play } from './sounds'
import { supabase } from './supabaseClient'
import { HOWTO, KINDS, PROMPTS, RULES } from './gamesData'

const UI={fr:{wait:'En attente des autres…',next:'Continuer (hôte)',send:'Valider',round:'Manche',end:'Partie terminée !',quit:'Quitter',again:'Rejouer',three:'Ce jeu demande au moins 3 joueurs.',ok:'Réussi',no:'Raté',you:'À toi de jouer',watch:'Écoute et juge',who:'Qui ?',hidden:'Mémorisé ? Écris les mots.',err:'Erreur, réessaie.'},
en:{wait:'Waiting for the others…',next:'Continue (host)',send:'Submit',round:'Round',end:'Game over!',quit:'Quit',again:'Play again',three:'This game needs at least 3 players.',ok:'Success',no:'Failed',you:'Your turn',watch:'Listen and judge',who:'Who?',hidden:'Got them? Type the words.',err:'Error, try again.'},
es:{wait:'Esperando a los demás…',next:'Continuar (anfitrión)',send:'Enviar',round:'Ronda',end:'¡Fin de la partida!',quit:'Salir',again:'Jugar otra vez',three:'Este juego necesita al menos 3 jugadores.',ok:'Logrado',no:'Fallado',you:'Te toca',watch:'Escucha y juzga',who:'¿Quién?',hidden:'¿Memorizado? Escribe las palabras.',err:'Error, inténtalo otra vez.'}}
type State={round:number;game:number;q:number;phase:'answer'|'vote'|'result'|'end';special:string;scores:Record<string,number>;out?:'win'|'lose'|''}
type Row={pseudo:string;answer:string|null;vote_for:string|null;round:number}
type Props={code:string;me:string;isHost:boolean;players:string[];games:number[];rounds:number;lang:'fr'|'en'|'es';onQuit:()=>void;free:boolean;zone:'Afrique'|'EuropeAsie'|'AmeriqueAutres';names:string[]}
const VOTE:Record<'fr'|'en'|'es',Partial<Record<string,string>>>={
fr:{hidden:'Un joueur a reçu une question différente. Vote pour celui que tu soupçonnes.',best:'Vote pour la réponse que tu préfères.',who:'Vote pour la personne qui correspond le mieux.',guess:'Devine qui a écrit ce message.',judge:'Le joueur a-t-il réussi son défi ?'},
en:{hidden:'One player got a different question. Vote for your suspect.',best:'Vote for the answer you like best.',who:'Vote for the person who fits best.',guess:'Guess who wrote this message.',judge:'Did the player complete the challenge?'},
es:{hidden:'Un jugador recibió una pregunta distinta. Vota al sospechoso.',best:'Vota la respuesta que más te guste.',who:'Vota a quien mejor encaje.',guess:'Adivina quién escribió este mensaje.',judge:'¿El jugador ha superado el reto?'}}
const OUT={fr:[['🎯 Intrus démasqué !','😈 L’intrus s’est échappé !'],['✅ Réussi !','❌ Raté !']],en:[['🎯 Intruder unmasked!','😈 The intruder got away!'],['✅ Success!','❌ Failed!']],es:[['🎯 ¡Intruso descubierto!','😈 ¡El intruso escapó!'],['✅ ¡Logrado!','❌ ¡Fallado!']]}
const clean=(s:string)=>s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')

// compare la réponse aux réponses acceptées, dans les 3 langues
function isRight(q:number,said:string){
  const bare=(v:string)=>clean(v).replace(/^(le |la |les |l['’]|the |el )/,'').replace(/[.!]+$/,'').trim()
  return (['fr','en','es'] as const).some(l=>PROMPTS[l][3][q].split('|')[1].split('/').some(x=>bare(x)===bare(said)))
}

export default function Game({code,me,isHost,players,games,rounds,lang,onQuit,free,zone,names}:Props){
  const [ad,setAd]=useState(0)
  const before=useRef<State|null>(null)
  const t=UI[lang]
  const [st,setSt]=useState<State|null>(null)
  const [rows,setRows]=useState<Row[]>([])
  const [text,setText]=useState('')
  const [hide,setHide]=useState(false)

  async function save(n:State){
    const {error}=await supabase.from('game_state').upsert({room_code:code,data:n},{onConflict:'room_code'})
    if(error) alert(t.err); else setSt(n)
  }
  function newRound(round:number,scores:Record<string,number>){
    const game=games[Math.floor((round-1)/rounds)%games.length]??0
    const len=PROMPTS.fr[game].length, q=round>1&&st?.game===game?(st.q+1)%len:Math.floor(Math.random()*len)
    const k=KINDS[game]
    const special=k==='judge'||k==='mind'?players[(round-1)%players.length]:k==='hidden'||k==='guess'?players[Math.floor(Math.random()*players.length)]:''
    return save({round,game,q,phase:(k==='judge'&&game!==3)||k==='who'?'vote':'answer',special,scores})
  }
  useEffect(()=>{ if(isHost) supabase.from('game_state').select('data').eq('room_code',code).maybeSingle().then(({data,error})=>{ if(!error&&!data?.data) newRound(1,{}) }) },[])
  const [secs,setSecs]=useState(60)
  const [run,setRun]=useState(false)
  useEffect(()=>{ setSecs(st?.game===3?5:60); setRun(st?.game!==3) },[st?.round,st?.phase,st?.game])
  useEffect(()=>{ if(!run||secs<=0) return; const id=setTimeout(()=>setSecs(v=>v-1),1000); return ()=>clearTimeout(id) },[run,secs])
  async function replay(){ auto.current=''; setRevealed(0); const {error}=await supabase.from('game_answers').delete().eq('room_code',code); if(error) alert(t.err); else { setRows([]); await newRound(1,{}) } }
  useEffect(()=>{
    const load=async()=>{
      const a=await supabase.from('game_state').select('data').eq('room_code',code).maybeSingle()
      if(a.data?.data) setSt(a.data.data)
      const b=await supabase.from('game_answers').select('pseudo,answer,vote_for,round').eq('room_code',code)
      if(b.data) setRows(b.data)
    }
    load(); const id=setInterval(load,2000); return ()=>clearInterval(id)
  },[code])
  useEffect(()=>{ setText(''); setHide(false); if(st?.game!==14) return; const id=setTimeout(()=>setHide(true),8000); return ()=>clearTimeout(id) },[st?.round,st?.game])

  // comptes gratuits : 60 s après chaque manche, 30 s avant de rejouer
  useEffect(()=>{ const p=before.current; before.current=st; if(!free||!p||!st) return
    if(p.phase==='end'&&st.phase!=='end') setAd(30)
    else if(st.round>p.round) setAd(st.game!==p.game?30:15)
    else if(st.phase==='end'&&p.phase!=='end') setAd(15) },[st?.round,st?.phase])

  const [revealed,setRevealed]=useState(0)
  const auto=useRef('')
  const heard=useRef('')
  useEffect(()=>{ if(!st) return; const key=st.round+st.phase; const old=heard.current; if(old===key) return; heard.current=key
    if(st.phase==='end') play('end')
    else if(st.phase==='result'){ play('roll'); const {round,out}=st; const id=setTimeout(()=>{ setRevealed(round); play(out||'next') },3000); return ()=>clearTimeout(id) }
    else if(st.round===1&&(!old||old.includes('end'))) play('go')
    else { setRevealed(0); if(old) play('next') } },[st?.round,st?.phase])
  useEffect(()=>{ if(run&&st?.phase==='answer'&&secs>0&&secs<=3) play('tick') },[secs])

  // l’hôte avance automatiquement quand tout le monde a joué
  useEffect(()=>{ if(!isHost||!st||(st.phase!=='answer'&&st.phase!=='vote')||players.length<2) return
    const judge=KINDS[st.game]==='judge'
    const need=st.game===3&&st.phase==='answer'?1:judge?players.length-1:players.length
    const count=rows.filter(r=>r.round===st.round&&(st.phase==='answer'?r.answer!=null:r.vote_for!=null)).length
    const key=st.round+st.phase
    if(count>=need&&auto.current!==key){ auto.current=key; next() } },[rows,st?.round,st?.phase])

  if(!st) return <div className="card">{t.wait}</div>
  const k=KINDS[st.game]
  const [a,b]=PROMPTS[lang][st.game][st.q].split('|')
  const now=rows.filter(r=>r.round===st.round)
  const mine=now.find(r=>r.pseudo===me)
  const done=st.phase==='answer'?mine?.answer!=null:mine?.vote_for!=null
  async function send(v:string){
    if(!v.trim()) return
    const row:any={room_code:code,pseudo:me,round:st!.round,...(st!.phase==='answer'?{answer:v}:{vote_for:v})}
    const {error}=await supabase.from('game_answers').upsert(row,{onConflict:'room_code,pseudo,round'})
    if(error) alert(t.err); else setRows([...rows.filter(r=>!(r.pseudo===me&&r.round===st!.round)),{answer:null,vote_for:null,...mine,...row}])
  }
  function next(){
    const s=st!
    if(s.phase==='result') return s.round>=rounds*games.length?save({...s,phase:'end'}):newRound(s.round+1,s.scores)
    if(s.phase==='answer'&&(k==='hidden'||k==='best'||k==='guess'||k==='judge')) return save({...s,phase:'vote'})
    const sc={...s.scores}, add=(p:string,n=1)=>{ sc[p]=(sc[p]??0)+n }
    const votes:Record<string,number>={}
    now.forEach(r=>{ if(r.vote_for) votes[r.vote_for]=(votes[r.vote_for]??0)+1 })
    const max=Math.max(0,...Object.values(votes))
    if(k==='hidden'){ const top=Object.keys(votes).filter(p=>votes[p]===max); if(top.length===1&&top[0]===s.special) now.forEach(r=>{ if(r.vote_for===s.special&&r.pseudo!==s.special) add(r.pseudo,3) }); else add(s.special,3) }
    if(k==='best') now.forEach(r=>{ if(r.vote_for&&r.vote_for!==r.pseudo) add(r.vote_for) })
    if(k==='who') Object.keys(votes).filter(p=>votes[p]===max).forEach(p=>add(p))
    if(k==='guess') now.forEach(r=>{ if(r.vote_for===s.special&&r.pseudo!==s.special) add(r.pseudo) })
    if(s.game===3){
      const right=isRight(s.q,now.find(r=>r.pseudo===s.special)?.answer??'')
      if(right) add(s.special,3)
      now.forEach(r=>{ if(r.pseudo!==s.special&&r.vote_for===(right?'ok':'no')) add(r.pseudo,3) })
    }
    else if(k==='judge'&&(votes.ok??0)>(votes.no??0)) add(s.special,3)
    if(k==='match') now.forEach(r=>{ if(now.some(o=>o.pseudo!==r.pseudo&&clean(o.answer??'')===clean(r.answer??''))) add(r.pseudo,2) })
    if(k==='quiz') now.forEach(r=>{ const said=clean(r.answer??'').split(/[\s,;]+/); add(r.pseudo,clean(b).split(' ').filter(w=>said.includes(w)).length) })
    if(k==='mind'){ const truth=now.find(r=>r.pseudo===s.special)?.answer; now.forEach(r=>{ if(r.pseudo!==s.special&&truth&&r.answer===truth) add(r.pseudo,2) }) }
    if(k==='choice') now.forEach(r=>{ const n=(v:string|null)=>now.filter(o=>o.answer===v).length; if(n(r.answer)*2>now.length) add(r.pseudo,3) })
    let out:State['out']=''
    if(k==='hidden'){ const top=Object.keys(votes).filter(p=>votes[p]===max); out=top.length===1&&top[0]===s.special?'win':'lose' }
    if(k==='judge') out=(s.game===3?isRight(s.q,now.find(r=>r.pseudo===s.special)?.answer??''):(votes.ok??0)>(votes.no??0))?'win':'lose'
    return save({...s,phase:'result',scores:sc,out})
  }
  const btn=(value:string,label:string)=><button key={value} className="btn btn-secondary" style={{width:'100%',marginTop:8}} onClick={()=>send(value)}>{label}</button>
  const prompt=k==='hidden'?(me===st.special?b:a):k==='judge'?(st.game===3&&st.phase==='vote'?'❓ ❓ ❓':me!==st.special?t.watch:st.game===3&&(!run||secs===0)?'❓':a):k==='choice'?`${a} / ${b} ?`:k==='mind'?`${st.special} : ${a} / ${b} ?`:k==='quiz'?(st.game===14&&hide?t.hidden:a):a
  const ranking=players.map(p=>[p,st.scores[p]??0] as const).sort((x,y)=>y[1]-x[1])

  if(ad) return <Ad secs={ad} lang={lang} zone={zone} onDone={()=>setAd(0)} />

  const shown=revealed===st.round
  return <div className="card fadeUp" style={{textAlign:'center'}}>
    <p>🎮 {Math.floor((st.round-1)/rounds)+1} / {games.length} · {t.round} {(st.round-1)%rounds+1} / {rounds}</p>
    {st.phase!=='end'&&<><h3>{names[st.game]}</h3>{RULES[lang][st.game]&&<p style={{margin:'8px 0'}}>📜 {RULES[lang][st.game]}</p>}</>}
    {st.phase==='end'&&<><h2>{t.end}</h2><h2 style={{marginTop:8}}>🏆 {ranking.filter(r=>r[1]===ranking[0]?.[1]).map(r=>r[0]).join(', ')}</h2></>}
    {st.phase==='answer'&&![2,5,8,9,10,17].includes(st.game)&&<p className="mono-code">⏱️ {secs}</p>}
    {st.game===3&&st.phase==='answer'&&!run&&me===st.special&&<button className="btn btn-primary" onClick={()=>setRun(true)}>▶ 5s</button>}
    {(st.phase==='answer'||st.phase==='vote')&&<>
      <h2 style={{margin:'12px 0'}}>{prompt}</h2>
      {st.phase==='answer'&&!RULES[lang][st.game]&&<p style={{marginBottom:8}}>👉 {HOWTO[lang][st.game]}</p>}
      {k==='hidden'&&players.length<3&&<p>{t.three}</p>}
      {k==='judge'&&<p>{st.special}{me===st.special?' · '+t.you:''}</p>}
      {k==='guess'&&st.phase==='vote'&&<p>« {now.find(r=>r.pseudo===st.special)?.answer} » · {t.who}</p>}
      {st.phase==='vote'&&<p style={{marginBottom:8}}><b>🗳️ {VOTE[lang][k]}</b></p>}
      {k==='hidden'&&st.phase==='vote'&&now.map(r=><p key={r.pseudo}><b>{r.pseudo}</b> : {r.answer}</p>)}
      {st.game===3&&st.phase==='vote'&&<h3>✍️ {now.find(r=>r.pseudo===st.special)?.answer}</h3>}
      {done?<p>{t.wait} ({now.filter(r=>st.phase==='answer'?r.answer!=null:r.vote_for!=null).length}/{st.game===3&&st.phase==='answer'?1:k==='judge'?players.length-1:players.length})</p>
      :st.phase==='answer'&&st.game===3&&(me!==st.special||secs>0)?null
      :st.phase==='answer'?(k==='mind'||k==='choice'?<>{btn('A',a)}{btn('B',b)}</>:<><input className="input" value={text} onChange={e=>setText(e.target.value)} /><button className="btn btn-primary" style={{marginTop:8}} onClick={()=>send(text)}>{t.send}</button></>)
      :k==='judge'?(me!==st.special&&<>{btn('ok','✅ '+t.ok)}{btn('no','❌ '+t.no)}</>)
      :k==='best'?now.filter(r=>r.pseudo!==me&&r.answer).map(r=>btn(r.pseudo,r.answer!))
      :players.filter(p=>p!==me).map(p=>btn(p,p))}
    </>}
    {(st.phase==='answer'||st.phase==='vote')&&<div style={{display:'flex',flexWrap:'wrap',gap:8,justifyContent:'center',margin:'12px 0'}}>{players.filter(p=>!(k==='judge'&&(st.game===3&&st.phase==='answer'?p!==st.special:p===st.special))).map(p=><span key={p} className="badge">{now.some(r=>r.pseudo===p&&(st.phase==='answer'?r.answer!=null:r.vote_for!=null))?'✅':'⏳'} {p}</span>)}</div>}
    {st.phase==='result'&&!shown&&<h2 style={{margin:'24px 0'}}>🥁 …</h2>}
    {st.phase==='result'&&shown&&st.out&&<h2 className="fadeUp" style={{margin:'12px 0',color:st.out==='win'?'var(--success)':'var(--error)'}}>{OUT[lang][k==='hidden'?0:1][st.out==='win'?0:1]}</h2>}
    {st.phase==='result'&&shown&&<>{(k==='hidden'||k==='guess')&&<h2>🎯 {st.special}</h2>}{k==='quiz'&&<h2>✅ {b}</h2>}{now.filter(r=>r.answer).map(r=><p key={r.pseudo}><b>{r.pseudo}</b> : {k==='choice'||k==='mind'?(r.answer==='A'?a:b):r.answer}</p>)}</>}
    {st.phase==='result'&&shown&&st.game===3&&<><h3 style={{marginTop:12}}>❓ {a}</h3><h2>{isRight(st.q,now.find(r=>r.pseudo===st.special)?.answer??'')?'✅':'❌'} {b.split('/')[0]}</h2></>}
    {st.phase==='end'&&<div style={{display:'flex',alignItems:'flex-end',justifyContent:'center',gap:8,margin:'16px 0'}}>{[1,0,2].map(i=>ranking[i]&&<div key={i} className="fadeUp" style={{flex:1,maxWidth:110,animationDelay:`${(2-i)*.6}s`}}><p style={{overflowWrap:'anywhere'}}><b>{ranking[i][0]}</b><br/>{ranking[i][1]} pts</p><div style={{height:[120,85,60][i],borderRadius:'16px 16px 0 0',background:'var(--primary)',fontSize:32,display:'flex',alignItems:'center',justifyContent:'center'}}>{['🥇','🥈','🥉'][i]}</div></div>)}</div>}
    {((st.phase==='result'&&shown)||st.phase==='end')&&ranking.map(([p,n])=><p key={p}>{p} : {n}</p>)}
    {isHost&&st.phase!=='end'&&<button className="btn btn-primary" style={{marginTop:16}} onClick={next}>{t.next}</button>}
    {isHost&&st.phase==='end'&&<button className="btn btn-primary" style={{marginTop:16}} onClick={replay}>🔁 {t.again}</button>}
    <button className="btn btn-ghost" style={{marginTop:8}} onClick={onQuit}>{t.quit}</button>
  </div>
}