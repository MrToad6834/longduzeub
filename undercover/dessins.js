// Les personnages : des pions brillants comme ceux du menu, avec un accessoire par rôle.
//   Dessins.role("undercover") -> texte SVG (100 x 100)
const Dessins = (() => {
  // Trois teintes par rôle : reflet, couleur, ombre.
  const TEINTES = {
    civil: ["#a6ecff", "#3fb0fb", "#1448c4"],
    undercover: ["#ffa6d8", "#e0338f", "#6d0f63"],
    blanc: ["#ffffff", "#e3e7f7", "#8b93bb"],
    juge: ["#fff3b0", "#ffcb3b", "#c87800"],
    fantome: ["#d6fff6", "#5fe0cf", "#0f7f8c"],
    vengeur: ["#ffb199", "#f0442f", "#7d0f22"],
    mime: ["#ffffff", "#f1f1f7", "#9a9ab5"],
    amoureux: ["#ffd0dc", "#ff7299", "#b92558"],
    bouffon: ["#d3f7a4", "#7ccf5c", "#2c7436"],
  };
  const COL = "M40 42C41 61 26 69 20 81 14 99 86 99 80 81 74 69 59 61 60 42Z";
  const oeil = (x, y, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1b1b30"/><circle cx="${x + r / 3}" cy="${y - r / 3}" r="${r / 3}" fill="#fff"/>`;
  const trait = (d, c = "#1b1b30", l = 2.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const coeur = (x, y, t, f) => `<path transform="translate(${x} ${y}) scale(${t})" d="M0 9C-14-1-8-10-3-9-1-8.500 0-6 0-5 0-6 1-8.500 3-9 8-10 14-1 0 9Z" fill="${f}"/>`;

  function corps(r, tete = 30) {
    return `<path d="${COL}" fill="url(#u-${r}-c)"/><ellipse cx="50" cy="${tete + 20}" rx="11.500" ry="4.500" fill="#0003"/>
<circle cx="50" cy="${tete}" r="22" fill="url(#u-${r}-t)"/><path d="M27 79Q31 72 36 66" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>`;
  }
  const reflet = (x = 41, y = 20) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.600" fill="#fff" opacity=".8" transform="rotate(-35 ${x} ${y})"/>`;

  const FORMES = {
    civil: r => corps(r) + reflet() + oeil(42, 31) + oeil(58, 31) + trait("M42 39Q50 46 58 39"),
    undercover: r => corps(r, 34)
      // col relevé, lunettes, chapeau
      + `<path d="M30 63 50 74 41 52 33 54Z" fill="#3b1246"/><path d="M70 63 50 74 59 52 67 54Z" fill="#2a0c36"/>
<path d="M30 31H70L68 38C66 44 54 44 51.500 36H48.500C46 44 34 44 32 38Z" fill="#17142a"/><path d="M35 33.500 41 33.500 38 39Z" fill="#fff" opacity=".55"/><path d="M55 33.500 61 33.500 58 39Z" fill="#fff" opacity=".55"/>`
      + trait("M44 48Q51 51 57 46")
      + `<ellipse cx="50" cy="25" rx="34" ry="7.500" fill="url(#u-chapeau2)"/><path d="M29 24C29 5 37 3 43 5.500 48 8 52 8 57 5.500 63 3 71 5 71 24 60 29 40 29 29 24Z" fill="url(#u-chapeau)"/>
<path d="M29 24C40 29 60 29 71 24L70.500 17C60 21.500 40 21.500 29.500 17Z" fill="url(#u-ruban)"/><path d="M35 14Q35 8 40 7" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.600" stroke-linecap="round"/>`,
    blanc: r => corps(r) + reflet(37, 17)
      + `<path d="M42.500 25C42.500 14.500 58.500 15 58 25.500 57.600 32 50.500 31.500 50.500 38" fill="none" stroke="#5b628e" stroke-width="5.500" stroke-linecap="round"/><circle cx="50.500" cy="45.500" r="3.200" fill="#5b628e"/>`,
    juge: r => corps(r)
      // perruque et marteau
      + `<g fill="url(#u-laine)"><circle cx="28" cy="42" r="7"/><circle cx="72" cy="42" r="7"/><circle cx="27" cy="32" r="7.500"/><circle cx="73" cy="32" r="7.500"/><circle cx="30" cy="21" r="8"/><circle cx="70" cy="21" r="8"/><circle cx="38" cy="13" r="8"/><circle cx="62" cy="13" r="8"/><circle cx="50" cy="10" r="8.500"/></g>`
      + oeil(43, 31) + oeil(57, 31) + trait("M38 25 45 27M62 25 55 27") + trait("M44 41H56")
      + `<g transform="rotate(-28 74 74)"><rect x="71.500" y="70" width="5" height="26" rx="2.500" fill="url(#u-bois)"/><rect x="60" y="60" width="28" height="15" rx="4" fill="url(#u-bois)"/><path d="M65 60V75M83 60V75" stroke="#ffcb3b" stroke-width="3"/><path d="M69 63.500H79" stroke="#fff" stroke-opacity=".45" stroke-width="2.400" stroke-linecap="round"/></g>`,
    fantome: r => `<path d="M50 6C74 6 80 26 80 46V86C80 95 71 95 68 87 65 95 56 96 53 88H47C44 96 35 95 32 87 29 95 20 95 20 86V46C20 26 26 6 50 6Z" fill="url(#u-${r}-c)" opacity=".94"/>
<path d="M29 40C29 26 34 16 43 13" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>`
      + `<ellipse cx="40" cy="39" rx="5" ry="7" fill="#123c49"/><ellipse cx="60" cy="39" rx="5" ry="7" fill="#123c49"/><circle cx="42" cy="36" r="1.800" fill="#fff"/><circle cx="62" cy="36" r="1.800" fill="#fff"/><ellipse cx="50" cy="55" rx="5" ry="6.500" fill="#123c49"/>`,
    vengeur: r => `<g transform="rotate(47 50 60)"><rect x="47" y="-1" width="6" height="77" rx="2" fill="url(#u-lame)"/><rect x="39" y="74" width="22" height="5" rx="2.500" fill="#ffcb3b"/><rect x="47" y="78" width="6" height="15" rx="3" fill="#3a1420"/></g>`
      + corps(r) + reflet()
      // bandeau noué
      + `<path d="M72 27 90 20 86 28 92 34 73 34Z" fill="#2a1020"/><path d="M28.500 26C40 21 60 21 71.500 26V36C60 40 40 40 28.500 36Z" fill="#3a1420"/>`
      + `<path d="M36 28 46 32 45 35H38Z" fill="#fff"/><path d="M64 28 54 32 55 35H62Z" fill="#fff"/><circle cx="43" cy="33" r="1.600" fill="#1b1b30"/><circle cx="57" cy="33" r="1.600" fill="#1b1b30"/>` + trait("M44 45Q50 41 56 45", "#4d0a14"),
    mime: r => corps(r, 32)
      + `<clipPath id="u-mc"><path d="${COL}"/></clipPath><g clip-path="url(#u-mc)" fill="none" stroke="#24243a" stroke-width="5"><path d="M10 64Q50 74 90 64M10 75Q50 86 90 75M10 87Q50 99 90 87"/></g><ellipse cx="50" cy="54" rx="13" ry="4.500" fill="#d8283f"/>`
      + `<path d="M28 18C30 5 52 1 66 7 76 11 74 19 71 22 58 14 42 14 28 18Z" fill="url(#u-beret)"/><path d="M52 4 54 0" stroke="#7d0f22" stroke-width="3" stroke-linecap="round"/>`
      + `<path d="M41 22 44 32 41 42 38 32ZM59 22 62 32 59 42 56 32Z" fill="#24243a"/><circle cx="41" cy="32" r="1.500" fill="#fff"/><circle cx="59" cy="32" r="1.500" fill="#fff"/><path d="M45 43Q50 47 55 43 50 41 45 43Z" fill="#d8283f"/>`,
    amoureux: r => corps(r) + reflet() + coeur(41, 31, .62, "#c4123f") + coeur(59, 31, .62, "#c4123f") + trait("M43 41Q50 47 57 41", "#7a1236")
      + `<g transform="rotate(12 74 70)">${coeur(74, 71, 1.700, "url(#u-coeur)")}<ellipse cx="67" cy="63" rx="3.500" ry="2.200" fill="#fff" opacity=".75" transform="rotate(-35 67 63)"/></g>`,
    bouffon: r => corps(r, 36)
      // bonnet à grelots et collerette
      + `<path d="M50 48 58 60 66 53 66 63 78 62 66 70 50 72 34 70 22 62 34 63 34 53 42 60Z" fill="#8a3ee0"/>`
      + `<path d="M29 32C24 18 14 14 10 26 8 10 28 2 40 16 42 8 46 4 50 2 54 4 58 8 60 16 72 2 92 10 90 26 86 14 76 18 71 32 58 26 42 26 29 32Z" fill="url(#u-bonnet)"/><path d="M50 2C54 4 58 8 60 16 72 2 92 10 90 26 86 14 76 18 71 32 64 28.500 57 27.500 50 27.500Z" fill="#ff8145"/>`
      + `<g fill="url(#u-juge-t)"><circle cx="10" cy="28" r="5"/><circle cx="90" cy="28" r="5"/><circle cx="50" cy="4.500" r="4.500"/></g>`
      + oeil(42, 37) + oeil(58, 37) + `<path d="M39 44Q50 58 61 44Z" fill="#5d1020"/><path d="M42 45.500H58L56 48H44Z" fill="#fff"/>`,
  };

  const lin = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x2="${x2}" y2="${y2}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const defs = Object.entries(TEINTES).map(([r, [a, b, c]]) =>
    `<radialGradient id="u-${r}-t" cx=".34" cy=".26" r=".8"><stop stop-color="${a}"/><stop offset=".4" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>
<linearGradient id="u-${r}-c"><stop stop-color="${a}"/><stop offset=".4" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join("")
    + lin("u-chapeau", "#7a67ad", "#33285c", .4) + lin("u-chapeau2", "#6a599c", "#2a214d") + lin("u-ruban", "#ff8145", "#e0338f", 1, 0)
    + lin("u-laine", "#ffffff", "#b9bfdd") + lin("u-bois", "#c98a4b", "#6b3a18") + lin("u-lame", "#ffffff", "#8d9bc4", 1, 0)
    + lin("u-beret", "#ff6a5e", "#a3142e") + lin("u-coeur", "#ff8fa8", "#d1123f", .5) + lin("u-bonnet", "#b57bff", "#5a1fb0", .6);

  const svg = (dedans, plus = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true"${plus}>${dedans}</svg>`;
  const role = r => svg((FORMES[r] ?? FORMES.civil)(r));
  const reserve = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>`;
  // Fichier autonome pour le menu : seulement les couleurs utiles.
  const logo = () => {
    const utiles = defs.match(/<(linear|radial)Gradient[\s\S]*?<\/\1Gradient>/g).filter(g => /u-undercover|u-chapeau|u-ruban/.test(g)).join("");
    return svg(`<defs>${utiles}</defs><g transform="translate(-3 0) scale(1.060)">${FORMES.undercover("undercover")}</g>`);
  };
  return { role, reserve, logo, svg };
})();
if (typeof module !== "undefined") module.exports = Dessins;
