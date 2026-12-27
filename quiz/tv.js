// L'écran TV du quiz : il dessine l'état envoyé par l'hôte et ne décide de rien. En ES5, sans grid ni gap (vieilles TV).
(function () {
  "use strict";
  var LETTRE = 45, T = null, E = null, phase = "attente", cle = "", boite = document.getElementById("tv"), anciens = {};
  var TYPES = { buzz: ["Au buzzer", "Le plus rapide répond"], tous: ["Pour tous", "Répondez sur vos téléphones"], vf: ["Vrai ou faux", "Répondez sur vos téléphones"] };
  function $(id) { return document.getElementById(id); }
  function propre(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/ ([?!:;»])/g, "&nbsp;$1").replace(/« /g, "«&nbsp;"); }
  function photo(id) { var g = T ? T.gens : [], i; for (i = 0; i < g.length; i++) if (g[i].id === id) return g[i].photo || ""; return ""; }
  function pseudo(id) { var g = E && E.gens || [], i; for (i = 0; i < g.length; i++) if (g[i].id === id) return g[i].pseudo; return "?"; }
  function rond(id, nom) { var p = photo(id); return '<span class="rond">' + (/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p) ? '<img alt="" src="' + p + '">' : propre(String(nom).charAt(0).toUpperCase())) + "</span>"; }
  function nombre(n) { return n < 0 ? "−" + -n : String(n); }
  function a(l, x) { return !!l && l.indexOf(x) >= 0; }
  function classement() { var l = [], i, g = E.gens; for (i = 0; i < g.length; i++) l.push({ id: g[i].id, pseudo: g[i].pseudo, score: E.scores[g[i].id] || 0 }); l.sort(function (x, y) { return y.score - x.score; }); for (i = 0; i < l.length; i++) l[i].rang = i && l[i - 1].score === l[i].score ? l[i - 1].rang : i + 1; return l; }

  /* ---------- Morceaux ---------- */
  function tete() { return '<div id="tete"><b>Question ' + (E.n + 1) + "<small> sur " + E.total + "</small></b><span>" + propre(E.theme) + "</span>" + (E["double"] ? "<em>Points doublés</em>" : "") + "</div>"; }
  function barre() { return '<div id="barre"><i id="temps"></i></div>'; }
  // La question se dévoile lettre par lettre. La suite est déjà en place mais invisible, pour que les lignes ne bougent pas.
  function enonce() { return '<div id="enonce" class="' + (E.q.length > 60 ? "long" : "") + '"><p><span id="lu"></span><span id="suite">' + propre(E.q) + "</span></p></div>"; }
  function choix() {
    var s = "", i, c, vf = E.type === "vf"; if (!E.choix) return "";
    for (i = 0; i < E.choix.length; i++) {
      c = "c" + (vf ? "v" : "") + i + (E.phase === "revele" ? i === E.bonne ? " juste" : " faux" : a(E.rates, i) ? " faux" : "");
      s += '<div class="rep ' + c + (E.choix[i].length > 18 ? " long" : "") + '">' + (vf ? "" : "<i>" + "ABCD".charAt(i) + "</i>") + "<span>" + propre(E.choix[i]) + "</span>" + qui(i) + "</div>";
    }
    return '<div id="choix" class="' + (vf ? "vf" : "") + '">' + s + "</div>";
  }
  function qui(i) { var s = "", k, n = 0; if (E.phase !== "revele" || !E.reponses) return ""; for (k in E.reponses) if (E.reponses[k] === i && n++ < 6) s += rond(k, pseudo(k)); return s ? '<span class="qui">' + s + "</span>" : ""; }
  function gens() {
    var g = E.gens, i, c, s = "", v, id; for (i = 0; i < g.length; i++) {
      id = g[i].id; v = E.gains && E.gains[id]; c = E.main === id ? "main" : a(E.bloques, id) && E.phase !== "revele" ? "bloque" : a(E.faits, id) && E.phase === "question" ? "fait" : "";
      s += '<div class="j ' + c + '">' + rond(id, g[i].pseudo) + "<b>" + propre(g[i].pseudo) + "</b><small>" + nombre(E.scores[id] || 0) + "</small>" + (E.phase === "revele" && v ? '<em class="' + (v < 0 ? "moins" : "") + '">' + (v < 0 ? "−" : "+") + Math.abs(v) + "</em>" : "") + "</div>";
    }
    return '<div id="gens" class="' + (g.length > 8 ? "serre" : "") + '">' + s + "</div>";
  }

  /* ---------- Écrans ---------- */
  function carre() {
    try { var q = qrcode(0, "M"), n, x, y, d = ""; q.addData(location.href.replace(/quiz\/tv\.html.*$/, "tv/t.html?code=" + T.code)); q.make(); n = q.getModuleCount(); for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (q.isDark(y, x)) d += "M" + x + " " + y + "h1v1h-1z"; return '<svg viewBox="0 0 ' + n + " " + n + '" shape-rendering="crispEdges"><path fill="#14142a" d="' + d + '"/></svg>'; } catch (e) { return ""; }
  }
  function salle() {
    var g = T.gens, i, s = ""; for (i = 0; i < g.length; i++) s += '<div class="j">' + rond(g[i].id, g[i].pseudo) + "<b>" + propre(g[i].pseudo) + "</b></div>";
    return '<div id="salle"><div id="haut"><div id="texte"><h1><img src="logo.svg" alt="">Quiz TV</h1><p>Le code de la partie</p><div id="code">' + T.code.slice(0, 3) + "<span></span>" + T.code.slice(3) + '</div></div><div id="carre">' + carre() + '</div></div><div id="gens" class="' + (g.length > 8 ? "serre" : "") + '">' + s + "</div><p id=\"mot\">" + (g.length > 1 ? "L'hôte lance la partie depuis son téléphone" : "Entrez le code sur vos téléphones") + "</p></div>";
  }
  function podium() {
    var l = classement(), s = "", i, o = [1, 0, 2], j, reste = ""; for (i = 0; i < 3; i++) { j = l[o[i]]; if (j) s += '<div class="marche m' + (o[i] + 1) + '">' + rond(j.id, j.pseudo) + "<b>" + propre(j.pseudo) + "</b><div><strong>" + (j.rang === 1 ? "1er" : j.rang + "e") + "</strong><small>" + nombre(j.score) + " points</small></div></div>"; }
    for (i = 3; i < l.length; i++) reste += "<span>" + l[i].rang + "e " + propre(l[i].pseudo) + " <b>" + nombre(l[i].score) + "</b></span> ";
    return '<div id="fin"><h1>' + (l[0].score <= 0 ? "Personne n'a marqué" : l[1] && l[1].rang === 1 ? "Égalité en tête !" : propre(l[0].pseudo) + " gagne !") + '</h1><div id="podium">' + s + '</div><p id="reste">' + reste + "</p></div>";
  }
  function tableau() {
    var l = classement(), i, max = Math.max(1, l[0].score), s = "", h = Math.min(6.2, 41 / l.length); for (i = 0; i < l.length; i++) s += '<div class="ligne" style="height:' + h + 'rem"><em>' + l[i].rang + "</em>" + rond(l[i].id, l[i].pseudo) + "<b>" + propre(l[i].pseudo) + '</b><div><i style="width:' + Math.max(1, 100 * Math.max(0, l[i].score) / max) + '%"></i></div><strong>' + nombre(l[i].score) + "</strong></div>";
    return '<div id="scores" class="' + (l.length > 8 ? "serre" : "") + '"><h1>Classement</h1>' + s + "</div>";
  }
  function dessiner() {
    if (!T) return; var t = T.maintenant(), k, s, avant;
    if (phase !== "jeu" || !E || !E.phase) { k = "salle" + JSON.stringify(T.gens); if (k !== cle) { cle = k; boite.innerHTML = salle(); } return; }
    avant = E.phase === "question" && !E.lu && t < E.debut;
    k = [E.id, E.n, E.phase, avant, E.main, E.bloques && E.bloques.length].join();
    if (k !== cle) {
      cle = k;
      if (E.phase === "fin") s = podium(); else if (E.phase === "scores") s = tableau();
      else if (avant) s = '<div id="annonce" class="t-' + E.type + '"><small>' + propre("Question " + (E.n + 1) + " sur " + E.total) + "</small><h1>" + TYPES[E.type][0] + "</h1><h2>" + propre(E.theme) + "</h2><p>" + (E["double"] ? "Dernière question, points doublés" : TYPES[E.type][1]) + "</p></div>" + gens();
      else if (E.phase === "choix") s = tete() + enonce() + '<div id="main">' + rond(E.main, pseudo(E.main)) + "<b>" + propre(pseudo(E.main)) + " a la main</b></div>" + choix() + barre() + gens();
      else if (E.phase === "revele") s = tete() + enonce() + (E.info ? '<p id="info">' + propre(E.info) + "</p>" : "") + choix() + gens();
      else s = tete() + enonce() + (E.type === "buzz" ? '<div id="appel"><img src="logo.svg" alt=""><b>' + (E.perdu ? propre(pseudo(E.perdu)) + " s'est trompé" + ". Buzzez !" : "Buzzez !") + "</b></div>" : choix()) + barre() + gens();
      boite.innerHTML = s; boite.className = "p-" + E.phase + " q-" + E.type;
    } else if (E.phase === "question") marquer();
    animer(t);
  }
  // Les réponses arrivées, sans redessiner tout l'écran.
  function marquer() { var l = document.querySelectorAll("#gens .j"), i; for (i = 0; i < l.length; i++) if (E.gens[i] && a(E.faits, E.gens[i].id) && l[i].className.indexOf("fait") < 0) l[i].className += " fait"; }
  function animer(t) {
    var n, x = $("temps"), r, d; if ($("lu")) {
      n = E.type !== "buzz" || E.phase === "revele" ? E.q.length : E.phase === "choix" ? Math.floor(E.lu / LETTRE) : Math.floor(Math.max(E.lu || 0, t - E.debut) / LETTRE);
      n = Math.max(0, Math.min(E.q.length, n)); if ($("lu").getAttribute("data-n") !== String(n)) { $("lu").setAttribute("data-n", n); $("lu").innerHTML = propre(E.q.slice(0, n)).replace(/ $/, " "); $("suite").innerHTML = propre(E.q.slice(n)); }
    }
    if (x) { d = E.phase === "choix" ? E.duree : E.fin - Math.max(E.debut, E.lu ? E.fin - Math.max(6000, E.reste || 0) : 0); r = Math.max(0, Math.min(1, (E.fin - t) / d)); x.style.width = 100 * r + "%"; x.className = r < .3 ? "vite" : ""; }
    x = $("pause"); if (!!E.pause !== !!x) { if (x) x.parentNode.removeChild(x); else { x = document.createElement("div"); x.id = "pause"; x.innerHTML = "Pause"; boite.appendChild(x); } }
  }
  function photos() { cle = cle && phase === "jeu" ? cle : ""; var n = JSON.stringify(T.gens.map(function (g) { return [g.id, (g.photo || "").length]; })); if (n !== anciens.n) { anciens.n = n; cle = ""; } dessiner(); }

  T = TeleTV.ouvrir({ jeu: "quiz", etat: function (e, p) { E = e; phase = p; dessiner(); }, gens: function () { if (T) photos(); }, lien: function (l) { $("reseau").style.display = l === "coupe" ? "block" : "none"; } });
  if (T) { dessiner(); setInterval(dessiner, 50); }
})();
