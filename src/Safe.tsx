import { Component } from 'react'
import type { ReactNode } from 'react'

// évite la traduction automatique du navigateur, qui peut casser la page
document.documentElement.translate=false

function isHost(){ try{ return !!JSON.parse(sessionStorage.getItem('partyroom-room')??'{}').isHost }catch{ return false } }

export default class Safe extends Component<{children:ReactNode},{error:string}>{
  state={error:''}
  static getDerivedStateFromError(e:unknown){ return {error:String(e)} }
  // invité : reprise automatique (une fois par 30 s pour éviter une boucle)
  componentDidCatch(){ if(!isHost()&&Date.now()-Number(sessionStorage.getItem('partyroom-retry')??0)>30000){ sessionStorage.setItem('partyroom-retry',String(Date.now())); setTimeout(()=>location.reload(),1500) } }
  render(){
    if(!this.state.error) return this.props.children
    return <div className="card" style={{margin:20,textAlign:'center'}}><h2>PartyRoom</h2><p style={{margin:'12px 0'}}>Un problème est survenu. Ta partie est gardée. / Your game is saved. / Tu partida está guardada.</p>{isHost()?<button className="btn btn-primary" onClick={()=>location.reload()}>Reprendre / Resume / Reanudar</button>:<p>Reprise automatique… / Reconnecting…</p>}<p style={{fontSize:11,marginTop:12}}>{this.state.error}</p></div>
  }
}
