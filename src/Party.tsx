import { useState } from 'react'
import { KINDS, PROMPTS, RULES } from './gamesData'
import type { Kind } from './gamesData'
type L='fr'|'en'|'es'
type Row={pseudo:string;answer:string|null;vote_for:string|null}
export const NEW:string[]=['court','laugh','mime','herd','hearts','never','chain','betray','coop']
;([[5,'court'],[6,'laugh'],[7,'mime'],[8,'herd'],[9,'hearts'],[10,'never'],[13,'chain'],[17,'betray'],[18,'coop']] as [number,Kind][]).forEach(([i,k])=>{ KINDS[i]=k })
export const VOTE_ONLY:string[]=['laugh','mime','herd']
export const SOLO=['court','laugh','mime','hearts']
export function active(k:string,phase:string,p:string,special:string){
  if(phase==='answer') return k==='court'||k==='hearts'?p===special:true
  return SOLO.includes(k)?p!==special:true
}
const bare=(s:string)=>s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(le |la |les |l['’]|un |une |the |a |an |el |un |una )/,'')
const solved=(q:number,a:string)=>(['fr','en','es'] as const).some(l=>bare(PROMPTS[l][18][q].split('|')[1])===bare(a))

export function points(k:string,q:number,special:string,rows:Row[],add:(p:string,n:number)=>void){
  const votes=rows.filter(r=>r.vote_for!=null), count=(v:string)=>votes.filter(r=>r.vote_for===v).length
  if(k==='court'){ if(count('i')>=count('g')) add(special,3); else votes.filter(r=>r.vote_for==='g').forEach(r=>add(r.pseudo,1)) }
  if(k==='laugh') votes.forEach(r=>r.vote_for==='r'?add(special,2):add(r.pseudo,2))
  if(k==='mime') votes.forEach(r=>{ if(r.vote_for===String(q)){ add(r.pseudo,3); add(special,2) } })
  if(k==='herd'){ const max=Math.max(0,...votes.map(r=>count(r.vote_for!))); if(max>1) votes.forEach(r=>{ if(count(r.vote_for!)===max) add(r.pseudo,2) }) }
  if(k==='hearts') votes.forEach(r=>add(special,Number(r.vote_for)))
  if(k==='never'){ const yes=rows.filter(r=>r.answer?.startsWith('y')).length; rows.forEach(r=>{ if(Number(r.answer?.slice(1))===yes) add(r.pseudo,3) }) }
  if(k==='chain') votes.forEach(r=>add(r.vote_for!,3))
  if(k==='betray'){ const bad=rows.filter(r=>r.answer==='t'); rows.forEach(r=>add(r.pseudo,bad.length===0?2:bad.length===1?(r.answer==='t'?5:0):(r.answer==='t'?0:1))) }
  if(k==='coop'){ const good=rows.filter(r=>solved(q,r.answer??'')); if(good.length*2>rows.length) rows.forEach(r=>add(r.pseudo,good.includes(r)?4:2)) }
}

const R:Record<L,Record<number,string>>={
fr:{5:'⚖️ L’accusé écrit sa défense, le jury tranche. Acquitté : +3 à l’accusé. Condamné : +1 à chaque juré sévère.',6:'😂 Un joueur doit faire rire. Chacun avoue : « J’ai ri » (+2 au comique) ou « J’ai tenu » (+2 pour toi).',7:'🎬 L’acteur mime sans parler. Devinez la scène parmi 4. Trouvé : +3, et +2 à l’acteur.',8:'🐑 Votez pour le joueur que le groupe va désigner. Dans la majorité : +2. Penser seul ne rapporte rien.',9:'❤️ Un joueur répond sincèrement. Les autres donnent 1 à 3 cœurs : ce sont ses points.',10:'🙋 Dis en secret si tu l’as déjà fait, puis parie combien l’avoueront. Pari exact : +3.',11:'🕵️ Chacun écrit en secret. Un message est tiré : devinez son auteur. Trouvé : +3.',12:'🧲 Sans vous parler, écrivez le même mot que les autres. Chaque joueur connecté : +2.',13:'📖 À tour de rôle, ajoute une phrase en ne voyant que la précédente. Puis votez la meilleure : +3.',14:'🧠 Les mots disparaissent après 8 secondes. Chaque mot retenu : +1.',17:'🗡️ Coopérer ou trahir ? Tous loyaux : +2. Un seul traître : +5 pour lui. Plusieurs : les traîtres ont 0.',18:'🔐 Équipe unie : si la majorité résout l’énigme, le coffre s’ouvre. Bonne réponse +4, les autres +2.'},
en:{5:'⚖️ The accused writes a defence, the jury decides. Cleared: +3 to the accused. Guilty: +1 to each strict juror.',6:'😂 One player must be funny. Each admits: “I laughed” (+2 to the comic) or “I held” (+2 to you).',7:'🎬 The actor mimes without speaking. Pick the scene out of 4. Right: +3, and +2 to the actor.',8:'🐑 Vote for who the group will pick. In the majority: +2. Standing alone scores nothing.',9:'❤️ One player answers honestly. Others give 1 to 3 hearts: those are the points.',10:'🙋 Secretly say if you have done it, then bet how many will admit it. Exact bet: +3.',11:'🕵️ Everyone writes secretly. One message is drawn: guess the author. Right: +3.',12:'🧲 Without talking, write the same word as the others. Each connected player: +2.',13:'📖 Take turns adding a sentence, seeing only the last one. Then vote the best: +3.',14:'🧠 The words vanish after 8 seconds. Each word remembered: +1.',17:'🗡️ Cooperate or betray? All loyal: +2. A single traitor: +5 for them. Several: traitors get 0.',18:'🔐 Team play: if most solve the riddle, the chest opens. Right answer +4, others +2.'},
es:{5:'⚖️ El acusado escribe su defensa y el jurado decide. Absuelto: +3. Culpable: +1 a cada jurado severo.',6:'😂 Un jugador debe hacer reír. Cada uno confiesa: «Me reí» (+2 al cómico) o «Aguanté» (+2 para ti).',7:'🎬 El actor hace mímica. Elige la escena entre 4. Acierto: +3, y +2 al actor.',8:'🐑 Vota a quien elegirá el grupo. En la mayoría: +2. Quien va solo no puntúa.',9:'❤️ Un jugador responde con sinceridad. Los demás dan de 1 a 3 corazones: son sus puntos.',10:'🙋 Di en secreto si lo has hecho y apuesta cuántos lo admitirán. Apuesta exacta: +3.',11:'🕵️ Todos escriben en secreto. Se saca un mensaje: adivina el autor. Acierto: +3.',12:'🧲 Sin hablar, escribid la misma palabra. Cada jugador conectado: +2.',13:'📖 Por turnos, añade una frase viendo solo la anterior. Luego votad la mejor: +3.',14:'🧠 Las palabras desaparecen a los 8 segundos. Cada palabra recordada: +1.',17:'🗡️ ¿Cooperar o traicionar? Todos leales: +2. Un solo traidor: +5 para él. Varios: los traidores, 0.',18:'🔐 En equipo: si la mayoría resuelve el acertijo, se abre el cofre. Acierto +4, los demás +2.'}}
;(['fr','en','es'] as const).forEach(l=>Object.entries(R[l]).forEach(([i,r])=>{ RULES[l][Number(i)]=r }))
const NEVER={fr:'chanté seul en pensant que personne n’écoutait;fait semblant de dormir pour éviter quelqu’un;envoyé un message à la mauvaise personne;ri à une blague sans la comprendre;offert un cadeau déjà reçu;pleuré devant une publicité',en:'sung alone thinking nobody could hear;pretended to sleep to avoid someone;sent a message to the wrong person;laughed at a joke you did not get;re-gifted a present;cried at an advert',es:'cantado solo creyendo que nadie oía;fingido dormir para evitar a alguien;enviado un mensaje a la persona equivocada;reído un chiste sin entenderlo;regalado un regalo recibido;llorado con un anuncio'}
;(['fr','en','es'] as const).forEach(l=>{ PROMPTS[l][10]=NEVER[l].split(';') })

const T={fr:{g:'⚖️ Coupable',i:'🕊️ Innocent',r:'😂 J’ai ri',h:'😐 J’ai tenu',did:'Déjà fait',not:'Jamais',bet:'Combien l’avoueront ?',have:'As-tu déjà…',keep:'🤝 Coopérer',t:'🗡️ Trahir',send:'Valider',wait:'En attente…',open:'Le coffre s’ouvre !',shut:'Le coffre reste fermé.',turn:'À toi !',prev:'Phrase précédente',scene:'Quelle scène ?',defend:'Ta défense'},
en:{g:'⚖️ Guilty',i:'🕊️ Innocent',r:'😂 I laughed',h:'😐 I held',did:'Done it',not:'Never',bet:'How many will admit it?',have:'Have you ever…',keep:'🤝 Cooperate',t:'🗡️ Betray',send:'Submit',wait:'Waiting…',open:'The chest opens!',shut:'The chest stays shut.',turn:'Your turn!',prev:'Previous sentence',scene:'Which scene?',defend:'Your defence'},
es:{g:'⚖️ Culpable',i:'🕊️ Inocente',r:'😂 Me reí',h:'😐 Aguanté',did:'Ya lo hice',not:'Nunca',bet:'¿Cuántos lo admitirán?',have:'¿Alguna vez has…',keep:'🤝 Cooperar',t:'🗡️ Traicionar',send:'Enviar',wait:'Esperando…',open:'¡Se abre el cofre!',shut:'El cofre sigue cerrado.',turn:'¡Te toca!',prev:'Frase anterior',scene:'¿Qué escena?',defend:'Tu defensa'}}

type Props={kind:string;lang:L;phase:string;q:number;game:number;me:string;special:string;players:string[];rows:Row[];send:(v:string)=>void}
export default function Party({kind,lang,phase,q,game,me,special,players,rows,send}:Props){
  const t=T[lang], my=rows.find(r=>r.pseudo===me), list=PROMPTS[lang][game], prompt=list[q].split('|')[0], mine=me===special
  const [text,setText]=useState(''), [did,setDid]=useState('')
  const btn=(value:string,label:string)=><button key={value} className="btn btn-secondary" style={{width:'100%',marginTop:8}} onClick={()=>send(value)}>{label}</button>
  const write=(label:string)=><><input className="input" placeholder={label} value={text} onChange={e=>setText(e.target.value)} /><button className="btn btn-primary" style={{marginTop:8}} onClick={()=>send(text.trim())}>{t.send}</button></>
  const title=<h2 style={{marginBottom:12}}>{prompt}</h2>
  const defence=rows.find(r=>r.pseudo===special)?.answer
  if(phase==='result') return <>{kind!=='betray'&&title}{kind==='coop'&&<h3>{rows.filter(r=>solved(q,r.answer??'')).length*2>rows.length?'🔓 '+t.open:'🔒 '+t.shut} ({list[q].split('|')[1]})</h3>}
    {rows.filter(r=>r.answer).map(r=><p key={r.pseudo}><b>{r.pseudo}</b> : {kind==='never'?(r.answer![0]==='y'?t.did:t.not)+' · '+r.answer!.slice(1):kind==='betray'?(r.answer==='t'?t.t:t.keep):r.answer}</p>)}
    {(kind==='court'||kind==='laugh')&&rows.filter(r=>r.vote_for).map(r=><p key={r.pseudo}>{r.pseudo} : {t[r.vote_for as 'g'|'i'|'r'|'h']}</p>)}</>
  if(phase==='answer'){
    if(my?.answer) return <p>{t.wait}</p>
    if(kind==='never') return <><p>{t.have}</p>{title}{!did?<>{['y','n'].map((v,n)=><button key={v} className="btn btn-secondary" style={{width:'100%',marginTop:8}} onClick={()=>setDid(v)}>{n?t.not:t.did}</button>)}</>:<><p>{t.bet}</p><div style={{display:'flex',flexWrap:'wrap',gap:8,justifyContent:'center'}}>{[0,...players.map((_,i)=>i+1)].map(n=><button key={n} className="badge" style={{fontSize:18}} onClick={()=>send(did+n)}>{n}</button>)}</div></>}</>
    if(kind==='betray') return <>{btn('k',t.keep)}{btn('t',t.t)}</>
    if(kind==='coop') return <>{title}{write('…')}</>
    if(kind==='chain'){ const next=players.find(p=>!rows.some(r=>r.pseudo===p&&r.answer)), written=players.filter(p=>rows.some(r=>r.pseudo===p&&r.answer)), last=rows.find(r=>r.pseudo===written[written.length-1])?.answer
      return next===me?<><h3>{t.turn}</h3><p>{t.prev} : {last??prompt}</p>{write('…')}</>:<p>📖 {next}…</p> }
    return mine?<>{title}{write(kind==='court'?t.defend:'…')}</>:<>{title}<p>{special}…</p></>
  }
  if(mine&&SOLO.includes(kind)) return <>{title}<p>{t.wait}</p></>
  if(my?.vote_for) return <p>{t.wait}</p>
  if(kind==='court') return <>{title}<h3>« {defence} »</h3>{btn('g',t.g)}{btn('i',t.i)}</>
  if(kind==='laugh') return <><h3>{special} : {prompt}</h3>{btn('r',t.r)}{btn('h',t.h)}</>
  if(kind==='mime') return <><h3>{t.scene}</h3>{[0,1,2,3].map(n=>(q+n)%list.length).sort((a,b)=>a-b).map(i=>btn(String(i),list[i]))}</>
  if(kind==='herd') return <>{title}{players.map(p=>btn(p,p))}</>
  if(kind==='hearts') return <>{title}<h3>« {defence} »</h3>{['1','2','3'].map(n=>btn(n,'❤️'.repeat(Number(n))))}</>
  return <>{rows.filter(r=>r.pseudo!==me&&r.answer).map(r=>btn(r.pseudo,r.answer!))}</>
}
