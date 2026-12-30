import { useEffect, useRef, useState } from 'react'
import Ad from './Ad'
import Special from './Special'
import Party, { NEW, SOLO, VOTE_ONLY, active, points } from './Party'
import { play } from './sounds'
import { buzz, confetti } from './fx'
import { supabase } from './supabaseClient'
import { HOWTO, KINDS, PROMPTS, RULES } from './gamesData'

const UI={fr:{wait:'En attente des autres…',next:'Continuer (hôte)',send:'Valider',round:'Manche',end:'Partie terminée !',quit:'Quitter',force:'Passer sans attendre',start:'Commencer',master:'Maître du jeu',done:'a fini',busy:'en cours',again:'Rejouer',three:'Ce jeu demande au moins 3 joueurs.',ok:'Réussi',no:'Raté',you:'À toi de jouer',watch:'Écoute et juge',who:'Qui ?',hidden:'Mémorisé ? Écris les mots.',err:'Erreur, réessaie.'},
en:{wait:'Waiting for the others…',next:'Continue (host)',send:'Submit',round:'Round',end:'Game over!',quit:'Quit',force:'Skip waiting',start:'Start',master:'Game master',done:'done',busy:'playing',again:'Play again',three:'This game needs at least 3 players.',ok:'Success',no:'Failed',you:'Your turn',watch:'Listen and judge',who:'Who?',hidden:'Got them? Type the words.',err:'Error, try again.'},
es:{wait:'Esperando a los demás…',next:'Continuar (anfitrión)',send:'Enviar',round:'Ronda',end:'¡Fin de la partida!',quit:'Salir',force:'Seguir sin esperar',start:'Empezar',master:'Director del juego',done:'listo',busy:'jugando',again:'Jugar otra vez',three:'Este juego necesita al menos 3 jugadores.',ok:'Logrado',no:'Fallado',you:'Te toca',watch:'Escucha y juzga',who:'¿Quién?',hidden:'¿Memorizado? Escribe las palabras.',err:'Error, inténtalo otra vez.'}}
type State={round:number;game:number;q:number;phase:'intro'|'answer'|'vote'|'result'|'end';special:string;scores:Record<string,number>;out?:'win'|'lose'|'';v?:number;host?:string;gain?:Record<string,number>}
type Row={pseudo:string;answer:string|null;vote_for:string|null;round:number}
type Props={code:string;me:string;isHost:boolean;players:string[];games:number[];rounds:number;lang:'fr'|'en'|'es';onQuit:()=>void;free:boolean;zone:'Afrique'|'EuropeAsie'|'AmeriqueAutres';names:string[];hostName:string}
const VOTE:Record<'fr'|'en'|'es',Partial<Record<string,string>>>={
fr:{hidden:'Un joueur a reçu une question différente. Vote pour celui que tu soupçonnes.',best:'Vote pour la réponse que tu préfères.',who:'Vote pour la personne qui correspond le mieux.',guess:'Devine qui a écrit ce message.',judge:'Le joueur a-t-il réussi son défi ?'},
en:{hidden:'One player got a different question. Vote for your suspect.',best:'Vote for the answer you like best.',who:'Vote for the person who fits best.',guess:'Guess who wrote this message.',judge:'Did the player complete the challenge?'},
es:{hidden:'Un jugador recibió una pregunta distinta. Vota al sospechoso.',best:'Vota la respuesta que más te guste.',who:'Vota a quien mejor encaje.',guess:'Adivina quién escribió este mensaje.',judge:'¿El jugador ha superado el reto?'}}
const OUT={fr:[['🎯 Intrus démasqué !','😈 L’intrus s’est échappé !'],['✅ Réussi !','❌ Raté !']],en:[['🎯 Intruder unmasked!','😈 The intruder got away!'],['✅ Success!','❌ Failed!']],es:[['🎯 ¡Intruso descubierto!','😈 ¡El intruso escapó!'],['✅ ¡Logrado!','❌ ¡Fallado!']]}
const clean=(s:string)=>s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')

// compare la réponse aux réponses acceptées, dans les 3 langues
// publicités coupées jusqu’à nouvel ordre : remettre true pour les réactiver
const ADS:boolean=false
const typed=(g:number)=>g===3||g===4
const playPhase=(g:number)=>(KINDS[g]==='judge'&&!typed(g))||KINDS[g]==='who'||VOTE_ONLY.includes(KINDS[g])?'vote' as const:'answer' as const
function isRight(g:number,q:number,said:string){
  const bare=(v:string)=>clean(v).replace(/^(le |la |les |l['’]|the |el )/,'').replace(/[.!]+$/,'').trim()
  return (['fr','en','es'] as const).some(l=>PROMPTS[l][g][q].split('|')[1].split('/').some(x=>bare(x)===bare(said)))
}

export default function Game({code,me,isHost,players,games,rounds,lang,onQuit,free,zone,names,hostName}:Props){
  const [ad,setAd]=useState(0)
  const before=useRef<State|null>(null)
  const t=UI[lang]
  const [st,setSt]=useState<State|null>(null)
  const [rows,setRows]=useState<Row[]>([])
  const [text,setText]=useState('')
  const [hide,setHide]=useState(false)

  async function save(n:State){
    const {error}=await supabase.from('game_state').upsert({room_code:code,data:{...n,v:Date.now()}},{onConflict:'room_code'})
    if(error) alert(t.err); else setSt({...n,v:Date.now()})
  }
  function newRound(round:number,scores:Record<string,number>){
    const game=games[Math.floor((round-1)/rounds)%games.length]??0
    const len=PROMPTS.fr[game].length, q=round>1&&st?.game===game?(st.q+1)%len:Math.floor(Math.random()*len)
    const k=KINDS[game]
    const special=k==='judge'||k==='mind'||k==='phantom'||k==='faces'||SOLO.includes(k)?players[(round-1)%players.length]:k==='hidden'||k==='guess'?players[Math.floor(Math.random()*players.length)]:''
    return save({host:st?.host,round,game,q,phase:(round-1)%rounds===0?'intro':playPhase(game),special,scores})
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
      const d:State|undefined=a.data?.data
      if(d) setSt(p=>p&&(p.v??0)>(d.v??0)+1000?p:d)
      const b=await supabase.from('game_answers').select('pseudo,answer,vote_for,round').eq('room_code',code)
      if(b.data) setRows(b.data)
    }
    load(); const id=setInterval(load,2000); return ()=>clearInterval(id)
  },[code])
  useEffect(()=>{ setText(''); setHide(false); if(st?.game!==14) return; const id=setTimeout(()=>setHide(true),8000); return ()=>clearTimeout(id) },[st?.round,st?.game])

  // comptes gratuits : 60 s après chaque manche, 30 s avant de rejouer
  useEffect(()=>{ const p=before.current; before.current=st; if(!ADS||!free||!p||!st) return
    if(p.phase==='end'&&st.phase!=='end') setAd(30)
    else if(st.round>p.round) setAd(st.game!==p.game?30:15)
    else if(st.phase==='end'&&p.phase!=='end') setAd(15) },[st?.round,st?.phase])

  const [revealed,setRevealed]=useState(0)
  const auto=useRef('')
  const heard=useRef('')
  useEffect(()=>{ if(!st) return; const key=st.round+st.phase; const old=heard.current; if(old===key) return; heard.current=key
    if(st.phase==='end'){ const best=Math.max(...players.map(p=>st.scores[p]??0),0); if(best>0&&(st.scores[me]??0)===best){ play('end'); confetti(true); buzz('champion') } else { play('over'); buzz('lose') } }
    else if(st.phase==='result'){ play('roll'); const {round,out,gain,special,game}=st; const id=setTimeout(()=>{ setRevealed(round)
      if((gain?.[me]??0)>0){ play('win'); confetti(); buzz('win') }
      else { play('lose'); buzz(KINDS[game]==='hidden'&&special===me&&out==='win'?'caught':'lose') } },3000); return ()=>clearTimeout(id) }
    else if(st.phase==='intro'){ play('next'); buzz('soft') }
    else { setRevealed(0); if(old.endsWith('intro')){ play('go'); confetti(); buzz('start') } else if(old){ play('next'); buzz('tap') } if(KINDS[st.game]==='judge'&&st.special===me) buzz('turn') } },[st?.round,st?.phase])
  useEffect(()=>{ if(run&&st?.phase==='answer'&&secs>0&&secs<=5){ play('tick'); buzz('tick') } },[secs])

  // l’hôte avance automatiquement quand tout le monde a joué
  useEffect(()=>{ if(!boss||!st||(st.phase!=='answer'&&st.phase!=='vote')||players.length<2) return
    const kk=KINDS[st.game], alone=st.phase==='answer'&&(typed(st.game)||kk==='phantom'||kk==='faces')
    const need=NEW.includes(kk)?players.filter(p=>active(kk,st.phase,p,st.special,players)).length:alone?1:kk==='judge'||kk==='phantom'||kk==='faces'?players.length-1:players.length
    const count=rows.filter(r=>r.round===st.round&&(st.phase==='answer'?r.answer!=null:r.vote_for!=null)).length
    const key=st.round+st.phase
    if(count>=need&&auto.current!==key){ auto.current=key; next() } },[rows,st?.round,st?.phase])

  const boss=st?.host?st.host===me:isHost
  const chief=st?.host||hostName
  const [online,setOnline]=useState<string[]>([])
  useEffect(()=>{ const ch=supabase.channel('presence-'+code,{config:{presence:{key:me}}})
    ch.on('presence',{event:'sync'},()=>setOnline(Object.keys(ch.presenceState()))).subscribe(s=>{ if(s==='SUBSCRIBED') ch.track({}) })
    return ()=>{ supabase.removeChannel(ch) } },[code,me])
  const away=online.includes(me)&&!online.includes(chief)
  const heir=players.find(p=>p!==chief&&online.includes(p))
  useEffect(()=>{ if(!st||!away||heir!==me) return; const id=setTimeout(()=>save({...st,host:me}),30000); return ()=>clearTimeout(id) },[away,heir,st?.round,st?.phase])

  if(!st) return <div className="card">{t.wait}</div>
  const k=KINDS[st.game]
  const [a,b]=PROMPTS[lang][st.game][st.q].split('|')
  const now=rows.filter(r=>r.round===st.round)
  const mine=now.find(r=>r.pseudo===me)
  const done=st.phase==='answer'?mine?.answer!=null:mine?.vote_for!=null
  async function send(v:string){
    if(!v.trim()) return
    buzz('tap'); play('send')
    const row:any={room_code:code,pseudo:me,round:st!.round,...(st!.phase==='answer'?{answer:v}:{vote_for:v})}
    const {error}=await supabase.from('game_answers').upsert(row,{onConflict:'room_code,pseudo,round'})
    if(error) alert(t.err); else setRows([...rows.filter(r=>!(r.pseudo===me&&r.round===st!.round)),{answer:null,vote_for:null,...mine,...row}])
  }
  function next(){
    const s=st!
    if(s.phase==='intro') return save({...s,phase:playPhase(s.game)})
    if(s.phase==='result') return s.round>=rounds*games.length?save({...s,phase:'end'}):newRound(s.round+1,s.scores)
    if(s.phase==='answer'&&(k==='hidden'||k==='best'||k==='guess'||k==='judge'||k==='phantom'||k==='faces'||['court','hearts','chain'].includes(k))) return save({...s,phase:'vote'})
    const sc={...s.scores}, add=(p:string,n=1)=>{ sc[p]=(sc[p]??0)+n }
    const votes:Record<string,number>={}
    now.forEach(r=>{ if(r.vote_for) votes[r.vote_for]=(votes[r.vote_for]??0)+1 })
    const max=Math.max(0,...Object.values(votes))
    if(k==='hidden'){ const top=Object.keys(votes).filter(p=>votes[p]===max); if(top.length===1&&top[0]===s.special) now.forEach(r=>{ if(r.vote_for===s.special&&r.pseudo!==s.special) add(r.pseudo,3) }); else add(s.special,3) }
    if(k==='best') now.forEach(r=>{ if(r.vote_for&&r.vote_for!==r.pseudo) add(r.vote_for) })
    if(k==='who') Object.keys(votes).filter(p=>votes[p]===max).forEach(p=>add(p))
    if(k==='guess') now.forEach(r=>{ if(r.vote_for===s.special&&r.pseudo!==s.special) add(r.pseudo,3) })
    if(typed(s.game)){
      const right=isRight(s.game,s.q,now.find(r=>r.pseudo===s.special)?.answer??'')
      if(right) add(s.special,3)
      now.forEach(r=>{ if(r.pseudo!==s.special&&r.vote_for===(right?'ok':'no')) add(r.pseudo,3) })
    }
    else if(k==='judge'&&(votes.ok??0)>(votes.no??0)) add(s.special,3)
    if(k==='match') now.forEach(r=>{ if(now.some(o=>o.pseudo!==r.pseudo&&clean(o.answer??'')===clean(r.answer??''))) add(r.pseudo,2) })
    if(k==='quiz') now.forEach(r=>{ const said=clean(r.answer??'').split(/[\s,;]+/); add(r.pseudo,clean(b).split(' ').filter(w=>said.includes(w)).length) })
    if(k==='mind'){ const truth=now.find(r=>r.pseudo===s.special)?.answer; now.forEach(r=>{ if(r.pseudo!==s.special&&truth&&r.answer===truth){ add(r.pseudo,3); add(s.special) } }) }
    if(k==='choice') now.forEach(r=>{ const n=(v:string|null)=>now.filter(o=>o.answer===v).length; if(n(r.answer)*2>now.length) add(r.pseudo,3) })
    const truth=now.find(r=>r.pseudo===s.special)?.answer??''
    if(k==='phantom') now.forEach(r=>{ if(r.pseudo===s.special||r.vote_for==null) return
      const word=clean(truth.split(/\s+/)[Number(r.vote_for)]??'')
      if((['fr','en','es'] as const).some(l=>word.includes(clean(PROMPTS[l][s.game][s.q].split('|')[1])))) add(r.pseudo,3); else add(s.special,2) })
    if(k==='faces') now.forEach(r=>{ if(r.pseudo===s.special||r.vote_for==null) return; if(r.vote_for==='2') add(r.pseudo,3); else add(s.special,2) })
    if(NEW.includes(k)) points(k,s.q,s.special,now,add,players)
    // bonus des jeux à abonnement (lots B et C)
    const voters=now.filter(r=>r.vote_for!=null&&r.pseudo!==s.special), said=now.filter(r=>r.answer!=null)
    const everyone=(list:Row[],test:(r:Row)=>boolean)=>list.length>1&&list.every(test)
    if(k==='never'){ const yes=said.filter(r=>r.answer![0]==='y').length, gap=(r:Row)=>Math.abs(Number(r.answer!.slice(1))-yes), best=Math.min(...said.map(gap)); if(best>0) said.filter(r=>gap(r)===best).forEach(r=>add(r.pseudo)) }
    if(k==='guess') voters.forEach(r=>{ if(r.vote_for!==s.special) add(s.special) })
    if(k==='match'&&everyone(said,r=>clean(r.answer!)===clean(said[0].answer!))) said.forEach(r=>add(r.pseudo,3))
    if(k==='chain') said.forEach(r=>add(r.pseudo))
    if(k==='quiz') said.forEach(r=>{ const w=clean(r.answer!).split(/[\s,;]+/); if(clean(b).split(' ').every(x=>w.includes(x))) add(r.pseudo,3) })
    if(k==='phantom'&&voters.length>1&&(sc[s.special]??0)-(s.scores[s.special]??0)===voters.length*2) add(s.special,3)
    if(k==='faces'&&everyone(voters,r=>r.vote_for!=='2')) add(s.special,3)
    if(k==='coop'&&said.length>1&&said.every(r=>(sc[r.pseudo]??0)-(s.scores[r.pseudo]??0)===4)) said.forEach(r=>add(r.pseudo,2))
    if(k==='mind'&&everyone(now.filter(r=>r.pseudo!==s.special),r=>r.answer===truth)) add(s.special,3)
    let out:State['out']=''
    if(k==='hidden'){ const top=Object.keys(votes).filter(p=>votes[p]===max); out=top.length===1&&top[0]===s.special?'win':'lose' }
    if(k==='judge') out=(typed(s.game)?isRight(s.game,s.q,now.find(r=>r.pseudo===s.special)?.answer??''):(votes.ok??0)>(votes.no??0))?'win':'lose'
    const gain=Object.fromEntries(players.map(p=>[p,(sc[p]??0)-(s.scores[p]??0)]))
    return save({...s,phase:'result',scores:sc,out,gain})
  }
  const btn=(value:string,label:string)=><button key={value} className="btn btn-secondary" style={{width:'100%',marginTop:8}} onClick={()=>send(value)}>{label}</button>
  const prompt=k==='hidden'?(me===st.special?b:a):k==='judge'?(typed(st.game)&&st.phase==='vote'?'❓ ❓ ❓':me!==st.special?t.watch:st.game===3&&(!run||secs===0)?'❓':a):k==='choice'?`${a} / ${b} ?`:k==='mind'?`${st.special} : ${a} / ${b} ?`:k==='quiz'?(st.game===14&&hide?t.hidden:a):a
  const ranking=players.map(p=>[p,st.scores[p]??0] as const).sort((x,y)=>y[1]-x[1])

  if(ad) return <Ad secs={ad} lang={lang} zone={zone} onDone={()=>setAd(0)} />

  // règles affichées avant le début de chaque jeu
  if(st.phase==='intro') return <div className="card fadeUp" style={{textAlign:'center'}}><p>🎮 {Math.floor((st.round-1)/rounds)+1} / {games.length}</p><h2 style={{margin:'12px 0'}}>{names[st.game]}</h2><p style={{fontSize:17,lineHeight:'26px'}}>📜 {RULES[lang][st.game]||HOWTO[lang][st.game]}</p>{boss?<button className="btn btn-primary" style={{marginTop:20,width:'100%'}} onClick={next}>▶ {t.start}</button>:<p style={{marginTop:20}}>{t.wait}</p>}</div>
  const own=NEW.includes(k)||k==='phantom'||k==='faces'||k==='mind'
  const alone=st.phase==='answer'&&(typed(st.game)||k==='phantom'||k==='faces')
  const inPlay=(p:string)=>NEW.includes(k)?active(k,st.phase,p,st.special,players):alone?p===st.special:k==='judge'||k==='phantom'||k==='faces'?p!==st.special:true
  const shown=revealed===st.round
  return <div className="card fadeUp" style={{textAlign:'center'}}>
    <p>🎮 {Math.floor((st.round-1)/rounds)+1} / {games.length} · {t.round} {(st.round-1)%rounds+1} / {rounds}</p>
    {st.phase!=='end'&&<><h3>{names[st.game]}</h3></>}
    {st.phase==='end'&&<><h2>{t.end}</h2><h2 style={{marginTop:8}}>🏆 {ranking.filter(r=>r[1]===ranking[0]?.[1]).map(r=>r[0]).join(', ')}</h2></>}
    {st.phase==='answer'&&![2,5,8,9,10,13,16,17].includes(st.game)&&<p className="mono-code">⏱️ {secs}</p>}
    {st.game===3&&st.phase==='answer'&&!run&&me===st.special&&<button className="btn btn-primary" onClick={()=>setRun(true)}>▶ 5s</button>}
    {own&&(st.phase==='answer'||st.phase==='vote'||(st.phase==='result'&&shown))&&!NEW.includes(k)&&<Special key={st.round} kind={k as 'phantom'|'faces'|'mind'} lang={lang} phase={st.phase} round={st.round} me={me} special={st.special} parts={PROMPTS[lang][st.game][st.q].split('|')} rows={now} send={send} />}
    {NEW.includes(k)&&(st.phase==='answer'||st.phase==='vote'||(st.phase==='result'&&shown))&&<Party key={st.round+st.phase} kind={k} lang={lang} phase={st.phase} q={st.q} game={st.game} me={me} special={st.special} players={players} rows={now} send={send} />}
    {!own&&(st.phase==='answer'||st.phase==='vote')&&<>
      <h2 style={{margin:'12px 0'}}>{prompt}</h2>
      {k==='hidden'&&players.length<3&&<p>{t.three}</p>}
      {k==='judge'&&<p>{st.special}{me===st.special?' · '+t.you:''}</p>}
      {k==='guess'&&st.phase==='vote'&&<p>« {now.find(r=>r.pseudo===st.special)?.answer} » · {t.who}</p>}
      {st.phase==='vote'&&<p style={{marginBottom:8}}><b>🗳️ {VOTE[lang][k]}</b></p>}
      {k==='hidden'&&st.phase==='vote'&&now.map(r=><p key={r.pseudo}><b>{r.pseudo}</b> : {r.answer}</p>)}
      {typed(st.game)&&st.phase==='vote'&&<h3>✍️ {now.find(r=>r.pseudo===st.special)?.answer}</h3>}
      {done?<p>{t.wait} ({now.filter(r=>st.phase==='answer'?r.answer!=null:r.vote_for!=null).length}/{typed(st.game)&&st.phase==='answer'?1:k==='judge'?players.length-1:players.length})</p>
      :st.phase==='answer'&&typed(st.game)&&(me!==st.special||(st.game===3&&secs>0))?null
      :st.phase==='answer'?(k==='choice'?<>{btn('A',a)}{btn('B',b)}</>:<><input className="input" value={text} onChange={e=>setText(e.target.value)} /><button className="btn btn-primary" style={{marginTop:8}} onClick={()=>send(text)}>{t.send}</button></>)
      :k==='judge'?(me!==st.special&&<>{btn('ok','✅ '+t.ok)}{btn('no','❌ '+t.no)}</>)
      :k==='best'?now.filter(r=>r.pseudo!==me&&r.answer).map(r=>btn(r.pseudo,r.answer!))
      :players.filter(p=>p!==me).map(p=>btn(p,p))}
    </>}
    {!boss&&(st.phase==='answer'||st.phase==='vote')&&<div style={{display:'flex',flexWrap:'wrap',gap:8,justifyContent:'center',margin:'12px 0'}}>{players.filter(inPlay).map(p=><span key={p} className="badge">{now.some(r=>r.pseudo===p&&(st.phase==='answer'?r.answer!=null:r.vote_for!=null))?'✅':'⏳'} {p}</span>)}</div>}
    {boss&&(st.phase==='answer'||st.phase==='vote')&&(()=>{ const list=players.filter(inPlay), ok=(p:string)=>now.some(r=>r.pseudo===p&&(st.phase==='answer'?r.answer!=null:r.vote_for!=null)), n=list.filter(ok).length
      return <div className="card" style={{textAlign:'left',margin:'12px 0'}}><h3>👑 {t.master} · {n}/{list.length}</h3><div className="progress" style={{margin:'10px 0'}}><div style={{width:`${list.length?n/list.length*100:0}%`}} /></div>{list.map(p=><p key={p} style={{display:'flex',justifyContent:'space-between',gap:8}}><b>{p} · {st.scores[p]??0} pts</b><span>{ok(p)?'✅ '+t.done:'⏳ '+t.busy}</span></p>)}</div> })()}
    {st.phase==='result'&&!shown&&<h2 style={{margin:'24px 0'}}>🥁 …</h2>}
    {st.phase==='result'&&shown&&st.out&&<h2 className="fadeUp" style={{margin:'12px 0',color:st.out==='win'?'var(--success)':'var(--error)'}}>{OUT[lang][k==='hidden'?0:1][st.out==='win'?0:1]}</h2>}
    {!own&&st.phase==='result'&&shown&&<>{(k==='hidden'||k==='guess')&&<h2>🎯 {st.special}</h2>}{k==='quiz'&&<h2>✅ {b}</h2>}{now.filter(r=>r.answer).map(r=><p key={r.pseudo}><b>{r.pseudo}</b> : {k==='choice'?(r.answer==='A'?a:b):r.answer}</p>)}</>}
    {st.phase==='result'&&shown&&typed(st.game)&&<><h3 style={{marginTop:12}}>❓ {a}</h3><h2>{isRight(st.game,st.q,now.find(r=>r.pseudo===st.special)?.answer??'')?'✅':'❌'} {b.split('/')[0]}</h2></>}
    {st.phase==='end'&&<div style={{display:'flex',alignItems:'flex-end',justifyContent:'center',gap:8,margin:'16px 0'}}>{[1,0,2].map(i=>ranking[i]&&<div key={i} className="fadeUp" style={{flex:1,maxWidth:110,animationDelay:`${(2-i)*.6}s`}}><p style={{overflowWrap:'anywhere'}}><b>{ranking[i][0]}</b><br/>{ranking[i][1]} pts</p><div style={{height:[120,85,60][i],borderRadius:'16px 16px 0 0',background:'var(--primary)',fontSize:32,display:'flex',alignItems:'center',justifyContent:'center'}}>{['🥇','🥈','🥉'][i]}</div></div>)}</div>}
    {((st.phase==='result'&&shown)||st.phase==='end')&&ranking.map(([p,n])=><p key={p}>{p} : {n}{st.phase==='result'&&<b style={{color:(st.gain?.[p]??0)>0?'var(--success)':'var(--error)'}}> (+{st.gain?.[p]??0})</b>}</p>)}
    {boss&&st.phase!=='end'&&<button className="btn btn-primary" style={{marginTop:16}} onClick={next}>{st.phase==='answer'||st.phase==='vote'?t.force:t.next}</button>}
    {boss&&st.phase==='end'&&<button className="btn btn-primary" style={{marginTop:16}} onClick={replay}>🔁 {t.again}</button>}
    <button className="btn btn-ghost" style={{marginTop:8}} onClick={onQuit}>{t.quit}</button>
  </div>
}
