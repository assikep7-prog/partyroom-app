import { useEffect, useState } from "react"

function App() {
  const [page, setPage] = useState("accueil")

  useEffect(() => {
    const isApple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)
    document.documentElement.setAttribute("data-platform", isApple ? "ios" : "android")
  }, [])

  return (
    <div style={{ background: "#F2F4F8", padding: "20px", minHeight: "100vh" }}>

      <div className="hero-black">
        <div className="hero-header">
          <div className="logo" onClick={() => setPage("accueil")} style={{ cursor: "pointer" }}>
            <img src="/logo.png" alt="PartyRoom" style={{ width: "32px", height: "32px", borderRadius: "8px" }} />
            <span>PartyRoom</span>
          </div>
          <div className="hero-nav">
            <span onClick={() => setPage("jeux")}>Les jeux</span>
            <span onClick={() => setPage("packs")}>Packs</span>
            <span onClick={() => setPage("aide")}>Aide</span>
          </div>
          <button className="btn-white" onClick={() => setPage("compte")}>Compte</button>
        </div>

        {page === "accueil" && (
          <div className="hero-content">
            <div className="hero-left">
              <p className="badge">EN DIRECT - JEUX ENTRE AMIS</p>
              <h1>Une bonne soirée<br />commence ici.</h1>
              <p className="subtitle">Crée une salle, partage un code, joue avec tes amis.</p>
              <div>
                <button className="btn-white" onClick={() => setPage("creer")}>Créer une salle →</button>
                <button className="btn-outline" onClick={() => setPage("rejoindre")}>Rejoindre ▶</button>
              </div>
            </div>
            <div className="hero-visual">
              <div className="qr-card">
                <p style={{ fontSize: "12px", color: "#6B7280" }}>SALLE - CODE : <b style={{ color: "#000" }}>X7K9P2</b></p>
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=https://partyroom.app/join/X7K9P2" alt="QR" />
                <p style={{ fontSize: "12px" }}><b>Le mot caché</b> - 4 joueurs</p>
                <p style={{ fontSize: "11px", color: "#9CA3AF" }}>Sur mobile : scanne. Sur ordi : tape le code.</p>
              </div>
            </div>
          </div>
        )}

        {page === "jeux" && (
  <div className="page-content">
    <h1>Les jeux</h1>
    <p className="subtitle">Choisis ton jeu, crée ta salle, invite tes amis.</p>

    <div className="jeux-list">

      <div className="jeu-card">
        <div className="jeu-top">
          <h3>La réponse inattendue</h3>
          <span className="jeu-badge">Le plus drôle</span>
        </div>
        <p className="jeu-desc">Une question est posée. Tout le monde répond. Le but : deviner qui a écrit quelle réponse.</p>
        <p className="jeu-info">3 à 8 joueurs • 5 manches • 10 min</p>
        <p className="jeu-exemple">Exemple : "Si Eric était un animal, ce serait quoi ?"</p>
        <button className="btn-white" onClick={() => setPage("creer")}>Jouer →</button>
      </div>

      <div className="jeu-card">
        <div className="jeu-top">
          <h3>Qui connaît le groupe ?</h3>
          <span className="jeu-badge">Le plus complice</span>
        </div>
        <p className="jeu-desc">Des questions sur le groupe. Qui connaît le mieux ses amis ? Celui qui a le plus de bonnes réponses gagne.</p>
        <p className="jeu-info">3 à 8 joueurs • 5 manches • 10 min</p>
        <p className="jeu-exemple">Exemple : "Qui arrive toujours en retard ?"</p>
        <button className="btn-white" onClick={() => setPage("creer")}>Jouer →</button>
      </div>

      <div className="jeu-card">
        <div className="jeu-top">
          <h3>Le mot caché</h3>
          <span className="jeu-badge">Le plus tendu</span>
        </div>
        <p className="jeu-desc">Tout le monde a le même mot sauf une personne. Trouvez l'imposteur avant la fin des manches.</p>
        <p className="jeu-info">3 à 8 joueurs • 5 manches • 12 min</p>
        <p className="jeu-exemple">Exemple : Mot secret : "Plage" - Trouve qui ne l'a pas.</p>
        <button className="btn-white" onClick={() => setPage("creer")}>Jouer →</button>
      </div>

    </div>
  </div>
)}

   {page === "packs" && (
  <div className="page-content">
    <h1>Packs</h1>
    <p className="subtitle">Choisis ton pack et débloque plus de jeux.</p>

    <div className="games">
      <div className="game-card">
        <h3>Gratuit</h3>
        <p style={{fontSize: "32px", fontWeight: "800", margin: "12px 0"}}>0 F</p>
        <p>1 jeu</p>
        <p>3 à 8 joueurs</p>
        <p>3 manches</p>
        <button className="btn-white" style={{background: "#0A0A0A", color: "#FFF", marginTop: "16px"}}>Commencer</button>
      </div>

      <div className="game-card" style={{background: "#0A0A0A", color: "#FFF"}}>
        <span style={{background: "#FFF", color: "#000", padding: "6px 12px", borderRadius: "9999px", fontSize: "12px", fontWeight: "700"}}>LE PLUS POPULAIRE</span>
        <h3 style={{marginTop: "16px"}}>Soirée</h3>
        <p style={{fontSize: "32px", fontWeight: "800", margin: "12px 0"}}>1 000 F</p>
        <p>3 jeux</p>
        <p>3 à 8 joueurs</p>
        <p>5 manches</p>
        <button className="btn-white" style={{marginTop: "16px"}}>Choisir Soirée →</button>
      </div>

      <div className="game-card">
        <h3>Illimité</h3>
        <p style={{fontSize: "32px", fontWeight: "800", margin: "12px 0"}}>2 500 F</p>
        <p>Tous les jeux</p>
        <p>Jusqu'à 12 joueurs</p>
        <p>Manches illimitées</p>
        <button className="btn-white" style={{background: "#0A0A0A", color: "#FFF", marginTop: "16px"}}>Choisir Illimité</button>
      </div>
    </div>
  </div>
)}

 {page === "aide" && (
  <div className="page-content">
    <h1>Aide</h1>
    <p className="subtitle">Comment jouer en 3 étapes.</p>

    <div className="jeux-list">
      <div className="jeu-card">
        <h3>1. Crée une salle</h3>
        <p className="jeu-desc">Clique sur Créer une salle, choisis ton jeu. Tu reçois un code et un QR.</p>
        <button className="btn-white" style={{background: "#0A0A0A", color: "#FFF"}} onClick={() => setPage("creer")}>Créer une salle →</button>
      </div>

      <div className="jeu-card">
        <h3>2. Invite tes amis</h3>
        <p className="jeu-desc">Sur téléphone : ils scannent ton QR. Sur ordinateur : ils tapent ton code, comme X7K9P2.</p>
        <button className="btn-white" style={{background: "#0A0A0A", color: "#FFF"}} onClick={() => setPage("rejoindre")}>Rejoindre une salle →</button>
      </div>

      <div className="jeu-card">
        <h3>3. Joue et rigole</h3>
        <p className="jeu-desc">Quand tout le monde est prêt, lance la partie. Le gagnant est celui qui a le plus de points à la fin.</p>
        <button className="btn-white" style={{background: "#0A0A0A", color: "#FFF"}} onClick={() => setPage("jeux")}>Voir les jeux →</button>
      </div>
    </div>
  </div>
)}
      {page === "creer" && (
  <div className="page-content">
    <h1>Créer une salle</h1>
    <p className="subtitle">Choisis ton jeu et partage ta salle.</p>
    <div className="jeu-card">
      <p style={{margin: "0 0 8px", fontSize: "13px", color: "#6B7280"}}>1. TON JEU</p>
      <h3 style={{margin: "0 0 16px"}}>Le mot caché</h3>
      <p style={{margin: "0 0 8px", fontSize: "13px", color: "#6B7280"}}>2. TA SALLE EST PRÊTE</p>
      <p style={{fontSize: "28px", fontWeight: "800", margin: "0"}}>CODE : X7K9P2</p>
      <p style={{color: "#6B7280", fontSize: "14px"}}>Partage ce code ou ce QR avec tes amis.</p>
      <img src="https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=https://partyroom.app/join/X7K9P2" alt="QR" style={{borderRadius: "12px"}} />
      <div style={{marginTop: "16px"}}>
        <button className="btn-white" style={{background: "#0A0A0A", color: "#FFF"}}>Copier le code</button>
        <button className="btn-white" style={{marginLeft: "12px"}} onClick={() => setPage("accueil")}>Retour à l'accueil</button>
      </div>
    </div>
  </div>
)}

{page === "rejoindre" && (
  <div className="page-content">
    <h1>Rejoindre</h1>
    <p className="subtitle">Tape le code de ton ami ou scanne son QR.</p>
    <div className="jeu-card">
      <p style={{fontSize: "13px", color: "#6B7280"}}>CODE DE LA SALLE</p>
      <input placeholder="Ex : X7K9P2" style={{padding: "14px", borderRadius: "9999px", border: "1px solid #E5E7EB", width: "100%", maxWidth: "320px", fontSize: "16px", textAlign: "center"}} />
      <div style={{marginTop: "16px"}}>
        <button className="btn-white" style={{background: "#0A0A0A", color: "#FFF"}}>Rejoindre la salle →</button>
      </div>
      <p style={{color: "#6B7280", fontSize: "14px", marginTop: "16px"}}>Ou ouvre ton appareil photo et scanne le QR de ton ami.</p>
    </div>
  </div>
)}
       
        {page === "compte" && (
          <div className="page-content">
            <h1>Compte</h1>
            <p className="subtitle">Ton profil et tes parties.</p>

            <div className="jeu-card">
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "#0A0A0A", color: "#FFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", fontWeight: "800" }}>E</div>
                <div>
                  <h3 style={{ margin: "0" }}>Eric</h3>
                  <p style={{ margin: "4px 0 0", color: "#6B7280", fontSize: "14px" }}>Joueur PartyRoom • Pack Gratuit</p>
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
                <div style={{ background: "#F2F4F8", borderRadius: "16px", padding: "16px", flex: 1, textAlign: "center" }}>
                  <p style={{ fontSize: "22px", fontWeight: "800", margin: "0" }}>12</p>
                  <p style={{ fontSize: "13px", color: "#6B7280", margin: "4px 0 0" }}>Parties jouées</p>
                </div>
                <div style={{ background: "#F2F4F8", borderRadius: "16px", padding: "16px", flex: 1, textAlign: "center" }}>
                  <p style={{ fontSize: "22px", fontWeight: "800", margin: "0" }}>4</p>
                  <p style={{ fontSize: "13px", color: "#6B7280", margin: "4px 0 0" }}>Victoires</p>
                </div>
                <div style={{ background: "#F2F4F8", borderRadius: "16px", padding: "16px", flex: 1, textAlign: "center" }}>
                  <p style={{ fontSize: "22px", fontWeight: "800", margin: "0" }}>8</p>
                  <p style={{ fontSize: "13px", color: "#6B7280", margin: "4px 0 0" }}>Amis</p>
                </div>
              </div>

              <button className="btn-white" style={{ background: "#0A0A0A", color: "#FFF", marginTop: "20px" }} onClick={() => setPage("packs")}>Passer au Pack Soirée →</button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default App