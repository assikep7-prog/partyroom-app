// Messages du site à la place des fenêtres du navigateur
function show(message:string){
  document.getElementById('pr-toast')?.remove()
  const back=document.createElement('div'); back.id='pr-toast'
  back.style.cssText='position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.5)'
  const box=document.createElement('div'); box.setAttribute('role','alertdialog')
  box.style.cssText='width:100%;max-width:380px;padding:24px;border-radius:28px;text-align:center;background:var(--surface);color:var(--on-surface)'
  const title=document.createElement('h3'); title.textContent='PartyRoom'
  const text=document.createElement('p'); text.textContent=message; text.style.margin='12px 0 20px'
  const ok=document.createElement('button'); ok.className='btn btn-primary'; ok.textContent='OK'; ok.style.width='100%'; ok.onclick=()=>back.remove()
  box.append(title,text,ok); back.append(box); document.body.append(back); ok.focus()
}
window.alert=(m?:unknown)=>show(String(m??''))
const say=(fr:string,en:string,es:string)=>{ const l=localStorage.getItem('partyroom-lang'); show(l==='en'?en:l==='es'?es:fr) }
window.addEventListener('offline',()=>say('Connexion Internet perdue.','Internet connection lost.','Se perdió la conexión a Internet.'))
window.addEventListener('unhandledrejection',()=>say('Un problème est survenu. Réessaie.','Something went wrong. Try again.','Algo salió mal. Inténtalo de nuevo.'))
