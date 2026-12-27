// Les écrans de « Qui de nous ? ». Les règles sont dans moteur.js, les questions dans questions.js.
{
const JEU = "Qui de nous", MIN = 3, MAX = 16, MAISON = "Nos questions", CLE = "longduzeub.quidenous";
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre");
const calme = matchMedia("(prefers-reduced-motion:reduce)");

/* ---------- Mémoire du téléphone ---------- */
let memo = { themes: Object.keys(QUESTIONS), total: 15, montrer: false, maison: [], vues: [], comptee: "", vote: null };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
memo.themes = memo.themes.filter(t => QUESTIONS[t] || t === MAISON && memo.maison.length);
if (!memo.themes.length) memo.themes = Object.keys(QUESTIONS);
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

/* ---------- Petits outils ---------- */
function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null && x !== false)); return e;
}
const bouton = (texte, onclick, classe = "", plus = {}) => el("button", { type: "button", class: "btn " + classe, onclick, ...plus }, texte);
const pl = (n, m) => `${n} ${m}${n > 1 && !/[sx]$/.test(m) ? "s" : ""}`;
const liste = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l.at(-1);
const main = () => el("img", { class: "main", src: "logo.svg", alt: "", width: 100, height: 100 });
const pause = ms => new Promise(ok => setTimeout(ok, ms));
let bulle;
function signaler(texte) { bulle?.remove(); bulle = el("p", { class: "bulle", role: "status" }, texte); document.body.append(bulle); const b = bulle; setTimeout(() => b.remove(), 4000); }
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
fenetre.onclick = e => { if (e.target === fenetre) fenetre.close(); };
function montrer(nom, ...contenu) { titre.textContent = nom; scene.replaceChildren(...contenu.filter(Boolean)); scrollTo(0, 0); }

/* ---------- Accueil ---------- */
function accueil() {
  montrer("Qui de nous ?",
    el("div", { class: "affiche" }, main()),
    el("p", { class: "accroche" }, "Une question, un vote secret, un coupable."),
    el("ol", { class: "etapes" },
      el("li", {}, "Chacun désigne en secret la personne du groupe qui correspond à la question."),
      el("li", {}, "Quand tout le monde a voté, la photo du plus désigné s'affiche."),
      el("li", {}, "Tu marques 1 point si tu as voté comme la majorité, et 2 points si tu t'es désigné toi-même avec raison.")),
    el("div", { class: "bas" }, bouton("Jouer", jouer, "fort"), bouton("Écrire nos questions", () => maison(), "lien")));
}

/* ---------- Nos questions ---------- */
function propre(t) {
  t = t.trim().replace(/\s+/g, " ").replace(/^qui (de|d'entre) nous\s*/i, "").replace(/[\s?]+$/, "");
  return t && t[0].toLowerCase() + t.slice(1);
}
function maison(apres = () => {}) {
  const champ = el("input", { class: "champ", id: "nouvelle", maxlength: 90, autocomplete: "off", placeholder: "raconte les pires histoires", enterkeyhint: "done" });
  const mot = el("p", { class: "doux", role: "status" }), ul = el("ul", { class: "liste maison" });
  const dessiner = () => {
    mot.textContent = memo.maison.length ? "" : "Vos blagues, vos profs, vos vacances. Elles restent sur ce téléphone.";
    ul.replaceChildren(...memo.maison.map((q, i) => el("li", {}, el("span", {}, q + " ?"), el("button", { type: "button", "aria-label": "Effacer : " + q, onclick() { memo.maison.splice(i, 1); if (!memo.maison.length) { memo.themes = memo.themes.filter(t => t !== MAISON); if (!memo.themes.length) memo.themes = Object.keys(QUESTIONS); } garder(); dessiner(); apres(); } }, "×"))));
  };
  const ajouter = e => {
    e.preventDefault(); const q = propre(champ.value);
    if (!q) return champ.focus();
    if (memo.maison.includes(q)) { mot.textContent = "Cette question est déjà dans la liste."; return; }
    memo.maison.unshift(q); if (!memo.themes.includes(MAISON)) memo.themes.push(MAISON);
    champ.value = ""; garder(); dessiner(); champ.focus(); apres();
  };
  dessiner();
  ouvrir(el("h2", {}, MAISON), el("form", { onsubmit: ajouter }, el("label", { for: "nouvelle" }, "Qui de nous…"), champ, el("button", { class: "btn fort" }, "Ajouter")), mot, ul, bouton("Fermer", () => fenetre.close()));
}

/* ---------- Options de l'hôte, dans la salle d'attente ---------- */
const reserve = () => [...new Set(memo.themes.flatMap(t => t === MAISON ? memo.maison : QUESTIONS[t] ?? []))];
function options(zone) {
  const puce = (texte, actif, onclick) => el("button", { type: "button", class: "puce", "aria-pressed": String(actif), onclick }, texte);
  const redessiner = () => { garder(); options(zone); };
  zone.classList.add("options");
  zone.replaceChildren(
    el("h2", {}, "Nombre de questions"),
    el("div", { class: "puces egales" }, [10, 15, 25].map(n => puce(n, memo.total === n, () => { memo.total = n; redessiner(); }))),
    el("h2", {}, "Thèmes"),
    el("div", { class: "puces" }, [...Object.keys(QUESTIONS), MAISON].map(t => puce(t === MAISON ? `${t} (${memo.maison.length})` : t, memo.themes.includes(t), () => {
      if (t === MAISON && !memo.maison.length) return maison(redessiner);
      const l = memo.themes.includes(t) ? memo.themes.filter(x => x !== t) : [...memo.themes, t];
      if (l.length) memo.themes = l; else signaler("Garde au moins un thème."); redessiner();
    }))),
    bouton("Écrire nos questions", () => maison(redessiner), "lien"),
    el("button", { type: "button", class: "bascule", role: "switch", "aria-checked": String(memo.montrer), onclick() { memo.montrer = !memo.montrer; redessiner(); } },
      el("span", {}, el("b", {}, "Montrer qui a voté pour qui"), el("small", {}, memo.montrer ? "Tout le monde verra les votes." : "Les votes restent secrets.")), el("i")));
}

/* ---------- Partie ---------- */
let s = null, arbitre = null, cle = "", bilan = null, veille = null, entree = false;
const E = () => s?.etat, fiche = id => s?.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };
const nom = id => id === s.moi ? "toi" : fiche(id).pseudo;
const avatar = (id, taille = "") => el("span", { class: "av " + taille }, Compte.avatar(fiche(id)));
const rate = e => { console.warn(e); signaler(Salon.phrase(e)); };

async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "qui-de-nous", titre: "Qui de nous ?", min: MIN, max: MAX, reglages: options }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; arbitre = null; preparer();
  s.surAction(recevoir);
  s.ecouter("attente", preparer); s.ecouter("lancement", () => { preparer(); suivre(); });
  s.ecouter("etat", suivre); s.ecouter("canaux", verifier);
  s.ecouter("hote", () => { arbitre = null; suivre(); if (E()?.phase) pied(); verifier(); });
  s.ecouter("joueurs", () => { suivre(); if (E()?.phase === "vote") pied(); verifier(); });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  eveil();
}
function quitterEcran() { cle = ""; bilan = null; veille?.release?.().catch(() => {}); veille = null; if (fenetre.open) fenetre.close(); accueil(); }
function preparer() { arbitre = null; cle = ""; bilan = null; if (fenetre.open) fenetre.close(); montrer("Qui de nous ?", el("div", { class: "vide" }, main(), el("p", {}, "L'hôte choisit les questions…"))); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
document.getElementById("retour").onclick = ev => {
  if (!s) return; ev.preventDefault();
  ouvrir(el("h2", {}, "Quitter la partie ?"), el("p", { class: "doux" }, "Les autres continuent sans toi, et tu ne pourras pas revenir avant la prochaine partie."), bouton("Rester", () => fenetre.close(), "fort"), bouton("Quitter", () => { const p = s; s = null; p.quitter(); quitterEcran(); }));
};

/* ---- Côté hôte */
function secret() {
  if (!s?.estHote || !E()?.id) return null;
  if (arbitre?.id !== E().id) arbitre = s.canaux.arbitre?.id === E().id ? structuredClone(s.canaux.arbitre) : null;
  return arbitre;
}
const publier = etat => s.ecrireTout({ etat, canaux: { arbitre: { membres: [], data: arbitre } } }).catch(rate);
function demarrer() {
  const questions = Moteur.tirer(reserve(), memo.vues, memo.total + Moteur.RESERVE), p = Moteur.creer({ gens: s.joueurs, questions, total: memo.total, montrer: memo.montrer });
  const jouees = questions.slice(0, memo.total);
  memo.vues = [...memo.vues.filter(q => !jouees.includes(q)), ...jouees].slice(-1000); garder();
  arbitre = p.arbitre; publier(p.etat);
}
// Change l'état puis l'envoie. agir reçoit une copie : rien ne bouge si elle renvoie false.
// Un nouvel hôte peut attendre un instant avant de recevoir les données secrètes.
async function changer(agir) {
  for (let i = 0; i < 60 && s?.estHote && !secret(); i++) await pause(150);
  const a = secret(); if (!a) return; const e = structuredClone(E()); if (agir(e, a) !== false) return publier(e);
}
async function recevoir({ de, type, data }) {
  if (type === "vote") return changer((e, a) => { if (!Moteur.voter(e, a, de, data ?? {})) return false; if (Moteur.complet(e, s.joueurs.map(j => j.id))) Moteur.reveler(e, a); });
}
function verifier() { if (s?.estHote && E()?.phase === "vote" && s.joueurs.some(j => j.moi) && Moteur.complet(E(), s.joueurs.map(j => j.id))) changer((e, a) => Moteur.complet(e, s.joueurs.map(j => j.id)) ? Moteur.reveler(e, a) : false); }

/* ---- Écrans */
function suivre() {
  if (!s || s.phase !== "jeu") return;
  const e = E();
  if (!e?.phase) { if (s.estHote && s.joueurs.some(j => j.moi)) demarrer(); return; }
  const c = [e.id, e.tour, e.phase].join(), direct = cle === [e.id, e.tour, "vote"].join();
  if (c === cle) { if (e.phase === "vote") pied(); return; }
  cle = c; if (fenetre.open) fenetre.close();
  if (e.phase === "vote") voter(e); else if (e.phase === "resultat") direct && !calme.matches ? suspense(e, c) : resultat(e); else fin(e);
}
const question = (e, petite) => el("div", { class: "question" + (petite ? " petite" : "") + (e.question.length > 50 ? " longue" : "") }, el("span", {}, "Qui de nous"), el("h2", {}, e.question + " ?"));
const colonnes = n => n > 9 ? 4 : n === 4 ? 2 : 3;
const entete = e => `Question ${e.numero} sur ${e.total}`;
// Mon vote reste sur mon téléphone : les autres savent seulement que j'ai voté.
const monVote = e => memo.vote?.id === e.id && memo.vote.tour === e.tour ? memo.vote.pour : null;
let choix = null, zoneBas = null;

function grille(e, plus = {}) { return el("div", { class: "grille", style: `--c:${colonnes(e.gens.length)}` }, e.gens.map(j => el(plus.onclick ? "button" : "div", { class: "tete", "data-id": j.id, ...(plus.onclick ? { type: "button", "aria-pressed": "false", onclick: () => plus.onclick(j.id) } : {}) }, avatar(j.id), el("b", {}, j.id === s.moi ? "Moi" : fiche(j.id).pseudo)))); }
function voter(e) {
  choix = monVote(e); zoneBas = el("div", { class: "bas" });
  montrer(entete(e), question(e), grille(e, { onclick(id) { if (monVote(E()) || E().faits.includes(s.moi)) return; choix = id; pied(); } }), zoneBas);
  pied();
}
function pied() {
  const e = E(); if (!e?.phase || !zoneBas?.isConnected) return;
  if (e.phase === "resultat") return piedResultat(e);
  if (e.phase === "fin") return piedFin();
  const vote = monVote(e) || e.faits.includes(s.moi), attendus = s.joueurs.filter(j => !e.faits.includes(j.id) && !(j.moi && vote) && e.gens.some(g => g.id === j.id));
  for (const b of scene.querySelectorAll(".tete")) { b.setAttribute("aria-pressed", String(b.dataset.id === choix)); b.disabled = !!vote; }
  zoneBas.replaceChildren(...[
    vote ? el("p", { role: "status" }, attendus.length ? attendus.length > 3 ? `A voté ! Il manque ${attendus.length} votes.` : `A voté ! On attend ${liste(attendus.map(j => j.pseudo))}.` : s.joueurs.length ? "Tout le monde a voté !" : "A voté !")
      : bouton(choix ? choix === s.moi ? "Voter pour moi" : `Voter pour ${fiche(choix).pseudo}` : "Choisis quelqu'un", envoyer, "fort", { disabled: !choix }),
    s.estHote && (e.passable || e.faits.length) && el("div", { class: "duo" },
      e.passable && bouton("Passer la question", () => changer((x, a) => x.tour === e.tour && x.phase === "vote" ? Moteur.suivante(x, a, true) : false), "lien"),
      e.faits.length > 0 && bouton("Révéler sans attendre", () => changer((x, a) => x.tour === e.tour && x.phase === "vote" ? Moteur.reveler(x, a) : false), "lien"))].filter(Boolean));
}
function envoyer() {
  const e = E(); if (!choix || monVote(e)) return;
  memo.vote = { id: e.id, tour: e.tour, pour: choix }; garder(); pied();
  s.agir("vote", { tour: e.tour, pour: choix }).catch(x => { memo.vote = null; garder(); rate(x); if (E()?.tour === e.tour) pied(); });
}

// La lumière saute d'une photo à l'autre, ralentit, puis s'arrête sur le plus désigné.
async function suspense(e, c) {
  const g = grille(e), tetes = [...g.children]; g.classList.add("suspense");
  montrer(entete(e), question(e), g, el("p", { class: "centre doux" }, "Le groupe a choisi…"));
  const but = e.elus.length ? tetes.findIndex(t => t.dataset.id === e.elus[0]) : -1;
  let avant = -1;
  for (let i = 0; i < 13; i++) {
    let k; do k = i === 12 && but >= 0 ? but : Moteur.hasard(tetes.length); while (k === avant && !(i === 12) || i === 11 && k === but);
    tetes[avant]?.classList.remove("ici"); tetes[k].classList.add("ici"); avant = k;
    await pause(70 + i * i * 1.9); if (cle !== c) return;
  }
  await pause(350); if (cle === c) resultat(e, true);
}
function resultat(e, anime) {
  const vote = monVote(e), total = Object.values(e.voix).reduce((a, b) => a + b, 0), n = Math.max(...Object.values(e.voix));
  const votants = id => e.qui && el("span", { class: "votants" }, Object.keys(e.qui).filter(v => e.qui[v] === id).map(v => { const a = avatar(v, "mini"); a.title = fiche(v).pseudo; a.setAttribute("role", "img"); a.setAttribute("aria-label", fiche(v).pseudo); return a; }));
  const autres = Object.entries(e.voix).filter(([id]) => !e.elus.includes(id)).sort((a, b) => b[1] - a[1]);
  const gagne = vote ? Moteur.gain(s.moi, vote, e.elus) : 0;
  zoneBas = el("div", { class: "bas" });
  montrer(entete(e), question(e, true),
    e.elus.length ? el("div", { class: "elus" + (e.elus.length > 1 ? " plusieurs" : "") + (anime ? " anime" : "") }, e.elus.map(id => el("div", {}, avatar(id, "geant"), el("b", {}, id === s.moi ? "C'est toi !" : fiche(id).pseudo), votants(id))))
      : el("div", { class: "elus" }, main(), el("b", {}, "Personne ne sort du lot")),
    el("p", { class: "centre" }, e.elus.length > 1 ? `Égalité, ${pl(n, "voix")} chacun` : e.elus.length ? `${n} voix sur ${total}` : "Chaque vote est allé à quelqu'un de différent."),
    vote && el("p", { class: "gain" + (gagne ? " oui" : "") }, gagne === 2 ? "+2 points, tu te connais bien" : gagne ? "+1 point, tu as voté comme la majorité" : `0 point, tu avais voté pour ${nom(vote)}`),
    autres.length > 0 && el("ul", { class: "liste voix" }, autres.map(([id, v]) => el("li", {}, avatar(id), el("b", {}, id === s.moi ? "Toi" : fiche(id).pseudo), votants(id), el("span", {}, pl(v, "voix"))))),
    zoneBas);
  pied();
}
function piedResultat(e) {
  zoneBas.replaceChildren(s.estHote ? bouton(e.numero < e.total ? "Question suivante" : "Voir le classement", ev => { ev.currentTarget.disabled = true; changer((x, a) => x.tour === e.tour && x.phase === "resultat" ? Moteur.suivante(x, a) : false); }, "fort")
    : el("p", {}, `${fiche(s.hote).pseudo} lance la suite.`));
}

function fin(e) {
  if (memo.comptee !== e.id) {
    memo.comptee = e.id; garder();
    if (e.gens.some(j => j.id === s.moi)) { Compte.terminer(JEU, e.gagnants.includes(s.moi), { points: e.points[s.moi] }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
  }
  const rang = [...e.gens].sort((a, b) => e.points[b.id] - e.points[a.id]), g = e.gagnants, noms = g.map(id => id === s.moi ? "Toi" : fiche(id).pseudo);
  const phrase = !g.length ? "Personne n'est d'accord avec personne" : g.length > 1 ? `${liste(noms)}, à égalité` : g[0] === s.moi ? "Tu connais le mieux le groupe" : `${noms[0]} connaît le mieux le groupe`;
  zoneBas = el("div", { class: "bas" });
  montrer("Classement",
    g.length > 0 && el("div", { class: "elus anime" + (g.length > 1 ? " plusieurs" : "") }, g.slice(0, 4).map(id => el("div", {}, avatar(id, "geant")))),
    el("h2", { class: "centre" }, phrase),
    el("ol", { class: "liste final" }, rang.map(j => { const d = Moteur.dossier(e, j.id); return el("li", { class: g.includes(j.id) ? "gagnant" : "" }, avatar(j.id), el("div", {}, el("b", {}, fiche(j.id).pseudo), el("small", {}, d ? `Son dossier : ${d.q} (${pl(d.n, "voix")})` : "Jamais désigné de la partie")), el("strong", {}, pl(e.points[j.id], "point"))); })),
    bilan, zoneBas);
  pied();
}
function piedFin() {
  zoneBas.replaceChildren(s.estHote ? bouton("Rejouer", ev => { const b = ev.currentTarget; b.disabled = true; s.rejouer().catch(x => { b.disabled = false; rate(x); }); }, "fort") : el("p", {}, `${fiche(s.hote).pseudo} peut relancer une partie.`));
}

accueil();
if (new URLSearchParams(location.search).get("code")) jouer();
}
