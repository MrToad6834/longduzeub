// Le compte du joueur, partagé par le menu et par tous les jeux.
//   Compte.moi()                      -> { pseudo, photo, stats, style, passe }
//   await Compte.joueurs()            -> tous les joueurs du groupe, toi compris
//   Compte.terminer("Mon jeu", true)  -> compte une partie (true = gagnée) pour ce téléphone
//   Compte.avatar(joueur)             -> élément rond avec la photo, ou l'initiale, et le contour gagné
//   Compte.changerStyle({...}) / Compte.changerPasse({...}) / Compte.apresPartie(fn)
// Les statistiques sont rangées par nom de jeu ; les clés qui commencent par "_" sont réservées (_style, _passe).
const Compte = (() => {
  const CLE = "longduzeub.compte";
  const vide = () => ({ pseudo: "", photo: "", stats: {}, groupe: "" });
  let memoire = vide();
  try { memoire = { ...vide(), ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}

  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memoire)); } catch {} };
  const complet = j => ({ ...j, stats: j.stats ?? {}, style: j.stats?._style ?? {}, passe: j.stats?._passe ?? {} });
  const envoi = () => ({ pseudo: memoire.pseudo, photo: memoire.photo, stats: memoire.stats });
  const moi = () => complet(envoi());
  const partage = typeof FIREBASE !== "undefined" && !!FIREBASE;

  let base;
  function connecter() {
    base ??= import("./partage.js").then(m => m.ouvrir(FIREBASE)).catch(e => { base = null; throw e; });
    return base;
  }

  // siBesoin : ne renvoie pas une fiche identique plus d'une fois par jour (le menu le demande à chaque ouverture).
  const ENVOYE = "longduzeub.envoye";
  const empreinte = () => { let h = 0; for (const c of memoire.groupe + JSON.stringify(envoi())) h = (h * 31 + c.charCodeAt(0)) | 0; return h + "." + new Date().toDateString(); };
  async function synchroniser(siBesoin = false) {
    if (!partage || !memoire.groupe || !memoire.pseudo) return;
    const e = empreinte();
    try { if (siBesoin === true && localStorage.getItem(ENVOYE) === e) return; } catch {}
    await (await connecter()).ecrire(memoire.groupe, envoi());
    try { localStorage.setItem(ENVOYE, e); } catch {}
  }

  async function joueurs() {
    const seul = memoire.pseudo ? [{ ...moi(), toi: true }] : [];
    if (!partage || !memoire.groupe) return seul;
    const b = await connecter();
    const autres = (await b.lire(memoire.groupe)).filter(j => j.id !== b.id).map(complet);
    return [...seul, ...autres];
  }

  function modifier(champs) { Object.assign(memoire, champs); garder(); return synchroniser(); }

  const suites = [], essai = () => typeof Essai !== "undefined" && Essai.actif; // une partie avec des bots ne compte pas
  function terminer(jeu, gagne, details = {}) {
    if (essai()) return Promise.resolve();
    const s = memoire.stats[jeu] ?? { p: 0, v: 0 };
    memoire.stats = { ...memoire.stats, [jeu]: { ...s, p: s.p + 1, v: s.v + (gagne ? 1 : 0) } };
    garder();
    for (const f of suites) try { f({ jeu, gagne: !!gagne, details }); } catch (e) { console.error(e); }
    return synchroniser().catch(() => {});
  }
  const ranger = (cle, champs) => modifier({ stats: { ...memoire.stats, [cle]: { ...memoire.stats[cle], ...champs } } }).catch(() => {});
  const changerStyle = champs => ranger("_style", champs);
  const changerPasse = champs => ranger("_passe", champs);
  const parJeu = j => Object.entries(j.stats ?? {}).filter(([k]) => !k.startsWith("_"));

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
    await (await connecter()).ecrire(code, envoi());
    memoire.groupe = code; garder();
  }
  async function quitter() {
    await (await connecter()).effacer(memoire.groupe);
    memoire.groupe = ""; garder();
  }

  function total(j) {
    let p = 0, v = 0;
    for (const [, s] of parJeu(j)) { p += Number(s?.p) || 0; v += Number(s?.v) || 0; }
    return { p, v, taux: p ? Math.round(100 * v / p) : null };
  }

  function avatar(j) {
    const s = document.createElement("span"); s.className = "rond";
    const contour = j.style?.contour ?? j.stats?._style?.contour;
    if (/^[a-z0-9-]{1,30}$/.test(contour ?? "")) s.classList.add("contour-" + contour);
    if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(j.photo ?? "")) {
      const i = new Image(); i.alt = ""; i.src = j.photo; s.append(i);
    } else if (j.pseudo) s.append([...j.pseudo][0].toUpperCase());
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

  return { moi, joueurs, terminer, apresPartie: f => suites.push(f), changerStyle, changerPasse, parJeu, connecter, avatar, total, modifier, synchroniser, reduire, creer, rejoindre, quitter, partage, groupe: () => memoire.groupe };
})();
