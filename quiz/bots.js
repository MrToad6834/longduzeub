// Les bots du quiz (voir commun/essai.js) : ils savent environ une réponse sur deux et laissent le temps de buzzer.
Essai.robots(b => {
  const savoir = .45 + b.n % 4 * .08, bonne = e => { const l = (e.type === "vf" ? AFFIRMATIONS : QUESTIONS)[e.theme].trim().split("\n").map(x => x.split("|")); return e.type === "vf" ? l.find(x => x[1] === e.q)?.[0] === "V" ? "Vrai" : "Faux" : l.find(x => x[0] === e.q)?.[1]; };
  const repondre = e => { const libres = e.choix.map((_, i) => i).filter(i => !e.rates.includes(i)), juste = e.choix.indexOf(bonne(e)); return b.L.envoyer("hote", "rep", { n: e.n, c: libres.includes(juste) && Math.random() < savoir ? juste : b.pris(libres), t: b.L.maintenant() }); };
  return e => {
    const attente = Math.max(0, e.debut - b.L.maintenant()), cle = [e.id, e.n, e.phase, e.bloques?.length].join();
    if (e.phase === "question" && e.type === "buzz" && !e.bloques.includes(b.moi)) b.une(cle, attente + e.q.length * 45 + 2500, attente + e.q.length * 45 + 11000, () => { if (b.L.etat.phase === "question" && b.L.etat.n === e.n && Math.random() < .75) b.L.envoyer("hote", "buzz", { n: e.n, t: b.L.maintenant() }); });
    if (e.phase === "question" && e.type !== "buzz") b.une(cle, attente + 2500, attente + (e.fin - e.debut) * .8, () => repondre(e));
    if (e.phase === "choix" && e.main === b.moi) b.une(cle, 1500, 4000, () => repondre(e));
  };
});
