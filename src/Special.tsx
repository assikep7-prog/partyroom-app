import { useState } from 'react'
const T={fr:{secret:'Mot secret à cacher',must:'Ta phrase doit contenir le mot secret.',find:'Quel mot était la mission ?',writing:'écrit…',truth:'Vérité',lie:'Mensonge',findLie:'Où est le mensonge ?',you:'Choisis ta réponse',guess:'Qu’a-t-il choisi ?',send:'Valider',sent:'Envoyé ✅'},
en:{secret:'Secret word to hide',must:'Your sentence must contain the secret word.',find:'Which word was the mission?',writing:'is writing…',truth:'Truth',lie:'Lie',findLie:'Which one is the lie?',you:'Pick your answer',guess:'What did they pick?',send:'Submit',sent:'Sent ✅'},
es:{secret:'Palabra secreta a esconder',must:'Tu frase debe contener la palabra secreta.',find:'¿Qué palabra era la misión?',writing:'está escribiendo…',truth:'Verdad',lie:'Mentira',findLie:'¿Cuál es la mentira?',you:'Elige tu respuesta',guess:'¿Qué eligió?',send:'Enviar',sent:'Enviado ✅'}}
type Props={kind:'phantom'|'faces'|'mind';lang:'fr'|'en'|'es';phase:string;round:number;me:string;special:string;parts:string[];rows:{pseudo:string;answer:string|null;vote_for:string|null}[];send:(v:string)=>void}

export default function Special({kind,lang,phase,round,me,special,parts,rows,send}:Props){
  const t=T[lang], mine=me===special, my=rows.find(r=>r.pseudo===me)
  const answer=rows.find(r=>r.pseudo===special)?.answer??''
  const [v,setV]=useState(['','',''])
  const set=(i:number,x:string)=>setV(v.map((y,n)=>n===i?x:y))
  const btn=(key:number,label:string,value:string)=><button key={key} className="btn btn-secondary" style={{width:'100%',marginTop:8}} onClick={()=>send(value)}>{label}</button>
  const result=phase==='result'
  const sent=<p style={{marginTop:12}}>{t.sent}</p>

  if(kind==='mind'){
    const options=parts.slice(1), letter=(i:number)=>'ABCD'[i]
    return <><h2>{special} 🧠</h2><p style={{fontSize:18,margin:'8px 0'}}>{parts[0]}</p>
      {result?options.map((o,i)=><p key={o}>{answer===letter(i)?'✅ ':''}<b>{o}</b> {rows.filter(r=>r.pseudo!==special&&r.answer===letter(i)).map(r=>r.pseudo).join(', ')}</p>)
      :my?.answer?sent:<><p>{mine?t.you:t.guess}</p>{options.map((o,i)=>btn(i,o,letter(i)))}</>}</>
  }
  if(kind==='phantom'){
    const words=answer.split(/\s+/)
    if(result) return <><h2>👻 {special}</h2><p>{answer}</p><h3>🔑 {parts[1]}</h3>{rows.filter(r=>r.pseudo!==special&&r.vote_for!=null).map(r=><p key={r.pseudo}>{r.pseudo} → {words[Number(r.vote_for)]}</p>)}</>
    if(phase==='answer') return mine?<><p>{parts[0]}</p><h2>🔑 {parts[1]}</h2><p>{t.secret}</p>{my?.answer?sent:<><input className="input" value={v[0]} onChange={e=>set(0,e.target.value)} /><button className="btn btn-primary" style={{marginTop:8}} onClick={()=>v[0].toLowerCase().includes(parts[1].toLowerCase())?send(v[0].trim()):alert(t.must)}>{t.send}</button></>}</>:<h3>👻 {special} {t.writing}</h3>
    return <><h3>{mine?'👻':t.find}</h3><div style={{display:'flex',flexWrap:'wrap',gap:8,justifyContent:'center',marginTop:12}}>{words.map((w,i)=>mine||my?.vote_for!=null?<span key={i} className={'badge'+(my?.vote_for===String(i)?' badge-active':'')}>{w}</span>:<button key={i} className="badge" style={{fontSize:16}} onClick={()=>send(String(i))}>{w}</button>)}</div></>
  }
  const list=answer.split('§'), order=[0,1,2].map(i=>(i+round)%3)
  if(result) return <><h2>🎭 {special}</h2>{order.map(i=><p key={i}>{i===2?'🤥 ':'✅ '}{list[i]} {rows.filter(r=>r.pseudo!==special&&r.vote_for===String(i)).map(r=>'· '+r.pseudo).join(' ')}</p>)}</>
  if(phase==='answer') return mine?(my?.answer?sent:<><p>🎭 {parts[0]}</p>{[0,1,2].map(i=><input key={i} className="input" style={{marginTop:8}} placeholder={i<2?t.truth+' '+(i+1):t.lie} value={v[i]} onChange={e=>set(i,e.target.value.replace(/§/g,''))} />)}<button className="btn btn-primary" style={{marginTop:8}} onClick={()=>{ if(v.every(x=>x.trim())) send(v.join('§')) }}>{t.send}</button></>):<h3>🎭 {special} {t.writing} ({parts[0]})</h3>
  return <><h3>{t.findLie}</h3>{mine||my?.vote_for!=null?order.map(i=><p key={i}>{list[i]}</p>):order.map(i=>btn(i,list[i],String(i)))}</>
}
