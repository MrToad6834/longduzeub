// Le compte du joueur, partagé par le menu et par tous les jeux.
//   Compte.moi()                      -> { pseudo, photo, stats }
//   await Compte.joueurs()            -> tous les joueurs du groupe, toi compris
//   Compte.terminer("Mon jeu", true)  -> compte une partie (true = gagnée) pour ce téléphone
//   Compte.avatar(joueur)             -> élément rond avec la photo, ou l'initiale
const Compte = (() => {
  const CLE = "longduzeub.compte";
  const vide = () => ({ pseudo: "", photo: "", stats: {}, groupe: "" });
  let memoire = vide();
  try { memoire = { ...vide(), ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}

  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memoire)); } catch {} };
  const moi = () => ({ pseudo: memoire.pseudo, photo: memoire.photo, stats: memoire.stats });
  const partage = typeof FIREBASE !== "undefined" && !!FIREBASE;

  let base;
  function connecter() {
    base ??= import("./partage.js").then(m => m.ouvrir(FIREBASE)).catch(e => { base = null; throw e; });
    return base;
  }

  async function synchroniser() {
    if (!partage || !memoire.groupe || !memoire.pseudo) return;
    await (await connecter()).ecrire(memoire.groupe, moi());
  }

  async function joueurs() {
    const seul = memoire.pseudo ? [{ ...moi(), toi: true }] : [];
    if (!partage || !memoire.groupe) return seul;
    const b = await connecter();
    const autres = (await b.lire(memoire.groupe)).filter(j => j.id !== b.id);
    return [...seul, ...autres];
  }

  function modifier(champs) { Object.assign(memoire, champs); garder(); return synchroniser(); }

  function terminer(jeu, gagne) {
    const s = memoire.stats[jeu] ?? { p: 0, v: 0 };
    return modifier({ stats: { ...memoire.stats, [jeu]: { p: s.p + 1, v: s.v + (gagne ? 1 : 0) } } });
  }

  const LETTRES = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const nouveauCode = () => [...crypto.getRandomValues(new Uint8Array(10))].map(n => LETTRES[n % 32]).join("");

  async function rejoindre(saisie) {
    const code = saisie.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!/^[A-Z2-9]{10}$/.test(code)) throw new Error("Ce code n'est pas complet : il a 10 caractères.");
    if (!(await (await connecter()).lire(code)).length) throw new Error("Aucun groupe avec ce code. Vérifie-le avec tes amis.");
    await changerGroupe(code);
  }
  const creer = () => changerGroupe(nouveauCode());
  async function changerGroupe(code) {
    await (await connecter()).ecrire(code, moi());
    memoire.groupe = code; garder();
  }
  async function quitter() {
    await (await connecter()).effacer(memoire.groupe);
    memoire.groupe = ""; garder();
  }

  function total(j) {
    let p = 0, v = 0;
    for (const s of Object.values(j.stats ?? {})) { p += Number(s?.p) || 0; v += Number(s?.v) || 0; }
    return { p, v, taux: p ? Math.round(100 * v / p) : null };
  }

  function avatar(j) {
    if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(j.photo ?? "")) {
      const i = new Image(); i.className = "rond"; i.alt = ""; i.src = j.photo; return i;
    }
    const s = document.createElement("span"); s.className = "rond";
    if (j.pseudo) s.textContent = [...j.pseudo][0].toUpperCase();
    else s.innerHTML = '<svg viewBox="0 0 24 24" width="58%" height="58%" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4.5"/><path d="M3 21c0-5 4-7.5 9-7.5s9 2.5 9 7.5Z"/></svg>';
    return s;
  }

  // Recadre au centre et réduit la photo (environ 15 Ko).
  async function reduire(fichier) {
    const url = URL.createObjectURL(fichier);
    try {
      const i = new Image(); i.src = url; await i.decode();
      const c = Math.min(i.naturalWidth, i.naturalHeight), t = document.createElement("canvas");
      t.width = t.height = 256;
      t.getContext("2d").drawImage(i, (i.naturalWidth - c) / 2, (i.naturalHeight - c) / 2, c, c, 0, 0, 256, 256);
      for (let q = .82; q > .2; q -= .15) { const d = t.toDataURL("image/jpeg", q); if (d.length <= 60000) return d; }
      throw new Error();
    } catch { throw new Error("Cette image ne s'ouvre pas. Essaie avec une autre."); }
    finally { URL.revokeObjectURL(url); }
  }

  return { moi, joueurs, terminer, avatar, total, modifier, synchroniser, reduire, creer, rejoindre, quitter, partage, groupe: () => memoire.groupe };
})();
