import { useEffect, useState } from 'react'
type Zone='Afrique'|'EuropeAsie'|'AmeriqueAutres'
// prix hôte puis joueur : [Soirée, Annuel]
const PRICE:Record<Zone,[string,string][]>={Afrique:[['1500 F','1000 F'],['12000 F','10000 F']],EuropeAsie:[['4 €','3 €'],['50 €','35 €']],AmeriqueAutres:[['5 $','4 $'],['55 $','45 $']]}
const TXT={fr:{ad:'Publicité',names:['Pack Soirée','Pack Annuel'],lines:['15 jeux · sans publicité','20 jeux · tout débloqué'],host:'Hôte',player:'Joueur',more:'Découvre les offres dans le menu Packs.'},
en:{ad:'Advertisement',names:['Party Pack','Annual Pack'],lines:['15 games · no ads','All 20 games unlocked'],host:'Host',player:'Player',more:'See the offers in the Packs menu.'},
es:{ad:'Publicidad',names:['Pack Fiesta','Pack Anual'],lines:['15 juegos · sin publicidad','Los 20 juegos desbloqueados'],host:'Anfitrión',player:'Jugador',more:'Mira las ofertas en el menú Packs.'}}
const IMG=['/games/06-tribunal-jour.jpg','/games/16-fantome-jour.jpg']

export default function Ad({secs,lang,zone,onDone}:{secs:number;lang:'fr'|'en'|'es';zone:Zone;onDone:()=>void}){
  const [left,setLeft]=useState(secs)
  useEffect(()=>{ if(left<=0){ onDone(); return } const id=setTimeout(()=>setLeft(left-1),1000); return ()=>clearTimeout(id) },[left])
  const t=TXT[lang], i=Math.floor((secs-left)/5)%2
  return <div role="dialog" aria-modal="true" style={{position:'fixed',inset:0,zIndex:50,overflowY:'auto',background:'var(--background)',padding:20,textAlign:'center'}}>
    <p>{t.ad} · {left}s</p>
    <div key={i} className="card fadeUp" style={{maxWidth:420,margin:'16px auto'}}>
      <img className="game-img" src={IMG[i]} alt="" />
      <h2>{t.names[i]}</h2><p style={{margin:'8px 0'}}>{t.lines[i]}</p>
      <h3>{t.host} : {PRICE[zone][i][0]}</h3><h3>{t.player} : {PRICE[zone][i][1]}</h3>
    </div>
    <p>{t.more}</p>
  </div>
}
