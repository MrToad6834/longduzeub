// Les règles du quiz, sans écran ni réseau. e : état public ; a : ce que seul l'arbitre sait ; t : heure commune en ms.
//   Phases : question -> (choix, après un buzz) -> revele -> (scores, toutes les 5 questions) -> … -> fin
//   Types : buzz (le plus rapide répond), tous (4 réponses, tout le monde joue), vf (vrai ou faux, tout le monde joue)
const Moteur = (() => {
  const ANNONCE = 3000, LETTRE = 45, CHOIX = 8000, SUITE = ["tous", "buzz", "buzz", "vf", "buzz", "tous", "buzz", "vf", "buzz", "buzz"];
  const hasard = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  const melanger = l => { l = [...l]; for (let i = l.length; i > 1;) { const j = hasard(i--); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const lignes = t => t.trim().split("\n").map(l => l.split("|"));

  // Tire les questions en variant les thèmes, et d'abord celles que cet hôte n'a pas encore vues.
  function tirer({ total, themes, vues = [] }) {
    const deja = new Set(vues), pris = new Set(); let file = [];
    const piocher = vf => {
      for (let tours = 0; tours < 2; tours++) for (let k = 0; k < themes.length; k++) {
        if (!file.length) file = melanger(themes);
        const theme = file.pop(), l = lignes((vf ? AFFIRMATIONS : QUESTIONS)[theme]).filter(x => !pris.has(x[vf ? 1 : 0]) && (tours || !deja.has(x[vf ? 1 : 0])));
        if (l.length) { const x = l[hasard(l.length)]; pris.add(x[vf ? 1 : 0]); return { theme, x }; }
      }
    };
    const questions = [];
    for (let i = 0; i < total; i++) {
      let type = i === total - 1 ? "buzz" : SUITE[i % SUITE.length], p = piocher(type === "vf");
      if (!p) { type = type === "vf" ? "tous" : "vf"; p = piocher(type === "vf"); }
      if (!p) break;
      if (type === "vf") questions.push({ type, theme: p.theme, q: p.x[1], choix: ["Vrai", "Faux"], bonne: p.x[0] === "V" ? 0 : 1, info: p.x[2] });
      else { const choix = melanger(p.x.slice(1)); questions.push({ type, theme: p.theme, q: p.x[0], choix, bonne: choix.indexOf(p.x[1]) }); }
    }
    return questions;
  }

  function commencer(joueurs, options, t) {
    const a = { questions: tirer(options), reponses: {}, buzz: [] };
    const e = { id: Math.round(t).toString(36) + hasard(1e6).toString(36), n: -1, total: a.questions.length, gens: joueurs.map(({ id, pseudo }) => ({ id, pseudo })), scores: Object.fromEntries(joueurs.map(j => [j.id, 0])), justes: {} };
    suivante(e, a, t + 1500); return [e, a];
  }
  function suivante(e, a, t) {
    e.n++; a.reponses = {}; a.buzz = [];
    if (e.n >= e.total) { e.phase = "fin"; e.pause = false; return; }
    const q = a.questions[e.n], lecture = q.q.length * LETTRE;
    Object.assign(e, { phase: "question", type: q.type, theme: q.theme, q: q.q, choix: q.type === "buzz" ? null : q.choix, bonne: null, info: "", main: null, bloques: [], rates: [], faits: [], gains: {}, reponses: null, lu: 0, perdu: null, double: e.n === e.total - 1, debut: t + ANNONCE });
    e.fin = e.debut + (q.type === "buzz" ? lecture + 12000 : q.type === "tous" ? lecture / 2 + 15000 : lecture / 2 + 9000);
  }
  const points = (e, n) => n * (e.double ? 2 : 1);
  function donner(e, id, n) { e.gains[id] = (e.gains[id] ?? 0) + n; e.scores[id] = (e.scores[id] ?? 0) + n; }

  // Un appui sur le buzzer : gardé un instant, le temps que les autres appuis arrivent.
  function buzzer(e, a, id, t, recu) {
    if (e.phase !== "question" || e.type !== "buzz" || e.bloques.includes(id) || !(id in e.scores) || a.buzz.some(b => b.id === id)) return false;
    t = Math.min(recu, Math.max(recu - 1500, Number(t) || recu)); if (t < e.debut || t > e.fin) return false;
    a.buzz.push({ id, t, recu }); return true;
  }
  function attribuer(e, a, t) {
    const b = a.buzz.sort((x, y) => x.t - y.t)[0]; a.buzz = [];
    Object.assign(e, { phase: "choix", main: b.id, lu: b.t - e.debut, reste: e.fin - b.t, choix: a.questions[e.n].choix, fin: t + CHOIX, duree: CHOIX });
  }
  // Une réponse. Vrai si l'état public change.
  function repondre(e, a, id, c, t, recu) {
    const q = a.questions[e.n]; if (!q || !(c >= 0 && c < q.choix.length) || !(id in e.scores)) return false;
    if (e.phase === "choix") { if (e.main !== id || e.rates.includes(c)) return false; juger(e, a, c, recu); return true; }
    if (e.phase !== "question" || e.type === "buzz" || a.reponses[id]) return false;
    a.reponses[id] = { c, t: Math.min(recu, Math.max(recu - 1500, Number(t) || recu)) }; e.faits = Object.keys(a.reponses); return true;
  }
  // c = -1 : trop tard. Bonne réponse : 300 points. Erreur : -100, et les autres peuvent encore buzzer.
  function juger(e, a, c, t) {
    const id = e.main;
    if (c === a.questions[e.n].bonne) { donner(e, id, points(e, 300)); return reveler(e, a, t); }
    donner(e, id, -points(e, 100)); e.bloques = [...e.bloques, id]; if (c >= 0) e.rates = [...e.rates, c];
    if (e.gens.every(j => e.bloques.includes(j.id)) || e.rates.length >= 3) return reveler(e, a, t);
    Object.assign(e, { phase: "question", main: null, choix: null, debut: t + 1200 - e.lu, fin: t + 1200 + Math.max(6000, e.reste), perdu: id }); a.buzz = [];
  }
  function reveler(e, a, t) {
    const q = a.questions[e.n];
    if (e.type !== "buzz") {
      const duree = e.fin - e.debut;
      for (const [id, r] of Object.entries(a.reponses)) if (r.c === q.bonne) donner(e, id, points(e, 100 + 10 * Math.round((e.type === "vf" ? 5 : 10) * Math.max(0, Math.min(1, 1 - (r.t - e.debut) / duree)))));
    }
    for (const [id, g] of Object.entries(e.gains)) if (g > 0) e.justes[id] = (e.justes[id] ?? 0) + 1;
    Object.assign(e, { phase: "revele", choix: q.choix, bonne: q.bonne, info: q.info ?? "", reponses: Object.fromEntries(Object.entries(a.reponses).map(([id, r]) => [id, r.c])), fin: t + (q.info ? 6500 : 5500) });
  }
  function apres(e, a, t) {
    if (e.phase === "revele" && (e.n + 1) % 5 === 0 && e.n + 1 < e.total) { e.phase = "scores"; e.fin = t + 6000; } else suivante(e, a, t);
  }
  const classement = e => { const l = e.gens.map(j => ({ ...j, score: e.scores[j.id] ?? 0 })).sort((x, y) => y.score - x.score); l.forEach((j, i) => j.rang = i && l[i - 1].score === j.score ? l[i - 1].rang : i + 1); return l; };
  return { tirer, commencer, buzzer, attribuer, repondre, juger, reveler, apres, classement, LETTRE };
})();
