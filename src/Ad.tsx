import { useEffect, useState } from 'react'
type Zone='Afrique'|'EuropeAsie'|'AmeriqueAutres'
const PRICE:Record<Zone,[string,string][]>={Afrique:[['1500 F','1000 F'],['12000 F','10000 F']],EuropeAsie:[['4 €','3 €'],['50 €','35 €']],AmeriqueAutres:[['5 $','4 $'],['55 $','45 $']]}
const TXT={fr:{ad:'Publicité',names:['Soirée','Annuel'],hook:['Passe à la vitesse supérieure','Débloque absolument tout'],perks:[['15 jeux','Sans publicité','Manches personnalisables'],['20 jeux','Tout débloqué','Support prioritaire']],host:'Hôte',player:'Joueur',more:'Disponible dans Packs'},
en:{ad:'Advertisement',names:['Party','Annual'],hook:['Take your night further','Unlock absolutely everything'],perks:[['15 games','No ads','Custom rounds'],['20 games','Everything unlocked','Priority support']],host:'Host',player:'Player',more:'Available in Packs'},
es:{ad:'Publicidad',names:['Fiesta','Anual'],hook:['Lleva tu noche más lejos','Desbloquéalo todo'],perks:[['15 juegos','Sin publicidad','Rondas a tu gusto'],['20 juegos','Todo desbloqueado','Soporte prioritario']],host:'Anfitrión',player:'Jugador',more:'Disponible en Packs'}}
const IMG='06-tribunal,07-ne-ris-pas,08-acteur,09-susceptible,10-sans-filtre,11-avoue,12-qui-a-ecrit,13-connexion,14-histoire,15-memoire,16-fantome,17-double-visage,18-vote-fatal,19-coffre,20-detective'.split(',')
const BG=['linear-gradient(160deg,#1D4ED8,#0B1120 75%)','linear-gradient(160deg,#7C3AED,#0B1120 75%)']

export default function Ad({secs,lang,zone,onDone}:{secs:number;lang:'fr'|'en'|'es';zone:Zone;onDone:()=>void}){
  const [left,setLeft]=useState(secs)
  useEffect(()=>{ if(left<=0){ onDone(); return } const id=setTimeout(()=>setLeft(left-1),1000); return ()=>clearTimeout(id) },[left])
  const [start]=useState(()=>Math.floor(Math.random()*IMG.length))
  const img=(start+Math.floor((secs-left)/3))%IMG.length
  const t=TXT[lang], i=Math.floor((secs-left)/7)%2
  return <div role="dialog" aria-modal="true" style={{position:'fixed',inset:0,zIndex:50,overflowY:'auto',background:BG[i],color:'#fff',padding:20}}>
    <div style={{maxWidth:420,margin:'0 auto'}}>
      <div style={{height:4,borderRadius:4,background:'rgba(255,255,255,.2)'}}><div style={{height:4,borderRadius:4,background:'#fff',width:`${(secs-left)/secs*100}%`,transition:'width 1s linear'}} /></div>
      <p style={{margin:'8px 0 16px',opacity:.7,fontSize:12}}>{t.ad} · {left}s</p>
      <div key={i} className="fadeUp">
        <img key={img} className="fadeUp" src={`/games/${IMG[img]}-${img%2?'jour':'nuit'}.jpg`} onError={e=>{ e.currentTarget.style.visibility='hidden' }} alt="" style={{width:'100%',height:200,objectFit:'cover',borderRadius:28}} />
        <p style={{marginTop:16,color:'#FDBA74',fontWeight:700}}>PartyRoom {t.names[i]}</p>
        <h2 style={{margin:'4px 0 12px'}}>{t.hook[i]}</h2>
        {t.perks[i].map(p=><p key={p} style={{fontSize:17,lineHeight:'30px'}}>✓ {p}</p>)}
        <div style={{display:'flex',gap:10,marginTop:16}}>{[t.host,t.player].map((r,n)=><div key={r} style={{flex:1,padding:14,borderRadius:20,border:'1px solid rgba(255,255,255,.4)',textAlign:'center'}}>{r}<h3>{PRICE[zone][i][n]}</h3></div>)}</div>
        <p style={{marginTop:12,textAlign:'center',opacity:.8}}>{t.more}</p>
      </div>
    </div>
  </div>
}
