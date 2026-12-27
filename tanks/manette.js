// La manette : un manche à gauche pour rouler, un bouton à droite pour tirer (en glissant, il vise).
//   const m = Manette.creer({ envoyer({ x, y, vx, vy, tir }) {} });  document.body.append(m.element)
//   m.mode("tank" | "avion" | "pause", texte)   m.arreter()
const Manette = (() => {
  const RAYON = 56, arrondir = v => Math.round(v * 100) / 100;
  function creer({ envoyer }) {
    const faire = (classe, ...enfants) => { const e = document.createElement("div"); e.className = classe; e.append(...enfants); return e; };
    const pouce = faire("ma-pouce"), base = faire("ma-base", pouce), roule = faire("ma-zone ma-roule", base, faire("ma-mot", "Rouler"));
    const canon = faire("ma-canon"), tir = faire("ma-tir", canon), motTir = faire("ma-mot", "Tirer"), tire = faire("ma-zone ma-tire", tir, motTir), element = faire("manette", roule, tire);
    canon.innerHTML = '<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="23" fill="none" stroke="#fff" stroke-width="7"/><path d="M0-36V-14M0 14V36M-36 0H-14M14 0H36" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>';
    let etat = { x: 0, y: 0, vx: 0, vy: 0, tir: false }, dernier = "", quand = 0, prevu = 0, cadence = 33;

    // Au plus une trentaine d'envois par seconde, et toujours la dernière position.
    function partir() {
      const t = JSON.stringify(etat); clearTimeout(prevu); prevu = 0; if (t === dernier) return;
      const reste = cadence - (performance.now() - quand); if (reste > 0) { prevu = setTimeout(partir, reste); return; }
      dernier = t; quand = performance.now(); envoyer({ ...etat });
    }
    function changer(v) { const appui = v.tir !== undefined && v.tir !== etat.tir; etat = { ...etat, ...v }; if (appui) quand = 0; partir(); }

    function manche(zone, objet, mobile, fixe, bouger, lacher) {
      let doigt = null, ox = 0, oy = 0;
      zone.addEventListener("pointerdown", e => {
        if (doigt !== null) return; e.preventDefault(); doigt = e.pointerId; try { zone.setPointerCapture(doigt); } catch {}
        const z = zone.getBoundingClientRect(), o = objet.getBoundingClientRect();
        if (fixe) { ox = e.clientX; oy = e.clientY; } else { ox = Math.max(z.left + 74, Math.min(z.right - 60, e.clientX)); oy = Math.max(z.top + 74, Math.min(z.bottom - 74, e.clientY)); objet.style.transform = `translate(${ox - (o.left + o.width / 2)}px,${oy - (o.top + o.height / 2)}px)`; }
        zone.classList.add("tenu"); suivre(e);
      });
      function suivre(e) { let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy); if (d > RAYON) { dx *= RAYON / d; dy *= RAYON / d; } mobile.style.transform = `translate(${dx}px,${dy}px)`; bouger(arrondir(dx / RAYON), arrondir(dy / RAYON), d); }
      zone.addEventListener("pointermove", e => { if (e.pointerId === doigt) suivre(e); });
      const fin = e => { if (e && e.pointerId !== doigt) return; doigt = null; zone.classList.remove("tenu"); mobile.style.transform = ""; if (!fixe) objet.style.transform = ""; lacher(); };
      zone.addEventListener("pointerup", fin); zone.addEventListener("pointercancel", fin); zone.addEventListener("lostpointercapture", fin); zone.addEventListener("contextmenu", e => e.preventDefault());
      return () => { if (doigt !== null) fin(); };
    }
    const lacherRoule = manche(roule, base, pouce, false, (x, y) => changer({ x, y }), () => changer({ x: 0, y: 0 }));
    const lacherTir = manche(tire, tir, canon, true, (x, y, d) => changer(d > 16 ? { tir: true, vx: x, vy: y } : { tir: true, vx: 0, vy: 0 }), () => changer({ tir: false, vx: 0, vy: 0 }));
    const lacher = () => { lacherRoule(); lacherTir(); };
    const cache = () => { if (document.hidden) lacher(); }; document.addEventListener("visibilitychange", cache);
    element.addEventListener("touchstart", e => e.preventDefault(), { passive: false }); // pas de loupe ni de zoom sur iPhone

    return {
      element, lacher, etat: () => ({ ...etat }),
      mode(m) { if (element.dataset.mode === m) return; element.dataset.mode = m; roule.lastChild.textContent = m === "avion" ? "Déplacer le viseur" : "Rouler"; motTir.textContent = m === "avion" ? "Bombarder" : "Tirer"; if (m === "pause") lacher(); },
      recharge(ms) { tir.style.setProperty("--recharge", ms + "ms"); tir.classList.remove("charge"); if (ms > 0) { void tir.offsetWidth; tir.classList.add("charge"); } },
      cadence(ms) { cadence = ms; }, arreter() { clearTimeout(prevu); document.removeEventListener("visibilitychange", cache); element.remove(); }
    };
  }
  return { creer };
})();
