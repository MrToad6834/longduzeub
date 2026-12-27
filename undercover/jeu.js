// Les écrans de l'Undercover, sur un seul téléphone ou en ligne. Les règles sont dans moteur.js.
{
const JEU = "Undercover";
const ROLES = {
  civil: { nom: "Civil", un: "un civil", texte: "Il a le même mot que la majorité. Il cherche les infiltrés, sans trop en dire." },
  undercover: { nom: "Undercover", un: "un undercover", texte: "Son mot est très proche de celui des civils, et il ne sait pas qu'il est l'intrus. À lui de le comprendre." },
  blanc: { nom: "Mister White", un: "Mister White", texte: "Il n'a aucun mot et il improvise. S'il est éliminé, il peut encore gagner en devinant le mot des civils." },
  juge: { nom: "Le Juge", texte: "En cas d'égalité au vote, c'est lui qui choisit qui sort.", bref: "Tu tranches les égalités." },
  fantome: { nom: "Le Fantôme", texte: "Une fois éliminé, il continue à voter.", bref: "Éliminé, tu votes encore." },
  vengeur: { nom: "Le Vengeur", texte: "Quand il est éliminé, il emporte quelqu'un avec lui.", bref: "Éliminé, tu emportes quelqu'un." },
  mime: { nom: "Le Mime", texte: "Un tour sur deux, il mime son indice sans parler. En ligne, il l'écrit seulement en émojis.", bref: "Un tour sur deux, tu mimes ton indice." },
  amoureux: { nom: "Les Amoureux", texte: "Deux joueurs sont liés : si l'un est éliminé, l'autre sort aussi.", bref: "" },
  bouffon: { nom: "Le Bouffon", texte: "S'il est le premier éliminé par un vote, il marque 3 points de bonus.", bref: "Fais-toi éliminer en premier." },
};
const $ = (s, r = document) => r.querySelector(s);
const e = t => String(t ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
const de = n => /^[aeiouhàâéèêëîïôöùûü]/i.test(n) ? `d'${n}` : `de ${n}`;
const son = n => { try { Sons.jouer(n); } catch {} };
const scene = $("#scene"), fenetre = $("#fenetre");
document.body.insertAdjacentHTML("afterbegin", Dessins.reserve);

/* ---------- Ce que le téléphone retient ---------- */
const CLE = "longduzeub.undercover";
const memo = {
  joueurs: null, scores: {}, vues: [], maison: [], partie: null, compte: "",
  options: { auto: true, undercovers: 1, blancs: 0, pouvoirs: ["juge", "fantome"], categories: Object.keys(MOTS), chrono: 0, ecrit: true },
};
try {
  const g = JSON.parse(localStorage.getItem(CLE)) ?? {};
  Object.assign(memo, g, { options: { ...memo.options, ...g.options } });
} catch {}
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };
const o = memo.options;
o.categories = o.categories.filter(c => MOTS[c] || c === "Nos mots");
if (!memo.joueurs) { const p = Compte.moi().pseudo; memo.joueurs = p ? [{ id: "moi", pseudo: p }] : []; }

let ecran = "accueil", etat = null, salon = null, amis = [], choix = "", cle = "", arrets = [];
let chronoFin = 0, chronoTic, suspense = "", minuteries = [];

/* ---------- Joueurs et photos ---------- */
const enLigne = () => !!salon;
const moi = () => enLigne() ? salon.moi : "moi";
const pseudo = id => (etat?.joueurs ?? memo.joueurs).find(j => j.id === id)?.pseudo ?? "";
function fiche(id) {
  if (enLigne()) return salon.joueurs.find(j => j.id === id) ?? { pseudo: pseudo(id) };
  if (id === "moi") return { ...Compte.moi(), pseudo: pseudo(id) || Compte.moi().pseudo };
  return amis.find(j => "g-" + j.id === id) ?? { pseudo: pseudo(id) };
}
// Sans photo, chacun a sa couleur pour se repérer.
const COULEURS = ["#c8414f", "#2f7de1", "#2f8f4e", "#8a4be0", "#c46a12", "#0f8a94", "#c2368a", "#6b7390"];
const av = (id, c = "") => `<span class="av ${c}" data-av="${e(id)}"></span>`;
function photos(racine) { 
  for (const s of racine.querySelectorAll("[data-av]")) {
    const a = Compte.avatar(fiche(s.dataset.av)), i = (etat?.joueurs ?? memo.joueurs).findIndex(j => j.id === s.dataset.av);
    if (!a.querySelector("img") && i >= 0) a.style.background = COULEURS[i % COULEURS.length];
    s.replaceChildren(a);
  }
}
Compte.joueurs().then(l => { amis = l.filter(j => !j.toi); if (ecran === "preparer") preparer(); else photos(scene); }).catch(() => {});

/* ---------- Affichage ---------- */
function montrer(html, { titre = JEU, retour = true, nouvelle = true } = {}) {
  const champ = $("#texte"), garde = champ && champ.dataset.cle === cle ? { v: champ.value, f: document.activeElement === champ } : null;
  scene.innerHTML = html;
  $("#titre").textContent = titre;
  $("#retour").setAttribute("aria-label", retour ? "Retour" : "Retour au menu");
  photos(scene);
  const c2 = $("#texte");
  if (garde && c2) { c2.value = garde.v; if (garde.f) c2.focus(); }
  if (nouvelle) scrollTo(0, 0);
}
function ouvrir(html) {
  fenetre.innerHTML = `<div class="dedans">${html}</div>`; photos(fenetre);
  if (!fenetre.open) fenetre.showModal();
  fenetre.scrollTop = 0;
}
const fermer = () => fenetre.open && fenetre.close();
fenetre.addEventListener("click", ev => { if (ev.target === fenetre) fermer(); });
fenetre.addEventListener("close", () => { fenetre.innerHTML = ""; });
const btn = (a, t, c = "", v = "", plus = "") => `<button type="button" class="btn ${c}" data-a="${a}" data-v="${e(v)}" ${plus}>${t}</button>`;

/* ---------- Accueil ---------- */
function accueil() {
  ecran = "accueil"; etat = null; Musique.jouer("enquete");
  montrer(`<div class="affiche"><i class="p3">${Dessins.role("blanc")}</i><i class="p2">${Dessins.role("civil")}</i><i class="p4">${Dessins.role("vengeur")}</i><i class="p1">${Dessins.role("undercover")}</i></div>
<p class="accroche">Tout le monde a le même mot. Sauf un.</p>
${memo.partie ? btn("reprendre", "Reprendre la partie", "fort large") : ""}
<div class="modes">
<button type="button" class="mode" data-a="local"><svg viewBox="0 0 48 48" aria-hidden="true"><rect x="14" y="4" width="20" height="40" rx="5" fill="url(#u-ruban)"/><rect x="17" y="9" width="14" height="27" rx="2" fill="#1b1b30"/><circle cx="24" cy="40" r="1.800" fill="#fff"/></svg><b>Un seul téléphone</b><span>On se le passe, de 3 à 16 joueurs</span></button>
<button type="button" class="mode" data-a="enligne"><svg viewBox="0 0 48 48" aria-hidden="true"><g><rect x="3" y="10" width="15" height="29" rx="4" fill="url(#u-civil-c)"/><rect x="30" y="10" width="15" height="29" rx="4" fill="url(#u-bouffon-c)"/><rect x="15" y="4" width="18" height="36" rx="4.500" fill="url(#u-ruban)"/><rect x="18" y="8.500" width="12" height="24" rx="1.500" fill="#1b1b30"/></g></svg><b>Chacun le sien</b><span>En ligne, avec un code de salon</span></button>
</div>
${btn("regles", "Les règles et les rôles", "lien large")}`, { retour: false });
}
function regles() {
  const carte = r => `<li>${Dessins.role(r)}<div><b>${ROLES[r].nom}</b><span>${ROLES[r].texte}</span></div></li>`;
  ouvrir(`<h2>Comment on joue</h2>
<ol class="etapes"><li>Chacun découvre son mot en secret.</li><li>À tour de rôle, chacun donne un indice sur son mot, en un mot.</li><li>On discute, puis on vote pour éliminer un suspect.</li><li>Les civils gagnent quand tous les infiltrés sont sortis. Les infiltrés gagnent s'il ne reste qu'un civil.</li></ol>
<h2>Les camps</h2><ul class="roles">${["civil", "undercover", "blanc"].map(carte).join("")}</ul>
<h2>Les pouvoirs</h2><p class="doux">Ils s'ajoutent au camp. Un civil comme un infiltré peut en recevoir un.</p>
<ul class="roles">${Moteur.POUVOIRS.map(carte).join("")}</ul>
<h2>Les points</h2><p class="doux">Victoire des civils : ${Moteur.POINTS.civil} points chacun. Victoire des infiltrés : ${Moteur.POINTS.undercover} points chacun. Mister White devine le mot : ${Moteur.POINTS.devine} points pour lui seul.</p>
<div class="bas">${btn("fermer", "Compris", "fort large")}</div>`);
}

/* ---------- Réglages, partagés entre la préparation et la salle d'attente ---------- */
let zoneOptions = null, nombre = () => 3;
function composition(n) {
  if (o.auto) return Moteur.conseil(n);
  const max = Moteur.maxInfiltres(n);
  let undercovers = Math.min(o.undercovers, max), blancs = Math.min(o.blancs, max - undercovers);
  if (undercovers + blancs < 1) undercovers = 1;
  return { undercovers, blancs };
}
const motsMaison = () => memo.maison.map(p => p.join(" / "));
function options(avecEcrit) {
  const n = Math.max(3, nombre()), c = composition(n), max = Moteur.maxInfiltres(n), total = c.undercovers + c.blancs;
  const compteur = (cle, r) => `<div class="compteur">${Dessins.role(r)}<b>${ROLES[r].nom}</b><div>
<button type="button" data-a="moins" data-v="${cle}" aria-label="Moins : ${ROLES[r].nom}" ${c[cle] < 1 || total < 2 ? "disabled" : ""}>−</button><output>${c[cle]}</output>
<button type="button" data-a="plus" data-v="${cle}" aria-label="Plus : ${ROLES[r].nom}" ${total >= max ? "disabled" : ""}>+</button></div></div>`;
  return `<h2>Les infiltrés</h2><p class="doux">Pour ${pl(n, "joueur")} : ${pl(n - total, "civil")} contre ${pl(total, "infiltré")}${o.auto ? ", dosage conseillé" : ""}.</p>
${compteur("undercovers", "undercover")}${compteur("blancs", "blanc")}${o.auto ? "" : btn("auto", "Revenir au dosage conseillé", "lien large")}
<h2>Les pouvoirs</h2><div class="pouvoirs">${Moteur.POUVOIRS.map(p => {
    const min = Moteur.MINIMUM[p] ?? 3, on = o.pouvoirs.includes(p);
    return `<button type="button" data-a="pouvoir" data-v="${p}" aria-pressed="${on}">${Dessins.role(p)}<b>${ROLES[p].nom}</b><span>${n < min ? `À partir de ${min} joueurs` : { juge: "Tranche les égalités", fantome: "Vote même éliminé", vengeur: "Emporte quelqu'un", mime: "Mime un tour sur deux", amoureux: "Sortent ensemble", bouffon: "Veut sortir en premier" }[p]}</span></button>`;
  }).join("")}</div>
<h2>Les mots</h2><div class="puces">${[...Object.keys(MOTS), "Nos mots"].map(c => `<button type="button" data-a="categorie" data-v="${e(c)}" aria-pressed="${o.categories.includes(c)}">${e(c)}${c === "Nos mots" ? ` (${memo.maison.length})` : ""}</button>`).join("")}</div>
${btn("maison", "Ajouter nos propres mots", "large")}
<h2>Le débat</h2><div class="puces">${[[0, "Sans chrono"], [60, "1 min"], [120, "2 min"], [180, "3 min"]].map(([s, t]) => `<button type="button" data-a="chrono" data-v="${s}" aria-pressed="${o.chrono === s}">${t}</button>`).join("")}</div>
${avecEcrit ? `<h2>Les indices</h2><div class="puces"><button type="button" data-a="ecrit" data-v="1" aria-pressed="${o.ecrit}">Écrits dans l'app</button><button type="button" data-a="ecrit" data-v="" aria-pressed="${!o.ecrit}">Dits à voix haute</button></div>` : ""}`;
}
const redessiner = () => { garder(); if (ecran === "preparer") preparer(false); else if (zoneOptions) zoneOptions.innerHTML = options(true); };
function maison() {
  ouvrir(`<h2>Nos mots</h2><p class="doux">Ajoute des mots proches : vos potes, vos profs, vos soirées. Ils restent sur ce téléphone.</p>
<form id="fmaison"><input class="champ" id="m1" maxlength="30" placeholder="Premier mot" aria-label="Premier mot" required autocomplete="off"><input class="champ" id="m2" maxlength="30" placeholder="Mot proche" aria-label="Mot proche" required autocomplete="off"><button class="btn fort">Ajouter</button></form>
<ul class="paires">${memo.maison.map((p, i) => `<li><span>${e(p[0])} / ${e(p[1])}</span><button type="button" data-a="oter-paire" data-v="${i}" aria-label="Retirer ${e(p[0])}">${croix}</button></li>`).join("") || "<li><span class='doux'>Aucune paire pour l'instant.</span></li>"}</ul>
<div class="bas">${btn("fermer", "Terminé", "large")}</div>`);
}
const croix = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`;

/* ---------- Préparation sur un seul téléphone ---------- */
function preparer(nouvelle = true) {
  ecran = "preparer"; nombre = () => memo.joueurs.length;
  const pris = new Set(memo.joueurs.map(j => j.id)), n = memo.joueurs.length;
  const reste = [...(Compte.moi().pseudo && !pris.has("moi") ? [{ id: "moi", pseudo: Compte.moi().pseudo }] : []), ...amis.map(j => ({ id: "g-" + j.id, pseudo: j.pseudo })).filter(j => !pris.has(j.id))];
  montrer(`<h2>Les joueurs</h2><p class="doux">Dans l'ordre où vous êtes assis.</p>
<ul class="gens">${memo.joueurs.map(j => `<li>${av(j.id)}<b>${e(j.pseudo)}</b><button type="button" data-a="oter" data-v="${e(j.id)}" aria-label="Retirer ${e(j.pseudo)}">${croix}</button></li>`).join("")}</ul>
<form id="fjoueur"><input class="champ" id="nom" maxlength="16" placeholder="Ajouter un prénom" aria-label="Ajouter un prénom" autocomplete="off" autocapitalize="words" enterkeyhint="done" required><button class="btn">Ajouter</button></form>
<p class="alerte" id="alerte" role="status"></p>
${reste.length ? `<div class="puces amis">${reste.map(j => `<button type="button" data-a="ami" data-v="${e(j.id)}">${av(j.id)}${e(j.pseudo)}</button>`).join("")}</div>` : ""}
${options(false)}
${Object.values(memo.scores).some(Boolean) ? btn("zero", "Remettre les scores à zéro", "lien large") : ""}
<div class="bas">${n < 3 ? `<p>Encore ${pl(3 - n, "joueur")} pour commencer</p>` : ""}${btn("distribuer", "Distribuer les mots", "fort large", "", n < 3 ? "disabled" : "")}</div>`, { titre: "Préparer la partie", nouvelle });
}

/* ---------- Lancer une partie ---------- */
function tirerPaire() {
  const toutes = o.categories.flatMap(c => c === "Nos mots" ? memo.maison : MOTS[c] ?? []);
  const sac = toutes.length ? toutes : Object.values(MOTS).flat();
  let neuves = sac.filter(p => !memo.vues.includes(p.join("/")));
  if (!neuves.length) { const s = new Set(sac.map(p => p.join("/"))); memo.vues = memo.vues.filter(v => !s.has(v)); neuves = sac; }
  const p = neuves[Math.floor(Math.random() * neuves.length)];
  memo.vues.push(p.join("/"));
  return p;
}
function nouvelle(joueurs, scores) {
  const paire = tirerPaire(); garder();
  const p = Moteur.creer({ joueurs, paire, options: { ...composition(joueurs.length), pouvoirs: o.pouvoirs, chrono: o.chrono, ecrit: enLigne() && o.ecrit } });
  return { ...p, numero: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), scores };
}
const total = (p = etat) => { const s = { ...p.scores }; for (const id in p.gains) s[id] = (s[id] ?? 0) + p.gains[id]; return s; };

function lancer() {
  if (enLigne()) {
    const js = salon.joueurs.map(j => ({ id: j.id, pseudo: j.pseudo }));
    if (js.length < 3) return ouvrir(`<h2>Pas assez de joueurs</h2><p class="doux">Il faut être au moins 3 dans le salon.</p><div class="bas">${btn("fermer", "D'accord", "fort large")}</div>`);
    publier(nouvelle(js, scores));
  } else {
    memo.scores = etat?.phase === "fin" ? total() : memo.scores;
    etat = nouvelle(memo.joueurs, memo.scores); ecran = "partie"; sauver(); jouerEcran();
  }
}
const sauver = () => { memo.partie = etat && etat.phase !== "fin" ? etat : null; if (etat?.phase === "fin") memo.scores = total(); garder(); };

function agir(action) {
  if (enLigne()) return salon.agir(action.type, { ...action, repere: repere(etat) }).catch(() => signaler("Pas envoyé. Vérifie ta connexion, puis réessaie."));
  const s = Moteur.jouer(etat, action);
  if (s === etat) return;
  etat = s; sauver(); jouerEcran();
}

/* ---------- En ligne ----------
   L'hôte fait tourner le moteur. Il écrit pour tous la partie sans les secrets, pour chacun son mot,
   et dans le canal « arbitre » la partie entière, que seul l'hôte (ou son remplaçant) peut lire. */
let maitre = null, scores = {}, brut = "";
const pause = ms => new Promise(ok => setTimeout(ok, ms));
function publier(p) {
  const debut = p.numero !== maitre?.numero; maitre = p;
  salon.ecrireTout({
    etat: { partie: Moteur.public(p) }, canaux: { arbitre: { membres: [salon.moi], data: p } },
    ...(debut ? { prives: Object.fromEntries(p.joueurs.map(j => [j.id, { numero: p.numero, ...Moteur.prive(p, j.id) }])) } : {}),
  }).catch(() => signaler("La partie n'a pas été envoyée aux autres. Vérifie ta connexion."));
}
const HOTE = ["suite", "forcer", "accepter"];
async function recevoirAction({ de: id, type, data }) {
  const s = salon;
  for (let i = 0; !maitre && i < 100 && salon === s; i++) await pause(100);
  if (!s || salon !== s || !s.estHote || !maitre) return;
  const p = maitre, dernier = p.sortis.at(-1)?.id;
  if (HOTE.includes(type) ? id !== s.hote : ["deviner", "venger"].includes(type) ? id !== dernier : type === "trancher" ? p.secrets[id]?.pouvoir !== "juge" || !p.vivants.includes(id) : !["vu", "indice", "vote"].includes(type)) return;
  // Un bouton pressé deux fois, ou trop tard, ne doit pas agir sur l'étape d'après.
  if (type !== "vu" && data?.repere !== repere(p)) return;
  const n = Moteur.jouer(p, { ...data, type, id });
  if (n !== p) publier(n);
}
const repere = p => [p.numero, p.phase, p.tour, p.ici, p.sortis.length, p.bilan?.second ? 1 : 0].join(".");
function recevoir() {
  const p = salon?.etat?.partie; if (!p) return;
  const m = salon.prive?.numero === p.numero ? salon.prive : null, t = JSON.stringify([p, m]);
  if (t === brut) return;
  brut = t;
  etat = { ...p, secrets: p.secrets ?? (m ? { [moi()]: { camp: m.blanc ? "blanc" : "", mot: m.mot, pouvoir: m.pouvoir, amour: m.amour } } : {}) };
  if (etat.phase === "fin") scores = total();
  ecran = "partie"; jouerEcran();
}
const infos = () => enLigne() ? etat : Moteur.public(etat);
function attenteHote() { ecran = "salon"; etat = null; brut = ""; cle = ""; maitre = null; Musique.jouer("enquete"); montrer(`<div class="attente">${Dessins.role("undercover")}<p>L'hôte mélange les mots…</p></div>`); }
async function enligne() {
  if (typeof Salon === "undefined") return ouvrir(`<h2>Le mode en ligne ne se charge pas</h2><p class="doux">Vérifie ta connexion, puis rouvre le jeu.</p><div class="bas">${btn("fermer", "D'accord", "fort large")}</div>`);
  ecran = "salon";
  const s = await Salon.ouvrir({
    jeu: "undercover", titre: JEU, min: 3, max: 16,
    reglages(el, s) {
      nombre = () => s.joueurs?.length ?? 3; zoneOptions = el; el.classList.add("options-salon");
      s.ecouter("joueurs", () => { if (zoneOptions === el && el.isConnected) el.innerHTML = options(true); });
      el.innerHTML = options(true);
    },
  });
  if (!s) { zoneOptions = null; return accueil(); }
  salon = s; scores = {}; attenteHote();
  const debuter = () => { if (s.estHote && !s.etat?.partie) lancer(); };
  const reprendreMain = () => { if (!s.estHote) maitre = null; else if (!maitre && s.canaux.arbitre && s.canaux.arbitre.numero === s.etat?.partie?.numero) maitre = s.canaux.arbitre; };
  s.surAction(recevoirAction);
  arrets = [
    s.ecouter("etat", recevoir), s.ecouter("prive", recevoir), s.ecouter("canaux", reprendreMain),
    s.ecouter("joueurs", () => photos(scene)),
    s.ecouter("hote", () => { reprendreMain(); if (etat) jouerEcran(true); }),
    s.ecouter("attente", attenteHote), s.ecouter("lancement", debuter),
    s.ecouter("fin", raison => { partir(false); ouvrir(`<h2>${raison === "exclu" ? "Tu n'es plus dans le salon" : raison === "perdu" ? "Connexion perdue" : "Le salon est fermé"}</h2><p class="doux">${raison === "perdu" ? "Touche « Chacun le sien » pour reprendre la partie." : "Tu peux créer un autre salon quand tu veux."}</p><div class="bas">${btn("fermer", "D'accord", "fort large")}</div>`); }),
  ];
  debuter();
}
let bulle;
function signaler(t) {
  bulle?.remove(); bulle = document.createElement("p"); bulle.className = "bulle"; bulle.setAttribute("role", "status"); bulle.textContent = t;
  document.body.append(bulle); const b = bulle; setTimeout(() => b.remove(), 5000);
}
function partir(prevenir = true) {
  for (const a of arrets) a?.(); arrets = [];
  if (prevenir) try { salon?.quitter(); } catch {}
  salon = null; maitre = null; zoneOptions = null; etat = null; clearInterval(chronoTic); fermer(); accueil();
}

/* ---------- La carte secrète ---------- */
function dos(id) {
  let im = null;
  try { im = Passe.skin("undercover", enLigne() || id === "moi" ? fiche(id) : undefined)?.image; } catch {}
  return im ? `<img src="${e(im)}" alt="">` : `<div class="motif">${Dessins.role("undercover")}</div>`;
}
const carte = id => `<button type="button" class="secret" data-secret="${e(id)}" aria-label="Garder appuyé pour lire le mot"><span class="tourne"><span class="face dos">${dos(id)}</span><span class="face devant"></span></span></button>
<p class="consigne">Garde le doigt sur la carte pour lire ton mot.</p>`;
function lire(id) {
  const s = Moteur.prive(etat, id), p = ROLES[s.pouvoir];
  return `${s.blanc ? `${Dessins.role("blanc")}<b class="mot">Mister White</b><span>Tu n'as pas de mot. Écoute, bluffe et devine celui des civils.</span>` : `<span>Ton mot</span><b class="mot ${/\S{12}/.test(s.mot) ? "long" : ""}">${e(s.mot)}</b>`}
${p ? `<span class="pv">${Dessins.role(s.pouvoir)}<span><b>${s.amour ? `Amoureux ${e(de(pseudo(s.amour)))}` : p.nom}</b> ${s.amour ? "Si l'un sort, l'autre aussi." : p.bref}</span></span>` : ""}`;
}
let tenue = null;
function tenir(el) {
  tenue = el; $(".devant", el).innerHTML = lire(el.dataset.secret); el.classList.add("ouverte"); son("carte");
  const v = $("#vu"); if (v) setTimeout(() => { v.disabled = false; }, 350);
}
function lacher() { if (!tenue) return; const el = tenue; tenue = null; el.classList.remove("ouverte"); setTimeout(() => { if (tenue !== el) { const d = $(".devant", el); if (d) d.innerHTML = ""; } }, 260); }
document.addEventListener("pointerdown", ev => { const c = ev.target.closest?.(".secret"); if (c) { ev.preventDefault(); try { c.setPointerCapture(ev.pointerId); } catch {} tenir(c); } });
for (const t of ["pointerup", "pointercancel", "blur"]) addEventListener(t, lacher);
document.addEventListener("visibilitychange", lacher);
document.addEventListener("contextmenu", ev => { if (ev.target.closest?.(".secret")) ev.preventDefault(); });
document.addEventListener("keydown", ev => { const c = ev.target.closest?.(".secret"); if (c && !ev.repeat && [" ", "Enter"].includes(ev.key)) { ev.preventDefault(); tenir(c); } });
document.addEventListener("keyup", lacher);

/* ---------- La partie ---------- */
const ilJoue = id => enLigne() ? id === moi() : true;
const meneur = () => !enLigne() || salon.estHote;
const attendre = t => `<p class="patiente"><i></i>${t}</p>`;
const suivant = (t = "Continuer") => meneur() ? btn("suite", t, "fort large") : attendre("L'hôte lance la suite");
const forcer = t => enLigne() && salon.estHote ? btn("forcer", t, "lien large") : "";
const tuiles = (ids, detail = () => "") => `<div class="tuiles">${ids.map(id => `<button type="button" data-a="choisir" data-v="${e(id)}" aria-pressed="${choix === id}">${av(id)}<b>${e(pseudo(id))}</b>${detail(id)}</button>`).join("")}</div>`;
const pastille = id => { const s = etat.sortis.find(x => x.id === id); return s ? Dessins.role(s.camp) : ""; };
const indicesDe = id => etat.indices.filter(i => i.id === id).map(i => `<q>${e(i.texte)}</q>`).join("");

function jouerEcran(memeEcran = false) {
  const nc = repere(etat), neuf = nc !== cle;
  if (neuf) { cle = nc; choix = ""; minuteries.forEach(clearTimeout); minuteries = []; clearInterval(chronoTic); if (!memeEcran) fermer(); }
  (ECRANS[etat.phase] ?? (() => {}))(neuf && !memeEcran);
}
const plateau = (html, neuf, titre) => montrer(html, { nouvelle: neuf, titre: titre ?? `Tour ${etat.tour}` });
const monMot = () => !enLigne() || etat.secrets[moi()] ? btn("mot", enLigne() ? "Revoir mon mot" : "Revoir un mot", "lien large") : "";

const ECRANS = {
  distribution(neuf) {
    Musique.jouer("enquete");
    const id = enLigne() ? moi() : etat.joueurs[etat.vus.length].id;
    const present = etat.joueurs.some(j => j.id === id);
    if (enLigne() && present && !etat.secrets[id]) return plateau(`<div class="attente">${Dessins.role("undercover")}<p>Ton mot arrive…</p></div>`, neuf, "Ton mot secret");
    if (!present || (enLigne() && etat.vus.includes(id))) {
      const m = etat.joueurs.filter(j => !etat.vus.includes(j.id));
      return plateau(`<h2 class="centre">${present ? "C'est noté" : "Tu regardes cette partie"}</h2><p class="doux centre">On attend ${e(m.map(j => j.pseudo).join(", "))}.</p>
<div class="rangee">${etat.joueurs.map(j => av(j.id, etat.vus.includes(j.id) ? "" : "gris")).join("")}</div>${monMot()}<div class="bas">${forcer("Commencer sans attendre")}</div>`, neuf, "Les mots secrets");
    }
    plateau(`<div class="qui">${enLigne() ? "" : "<p>Passe le téléphone à</p>"}${av(id, "grand")}<h2>${e(pseudo(id))}</h2></div>${carte(id)}
<div class="bas">${btn("vu", enLigne() ? "J'ai lu mon mot" : "J'ai lu, je cache", "fort large", id, `id="vu" disabled`)}</div>`, neuf, enLigne() ? "Ton mot secret" : `Mot ${etat.vus.length + 1} sur ${etat.joueurs.length}`);
  },
  indices(neuf) {
    Musique.jouer("enquete"); if (neuf && etat.ici === 0) son("gong"); else if (neuf && enLigne() && ilJoue(etat.ordre[etat.ici])) son("alerte");
    const id = etat.ordre[etat.ici], p = infos(), mime = p.mime === id, a = ilJoue(id), apres = etat.ordre[etat.ici + 1], ecrit = etat.options.ecrit;
    const consigne = mime ? (ecrit ? "Le Mime n'a droit qu'aux émojis ce tour-ci." : "Le Mime mime son indice, sans un mot.") : a ? (ecrit ? "Écris un indice sur ton mot, en un mot." : "Donne un indice sur ton mot, en un mot.") : "donne son indice";
    plateau(`<div class="qui tour">${av(id, "geant")}<h2>${enLigne() && a ? "À toi" : e(pseudo(id))}</h2><p>${consigne}</p>${mime ? `<i class="signe">${Dessins.role("mime")}</i>` : ""}</div>
${ecrit && a ? `<form id="findice"><input class="champ" id="texte" data-cle="${cle}" maxlength="40" placeholder="${mime ? "Tes émojis" : "Ton indice"}" aria-label="Ton indice" autocomplete="off" required><button class="btn fort">Envoyer</button></form><p class="alerte" id="alerte" role="status"></p>` : ""}
${ecrit ? `<ul class="fil">${etat.indices.map(i => `<li>${av(i.id)}<b>${e(pseudo(i.id))}</b><q>${e(i.texte)}</q></li>`).reverse().join("")}</ul>` : `<div class="rangee">${etat.ordre.map((x, i) => av(x, i < etat.ici ? "fait" : i === etat.ici ? "ici" : "")).join("")}</div>`}
${monMot()}<div class="bas">${!ecrit && a ? btn("indice", apres ? `Au tour ${e(de(pseudo(apres)))}` : "Passer au vote", "fort large", id) : ""}${enLigne() && !a ? forcer(`Passer le tour ${e(de(pseudo(id)))}`) : ""}</div>`, neuf);
  },
  vote(neuf) {
    Musique.jouer("vote"); if (neuf) son("vote");
    const cibles = etat.candidats.length ? etat.candidats : etat.vivants, p = infos(), second = !!etat.bilan?.second;
    const fant = etat.sortis.filter(s => s.pouvoir === "fantome").map(s => s.id);
    const titre = second ? "Égalité, on revote" : "Qui est l'infiltré ?";
    if (neuf) { chronoFin = etat.options.chrono ? Date.now() + etat.options.chrono * 1000 : 0; }
    const chrono = etat.options.chrono ? `<button type="button" class="chrono" data-a="pause" aria-label="Chrono du débat"><span id="temps"></span></button>` : "";
    let corps;
    if (!enLigne()) corps = `<p class="doux centre">Débattez, puis votez à main levée. Touche le joueur qui sort.</p>${tuiles(cibles)}${monMot()}
<div class="bas">${btn("designer", choix ? `Éliminer ${e(pseudo(choix))}` : "Choisis un joueur", "fort large", "", choix ? "" : "disabled")}${btn("egalite", second ? "Encore égalité, personne ne sort" : "Égalité", "large")}</div>`;
    else {
      const fait = p.ontVote.includes(moi()), droit = p.votants.includes(moi());
      const nb = `${p.ontVote.length} vote${p.ontVote.length > 1 ? "s" : ""} sur ${p.votants.length}`;
      corps = !droit || fait
        ? `<p class="doux centre">${fait ? "Ton vote est enregistré." : "Tu regardes le vote."} ${nb}.</p><div class="rangee">${p.votants.map(x => av(x, p.ontVote.includes(x) ? "fait" : "gris")).join("")}</div>${monMot()}<div class="bas">${forcer("Clore le vote maintenant")}</div>`
        : `<p class="doux centre">Débattez, puis vote en secret. ${nb}.</p>${tuiles(cibles.filter(x => x !== moi()), indicesDe)}${monMot()}<div class="bas">${btn("voter", choix ? `Voter contre ${e(pseudo(choix))}` : "Choisis un joueur", "fort large", "", choix ? "" : "disabled")}${forcer("Clore le vote maintenant")}</div>`;
    }
    plateau(`<h2 class="centre">${titre}</h2>${chrono}${fant.length ? `<p class="note">${Dessins.role("fantome")}<span>${e(fant.map(pseudo).join(" et "))} vote encore.</span></p>` : ""}${corps}`, neuf);
    if (chrono) battre();
  },
  juge(neuf) {
    Musique.jouer("vote"); if (neuf) son("pouvoir");
    const a = !enLigne() || (etat.vivants.includes(moi()) && etat.secrets[moi()]?.pouvoir === "juge");
    plateau(`<div class="entree">${Dessins.role("juge")}<h2>Égalité</h2><p>${enLigne() ? (a ? "Tu es le Juge. Qui sort ?" : "Le Juge choisit qui sort.") : "Le Juge se montre et choisit qui sort."}</p></div>
${a ? tuiles(etat.candidats) + `<div class="bas">${btn("trancher", choix ? `Éliminer ${e(pseudo(choix))}` : "Choisis un joueur", "fort large", "", choix ? "" : "disabled")}</div>` : attendre("Le Juge réfléchit") + `<div class="bas">${forcer("Passer, personne ne sort")}</div>`}`, neuf);
  },
  revelation(neuf) {
    Musique.jouer(null);
    const s = etat.sortis.at(-1), n = e(pseudo(s.id)), c = etat.numero + s.id, court = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const cause = { vote: "quitte la partie", juge: "sort, le Juge a tranché", vengeance: "part avec le Vengeur", amour: "sort par amour" }[s.cause];
    const joue = suspense !== c; suspense = c;
    const votes = enLigne() && s.cause !== "amour" && s.cause !== "vengeance" && etat.bilan ? `<ul class="bulletins">${Object.entries(etat.bilan.votes).map(([a, b]) => `<li>${av(a)}<span>${e(pseudo(a))} a voté contre <b>${e(pseudo(b))}</b></span></li>`).join("")}</ul>` : "";
    plateau(`<div class="revele ${joue ? "suspense" : ""}"><p>${av(s.id)}<span><b>${n}</b> ${cause}</span></p><div class="perso">${Dessins.role(s.camp)}</div>
<div class="verdict"><h2>C'était ${ROLES[s.camp].un}</h2>${s.pouvoir ? `<p class="note">${Dessins.role(s.pouvoir)}<span>${s.pouvoir === "amoureux" ? `En couple avec ${e(pseudo(s.amour))}` : ROLES[s.pouvoir].nom}</span></p>` : ""}${votes}</div></div>
<div class="bas ${joue ? "apres" : ""}">${suivant()}</div>`, neuf);
    if (joue) {
      Musique.roulement();
      minuteries.push(setTimeout(() => { scene.querySelector(".suspense")?.classList.replace("suspense", "eclat"); son(s.camp === "civil" ? "mort" : "revele"); try { Sons.vibrer([60]); } catch {} }, court ? 300 : 1550));
    }
  },
  personne(neuf) {
    Musique.jouer("enquete"); if (neuf) son("echec");
    plateau(`<div class="entree">${Dessins.role("civil")}<h2>Personne ne sort</h2><p>Le vote n'a pas départagé les suspects. Nouveau tour d'indices.</p></div><div class="bas">${suivant("Tour suivant")}</div>`, neuf);
  },
  blanc(neuf) {
    Musique.jouer("vote");
    const id = etat.sortis.at(-1).id, a = ilJoue(id);
    plateau(`<div class="entree">${Dessins.role("blanc")}<h2>${enLigne() && a ? "Ta dernière chance" : `La dernière chance ${e(de(pseudo(id)))}`}</h2><p>${a ? "Quel est le mot des civils ?" : "Mister White cherche le mot des civils."}</p></div>
${a ? `<form id="fblanc"><input class="champ" id="texte" data-cle="${cle}" maxlength="40" placeholder="Le mot des civils" aria-label="Le mot des civils" autocomplete="off" required><button class="btn fort">Valider</button></form>` : attendre("Réponse en cours")}<div class="bas">${enLigne() && !a ? forcer("Passer sa réponse") : ""}</div>`, neuf);
  },
  reponse(neuf) {
    Musique.jouer(null);
    const r = etat.reponse; if (neuf) son(r.juste ? "succes" : "echec");
    plateau(`<div class="entree">${Dessins.role("blanc")}<p>${e(pseudo(r.id))} ${r.texte ? "propose" : "ne répond pas"}</p>${r.texte ? `<h2 class="propose">${e(r.texte)}</h2>` : ""}<p class="${r.juste ? "bon" : "faux"}">${r.juste ? "C'est le mot des civils" : "Ce n'est pas le mot des civils"}</p></div>
<div class="bas">${suivant(r.juste ? "Voir le résultat" : "Continuer")}${!r.juste && r.texte && meneur() ? btn("accepter", "Compter la réponse juste quand même", "lien large") : ""}</div>`, neuf);
  },
  vengeance(neuf) {
    Musique.jouer("vote"); if (neuf) son("pouvoir");
    const id = etat.sortis.at(-1).id, a = ilJoue(id);
    plateau(`<div class="entree">${Dessins.role("vengeur")}<h2>La vengeance ${e(de(pseudo(id)))}</h2><p>${a ? (enLigne() ? "Qui emportes-tu avec toi ?" : `${e(pseudo(id))} choisit qui emporter.`) : "Le Vengeur choisit qui emporter."}</p></div>
${a ? tuiles(etat.vivants) + `<div class="bas">${btn("venger", choix ? `Emporter ${e(pseudo(choix))}` : "Choisis un joueur", "fort large", "", choix ? "" : "disabled")}</div>` : attendre("Choix en cours") + `<div class="bas">${forcer("Passer sa vengeance")}</div>`}`, neuf);
  },
  fin(neuf) {
    Musique.jouer(null);
    const g = etat.gagnant, t = total();
    const titre = { civils: "Les civils gagnent", infiltres: etat.options.undercovers + etat.options.blancs > 1 ? "Les infiltrés gagnent" : "L'infiltré gagne", devin: "Mister White gagne" }[g];
    const heros = { civils: ["civil", "civil", "civil"], infiltres: etat.options.blancs ? ["undercover", "blanc"] : ["undercover"], devin: ["blanc"] }[g];
    const ordre = [...etat.joueurs].sort((a, b) => (t[b.id] ?? 0) - (t[a.id] ?? 0));
    plateau(`<div class="podium ${neuf ? "eclat" : ""}">${heros.map(r => `<i>${Dessins.role(r)}</i>`).join("")}</div><h2 class="gagne">${titre}</h2>
<div class="mots"><div>${Dessins.role("civil")}<span>Civils</span><b>${e(etat.motCivil)}</b></div>${etat.options.undercovers ? `<div>${Dessins.role("undercover")}<span>Undercover</span><b>${e(etat.motUnder)}</b></div>` : ""}</div>
<div id="bilan"></div>
<h2>Les points</h2><ol class="scores">${ordre.map(j => { const s = etat.secrets[j.id], x = etat.gains[j.id] ?? 0; return `<li class="${etat.gagnants.includes(j.id) ? "vainqueur" : ""}">${av(j.id)}<div><b>${e(j.pseudo)}</b><span>${ROLES[s.camp].nom}${s.pouvoir ? `, ${ROLES[s.pouvoir].nom.replace(/^Les? /, "").toLowerCase()}` : ""}</span></div><i>${Dessins.role(s.camp)}</i><em>${x ? `+${x}` : ""}</em><strong>${t[j.id] ?? 0}</strong></li>`; }).join("")}</ol>
<div class="bas">${meneur() ? btn("rejouer", "Rejouer", "fort large") + btn("changer", enLigne() ? "Changer les réglages ou inviter" : "Changer les réglages", "lien large") : attendre("L'hôte peut relancer une partie")}</div>`, neuf, "Fin de la partie");
    if (neuf) Musique.fin(g);
    compter();
  },
};
let dernierBilan = null;
function compter() {
  const id = moi();
  if (!etat.secrets[id]) return;
  if (memo.compte !== etat.numero) {
    memo.compte = etat.numero; garder();
    const s = etat.secrets[id];
    try { Promise.resolve(Compte.terminer(JEU, etat.gagnants.includes(id), { role: s.camp, pouvoir: s.pouvoir, points: etat.gains[id] ?? 0 })).catch(() => {}); } catch {}
    try { dernierBilan = { numero: etat.numero, el: Passe.bilan() }; } catch { dernierBilan = null; }
  }
  if (dernierBilan?.numero === etat.numero && dernierBilan.el) $("#bilan").append(dernierBilan.el);
}
function battre() {
  clearInterval(chronoTic);
  let dernier = -1;
  const t = () => {
    const el = $("#temps"); if (!el) return clearInterval(chronoTic);
    const s = Math.max(0, Math.ceil((chronoFin - Date.now()) / 1000));
    el.textContent = s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "Votez";
    el.parentNode.classList.toggle("urgent", s <= 10);
    if (s !== dernier && dernier >= 0) { if (s === 0) son("gong"); else if (s <= 10) son("tic"); }
    dernier = s; if (!s) clearInterval(chronoTic);
  };
  t(); chronoTic = setInterval(t, 250);
}

/* ---------- Boutons ---------- */
const alterner = (l, v) => l.includes(v) ? l.filter(x => x !== v) : [...l, v];
const dire = t => { const a = $("#alerte"); if (a) a.textContent = t; };
const BOUTONS = {
  local: () => preparer(), enligne, regles, fermer,
  reprendre() { etat = memo.partie; ecran = "partie"; cle = ""; jouerEcran(); },
  oter(v) { memo.joueurs = memo.joueurs.filter(j => j.id !== v); delete memo.scores[v]; redessiner(); },
  ami(v) {
    if (memo.joueurs.length >= 16) return dire("16 joueurs au maximum.");
    memo.joueurs.push({ id: v, pseudo: v === "moi" ? Compte.moi().pseudo : amis.find(j => "g-" + j.id === v).pseudo }); redessiner();
  },
  plus(v) { regler(v, 1); }, moins(v) { regler(v, -1); }, auto() { o.auto = true; redessiner(); },
  pouvoir(v) { o.pouvoirs = alterner(o.pouvoirs, v); redessiner(); },
  categorie(v) { if (v === "Nos mots" && !memo.maison.length) return maison(); const l = alterner(o.categories, v); if (l.length) o.categories = l; redessiner(); },
  chrono(v) { o.chrono = Number(v); redessiner(); }, ecrit(v) { o.ecrit = !!v; redessiner(); },
  zero() { memo.scores = {}; redessiner(); },
  maison, "oter-paire"(v) { memo.maison.splice(Number(v), 1); if (!memo.maison.length) { o.categories = o.categories.filter(c => c !== "Nos mots"); if (!o.categories.length) o.categories = Object.keys(MOTS); } redessiner(); maison(); },
  distribuer: lancer, rejouer: lancer,
  changer() {
    if (!enLigne()) { memo.partie = null; return preparer(); }
    salon.rejouer().catch(() => signaler("Le salon ne répond pas. Vérifie ta connexion, puis réessaie."));
  },
  vu: v => agir({ type: "vu", id: v }), indice: v => agir({ type: "indice", id: v }),
  choisir(v) { choix = v; jouerEcran(true); },
  designer: () => agir({ type: "designer", cible: choix }), egalite: () => agir({ type: "egalite" }),
  voter: () => { agir({ type: "vote", id: moi(), cible: choix }); }, trancher: () => agir({ type: "trancher", cible: choix }), venger: () => agir({ type: "venger", cible: choix }),
  suite: () => agir({ type: "suite" }), forcer: () => agir({ type: "forcer" }), accepter: () => agir({ type: "accepter" }),
  pause() { chronoFin = Date.now() + 60000; battre(); },
  mot() {
    if (enLigne()) return voirMot(moi());
    ouvrir(`<h2>À qui est le mot ?</h2><p class="doux">Les autres ne regardent pas.</p><div class="tuiles">${etat.joueurs.map(j => `<button type="button" data-a="voir" data-v="${e(j.id)}">${av(j.id)}<b>${e(j.pseudo)}</b></button>`).join("")}</div><div class="bas">${btn("fermer", "Fermer", "large")}</div>`);
  },
  voir: v => voirMot(v), quitter: () => { if (enLigne()) partir(); else { fermer(); accueil(); } },
};
function voirMot(id) { ouvrir(`<div class="qui">${av(id, "grand")}<h2>${e(pseudo(id))}</h2></div>${carte(id)}<div class="bas">${btn("fermer", "Fermer", "large")}</div>`); }
function regler(v, d) { const c = composition(Math.max(3, nombre())); c[v] += d; Object.assign(o, c, { auto: false }); redessiner(); }

document.addEventListener("click", ev => {
  const b = ev.target.closest?.("[data-a]"); if (!b || b.disabled) return;
  const muet = ["vu", "suite", "designer", "voter", "trancher", "venger"].includes(b.dataset.a);
  if (!muet) son(b.dataset.a === "fermer" ? "retour" : "clic");
  // En ligne, un bouton envoyé ne repart pas deux fois avant la réponse de l'hôte.
  if (enLigne() && (muet || ["forcer", "indice", "accepter"].includes(b.dataset.a))) { b.disabled = true; setTimeout(() => { b.disabled = false; }, 4000); }
  BOUTONS[b.dataset.a](b.dataset.v);
});
document.addEventListener("submit", ev => {
  const f = ev.target.id; if (!["fjoueur", "findice", "fblanc", "fmaison"].includes(f)) return;
  ev.preventDefault();
  if (f === "fjoueur") {
    const p = $("#nom").value.trim(); if (!p) return;
    if (memo.joueurs.length >= 16) return dire("16 joueurs au maximum.");
    if (memo.joueurs.some(j => j.pseudo.toLowerCase() === p.toLowerCase())) return dire(`${p} est déjà dans la liste.`);
    memo.joueurs.push({ id: "x" + Date.now().toString(36) + memo.joueurs.length, pseudo: p }); son("clic"); redessiner(); $("#nom").focus({ preventScroll: true });
  } else if (f === "fmaison") {
    const a = $("#m1").value.trim(), b = $("#m2").value.trim(); if (!a || !b) return;
    memo.maison.push([a, b]); if (!o.categories.includes("Nos mots")) o.categories.push("Nos mots");
    redessiner(); maison(); $("#m1").focus();
  } else if (f === "findice") {
    const t = $("#texte").value.trim(); if (!t) return;
    const p = infos(), s = Moteur.prive(etat, moi());
    if (p.mime === moi() && /[\p{L}]/u.test(t)) return dire("Seulement des émojis ce tour-ci.");
    if (s.mot && Moteur.simplifier(t) === Moteur.simplifier(s.mot)) return dire("C'est ton mot secret. Trouve un indice.");
    $("#findice button").disabled = true; agir({ type: "indice", id: moi(), texte: t });
    const b = $("#findice button"); if (b) setTimeout(() => { b.disabled = false; }, 4000);
  } else { const t = $("#texte").value.trim(); if (t) agir({ type: "deviner", texte: t }); }
});
$("#retour").onclick = ev => {
  if (ecran === "accueil") return;
  ev.preventDefault(); son("retour");
  if (ecran === "preparer") return accueil();
  if (ecran === "partie" && etat && !(etat.phase === "fin" && !enLigne()))
    return ouvrir(`<h2>Quitter la partie ?</h2><p class="doux">${enLigne() ? "Les autres continuent sans toi." : "Tu pourras la reprendre depuis l'accueil du jeu."}</p><div class="bas">${btn("quitter", "Quitter", "fort large")}${btn("fermer", "Rester", "lien large")}</div>`);
  accueil();
};
try { const b = Sons.bouton(); if (b) $("header.haut").append(b); } catch {}
// Le téléphone n'autorise la musique qu'après un premier toucher.
accueil();
addEventListener("pointerdown", () => { const s = Musique.style(); if (s) { Musique.jouer(null); Musique.jouer(s); } }, { once: true });
}
