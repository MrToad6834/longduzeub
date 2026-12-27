// Quiz TV, côté téléphone : le buzzer, les réponses, et chez l'hôte l'arbitre. Les règles sont dans moteur.js, l'écran TV dans tv.js.
{
const JEU = "Quiz TV", MIN = 2, MAX = 12, CLE = "longduzeub.quiz", ADRESSE = "lgzbgames.github.io/tv";
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre");
const THEMES = Object.keys(QUESTIONS);
let memo = { themes: THEMES, total: 20, vues: [], comptee: "" };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
memo.themes = memo.themes.filter(t => THEMES.includes(t)); if (!memo.themes.length) memo.themes = [...THEMES];
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

/* ---------- Petits outils ---------- */
function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null && x !== false)); return e;
}
const bouton = (texte, onclick, classe = "") => el("button", { type: "button", class: "btn " + classe, onclick }, texte);
let bulle;
function signaler(texte) { bulle?.remove(); const b = bulle = el("p", { class: "bulle", role: "status" }, texte); document.body.append(b); setTimeout(() => b.remove(), 4000); }
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
fenetre.onclick = e => { if (e.target === fenetre) fenetre.close(); };
const vibrer = v => { try { navigator.vibrate?.(v); } catch {} };
const moins = n => n < 0 ? "−" + -n : String(n);
const signe = n => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n);

/* ---------- Accueil ---------- */
function accueil() {
  titre.textContent = JEU; document.body.classList.remove("en-jeu");
  scene.replaceChildren(Accueil.creer({ teinte: "#ff4b45", phrase: "Les questions sur la TV, le buzzer dans ta main.", detail: `De ${MIN} à ${MAX} joueurs`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Un téléphone chacun et une TV", action: jouer, fort: true }, Essai.bouton({ tv: true })],
    liens: [{ texte: "Relier la TV", action: relier }, { texte: "Comment jouer", action: regles }] }));
}
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Accueil.regles(["Les questions s'affichent sur la TV.", "Question buzzer : le plus rapide répond. Bonne réponse, 300 points. Erreur, 100 points de moins et les autres peuvent buzzer.", "Question pour tous et vrai ou faux : tout le monde répond, et plus tu es rapide, plus tu gagnes.", "La dernière question compte double."]), bouton("D'accord", () => fenetre.close(), "fort"));
}
function relier() {
  ouvrir(el("h2", {}, "Relier la TV"), Accueil.regles(["Ouvre le navigateur Internet de la TV, ou branche un ordinateur dessus.", el("span", {}, "Va sur ", el("b", { class: "adresse" }, ADRESSE)), "Touche « Jouer » sur ton téléphone et tape le code affiché sur la TV."]),
    el("p", { class: "doux" }, "Mets les téléphones et la TV sur le même Wi-Fi : les buzzers sont plus rapides. Sans TV, les questions s'affichent sur les téléphones."), bouton("D'accord", () => fenetre.close(), "fort"));
}

/* ---------- Salle d'attente ---------- */
function attente(zone, salon) {
  brancher(salon);
  const tv = el("p", { class: "etat-tv", role: "status" }), choix = el("div", { class: "options" });
  const puce = (texte, actif, onclick) => el("button", { type: "button", class: "puce", "aria-pressed": String(actif), onclick }, texte);
  const dessiner = () => {
    garder(); choix.replaceChildren(el("h2", {}, "Nombre de questions"), el("div", { class: "puces egales" }, [10, 20, 30].map(n => puce(n, memo.total === n, () => { memo.total = n; dessiner(); }))),
      el("h2", {}, "Thèmes"), el("div", { class: "puces" }, THEMES.map(t => puce(t, memo.themes.includes(t), () => {
        const l = memo.themes.includes(t) ? memo.themes.filter(x => x !== t) : [...memo.themes, t]; if (l.length) memo.themes = l; else signaler("Garde au moins un thème."); dessiner(); }))));
  };
  dessiner(); zone.replaceChildren(tv, choix);
  const arret = L.quand("tv", ({ lien }) => {
    if (tv.parentNode && !zone.isConnected && tv.dataset.vu) return arret?.(); if (zone.isConnected) tv.dataset.vu = 1;
    tv.classList.toggle("ok", lien !== "absente");
    tv.replaceChildren(...lien === "absente" ? ["Pas encore de TV. Ouvre ", el("b", { class: "adresse" }, ADRESSE), ` et tape le code ${salon.code}. Sans TV, les questions s'affichent ici.`] : [lien === "secours" ? "La TV est là." : "La TV est reliée."]);
  });
}

/* ---------- Partie ---------- */
let s = null, L = null, secret = null, cle = "", bilan = null, veille = null, entree = false, rejeu = null, tic = 0, bas = null;
const E = () => L?.etat, MOI = () => s.moi;
const joueur = id => s.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };

function brancher(salon) {
  if (s === salon) return; s = salon; L = Tele.lier(s); secret = null;
  L.quand("message", recevoir); L.quand("etat", afficher); L.quand("tv", () => { if (s?.estHote && E()?.phase && E().phase !== "fin" && E().tv !== (L.lienTV !== "absente")) ecrire(); });
  s.ecouter("canaux", c => { if (s?.estHote && !secret && c.arbitre) secret = c.arbitre; });
  s.ecouter("hote", () => { secret = s.canaux.arbitre ?? null; if (rejeu) L.envoyer("hote", "rep", rejeu); cle = ""; afficher(); });
  s.ecouter("joueurs", () => { if (s?.phase === "attente") return; pied(); });
}
async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "quiz", titre: JEU, min: MIN, max: MAX, tv: true, reglages: attente }); } finally { entree = false; }
  if (!v) { s = L = null; return accueil(); }
  brancher(v); eveil();
  s.ecouter("attente", () => { cle = ""; secret = null; bilan = null; rejeu = null; });
  s.ecouter("lancement", demarrer);
  s.ecouter("fin", raison => { s = L = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en ouvrir une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  demarrer();
}
function demarrer() {
  cle = ""; bilan = null;
  if (s.estHote && !E()?.phase) {
    let e; [e, secret] = Moteur.commencer(s.joueurs, memo, L.maintenant());
    const neuves = secret.questions.map(q => q.q); memo.vues = [...memo.vues.filter(q => !neuves.includes(q)), ...neuves].slice(-160); garder();
    ecrire(e);
  }
  clearInterval(tic); tic = setInterval(arbitrer, 60); afficher();
}
function quitterEcran() { clearInterval(tic); minuteurs.forEach(clearTimeout); cle = ""; bilan = null; rejeu = null; veille?.release?.().catch(() => {}); veille = null; if (fenetre.open) fenetre.close(); accueil(); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);

/* ---------- Arbitre (téléphone de l'hôte) ---------- */
function ecrire(e = E()) { e.tv = L.lienTV !== "absente"; return L.ecrire({ ...e }, { canaux: { arbitre: { membres: [MOI()], data: secret } } }); }
const presents = e => e.gens.filter(j => s.joueurs.some(x => x.id === j.id) && L.lienDe(j.id) !== "coupe").map(j => j.id);
const lents = e => presents(e).some(id => L.lienDe(id) !== "direct");
function recevoir({ de, type, data }) {
  if (!s?.estHote || !secret || s.phase !== "jeu") return; const e = { ...E() }, t = L.maintenant();
  if (type === "buzz" && data?.n === e.n) Moteur.buzzer(e, secret, de, data.t, t);
  if (type === "rep" && data?.n === e.n) {
    const p = e.phase; if (!Moteur.repondre(e, secret, de, data.c, data.t, t)) return;
    if (p === "choix") ecrire(e); else L.ecrire(e, { leger: true }); // « qui a répondu » : envoi direct, sans écriture
  }
}
function arbitrer() {
  if (!s?.estHote || !secret || s.phase !== "jeu") return; const e = { ...E() }, t = L.maintenant(); if (!e.phase || e.phase === "fin") return;
  const delai = lents(e);
  if (e.phase === "question") {
    if (e.type === "buzz") {
      if (secret.buzz.length) { if (t < Math.min(...secret.buzz.map(b => b.recu)) + (delai ? 450 : 120)) return; Moteur.attribuer(e, secret, t); }
      else if (t > e.fin + (delai ? 900 : 250)) Moteur.reveler(e, secret, t); else return;
    } else if (t > e.fin + (delai ? 1500 : 300) || t > e.debut && presents(e).every(id => secret.reponses[id])) Moteur.reveler(e, secret, t); else return;
  } else if (e.phase === "choix") { if (t < e.fin + (delai ? 1500 : 300)) return; Moteur.juger(e, secret, -1, t); }
  else if (t < e.fin || e.pause) return; else Moteur.apres(e, secret, t);
  ecrire(e);
}

/* ---------- Écrans ---------- */
let minuteurs = [];
const plusTard = (fn, t) => minuteurs.push(setTimeout(fn, Math.max(0, t - L.maintenant())));
function montrer(...contenu) { scene.replaceChildren(...contenu.filter(Boolean)); }
function afficher() {
  if (!s || s.phase !== "jeu") return; const e = E(); if (!e?.phase) { montrer(el("p", { class: "milieu doux" }, "La partie démarre…")); return; }
  document.body.classList.add("en-jeu");
  const k = [e.id, e.n, e.phase, e.main, e.bloques?.length, e.tv, e.pause].join();
  if (k === cle) return; const neuve = !cle || cle.split(",")[1] !== String(e.n); cle = k; minuteurs.forEach(clearTimeout); minuteurs = [];
  if (neuve) rejeu = null;
  titre.textContent = e.phase === "fin" ? "Résultat" : `Question ${e.n + 1} sur ${e.total}`;
  if (!(MOI() in e.scores)) return montrer(el("p", { class: "milieu doux" }, "La partie a commencé sans toi. Tu joueras la prochaine."));
  ({ question, choix, revele, scores, fin })[e.phase](e); pied();
}
const enonce = e => !e.tv && el("div", { class: "enonce" }, el("span", {}, e.theme), el("h2", {}, e.q));
const TYPES = { buzz: ["Au buzzer", "Le plus rapide répond"], tous: ["Pour tous", "Choisis ta réponse"], vf: ["Vrai ou faux", "Tout le monde répond"] };
function question(e) {
  const pret = () => e.type === "buzz" ? buzzer(e) : reponses(e);
  if (L.maintenant() >= e.debut || e.lu) return pret(); // e.lu : la question reprend après une erreur
  montrer(el("div", { class: "milieu annonce t-" + e.type }, el("small", {}, e.theme), el("h2", {}, TYPES[e.type][0]), el("p", {}, TYPES[e.type][1]), e.double && el("p", { class: "double" }, "Dernière question, points doublés"), e.tv && el("p", { class: "doux" }, "Regarde la TV")));
  plusTard(pret, e.debut);
}
function buzzer(e) {
  const bloque = e.bloques.includes(MOI()), n = e.n, tour = e.bloques.length;
  const b = el("button", { type: "button", class: "buzzer", disabled: bloque, "aria-label": "Buzzer" }, el("i"), el("b"));
  const mot = el("p", { class: "sous" }, bloque ? "Raté, tu es bloqué pour cette question" : e.perdu ? `${joueur(e.perdu).pseudo} s'est trompé. À toi ?` : "Buzze dès que tu sais");
  b.onpointerdown = ev => {
    ev.preventDefault(); if (b.classList.contains("appuye") || b.disabled) return;
    const t = L.maintenant(); if (t < e.debut) return; b.classList.add("appuye"); vibrer(60); mot.textContent = "Buzzé !";
    L.envoyer("hote", "buzz", { n, t }); setTimeout(() => { if (b.isConnected && E()?.phase === "question" && E().bloques.length === tour) { b.classList.remove("appuye"); mot.textContent = "Ton appui n'est pas arrivé. Réessaie."; } }, L.lent ? 5000 : 2000);
  };
  b.onclick = ev => { if (!ev.detail) b.onpointerdown(ev); }; // clavier
  montrer(enonce(e), el("div", { class: "zone-buzzer" }, b), mot);
}
function grille(e, touchable, { choisi = -1, bonne = -1 } = {}) {
  return el("div", { class: "grille " + (e.type === "vf" ? "deux" : "") }, e.choix.map((c, i) => {
    const b = el("button", { type: "button", class: `rep c${e.type === "vf" ? "v" + i : i}` + (i === choisi ? " choisi" : "") + (bonne >= 0 ? i === bonne ? " juste" : " faux" : ""), disabled: !touchable || e.rates.includes(i) }, e.type !== "vf" && el("i", {}, "ABCD"[i]), el("span", {}, c));
    b.onpointerdown = ev => { if (ev.button) return; touchable?.(i); }; b.onclick = ev => { if (!ev.detail) touchable?.(i); }; return b;
  }));
}
function reponses(e) {
  const mot = el("p", { class: "sous" }, "Plus tu es rapide, plus tu marques");
  let g; const choisir = c => {
    if (rejeu) return; rejeu = { n: e.n, c, t: L.maintenant() }; vibrer(30); L.envoyer("hote", "rep", rejeu);
    const x = grille(e, null, { choisi: c }); g.replaceWith(x); g = x; mot.textContent = "Réponse envoyée";
  };
  g = grille(e, rejeu ? null : choisir, { choisi: rejeu?.c ?? -1 }); if (rejeu) mot.textContent = "Réponse envoyée";
  montrer(enonce(e), g, mot);
  plusTard(() => { if (!rejeu && g.isConnected) { const x = grille(e, null); g.replaceWith(x); g = x; mot.textContent = "Trop tard"; } }, e.fin);
}
function choix(e) {
  if (e.main !== MOI()) return montrer(enonce(e), el("div", { class: "milieu" }, el("span", { class: "av geant" }, Compte.avatar(joueur(e.main))), el("h2", {}, `${joueur(e.main).pseudo} a la main`), el("p", { class: "doux" }, "S'il y a une erreur, tu pourras buzzer.")));
  vibrer([40, 40, 40]); const barre = el("div", { class: "barre" }, el("i", { style: `animation-duration:${e.duree}ms;animation-delay:${Math.min(0, e.fin - e.duree - L.maintenant())}ms` }));
  let fait = false; montrer(enonce(e), el("h2", { class: "centre" }, "À toi de répondre !"), barre, grille(e, c => { if (fait) return; fait = true; vibrer(30); rejeu = { n: e.n, c, t: L.maintenant() }; L.envoyer("hote", "rep", rejeu); const g = scene.querySelector(".grille"); g.replaceWith(grille(e, null, { choisi: c })); }));
}
function revele(e) {
  const g = e.gains[MOI()] ?? 0, r = e.reponses?.[MOI()], rang = Moteur.classement(e).find(j => j.id === MOI());
  montrer(el("div", { class: "milieu bilan " + (g > 0 ? "gagne" : g < 0 ? "perdu" : "") }, el("b", { class: "gain" }, g ? signe(g) : "0"), el("p", {}, g > 0 ? "Bonne réponse !" : e.type !== "buzz" && r === undefined ? "Tu n'as pas répondu" : g < 0 || r !== undefined ? "Raté" : "Rien pour toi cette fois"),
    el("div", { class: "juste-rep" }, el("small", {}, e.tv ? "La réponse" : e.q), el("strong", {}, e.choix[e.bonne]), e.info && el("p", {}, e.info)),
    el("p", { class: "doux" }, `${moins(rang.score)} points, ${rang.rang === 1 ? "1er" : rang.rang + "e"} sur ${e.gens.length}`)), bas = el("div", { class: "bas" }));
}
function tableau(e) { return el("ol", { class: "liste rangs" }, Moteur.classement(e).map(j => el("li", { class: j.id === MOI() ? "moi" : "" }, el("em", {}, j.rang), el("span", { class: "av" }, Compte.avatar(joueur(j.id))), el("b", {}, j.pseudo), el("strong", {}, moins(j.score))))); }
function scores(e) { montrer(el("h2", { class: "centre" }, "Classement"), tableau(e), bas = el("div", { class: "bas" })); }
function fin(e) {
  const l = Moteur.classement(e), g = l.filter(j => j.rang === 1 && j.score > 0), gagne = g.some(j => j.id === MOI());
  if (memo.comptee !== e.id) { memo.comptee = e.id; garder(); Compte.terminer(JEU, gagne, { points: e.scores[MOI()] }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
  montrer(el("h2", { class: "centre grand" }, !g.length ? "Personne n'a marqué" : gagne ? (g.length > 1 ? "Victoire partagée !" : "Tu as gagné !") : g.length > 1 ? "Égalité en tête" : `${g[0].pseudo} gagne !`), tableau(e),
    el("p", { class: "doux centre" }, `Tu as eu ${e.justes[MOI()] ?? 0} bonne${(e.justes[MOI()] ?? 0) > 1 ? "s" : ""} réponse${(e.justes[MOI()] ?? 0) > 1 ? "s" : ""}.`), bilan, bas = el("div", { class: "bas" }));
}
// Les boutons du bas : seulement chez l'hôte, et seulement entre deux questions.
function pied() {
  const e = E(); if (!bas?.isConnected || !e?.phase) return;
  if (e.phase === "fin") bas.replaceChildren(s.estHote ? bouton("Rejouer", () => s.rejouer().catch(x => signaler(Salon.phrase(x))), "fort") : el("p", {}, "L'hôte peut relancer une partie"), bouton("Quitter", () => s.quitter().finally(partir), "lien"));
  else if (s.estHote) bas.replaceChildren(bouton(e.pause ? "Reprendre" : "Pause", () => { const x = { ...E(), pause: !E().pause }; if (x.phase === "revele" || x.phase === "scores") { x.fin = Math.max(x.fin, L.maintenant() + 1500); ecrire(x); } }, e.pause ? "fort" : ""));
  else if (e.pause) bas.replaceChildren(el("p", {}, "Pause")); else bas.replaceChildren();
}
function partir() { s = L = null; quitterEcran(); }
document.getElementById("retour").onclick = ev => {
  if (!s) return; ev.preventDefault();
  if (E()?.phase === "fin") return void s.quitter().finally(partir);
  ouvrir(el("h2", {}, "Quitter la partie ?"), el("p", { class: "doux" }, "Les autres continuent sans toi. Tes points de cette partie ne compteront pas."), bouton("Quitter", () => { fenetre.close(); s.quitter().finally(partir); }, "fort"), bouton("Rester", () => fenetre.close()));
};
accueil();
// Ouvert par le QR code de la TV : on entre tout de suite, le code est déjà rempli.
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
