// Grand Avvento Hotel — logica e disegno.
// Nessuno stato salvato: ciò che è disponibile dipende solo dalla data,
// quindi è identico su ogni dispositivo.

(() => {
  const RIDOTTO = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);

  const C = {
    rosa: "#f2a9b7", rosaChiaro: "#f8cdd5", rosaScuro: "#d9768c", rosaBase: "#e98fa3",
    crema: "#fbf1e4", carta: "#fcf5ea", viola: "#5e4180", violaScuro: "#3d2a57", lilla: "#b49ac8",
    verde: "#2f5d4a", verdeScuro: "#1d3f31", rosso: "#b02a37", bordeaux: "#8a2232",
    oro: "#d9ac55", neve: "#fbf7f8",
  };

  // ---------------------------------------------------------------- Date
  function oggi() {
    if (location.hash === "#natale") return new Date(ANNO, 11, 25); // anteprima del giorno di Natale
    const p = new URLSearchParams(location.search).get("oggi"); // anteprima: ?oggi=2026-12-10
    if (p && /^\d{4}-\d{2}-\d{2}$/.test(p)) {
      const [a, m, g] = p.split("-").map(Number);
      return new Date(a, m - 1, g);
    }
    return new Date();
  }
  const D = oggi();
  const ULTIMO = (() => {
    const a = D.getFullYear(), m = D.getMonth() + 1;
    if (a > ANNO) return 24;
    if (a < ANNO || m < 12) return 0;
    return Math.min(D.getDate(), 24);
  })();
  const OGGI_N = D.getFullYear() === ANNO && D.getMonth() === 11 && D.getDate() <= 24 ? D.getDate() : 0;

  // ------------------------------------------------- Posizione delle camere
  // Oblò nel frontone, 2 torri, corpo centrale 3x4, due ali 2x2, portone = 24
  const camere = [{ x: 350, y: 326, w: 30, h: 30, tipo: "tondo" }];
  camere.push({ x: 75, y: 522, w: 28, h: 44, tipo: "arco", torre: true });
  camere.push({ x: 625, y: 522, w: 28, h: 44, tipo: "arco", torre: true });
  [455, 535, 615, 695].forEach((y, r) => [290, 350, 410].forEach((x) =>
    camere.push({ x, y, w: 34, h: 50, tipo: r === 0 || r === 3 ? "arco" : "rett", piano: r })));
  [615, 695].forEach((y) => [145, 205, 495, 555].forEach((x) =>
    camere.push({ x, y, w: 32, h: 46, tipo: "rett", ala: true })));
  const ORDINE = [12, 7, 19, 3, 15, 22, 9, 1, 17, 20, 5, 13, 8, 23, 2, 11, 16, 4, 21, 6, 14, 10, 18];
  camere.forEach((c, i) => (c.giorno = ORDINE[i]));
  camere.push({ x: 350, y: 880, w: 64, h: 120, tipo: "arco", porta: true, giorno: 24 });

  // ------------------------------------------------------- Utilità disegno
  let seme = 11;
  const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647;
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function forma(x0, y0, w, h, tipo) {
    if (tipo === "rett") return `M${x0} ${y0}H${x0 + w}V${y0 + h}H${x0}Z`;
    if (tipo === "tondo") return `M${x0} ${y0 + h / 2}a${w / 2} ${h / 2} 0 1 0 ${w} 0a${w / 2} ${h / 2} 0 1 0 ${-w} 0Z`;
    const r = w / 2;
    return `M${x0} ${y0 + h}V${y0 + r}A${r} ${r} 0 0 1 ${x0 + w} ${y0 + r}V${y0 + h}Z`;
  }

  function pino(x, base, s, vaso = false) {
    let o = `<g transform="translate(${x} ${base}) scale(${s})">`;
    o += vaso ? `<path d="M-11 -18 H11 L8 0 H-8Z" fill="${C.rosso}"/><rect x="-12" y="-20" width="24" height="4" fill="${C.oro}"/>`
              : `<rect x="-4" y="-14" width="8" height="14" fill="#5b3b2e"/>`;
    [[0, 46], [-26, 38], [-50, 30]].forEach(([y, w], i) => {
      o += `<path d="M${-w} ${y - 10} L0 ${y - 62 + i * 4} L${w} ${y - 10} Z" fill="${C.verde}"/>`;
      o += `<path d="M${-w * 0.55} ${y - 30 + i * 2} L0 ${y - 62 + i * 4} L${w * 0.55} ${y - 30 + i * 2} Q0 ${y - 36} ${-w * 0.55} ${y - 30 + i * 2}Z" fill="${C.neve}" opacity=".9"/>`;
    });
    for (let i = 0; i < 9; i++) {
      const yy = -20 - caso() * 90, ww = 40 - -yy * 0.33;
      o += `<circle cx="${((caso() * 2 - 1) * ww * 0.8).toFixed(1)}" cy="${yy.toFixed(1)}" r="2.4" fill="${i % 2 ? "#ffe39a" : "#ff8a8a"}" class="${i % 2 ? "luci-a" : "luci-b"}"/>`;
    }
    return o + `</g>`;
  }

  function fiocco(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="${C.rosso}">
      <path d="M0 0 C-10 -9 -16 -3 -13 3 C-10 8 -4 4 0 0Z"/><path d="M0 0 C10 -9 16 -3 13 3 C10 8 4 4 0 0Z"/>
      <path d="M-1 1 L-6 13 L-3 12 L-1 14Z"/><path d="M1 1 L6 13 L3 12 L1 14Z"/><circle r="2.6" fill="#8e1c27"/></g>`;
  }

  function ghirlanda(x1, x2, y, swag, n) {
    const passo = (x2 - x1) / n;
    let d = `M${x1} ${y}`;
    for (let i = 0; i < n; i++) d += ` Q${x1 + passo * (i + 0.5)} ${y + swag * 2} ${x1 + passo * (i + 1)} ${y}`;
    let s = `<path d="${d}" fill="none" stroke="${C.verde}" stroke-width="7" stroke-linecap="round"/>`;
    s += `<path d="${d}" fill="none" stroke="#ffe39a" stroke-width="4" stroke-linecap="round" stroke-dasharray="0 11" class="luci-a"/>`;
    s += `<path d="${d}" fill="none" stroke="#ff8f8f" stroke-width="4" stroke-linecap="round" stroke-dasharray="0 11" stroke-dashoffset="5.5" class="luci-b"/>`;
    for (let i = 0; i <= n; i++) s += fiocco(x1 + passo * i, y, 0.7);
    return s;
  }

  const DEFS = `<defs>
    <linearGradient id="cielo" gradientUnits="userSpaceOnUse" x1="0" y1="-1100" x2="0" y2="960">
      <stop offset="0" stop-color="#0a2236"/><stop offset=".55" stop-color="#14506e"/>
      <stop offset=".78" stop-color="#2f84a3"/><stop offset=".9" stop-color="#9cc6d2"/><stop offset="1" stop-color="#f4c7cd"/></linearGradient>
    <linearGradient id="notte" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f3550"/><stop offset="1" stop-color="#4f8fa8"/></linearGradient>
    <radialGradient id="luce" cx=".5" cy=".65" r=".8">
      <stop offset="0" stop-color="#fff7da"/><stop offset=".5" stop-color="#f9d282"/><stop offset="1" stop-color="#df8f52"/></radialGradient>
    <linearGradient id="buio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2752"/><stop offset="1" stop-color="#463a70"/></linearGradient>
    <linearGradient id="tenda" x2=".25" spreadMethod="repeat">
      <stop offset="0" stop-color="#fde6ea"/><stop offset=".5" stop-color="#f3b3c1"/><stop offset="1" stop-color="#fde6ea"/></linearGradient>
    <linearGradient id="facciata" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6b8c4"/><stop offset="1" stop-color="#ee9fb1"/></linearGradient>
    <linearGradient id="cupola" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#4b3270"/><stop offset=".45" stop-color="#8462a8"/><stop offset="1" stop-color="#3f2a5f"/></linearGradient>
    <linearGradient id="tetto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6c5689"/><stop offset="1" stop-color="#46365f"/></linearGradient>
    <linearGradient id="anta" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a2030"/><stop offset="1" stop-color="#a23345"/></linearGradient>
    <radialGradient id="alone"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffe3a0" stop-opacity="0"/></radialGradient>
    <pattern id="tapparella" width="6" height="4" patternUnits="userSpaceOnUse"><rect width="6" height="4" fill="#b99bc9"/><rect y="3" width="6" height="1" fill="#8f73a6"/></pattern>
    <pattern id="tappeto" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="${C.bordeaux}"/><path d="M7 2 L12 7 L7 12 L2 7Z" fill="none" stroke="${C.oro}" stroke-width=".8" opacity=".7"/></pattern>
    <pattern id="carta-parati" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#f3adbb"/><rect width="9" height="18" fill="#efa2b3"/><circle cx="13.5" cy="9" r="1.2" fill="#fbe3e8"/></pattern>
    <mask id="luna-m"><rect x="480" y="0" width="160" height="160" fill="#fff"/><circle cx="582" cy="62" r="19" fill="#000"/></mask>
  </defs>`;

  // --------------------------------------------------------- La facciata
  function scena() {
    let s = DEFS;

    // Cielo, stelle, luna
    s += `<rect x="-2200" y="-1800" width="5200" height="2800" fill="url(#cielo)"/>`;
    for (let i = 0; i < 180; i++) {
      const x = -1600 + caso() * 3900, y = -1500 + caso() * 1750, r = 0.4 + caso() * 1.2;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${(0.4 + caso() * 0.6).toFixed(2)}"${i % 4 === 0 ? ` class="stella-cielo" style="animation-delay:${(caso() * 3).toFixed(2)}s"` : ""}/>`;
    }
    s += `<circle cx="570" cy="72" r="22" fill="#fbeedd" mask="url(#luna-m)"/>`;

    // Montagne: catena lontana + il massiccio dietro l'hotel, con il cervo sul picco
    const catena = (y0, alt, colore, neve, passo, fase) => {
      let p = `M-2200 960 L-2200 ${y0}`, cime = "";
      for (let x = -2200; x <= 2900; x += passo) {
        const h = alt * (0.55 + 0.45 * Math.abs(Math.sin(x * 0.0071 + fase)));
        const cx = x + passo / 2, cy = y0 - h;
        p += ` L${cx} ${cy} L${x + passo} ${y0}`;
        cime += `M${cx - passo * 0.13} ${cy + h * 0.26} L${cx} ${cy} L${cx + passo * 0.13} ${cy + h * 0.26} L${cx + passo * 0.05} ${cy + h * 0.2} L${cx - passo * 0.03} ${cy + h * 0.28}Z`;
      }
      return `<path d="${p} L2900 960Z" fill="${colore}"/><path d="${cime}" fill="${neve}"/>`;
    };
    s += catena(840, 260, "#7f6fa3", "#efe7f3", 280, 0.4);
    s += `<path d="M-260 960 L80 600 L170 660 L300 470 L360 430 L420 480 L520 560 L600 505 L700 590 L980 960Z" fill="#9a84b8"/>`;
    s += `<path d="M300 470 L360 430 L420 480 L400 490 L380 476 L362 492 L340 474 L322 488Z M560 532 L600 505 L640 540 L620 546 L602 532 L584 546Z M80 600 L120 642 L100 640 L86 628 L70 640 L60 622Z" fill="${C.neve}"/>`;
    s += `<g transform="translate(600 505)" fill="#3a2a4e">
      <path d="M-9 -4 Q-9 -9 -2 -9 L6 -9 Q9 -9 9 -6 L9 -4Z"/><path d="M6 -8 L9 -15 L12 -15 L11 -10Z"/>
      <path d="M-8 -4 V2 M-5 -4 V2 M5 -4 V2 M8 -4 V2" stroke="#3a2a4e" stroke-width="1.3"/>
      <path d="M10 -15 L8 -22 M10 -15 L13 -22 M8.8 -19 L6 -21 M12 -19 L15 -20" stroke="#3a2a4e" stroke-width="1" fill="none"/></g>`;
    s += catena(925, 110, "#b48eb6", "#f8eff4", 200, 1.9);

    // Funicolare che sale dalla valle
    s += `<path d="M-520 1135 L8 942 M-520 1141 L8 948" stroke="#3a2a4e" stroke-width="2.2"/>`;
    let traversine = "";
    for (let k = 0; k <= 1; k += 0.04) { const x = -520 + 528 * k, y = 1138 - 193 * k; traversine += `M${(x - 2).toFixed(1)} ${(y - 4).toFixed(1)} L${(x + 2).toFixed(1)} ${(y + 5).toFixed(1)} `; }
    s += `<path d="${traversine}" stroke="#3a2a4e" stroke-width="1.4"/>`;
    s += `<g id="funicolare"><g transform="skewY(-20)">
        <rect x="-17" y="-24" width="34" height="22" rx="2" fill="${C.rosso}" stroke="#6d1622" stroke-width="1.2"/>
        <rect x="-13" y="-20" width="7" height="8" fill="#ffe7a8"/><rect x="-3.5" y="-20" width="7" height="8" fill="#ffe7a8"/><rect x="6" y="-20" width="7" height="8" fill="#ffe7a8"/>
        <rect x="-18" y="-27" width="36" height="4" rx="1.5" fill="${C.crema}"/></g>
      <animateMotion dur="20s" repeatCount="indefinite" path="M-500 1124 L-8 945" keyPoints="0;1;1;0;0" keyTimes="0;.42;.5;.92;1" calcMode="linear"/></g>`;

    // Terreno innevato e tappeto rosso
    s += `<rect x="-2200" y="938" width="5200" height="1800" fill="${C.neve}"/>`;
    s += `<rect x="30" y="938" width="640" height="12" fill="#e7d6e2"/>`;
    s += `<path d="M322 950 L378 950 L470 1600 L230 1600Z" fill="${C.rosso}" opacity=".85"/>`;
    s += `<path d="M326 950 L310 1600 M374 950 L390 1600" stroke="${C.oro}" stroke-width="1.5" opacity=".7"/>`;
    s += pino(-110, 965, 1.25) + pino(-240, 995, 1.6) + pino(-390, 960, 1.1) + pino(-560, 1005, 1.8);
    s += pino(810, 965, 1.25) + pino(940, 995, 1.6) + pino(1090, 960, 1.1) + pino(1260, 1005, 1.8);

    // Stazione della funicolare
    s += `<rect x="-14" y="908" width="44" height="32" fill="url(#facciata)"/><path d="M-20 910 L8 894 L36 910Z" fill="url(#tetto)"/>
      <rect x="-18" y="906" width="52" height="5" rx="2.5" fill="${C.neve}"/><rect x="-4" y="918" width="12" height="22" fill="#ffe0a0"/>`;

    // --- Ali laterali con tetto a mansarda
    s += `<rect x="100" y="560" width="145" height="380" fill="url(#facciata)"/><rect x="455" y="560" width="145" height="380" fill="url(#facciata)"/>`;
    s += `<path d="M100 566 L116 508 L245 508 L245 566Z" fill="url(#tetto)"/><path d="M455 566 L455 508 L584 508 L600 566Z" fill="url(#tetto)"/>`;
    s += `<rect x="114" y="502" width="131" height="7" rx="3.5" fill="${C.neve}"/><rect x="455" y="502" width="131" height="7" rx="3.5" fill="${C.neve}"/>`;
    s += `<rect x="96" y="560" width="149" height="9" fill="${C.crema}"/><rect x="455" y="560" width="149" height="9" fill="${C.crema}"/>`;
    [145, 205, 495, 555].forEach((x) => {
      s += `<rect x="${x - 9}" y="522" width="18" height="34" fill="${C.crema}"/><path d="${forma(x - 6, 526, 12, 26, "arco")}" fill="#ffd98e"/>`;
      s += `<path d="M${x - 12} 524 Q${x} 510 ${x + 12} 524Z" fill="${C.neve}"/>`;
    });

    // --- Torri d'angolo con cupola e bandiera
    [75, 625].forEach((x) => {
      s += `<rect x="${x - 35}" y="470" width="70" height="470" fill="url(#facciata)"/>`;
      s += `<rect x="${x - 35}" y="470" width="5" height="470" fill="${C.rosaScuro}" opacity=".5"/><rect x="${x + 30}" y="470" width="5" height="470" fill="${C.rosaScuro}" opacity=".5"/>`;
      s += `<path d="M${x - 37} 468 Q${x - 37} 408 ${x} 398 Q${x + 37} 408 ${x + 37} 468Z" fill="url(#cupola)"/>`;
      s += `<path d="M${x} 400 L${x - 20} 468 M${x} 400 L${x + 20} 468 M${x} 400 V468" stroke="#2e1f48" stroke-width="1.1" opacity=".5"/>`;
      s += `<path d="M${x - 12} 408 Q${x} 398 ${x + 12} 408 Q${x} 404 ${x - 12} 408Z" fill="${C.neve}"/>`;
      s += `<rect x="${x - 6}" y="378" width="12" height="22" fill="${C.crema}"/><rect x="${x - 2.5}" y="383" width="5" height="11" fill="#ffd98a"/>`;
      s += `<path d="M${x - 9} 380 L${x} 366 L${x + 9} 380Z" fill="${C.viola}"/><path d="M${x} 366 V336" stroke="${C.violaScuro}" stroke-width="1.8"/>`;
      s += `<path class="bandiera" d="M${x + 1} 337 L${x + 22} 341 L${x + 1} 346Z" fill="${C.rosso}"/>`;
      s += `<rect x="${x - 40}" y="464" width="80" height="11" fill="${C.crema}"/><rect x="${x - 41}" y="460" width="82" height="6" rx="3" fill="${C.neve}"/>`;
      [615, 695].forEach((y) => (s += `<path d="${forma(x - 9, y - 18, 18, 36, "arco")}" fill="${C.crema}"/><path d="${forma(x - 6, y - 15, 12, 31, "arco")}" fill="#ffd98e"/>`));
    });

    // --- Corpo centrale, mansarda, frontone barocco e insegna sul tetto
    s += `<rect x="240" y="420" width="220" height="520" fill="url(#facciata)"/>`;
    s += `<rect x="240" y="420" width="8" height="520" fill="${C.rosaScuro}" opacity=".5"/><rect x="452" y="420" width="8" height="520" fill="${C.rosaScuro}" opacity=".5"/>`;
    s += `<path d="M232 424 L254 362 L446 362 L468 424Z" fill="url(#tetto)"/>`;
    let giunti = "";
    for (let x = 266; x <= 434; x += 14) giunti += `M${x} 364 L${350 + (x - 350) * 1.2} 422 `;
    s += `<path d="${giunti}" stroke="#2f2244" stroke-width="1" opacity=".35"/>`;
    s += `<rect x="250" y="357" width="200" height="7" rx="3.5" fill="${C.neve}"/>`;
    s += `<path d="M268 362 V262 M432 362 V262 M300 362 V244 M400 362 V244" stroke="${C.violaScuro}" stroke-width="2"/>`;
    s += `<path d="M262 262 Q350 214 438 262" fill="none" stroke="${C.violaScuro}" stroke-width="2.5"/>`;
    s += `<path id="arco-tetto" d="M266 258 Q350 212 434 258" fill="none"/>`;
    s += `<text font-family="Zilla Slab, serif" font-weight="600" font-size="${Math.min(12, 190 / NOME_HOTEL.length / 0.78)}" letter-spacing="1" fill="${C.crema}" text-anchor="middle" stroke="${C.violaScuro}" stroke-width="2.2" paint-order="stroke"><textPath href="#arco-tetto" startOffset="50%">${esc(NOME_HOTEL.toUpperCase())}</textPath></text>`;
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, x = (1 - t) ** 2 * 262 + 2 * (1 - t) * t * 350 + t * t * 438, y = (1 - t) ** 2 * 266 + 2 * (1 - t) * t * 218 + t * t * 266;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.8" fill="#fff2c0" class="lampadina" style="animation-delay:${(i * 0.09).toFixed(2)}s"/>`;
    }
    const front = "M286 364 L286 338 Q298 336 302 322 Q308 302 328 300 Q338 280 350 274 Q362 280 372 300 Q392 302 398 322 Q402 336 414 338 L414 364Z";
    s += `<path d="${front}" fill="url(#facciata)" stroke="${C.crema}" stroke-width="4"/>`;
    s += `<path d="M284 338 Q298 336 302 322 Q308 302 328 300 Q338 280 350 274 Q362 280 372 300 Q392 302 398 322 Q402 336 416 338" fill="none" stroke="${C.neve}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<circle cx="350" cy="270" r="4" fill="${C.oro}"/>`;
    s += `<rect x="232" y="418" width="236" height="10" fill="${C.crema}"/>`;
    s += ghirlanda(244, 456, 432, 10, 4);

    // Marcapiani e lesene
    s += `<rect x="236" y="495" width="228" height="5" fill="${C.crema}"/>`;
    [575, 655].forEach((y) => (s += `<rect x="36" y="${y}" width="628" height="5" fill="${C.crema}"/>`));
    s += `<rect x="317" y="440" width="3" height="290" fill="${C.rosaScuro}" opacity=".3"/><rect x="380" y="440" width="3" height="290" fill="${C.rosaScuro}" opacity=".3"/>`;

    // --- Piano terra
    s += `<rect x="32" y="732" width="636" height="11" fill="${C.crema}"/>`;
    s += `<rect x="40" y="743" width="620" height="197" fill="${C.rosaBase}"/>`;
    let bugne = "";
    for (let y = 757; y < 940; y += 14) bugne += `M40 ${y} H660 `;
    s += `<path d="${bugne}" stroke="${C.rosaScuro}" stroke-width="1" opacity=".4"/>`;
    [145, 205, 495, 555, 268, 432].forEach((x) => {
      const w = 34, h = x === 268 || x === 432 ? 104 : 92, y0 = 940 - h - 18;
      s += `<path d="${forma(x - w / 2 - 4, y0 - 4, w + 8, h + 4, "arco")}" fill="${C.crema}"/>`;
      s += `<path d="${forma(x - w / 2, y0, w, h, "arco")}" fill="url(#luce)"/>`;
      s += `<path d="M${x} ${y0} V${y0 + h} M${x - w / 2} ${y0 + h * 0.45} H${x + w / 2}" stroke="${C.crema}" stroke-width="1.6"/>`;
      s += `<rect x="${x - w / 2 - 6}" y="${y0 + h}" width="${w + 12}" height="5" fill="${C.crema}"/>`;
    });
    [75, 625].forEach((x) => (s += `<path d="${forma(x - 15, 860, 30, 80, "arco")}" fill="${C.viola}"/><path d="M${x} 876 V940" stroke="${C.violaScuro}"/>`));
    // insegna ad arco sopra l'ingresso, pensilina, colonne
    s += `<path d="M284 816 L284 786 Q350 742 416 786 L416 816Z" fill="${C.crema}" stroke="${C.oro}" stroke-width="2"/>`;
    s += `<path d="M290 812 L290 789 Q350 750 410 789 L410 812Z" fill="${C.rosa}"/>`;
    s += `<path id="arco-ingresso" d="M296 806 Q350 768 404 806" fill="none"/>`;
    s += `<text font-family="Zilla Slab, serif" font-weight="600" font-size="10" letter-spacing="1.6" fill="${C.rosso}" text-anchor="middle"><textPath href="#arco-ingresso" startOffset="50%">${esc(INSEGNA.sopra + " " + INSEGNA.arco)}</textPath></text>`;
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, x = (1 - t) ** 2 * 284 + 2 * (1 - t) * t * 350 + t * t * 416, y = (1 - t) ** 2 * 786 + 2 * (1 - t) * t * 742 + t * t * 786;
      s += `<circle cx="${x.toFixed(1)}" cy="${(y - 1).toFixed(1)}" r="2" fill="#fff2c0" class="lampadina" style="animation-delay:${(i * 0.1).toFixed(2)}s"/>`;
    }
    s += `<path d="M290 816 H410 V822 ${Array.from({ length: 10 }, () => "a6 5 0 0 1 -12 0").join(" ")}Z" fill="${C.violaScuro}"/>`;
    s += `<rect x="308" y="824" width="7" height="116" fill="${C.crema}"/><rect x="385" y="824" width="7" height="116" fill="${C.crema}"/>`;

    // Gradini, alberelli, lampioni, cumuli di neve
    s += `<rect x="300" y="938" width="100" height="6" fill="${C.crema}"/><rect x="290" y="944" width="120" height="6" fill="#eadbcd"/>`;
    s += pino(296, 940, 0.4, true) + pino(404, 940, 0.4, true);
    [14, 686].forEach((x) => {
      s += `<circle cx="${x}" cy="852" r="42" fill="url(#alone)" class="lampione"/>`;
      s += `<rect x="${x - 2}" y="858" width="4" height="86" fill="${C.violaScuro}"/>`;
      s += `<rect x="${x - 7}" y="842" width="14" height="17" rx="2" fill="#fff0c0" stroke="${C.violaScuro}" stroke-width="2"/>`;
      s += `<path d="M${x - 10} 843 L${x} 832 L${x + 10} 843Z" fill="${C.violaScuro}"/><circle cx="${x}" cy="830" r="2" fill="${C.oro}"/>`;
    });
    [[70, 946, 46], [180, 950, 56], [520, 950, 56], [630, 946, 46], [-30, 952, 60], [730, 952, 60]].forEach(([x, y, r]) => {
      s += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="9" fill="${C.neve}"/>`;
    });

    // Le camere
    s += `<g id="camere">${camere.map(finestra).join("")}</g>`;

    // Il furgoncino delle consegne
    s += `<g id="furgone"><g transform="translate(0 992)">
      <rect x="0" y="-36" width="46" height="31" rx="3" fill="#f6b3c1" stroke="#c96b82" stroke-width="1.2"/>
      <path d="M46 -27 H58 Q67 -27 67 -17 V-5 H46Z" fill="#f6b3c1" stroke="#c96b82" stroke-width="1.2"/>
      <rect x="49" y="-24" width="11" height="8" rx="1.5" fill="#cfe6ef"/>
      <rect x="6" y="-30" width="34" height="18" rx="2" fill="none" stroke="#8fb3d9" stroke-width="1.2"/>
      <text x="23" y="-17" text-anchor="middle" font-family="Pinyon Script, cursive" font-size="10" fill="${C.rosso}">Dolci</text>
      <path d="M8 -36 L23 -58 L38 -36Z" fill="${C.verde}"/><path d="M14 -46 L23 -58 L32 -46Z" fill="${C.neve}" opacity=".8"/>
      <path d="M6 -36 H40" stroke="${C.rosso}" stroke-width="2"/>
      <circle cx="12" cy="-4" r="5.5" fill="${C.violaScuro}"/><circle cx="56" cy="-4" r="5.5" fill="${C.violaScuro}"/>
      <circle cx="12" cy="-4" r="2" fill="${C.crema}"/><circle cx="56" cy="-4" r="2" fill="${C.crema}"/></g></g>`;

    // Titolo nel cielo
    s += `<path id="arco-insegna" d="M170 186 Q350 92 530 186" fill="none"/>`;
    const testo = `font-family="Zilla Slab, Rockwell, serif" font-weight="600" fill="${C.crema}" text-anchor="middle"`;
    s += `<g style="filter: drop-shadow(2px 3px 0 rgba(176,42,55,.85))">
      <text x="350" y="86" ${testo} font-size="28" letter-spacing="9">${esc(INSEGNA.sopra)}</text>
      <text ${testo} font-size="46" letter-spacing="7"><textPath href="#arco-insegna" startOffset="50%">${esc(INSEGNA.arco)}</textPath></text>
      <text x="350" y="214" ${testo} font-size="28" letter-spacing="9">${esc(INSEGNA.sotto)}</text></g>`;
    return s;
  }

  // ---------------------------------------------------------- Una camera
  function finestra(c, i) {
    const { x, y, w, h, giorno: n, tipo } = c;
    const x0 = x - w / 2, y0 = y - h / 2;
    const libera = n <= ULTIMO;
    const label = libera ? `Camera ${n}, ${n} dicembre: entra` : `Camera ${n}: non disturbare fino al ${n} dicembre`;
    let s = `<g class="finestra ${libera ? "disponibile" : "chiusa"}" data-giorno="${n}" tabindex="0" role="button" aria-label="${label}">`;
    s += `<rect x="${x0 - 14}" y="${y0 - 10}" width="${w + 28}" height="${h + 20}" fill="transparent"/>`;
    if (n === OGGI_N) s += `<ellipse class="alone" cx="${x}" cy="${y}" rx="${w * 1.3}" ry="${h * 1}" fill="url(#alone)"/>`;
    if (tipo === "rett" && !c.ala) s += `<path d="M${x0 - 6} ${y0 - 4} L${x} ${y0 - 15} L${x0 + w + 6} ${y0 - 4}Z" fill="${C.crema}"/>`;
    if (tipo === "rett" && c.ala) s += `<rect x="${x0 - 6}" y="${y0 - 9}" width="${w + 12}" height="5" fill="${C.crema}"/>`;

    s += `<path class="cornice" d="${forma(x0 - 3.5, y0 - 3.5, w + 7, h + (tipo === "tondo" ? 7 : 5), tipo)}" fill="${C.crema}"/>`;
    s += `<clipPath id="v${n}"><path d="${forma(x0, y0, w, h, tipo)}"/></clipPath><g clip-path="url(#v${n})">`;
    s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="url(#${libera ? "luce" : "buio"})"/>`;
    if (libera) {
      s += `<g class="interno"><circle cx="${x}" cy="${y0 + h * 0.3}" r="${w * 0.18}" fill="#fff6d0" opacity=".9"/>
        <path d="M${x0 + w * 0.12} ${y0 + h} l${w * 0.13} ${-h * 0.34} l${w * 0.13} ${h * 0.34}Z" fill="${C.verde}"/></g>`;
    }
    if (c.porta) {
      const cls = libera ? "tenda" : "";
      [[x0, "sx"], [x, "dx"]].forEach(([px, lato]) => {
        s += `<g class="${cls} ${lato}"><rect x="${px}" y="${y0}" width="${w / 2}" height="${h}" fill="url(#anta)"/>
          <rect x="${px + 4}" y="${y0 + 16}" width="${w / 2 - 8}" height="${h * 0.3}" fill="${libera ? "#ffe6a6" : "#3c3566"}" opacity=".85"/>
          <rect x="${px + 4}" y="${y0 + h * 0.58}" width="${w / 2 - 8}" height="${h * 0.34}" fill="none" stroke="#5c1420" stroke-width="1.4"/></g>`;
      });
      s += `<path class="num" d="M${x} ${y0} V${y0 + h}" stroke="#5c1420" stroke-width="1.5"/>`;
    } else if (libera) {
      s += `<g class="tenda sx"><rect x="${x0}" y="${y0}" width="${w / 2}" height="${h}" fill="url(#tenda)" opacity=".92"/></g>`;
      s += `<g class="tenda dx"><rect x="${x}" y="${y0}" width="${w / 2}" height="${h}" fill="url(#tenda)" opacity=".92"/></g>`;
    } else {
      s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h * 0.82}" fill="url(#tapparella)"/><rect x="${x0}" y="${y0 + h * 0.82 - 2}" width="${w}" height="2.5" fill="#7a5f92"/>`;
    }
    if (libera) s += `<rect class="ombra" x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#1c1a3c" style="transition-delay:${(i * 0.08 + 0.2).toFixed(2)}s"/>`;
    s += `</g>`;
    if (!c.porta && tipo !== "tondo") s += `<path d="M${x} ${y0 + (tipo === "arco" ? w / 2 : 0)} V${y0 + h}" stroke="${C.crema}" stroke-width="1.3" class="num"/>`;

    // Numero della camera
    const ny = c.porta ? y0 + 30 : tipo === "tondo" ? y : libera ? y + (tipo === "arco" ? w * 0.1 : 0) : y0 + h * (tipo === "arco" ? 0.42 : 0.3);
    s += `<text class="num" x="${x}" y="${ny}" dy=".35em" text-anchor="middle" font-family="Zilla Slab, serif" font-weight="600"
      font-size="${c.porta ? 17 : tipo === "tondo" ? 13 : 14}" fill="${C.oro}" stroke="${C.violaScuro}" stroke-width="2.6" paint-order="stroke">${n}</text>`;

    if (!c.porta) {
      const by = tipo === "tondo" ? y0 + h + 3 : y0 + h + 1;
      s += `<rect x="${x0 - 7}" y="${by + 1}" width="${w + 14}" height="4.5" fill="${C.crema}"/>`;
      s += `<rect x="${x0 - 6}" y="${by - 2}" width="${w + 12}" height="4" rx="2" fill="${C.neve}"/>`;
      if (c.piano === 2) {
        let r = `M${x0 - 5} ${y0 + h - 11} H${x0 + w + 5} `;
        for (let k = x0 - 3; k <= x0 + w + 3; k += 4.5) r += `M${k} ${y0 + h - 11} V${y0 + h + 1} `;
        s += `<path d="${r}" stroke="${C.violaScuro}" stroke-width="1.2"/>`;
      }
    } else {
      s += `<circle cx="${x}" cy="${y0 + 30}" r="14" fill="none" stroke="${C.verde}" stroke-width="6"/>` + fiocco(x, y0 + 42, 0.55);
    }
    if (!libera) {
      const cx = c.porta ? x + 10 : x + w * 0.24, cy = c.porta ? y + 8 : tipo === "tondo" ? y + 2 : y0 + h * 0.56;
      const k = c.porta ? 1.4 : tipo === "tondo" ? 0.7 : 0.95;
      s += `<g class="cartello"><g transform="translate(${cx} ${cy}) scale(${k})">
        <path d="M0 0 L-3 6 M0 0 L3 6" stroke="${C.oro}" stroke-width=".8" fill="none"/>
        <rect x="-5" y="6" width="10" height="16" rx="1.5" fill="${C.crema}"/><rect x="-5" y="6" width="10" height="4" rx="1" fill="${C.rosso}"/>
        <path d="M-3 13 H3 M-3 16 H3 M-3 19 H1" stroke="${C.viola}" stroke-width=".7"/></g></g>`;
    }
    return s + `</g>`;
  }

  // ------------------------------------------------------ L'interno della stanza
  function stanza() {
    let s = DEFS.replace(/id="/g, 'id="s-').replace(/url\(#/g, "url(#s-");
    // pareti, soffitto, boiserie, pavimento
    s += `<rect x="-200" y="-200" width="800" height="720" fill="url(#s-carta-parati)"/>`;
    s += `<rect x="-200" y="-200" width="800" height="224" fill="#e48aa0"/><rect x="-200" y="22" width="800" height="7" fill="${C.crema}"/><rect x="-200" y="29" width="800" height="2" fill="${C.oro}"/>`;
    s += `<rect x="-200" y="200" width="800" height="64" fill="${C.bordeaux}"/><rect x="-200" y="196" width="800" height="6" fill="${C.crema}"/>`;
    [-186, -88, 10, 108, 206, 304, 402, 500].forEach((x) => (s += `<rect x="${x}" y="210" width="86" height="44" fill="none" stroke="${C.oro}" stroke-width="1" opacity=".7"/>`));
    s += `<rect x="-200" y="262" width="800" height="260" fill="url(#s-tappeto)"/><rect x="-200" y="262" width="800" height="3" fill="#5c1420"/>`;
    s += `<ellipse cx="200" cy="300" rx="150" ry="16" fill="${C.rosa}" opacity=".35"/>`;

    s += ghirlanda(-200, 600, 36, 7, 10);

    // targhetta del numero
    s += `<ellipse cx="200" cy="56" rx="26" ry="13" fill="${C.oro}" stroke="#a37a2c" stroke-width="1.5"/>
      <text id="stanza-num" x="200" y="60.5" text-anchor="middle" font-family="Zilla Slab, serif" font-weight="600" font-size="12" fill="${C.violaScuro}"></text>`;

    // quadro: l'hotel tra le montagne
    s += `<rect x="146" y="78" width="108" height="78" fill="${C.oro}" stroke="#a37a2c" stroke-width="2"/>
      <rect x="153" y="85" width="94" height="64" fill="#5aa0b8"/>
      <path d="M153 149 L180 112 L198 126 L214 104 L247 149Z" fill="#9a84b8"/><path d="M209 111 L214 104 L220 112Z" fill="#fff"/>
      <rect x="178" y="126" width="44" height="23" fill="${C.rosa}"/><path d="M176 127 L182 119 L218 119 L224 127Z" fill="${C.viola}"/>
      <path d="M182 128 h3 v3 h-3z M190 128 h3 v3 h-3z M198 128 h3 v3 h-3z M206 128 h3 v3 h-3z M214 128 h3 v3 h-3z M182 136 h3 v3 h-3z M190 136 h3 v3 h-3z M198 136 h3 v3 h-3z M206 136 h3 v3 h-3z M214 136 h3 v3 h-3z" fill="#ffe08a"/>
      <rect x="153" y="145" width="94" height="4" fill="#fff"/>`;

    // applique
    [118, 282].forEach((x) => {
      s += `<circle cx="${x}" cy="108" r="26" fill="url(#s-alone)" class="lampione"/>
        <path d="M${x} 124 V112 M${x - 6} 124 H${x + 6}" stroke="${C.oro}" stroke-width="2"/>
        <path d="M${x - 9} 112 L${x - 6} 98 H${x + 6} L${x + 9} 112Z" fill="#f9d1db" stroke="${C.oro}" stroke-width="1"/>`;
    });

    // finestra a destra con la notte innevata
    s += `<rect x="292" y="60" width="82" height="140" fill="${C.crema}"/>
      <clipPath id="vetro-stanza"><rect x="298" y="66" width="70" height="128"/></clipPath>
      <g clip-path="url(#vetro-stanza)"><rect x="298" y="66" width="70" height="128" fill="url(#s-notte)"/>
        <path d="M298 194 L320 150 L336 166 L352 140 L368 160 V194Z" fill="#9a84b8"/>
        <path d="M298 194 L316 178 L340 186 L368 172 V194Z" fill="${C.neve}"/>
        <circle cx="352" cy="88" r="9" fill="#fbeedd"/>
        <g class="neve-finestra">${Array.from({ length: 16 }, (_, k) => `<circle cx="${300 + ((k * 37) % 68)}" cy="${66 + ((k * 53) % 128)}" r="${1 + (k % 3) * 0.5}" fill="#fff"/>`).join("")}</g></g>
      <path d="M333 66 V194 M298 124 H368" stroke="${C.crema}" stroke-width="3"/>`;
    s += `<path d="M282 54 H384 V64 H282Z" fill="${C.bordeaux}"/>`;
    s += `<path d="M284 64 H300 Q296 120 304 150 Q300 190 304 262 H284Z" fill="${C.rosso}"/><path d="M382 64 H366 Q370 120 362 150 Q366 190 362 262 H382Z" fill="${C.rosso}"/>`;
    s += `<path d="M286 150 Q296 146 304 152 M380 150 Q370 146 362 152" stroke="${C.oro}" stroke-width="2.5" fill="none"/>`;

    // albero di Natale con i regali
    const palle = [[-20, -40, C.rosso], [18, -26, C.rosa], [8, -60, C.oro], [-14, -88, C.rosa], [14, -96, C.rosso], [-4, -130, C.oro], [26, -54, "#8fb3d9"], [-28, -24, "#8fb3d9"]];
    s += `<g transform="translate(62 262)">
      <rect x="-5" y="-14" width="10" height="14" fill="#5b3b2e"/>
      <path d="M-46 -14 L0 -84 L46 -14Z" fill="${C.verde}"/><path d="M-38 -58 L0 -128 L38 -58Z" fill="#33664f"/><path d="M-28 -102 L0 -164 L28 -102Z" fill="${C.verde}"/>
      <path d="M-40 -30 Q0 -14 40 -40 M-32 -74 Q0 -60 32 -84 M-22 -114 Q0 -104 22 -122" stroke="${C.oro}" stroke-width="1.6" fill="none"/>
      ${palle.map(([cx, cy, f]) => `<circle cx="${cx}" cy="${cy}" r="4.2" fill="${f}"/><circle cx="${cx - 1.3}" cy="${cy - 1.3}" r="1.2" fill="#fff" opacity=".7"/>`).join("")}
      ${Array.from({ length: 14 }, (_, k) => `<circle cx="${((k * 29) % 60) - 30}" cy="${-20 - ((k * 41) % 130)}" r="1.6" fill="#fff2b0" class="${k % 2 ? "luci-a" : "luci-b"}"/>`).join("")}
      <path class="stella-albero" d="M0 -178 L3.5 -168 L14 -168 L5.5 -162 L9 -152 L0 -158 L-9 -152 L-5.5 -162 L-14 -168 L-3.5 -168Z" fill="${C.oro}"/></g>`;
    s += `<rect x="18" y="238" width="34" height="26" fill="#f6b3c1"/><rect x="33" y="238" width="4" height="26" fill="#8fb3d9"/><rect x="18" y="248" width="34" height="4" fill="#8fb3d9"/>
      <path d="M35 238 q-8 -9 -11 -2 q4 3 11 2 q8 -9 11 -2 q-4 3 -11 2" fill="#8fb3d9"/>
      <rect x="70" y="246" width="26" height="18" fill="${C.rosso}"/><rect x="81" y="246" width="4" height="18" fill="${C.oro}"/>
      <rect x="98" y="252" width="16" height="12" fill="${C.lilla}"/><rect x="104" y="252" width="3" height="12" fill="${C.crema}"/>`;

    // tavolino con il grammofono
    s += `<rect x="140" y="206" width="120" height="8" rx="2" fill="#6b3a2a"/><rect x="146" y="214" width="6" height="48" fill="#5a2f22"/><rect x="248" y="214" width="6" height="48" fill="#5a2f22"/>
      <path d="M150 230 H250" stroke="${C.oro}" stroke-width="1.5"/>`;
    s += `<rect x="168" y="184" width="64" height="22" rx="2" fill="#7b4430" stroke="${C.oro}" stroke-width="1.5"/><rect x="172" y="190" width="56" height="2" fill="${C.oro}" opacity=".7"/>`;
    s += `<g transform="translate(200 182) scale(1 .22)"><circle r="26" fill="#1d1820"/>
        <g class="disco"><circle r="20" fill="none" stroke="#3a3040" stroke-width="1"/><circle r="14" fill="none" stroke="#3a3040" stroke-width="1"/>
        <path d="M-24 -6 A25 25 0 0 1 -6 -24" stroke="#8d8398" stroke-width="3" fill="none"/><circle r="7" fill="${C.rosso}"/><circle cx="3" r="1.4" fill="${C.crema}"/></g></g>`;
    s += `<path d="M222 186 L212 182" stroke="#c9a34f" stroke-width="2" stroke-linecap="round"/>`;
    s += `<g transform="translate(224 186) rotate(-58)">
        <path d="M0 -3 L34 -4 Q52 -10 66 -30 L70 30 Q52 10 34 4 L0 3Z" fill="#d9ac55" stroke="#a37a2c" stroke-width="1.2"/>
        <path d="M34 -4 Q48 -8 58 -20 M34 4 Q48 8 58 20" stroke="#f3d68d" stroke-width="1.2" fill="none"/>
        <ellipse cx="68" cy="0" rx="6" ry="30" fill="#b68a34"/><ellipse cx="68" cy="0" rx="3.5" ry="25" fill="#5b3b20"/></g>`;
    s += `<g class="note" font-family="serif">
        <text x="266" y="112" font-size="16" fill="${C.violaScuro}">♪</text>
        <text x="278" y="104" font-size="13" fill="${C.rosso}">♫</text>
        <text x="258" y="106" font-size="12" fill="${C.viola}">♪</text>
        <text x="272" y="116" font-size="14" fill="${C.oro}">♩</text></g>`;
    // vassoio d'argento con la busta
    s += `<ellipse cx="160" cy="205" rx="15" ry="3.5" fill="#cfd4dc" stroke="#9aa1ac"/>
      <rect x="151" y="196" width="18" height="8" fill="${C.carta}" transform="rotate(-8 160 200)"/><circle cx="161" cy="200" r="2" fill="${C.rosso}"/>`;
    return s;
  }

  // ---------------------------------------------------------- Telecamera
  const svg = $("scena");
  svg.innerHTML = scena();
  svg.classList.add("spento");
  $("stanza-svg").innerHTML = stanza();

  let vb = null;
  const setVB = (v) => { vb = v; svg.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`); };
  const aspetto = () => innerWidth / innerHeight;
  const mobile = () => !(aspetto() >= 0.9 && innerWidth >= 760);

  function panoramica() {
    const a = aspetto(), w = 730, h = 985, x = -15, y = 30;
    if (w / h < a) { const nw = h * a; return { x: 350 - nw / 2, y, w: nw, h }; }
    const nh = w / a, extra = nh - h;
    return { x, y: y - extra * 0.55, w, h: nh };
  }
  function inquadra(c) {
    const a = aspetto();
    if (mobile()) {
      let h = c.h / 0.24, w = h * a;
      if (c.w / w > 0.5) { w = c.w / 0.5; h = w / a; }
      return { x: c.x - w * 0.5, y: c.y - h * 0.22, w, h, fx: 0.5, fy: 0.22 };
    }
    const h = c.h / 0.4, w = h * a;
    return { x: c.x - w * 0.3, y: c.y - h * 0.5, w, h, fx: 0.3, fy: 0.5 };
  }
  function dentro(c) { // la telecamera attraversa il vetro
    const a = aspetto(), q = inquadra(c);
    const h = c.h * 0.9, w = h * a;
    return { x: c.x - w * q.fx, y: c.y - h * q.fy, w, h };
  }

  const facile = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  function vola(a, ms, curva = facile) {
    return new Promise((ok) => {
      if (RIDOTTO || !vb) { setVB(a); return ok(); }
      const da = { ...vb }, t0 = performance.now();
      const cxa = da.x + da.w / 2, cya = da.y + da.h / 2, cxb = a.x + a.w / 2, cyb = a.y + a.h / 2;
      (function passo(t) {
        const k = Math.min(1, (t - t0) / ms), e = curva(k);
        const w = da.w * Math.pow(a.w / da.w, e), h = w * (da.h / da.w) * Math.pow((a.h / a.w) / (da.h / da.w), e);
        setVB({ x: cxa + (cxb - cxa) * e - w / 2, y: cya + (cyb - cya) * e - h / 2, w, h });
        k < 1 ? requestAnimationFrame(passo) : (setVB(a), ok());
      })(t0);
    });
  }
  const attendi = (ms) => new Promise((r) => setTimeout(r, RIDOTTO ? 0 : ms));

  // --------------------------------------------------------------- Suoni
  let audio = null, muto = false;
  try { muto = localStorage.getItem("muto") === "1"; } catch (e) { /* memoria non disponibile */ }

  // Lettore di YouTube (serve sia alla sigla sia al grammofono delle stanze)
  let apiYT = null;
  function caricaYT() {
    if (apiYT) return apiYT;
    apiYT = new Promise((ok) => {
      if (window.YT && YT.Player) return ok(true);
      window.onYouTubeIframeAPIReady = () => ok(true);
      const sc = document.createElement("script");
      sc.src = "https://www.youtube.com/iframe_api";
      sc.onerror = () => ok(false);
      document.head.appendChild(sc);
      setTimeout(() => ok(!!(window.YT && YT.Player)), 8000);
    });
    return apiYT;
  }

  // La sigla del film: suona in sottofondo nell'hotel, tace quando parte la canzone di una stanza
  const tastoSuono = $("suono");
  const salvaMuto = () => { try { localStorage.setItem("muto", muto ? "1" : "0"); } catch (e) {} };

  // La sigla del film. Il lettore YouTube (invisibile) sta proprio sopra il pulsante "Sigla":
  // così il tocco sul pulsante arriva direttamente al lettore, e anche i telefoni lo lasciano suonare.
  const sigla = (() => {
    const ID = (typeof SIGLA !== "undefined" && SIGLA) || "duPMC7IEcFE";
    const VOL = 45;
    const box = $("sigla-box");
    let p = null, pronto = false, avviata = false, zitta = false, nostra = false, sfumatura = null, controllo = null;
    const suonando = () => pronto && p.getPlayerState && p.getPlayerState() === 1;

    function posiziona() {
      // misure a riposo (senza l'animazione che fa pulsare il pulsante)
      const t = tastoSuono;
      Object.assign(box.style, { left: t.offsetLeft + "px", top: t.offsetTop + "px", width: t.offsetWidth + "px", height: t.offsetHeight + "px" });
    }
    addEventListener("resize", posiziona);

    function prepara() {
      caricaYT().then((ok) => {
        if (!ok || p) return;
        const vars = { playsinline: 1, loop: 1, playlist: ID, controls: 0, rel: 0, disablekb: 1 };
        if (location.protocol.startsWith("http")) vars.origin = location.origin;
        p = new YT.Player("yt-sigla", {
          host: "https://www.youtube-nocookie.com", width: 320, height: 180, videoId: ID, playerVars: vars,
          events: {
            onReady: () => { pronto = true; p.setVolume(VOL); posiziona(); box.classList.add("pronto"); if (avviata) prova(); },
            onStateChange: (e) => cambiato(e.data),
          },
        });
      });
    }

    function cambiato(st) {
      if (st === 1) {
        clearTimeout(controllo); invito(false);
        if (muto) { muto = false; salvaMuto(); }
      } else if (st === 2) {
        if (nostra) nostra = false;          // pausa decisa da noi (parte la canzone della stanza)
        else { muto = true; salvaMuto(); clearTimeout(controllo); tastoSuono.classList.remove("invito"); } // tocco sul pulsante
      }
      tastoSuono.classList.toggle("suona", st === 1);
      aggiornaSuono();
    }

    function invito(si) { tastoSuono.classList.toggle("invito", si); aggiornaSuono(); }

    function prova() {
      if (!pronto || muto || zitta) return;
      try { p.setVolume(VOL); p.playVideo(); } catch (e) {}
      clearTimeout(controllo);
      controllo = setTimeout(() => { if (!suonando() && !muto && !zitta) invito(true); }, 2500);
    }

    function volume(da, a, ms, fine) {
      clearInterval(sfumatura);
      if (RIDOTTO) { p.setVolume(a); return fine && fine(); }
      let k = 0; const passi = 12;
      sfumatura = setInterval(() => {
        k++; p.setVolume(da + ((a - da) * k) / passi);
        if (k >= passi) { clearInterval(sfumatura); fine && fine(); }
      }, ms / passi);
    }

    return {
      prepara, posiziona,
      avvia() { avviata = true; posiziona(); prova(); },
      pausa() {
        zitta = true; clearTimeout(controllo); invito(false);
        if (suonando()) { nostra = true; volume(p.getVolume(), 0, 900, () => p.pauseVideo()); }
      },
      riprendi() {
        zitta = false;
        if (!pronto || muto) return;
        p.setVolume(0); prova(); volume(0, VOL, 1500);
      },
    };
  })();
  sigla.prepara(); // il lettore si prepara subito, così è pronto al primo tocco

  function aggiornaSuono() {
    tastoSuono.classList.toggle("attivo", !muto);
    tastoSuono.setAttribute("aria-pressed", String(!muto));
    tastoSuono.querySelector(".etichetta").textContent =
      muto ? "Sigla spenta" : tastoSuono.classList.contains("invito") ? "Tocca per la sigla" : "Sigla";
    requestAnimationFrame(() => sigla.posiziona()); // il lettore segue la nuova larghezza del pulsante
  }
  aggiornaSuono();
  // Questo scatta solo finché il lettore non è pronto (dopo, il tocco arriva al lettore stesso)
  tastoSuono.onclick = () => {
    muto = !muto; salvaMuto(); aggiornaSuono();
    if (!muto) { campanello(); sigla.avvia(); }
  };

  function campanello(base = 1568, vol = 0.18) {
    if (muto) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime;
      [[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(([m, g]) => {
        const o = audio.createOscillator(), v = audio.createGain();
        o.type = "sine"; o.frequency.value = base * m;
        v.gain.setValueAtTime(0, t);
        v.gain.linearRampToValueAtTime(vol * g, t + 0.005);
        v.gain.exponentialRampToValueAtTime(0.0001, t + 1.8 / m ** 0.3);
        o.connect(v).connect(audio.destination);
        o.start(t); o.stop(t + 2);
      });
    } catch (e) { /* audio non disponibile */ }
  }

  function scintille(x, y, n = 26, raggio = 120) {
    if (RIDOTTO) return;
    for (let i = 0; i < n; i++) {
      const el = document.createElement("span");
      const ang = Math.random() * Math.PI * 2, d = raggio * (0.4 + Math.random() * 0.8);
      el.className = "scintilla";
      el.style.left = x + "px"; el.style.top = y + "px";
      el.style.setProperty("--dx", Math.cos(ang) * d + "px");
      el.style.setProperty("--dy", Math.sin(ang) * d - 20 + "px");
      el.style.setProperty("--t", (0.8 + Math.random() * 0.8).toFixed(2) + "s");
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1800);
    }
  }

  // ---------------------------------------------------------- Interazione
  const nodo = (n) => svg.querySelector(`.finestra[data-giorno="${n}"]`);
  const sala = $("stanza");
  let occupato = false, corrente = null;

  svg.addEventListener("click", (e) => {
    const g = e.target.closest(".finestra");
    if (corrente) return torna();
    if (g) tocca(+g.dataset.giorno);
  });
  svg.addEventListener("keydown", (e) => {
    const g = e.target.closest?.(".finestra");
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); tocca(+g.dataset.giorno); }
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape") torna(); });
  $("indietro").onclick = torna;
  $("chiudi-lettera").onclick = torna;

  function tocca(n) {
    if (occupato) return;
    if (n > ULTIMO) return nonDisturbare(n);
    apri(camere.find((c) => c.giorno === n));
  }

  let timerAvviso;
  function nonDisturbare(n) {
    const t = nodo(n).querySelector(".cartello");
    t.classList.remove("dondola"); void t.getBBox(); t.classList.add("dondola");
    campanello(523, 0.08);
    const av = $("avviso");
    av.innerHTML = `<b>NON DISTURBARE</b>La camera ${n} sarà pronta il ${n} dicembre.`;
    av.classList.add("visibile");
    clearTimeout(timerAvviso);
    timerAvviso = setTimeout(() => av.classList.remove("visibile"), 2600);
  }

  async function apri(c) {
    occupato = true; corrente = c;
    $("avviso").classList.remove("visibile");
    campanello();
    document.body.classList.add("zoomato");
    const q = inquadra(c);
    const R = document.documentElement.style;
    R.setProperty("--vx", q.fx * 100 + "%"); R.setProperty("--vy", q.fy * 100 + "%");
    await vola(q, 1600);
    nodo(c.giorno).classList.add("svelata");
    await attendi(1000);
    // si entra nella stanza: la telecamera attraversa il vetro e si apre l'iride
    $("stanza-num").textContent = `N° ${c.giorno}`;
    sala.classList.remove("suona");
    vola(dentro(c), 1100, (k) => k * k * k);
    await attendi(450);
    sala.classList.add("visibile");
    await attendi(900);
    const r = $("stanza-svg").getBoundingClientRect();
    scintille(r.left + r.width / 2, r.top + r.height * 0.55, 30, Math.min(r.width, r.height) * 0.35);
    mostraLettera(c.giorno);
    occupato = false;
  }

  async function torna() {
    if (occupato || !corrente) return;
    occupato = true;
    nascondiLettera();
    await attendi(300);
    sala.classList.remove("visibile");
    setVB(inquadra(corrente));
    await attendi(900);
    sala.classList.remove("suona");
    nodo(corrente.giorno).classList.remove("svelata");
    await attendi(500);
    await vola(panoramica(), 1400);
    document.body.classList.remove("zoomato");
    corrente = null; occupato = false;
    sigla.riprendi();
  }

  // -------------------------------------------------------------- Lettera
  const iniziali = (typeof INIZIALI_SIGILLO !== "undefined" && INIZIALI_SIGILLO) || NOME_HOTEL.split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  document.querySelectorAll(".meta").forEach((m) => (m.dataset.mono = iniziali));
  $("l-hotel").textContent = NOME_HOTEL;

  function mostraLettera(n) {
    const s = CANZONI.find((x) => x.giorno === n) || {};
    const giorni = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
    $("l-num").textContent = n;
    $("l-data").textContent = `${giorni[new Date(ANNO, 11, n).getDay()]} ${n} dicembre ${ANNO}`;
    $("l-indizio").textContent = s.id ? s.indizio || "Il concierge ha lasciato qualcosa per te." : "La canzone di questa camera è ancora in preparazione…";
    $("l-sigillo").hidden = $("l-istruzione").hidden = !s.id;
    $("l-sigillo").classList.remove("rotto");
    $("l-prima").hidden = false;
    $("l-dopo").classList.remove("visibile");
    $("l-spotify").innerHTML = "";
    $("lettera").scrollTop = 0;
    $("lettera").classList.add("visibile");
    // il disco si prepara già mentre si legge l'indizio, così parte subito
    if (s.id && s.tipo !== "spotify") disco.prepara(s.id);
    $("l-sigillo").onclick = () => rompiSigillo(s);
  }

  function rompiSigillo(s) {
    // la musica deve partire subito, dentro il tocco: i browser lo richiedono
    if (s.tipo !== "spotify") disco.suona();
    const r = $("l-sigillo").getBoundingClientRect();
    $("l-sigillo").classList.add("rotto");
    campanello(2093, 0.12);
    scintille(r.left + r.width / 2, r.top + r.height / 2, 22, 90);
    setTimeout(() => {
      $("l-prima").hidden = true;
      $("l-titolo").textContent = s.titolo || "";
      $("l-artista").textContent = s.artista || "";
      $("l-nota").textContent = s.nota || "";
      const id = encodeURIComponent(s.id);
      $("g-fuori").href = s.tipo === "spotify" ? `https://open.spotify.com/track/${id}` : `https://www.youtube.com/watch?v=${id}`;
      $("g-fuori").textContent = `Non si sente? Ascolta su ${s.tipo === "spotify" ? "Spotify" : "YouTube"} ↗`;
      $("l-gramm").hidden = s.tipo === "spotify";
      if (s.tipo === "spotify") {
        sigla.pausa();
        sala.classList.add("suona");
        $("l-spotify").innerHTML = `<iframe class="spotify" src="https://open.spotify.com/embed/track/${id}"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`;
      }
      $("l-dopo").classList.add("visibile");
    }, RIDOTTO ? 0 : 700);
  }

  function nascondiLettera() {
    $("lettera").classList.remove("visibile");
    disco.ferma();
    setTimeout(() => { if (!$("lettera").classList.contains("visibile")) $("l-spotify").innerHTML = ""; }, 800);
  }

  // ------------------------------------------------- Il grammofono (solo audio)
  // Usa il lettore di YouTube tenuto nascosto: si sente la canzone, non si vede il video.
  const disco = (() => {
    let player = null, pronto = false, fallito = false, daSuonare = false, idCorrente = null, timer = null, controllo = null;
    const MSG_RETE = "Il grammofono non riesce a collegarsi: usa il link qui sotto.";
    const stato = (t) => ($("g-stato").textContent = t || "");
    const box = $("yt-box");

    function prepara(id) {
      idCorrente = id; daSuonare = false;
      box.classList.remove("mostra");
      aggiorna(0, 0); icona(false); stato("");
      caricaYT().then((ok) => {
        if (!ok) { fallito = true; return stato(MSG_RETE); }
        if (player && pronto) { player.cueVideoById(idCorrente); return; }
        if (player) return;
        const vars = { playsinline: 1, rel: 0, controls: 1, modestbranding: 1 };
        if (location.protocol.startsWith("http")) vars.origin = location.origin;
        player = new YT.Player("yt-player", {
          host: "https://www.youtube-nocookie.com",
          width: 320, height: 180, videoId: idCorrente, playerVars: vars,
          events: {
            onReady: () => { pronto = true; if (daSuonare) avvia(); },
            onStateChange: (e) => cambiato(e.data),
            onError: () => { ferma(); stato("Questo disco non si può suonare qui: usa il link qui sotto."); },
          },
        });
      });
    }

    function avvia() {
      sigla.pausa();
      try { player.unMute(); player.setVolume(100); player.playVideo(); } catch (e) {}
      clearTimeout(controllo);
      // se il browser blocca l'avvio, mostriamo il lettore: basta un tocco
      controllo = setTimeout(() => {
        const st = player && player.getPlayerState ? player.getPlayerState() : -1;
        if (st !== 1 && st !== 3) {
          box.classList.add("mostra");
          stato("Il telefono chiede un tocco in più: tocca il grammofono qui sopra.");
        }
      }, 2500);
    }

    function suona() {
      if (!idCorrente) return;
      if (fallito) return stato(MSG_RETE);
      if (pronto) avvia(); else { daSuonare = true; stato("Il grammofono si sta scaldando…"); }
    }

    function ferma() {
      daSuonare = false; clearTimeout(controllo); clearInterval(timer);
      try { player && pronto && player.stopVideo(); } catch (e) {}
      box.classList.remove("mostra");
      sala.classList.remove("suona"); icona(false);
    }

    function cambiato(st) {
      const suonando = st === 1;
      sala.classList.toggle("suona", suonando);
      icona(suonando);
      if (suonando) {
        sigla.pausa();
        stato(""); box.classList.remove("mostra");
        clearInterval(timer);
        timer = setInterval(() => aggiorna(player.getCurrentTime(), player.getDuration()), 400);
      } else clearInterval(timer);
      if (st === 0) aggiorna(0, player.getDuration());
    }

    const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
    function aggiorna(t, d) {
      $("g-avanz").style.width = d ? (t / d) * 100 + "%" : "0";
      $("g-tempo").textContent = d ? `${mmss(t)} / ${mmss(d)}` : "0:00";
    }
    function icona(suonando) {
      $("g-play").textContent = suonando ? "❚❚" : "▶";
      $("g-play").setAttribute("aria-label", suonando ? "Pausa" : "Suona");
    }

    $("g-play").onclick = () => {
      if (!pronto) return suona();
      player.getPlayerState() === 1 ? player.pauseVideo() : avvia();
    };
    $("g-barra").onclick = (e) => {
      if (!pronto) return;
      const r = e.currentTarget.getBoundingClientRect();
      player.seekTo(((e.clientX - r.left) / r.width) * player.getDuration(), true);
    };

    return { prepara, suona, ferma };
  })();

  // ------------------------------------------------ La sorpresa di Natale
  const NATALE = D.getFullYear() > ANNO || (D.getFullYear() === ANNO && D.getMonth() === 11 && D.getDate() >= 25);
  const sorpresa = $("sorpresa"), sorpresaSvg = $("sorpresa-svg");

  function disegnaSorpresa() {
    const P = { rosa: "#f6b3c1", rosaScuro: "#e78fa4", azzurro: "#9cc0e3", azzurroScuro: "#6f97c4" };
    const centri = (cx, cy, rx, n, r, col) => Array.from({ length: n }, (_, i) => {
      const a = Math.PI + (Math.PI * i) / (n - 1);
      return `<circle cx="${(cx + Math.cos(a) * rx).toFixed(1)}" cy="${(cy + Math.sin(a) * rx * 0.18).toFixed(1)}" r="${r}" fill="${col}"/>`;
    }).join("");
    // un bignè glassato
    const bigne = (cy, rx, ry, glassa, bordo) => `
      <ellipse cx="200" cy="${cy}" rx="${rx}" ry="${ry}" fill="#e9c08c"/>
      <ellipse cx="200" cy="${cy + ry * 0.35}" rx="${rx * 0.92}" ry="${ry * 0.55}" fill="#d8a56a" opacity=".5"/>
      <path d="M${200 - rx} ${cy} Q${200 - rx} ${cy - ry * 1.15} 200 ${cy - ry * 1.12} Q${200 + rx} ${cy - ry * 1.15} ${200 + rx} ${cy}
        q${-rx * 0.12} ${ry * 0.3} ${-rx * 0.22} 0 q${-rx * 0.1} ${ry * 0.45} ${-rx * 0.24} 0 q${-rx * 0.12} ${ry * 0.25} ${-rx * 0.26} 0
        q${-rx * 0.12} ${ry * 0.5} ${-rx * 0.26} 0 q${-rx * 0.1} ${ry * 0.3} ${-rx * 0.24} 0 q${-rx * 0.12} ${ry * 0.45} ${-rx * 0.22} 0 q${-rx * 0.12} ${ry * 0.3} ${-rx * 0.22} 0
        q${-rx * 0.12} ${ry * 0.4} ${-rx * 0.18} 0Z" fill="${glassa}" stroke="${bordo}" stroke-width="1"/>
      <ellipse cx="${200 - rx * 0.35}" cy="${cy - ry * 0.7}" rx="${rx * 0.22}" ry="${ry * 0.16}" fill="#fff" opacity=".45"/>`;
    // ghirigori di crema tra un piano e l'altro
    const crema = (cy, rx) => Array.from({ length: 9 }, (_, i) => {
      const x = 200 - rx + (rx * 2 * i) / 8;
      return `<path d="M${x - 6} ${cy} q3 -9 6 -3 q3 -9 6 0" fill="none" stroke="#fffaf2" stroke-width="3.2" stroke-linecap="round"/>`;
    }).join("");

    let s = `<defs>
      <radialGradient id="n-luce"><stop offset="0" stop-color="#fff6d8" stop-opacity=".95"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
      <linearGradient id="n-rosa" x1="0" x2="1"><stop offset="0" stop-color="#f9c3cf"/><stop offset="1" stop-color="#f1a3b6"/></linearGradient>
      <pattern id="n-pizzo" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.2" fill="none" stroke="#f0d9df" stroke-width="1"/></pattern>
    </defs>`;

    // nastri azzurri che svolazzano sullo sfondo
    s += `<path d="M-120 120 C 0 60, 60 200, 160 130 S 330 40, 520 110" fill="none" stroke="${P.azzurro}" stroke-width="10" stroke-linecap="round" opacity=".55"/>
      <path d="M-120 470 C 20 520, 120 400, 230 470 S 420 540, 540 460" fill="none" stroke="${P.azzurro}" stroke-width="10" stroke-linecap="round" opacity=".55"/>`;

    // raggi di luce dietro il dolce
    s += `<g class="s-raggi"><g class="s-raggi-giro"><circle cx="200" cy="300" r="190" fill="url(#n-luce)"/>
      ${Array.from({ length: 16 }, (_, i) => `<path d="M200 300 L${200 + Math.cos((i * Math.PI) / 8 - 0.07) * 220} ${300 + Math.sin((i * Math.PI) / 8 - 0.07) * 220} L${200 + Math.cos((i * Math.PI) / 8 + 0.07) * 220} ${300 + Math.sin((i * Math.PI) / 8 + 0.07) * 220}Z" fill="#fff6d8" opacity=".35"/>`).join("")}
    </g></g>`;

    // fondo della scatola, centrino e il dolce
    s += `<g class="s-interno">`;
    s += `<path d="M90 410 L310 410 L330 392 L110 392Z" fill="#e2879c"/>`;
    s += `<ellipse cx="200" cy="398" rx="96" ry="16" fill="#fff" stroke="#f0d9df"/>${centri(200, 398, 96, 22, 5, "#fff")}<ellipse cx="200" cy="398" rx="96" ry="16" fill="url(#n-pizzo)"/>`;
    s += `<g class="s-dolce">
      ${bigne(368, 68, 40, "#c3abe0", "#a68cc8")}
      ${crema(334, 52)}
      ${bigne(312, 47, 29, "#f6a9c2", "#e486a6")}
      ${crema(288, 34)}
      ${bigne(270, 31, 20, "#bfe0ad", "#98c486")}
      <path d="M186 255 q4 -8 7 -2 q3 -8 7 0 q4 -8 7 2" fill="none" stroke="#fffaf2" stroke-width="3" stroke-linecap="round"/>
      <path d="M176 350 q12 6 24 0 q12 -6 24 0 M182 300 q9 5 18 0 q9 -5 18 0" fill="none" stroke="#7a4a2e" stroke-width="1.6" opacity=".6"/>
      <ellipse cx="200" cy="238" rx="7" ry="11" fill="#6b3a22" transform="rotate(12 200 238)"/>
      <path d="M197 229 Q201 238 199 248" stroke="#3f2214" stroke-width="1.2" fill="none" transform="rotate(12 200 238)"/>
      ${[[150, 352], [246, 360], [170, 300], [228, 306], [190, 262], [214, 266]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#e8c36a"/>`).join("")}
    </g></g>`;

    // la scatola chiusa
    s += `<g class="s-scatola-chiusa">
      <g class="s-pezzo s-fronte">
        <path d="M310 230 L330 212 L330 392 L310 410Z" fill="${P.rosaScuro}"/>
        <rect x="90" y="230" width="220" height="180" fill="url(#n-rosa)"/>
        <rect x="100" y="240" width="200" height="160" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/>
        <rect x="105" y="245" width="190" height="150" fill="none" stroke="#fff" stroke-width=".7" opacity=".7"/>
        <g class="s-pezzo s-nastro"><rect x="192" y="230" width="16" height="180" fill="${P.azzurro}"/><rect x="192" y="230" width="4" height="180" fill="${P.azzurroScuro}" opacity=".4"/></g>
        <ellipse cx="200" cy="322" rx="66" ry="34" fill="#fff" opacity="1"/>
        <ellipse cx="200" cy="322" rx="60" ry="28" fill="none" stroke="${C.rosso}" stroke-width="1"/>
        <text x="200" y="330" text-anchor="middle" font-family="Pinyon Script, cursive" font-size="24" fill="${C.rosso}">${esc(typeof PASTICCERIA !== "undefined" ? PASTICCERIA : "Pâtisserie")}</text>
        <text x="200" y="350" text-anchor="middle" font-family="Zilla Slab, serif" font-size="7" letter-spacing="2" fill="${C.violaScuro}">DOLCI DI NATALE</text>
        <rect x="90" y="300" width="220" height="0" fill="${P.azzurro}"/>
      </g>
      <g class="s-pezzo s-coperchio">
        <path d="M80 214 L104 194 L340 194 L316 214Z" fill="#fbd2db"/>
        <rect x="80" y="214" width="236" height="26" fill="${P.rosaScuro}"/>
        <path d="M316 214 L340 194 L340 220 L316 240Z" fill="#d97b92"/>
        <rect x="190" y="214" width="20" height="26" fill="${P.azzurro}"/>
        <path d="M190 214 L214 194 L232 194 L208 214Z" fill="${P.azzurro}"/>
        <path d="M96 204 L120 204 L320 204" stroke="${P.azzurro}" stroke-width="0"/>
      </g>
      <g class="s-pezzo s-fiocco"><g transform="translate(212 196)">
        <path d="M0 0 C-30 -34 -64 -14 -52 6 C-42 22 -14 10 0 0Z" fill="${P.azzurro}" stroke="${P.azzurroScuro}" stroke-width="1.5"/>
        <path d="M0 0 C30 -34 64 -14 52 6 C42 22 14 10 0 0Z" fill="${P.azzurro}" stroke="${P.azzurroScuro}" stroke-width="1.5"/>
        <path d="M-3 4 C-16 24 -28 34 -40 38 L-34 30 L-42 26 C-26 20 -14 12 -3 4Z" fill="${P.azzurro}"/>
        <path d="M3 4 C16 24 30 34 44 36 L38 28 L46 24 C28 20 16 12 3 4Z" fill="${P.azzurro}"/>
        <ellipse rx="9" ry="7" fill="${P.azzurroScuro}"/></g></g>
    </g>`;
    sorpresaSvg.innerHTML = s;
    $("s-hotel").textContent = NOME_HOTEL;
    const A = typeof AUGURIO !== "undefined" ? AUGURIO : {};
    $("s-titolo").textContent = A.titolo || "Buon Natale";
    $("s-testo").textContent = A.testo || "";
    $("s-firma").textContent = A.firma || "La Direzione";
  }

  function apriSorpresa() {
    if (!sorpresaSvg.innerHTML) disegnaSorpresa();
    sorpresa.classList.remove("aperta");
    sorpresa.classList.add("visibile");
    campanello(1318, 0.12);
  }
  function scartaSorpresa() {
    if (sorpresa.classList.contains("aperta")) return;
    sorpresa.classList.add("aperta");
    campanello(784, 0.1);
    setTimeout(() => {
      [1047, 1319, 1568, 2093].forEach((f, i) => setTimeout(() => campanello(f, 0.13), i * 160));
      const r = sorpresaSvg.getBoundingClientRect();
      scintille(r.left + r.width / 2, r.top + r.height * 0.55, 40, r.width * 0.5);
      coriandoli();
    }, RIDOTTO ? 0 : 1300);
  }
  function coriandoli() {
    if (RIDOTTO) return;
    const colori = ["#f6b3c1", "#9cc0e3", "#c3abe0", "#bfe0ad", "#e8c36a", "#b02a37"];
    for (let i = 0; i < 70; i++) {
      const el = document.createElement("span");
      el.className = "coriandolo";
      el.style.left = Math.random() * 100 + "vw";
      el.style.background = colori[i % colori.length];
      el.style.animationDelay = (Math.random() * 1.2).toFixed(2) + "s";
      el.style.setProperty("--t", (3 + Math.random() * 2.5).toFixed(2) + "s");
      el.style.setProperty("--dx", (Math.random() * 160 - 80).toFixed(0) + "px");
      el.style.setProperty("--r", (Math.random() * 900 - 450).toFixed(0) + "deg");
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 7000);
    }
  }
  sorpresaSvg.addEventListener("click", scartaSorpresa);
  sorpresaSvg.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); scartaSorpresa(); } });
  $("chiudi-sorpresa").onclick = () => sorpresa.classList.remove("visibile");

  // -------------------------------------------- Portachiavi "camera di oggi"
  const chiave = $("oggi");
  if (OGGI_N) {
    chiave.textContent = `Camera di oggi · N° ${OGGI_N}`;
    chiave.onclick = () => tocca(OGGI_N);
  } else if (ULTIMO === 0) {
    chiave.textContent = "L'hotel apre il 1° dicembre";
    chiave.disabled = true;
  } else if (NATALE) {
    chiave.textContent = "Buon Natale · apri la sorpresa";
    chiave.onclick = apriSorpresa;
  } else {
    chiave.textContent = "Buon Natale · tutte le camere sono aperte";
    chiave.disabled = true;
  }

  // ---------------------------------------------------------------- Intro
  $("intro-nome").textContent = NOME_HOTEL;
  $("intro-testo").innerHTML = DEDICA ? `è lieta di accogliere<em>${esc(DEDICA)}</em>` : "è lieta di darvi il benvenuto per le feste";

  const q0 = inquadra(camere.find((c) => c.porta));
  setVB({ x: q0.x - q0.w * 0.5, y: q0.y - q0.h * 0.3, w: q0.w * 2, h: q0.h * 2 }); // si parte vicini al portone

  $("entra").onclick = async () => {
    campanello();
    if (!muto) sigla.avvia();
    setTimeout(sigla.posiziona, 900);
    $("intro").classList.add("via");
    document.body.classList.remove("intro-attiva");
    occupato = true;
    await attendi(500);
    setTimeout(() => svg.classList.remove("spento"), RIDOTTO ? 0 : 1400);
    await vola(panoramica(), 3200);
    occupato = false;
    if (NATALE) setTimeout(apriSorpresa, 700); // il 25 dicembre la sorpresa arriva da sola
    setTimeout(() => $("intro").remove(), 400);
  };

  addEventListener("resize", () => {
    if (document.body.classList.contains("intro-attiva")) return;
    if (corrente) setVB(sala.classList.contains("visibile") ? dentro(corrente) : inquadra(corrente));
    else if (!occupato) setVB(panoramica());
  });

  // ----------------------------------------------------------------- Neve
  const tela = $("neve"), ctx = tela.getContext("2d");
  let fiocchi = [];
  function dimensiona() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    tela.width = innerWidth * dpr; tela.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((innerWidth * innerHeight) / (RIDOTTO ? 30000 : 7000));
    fiocchi = Array.from({ length: n }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: 0.6 + Math.random() * 2.4, v: 0.25 + Math.random() * 0.7,
      f: Math.random() * 6.28, a: 0.35 + Math.random() * 0.55,
    }));
  }
  dimensiona();
  addEventListener("resize", dimensiona);
  (function nevica(t) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.fillStyle = "#fff";
    for (const p of fiocchi) {
      if (!RIDOTTO) {
        p.y += p.v * (0.5 + p.r * 0.35);
        p.x += Math.sin(p.f + t / 1400) * 0.35;
        if (p.y > innerHeight + 4) { p.y = -4; p.x = Math.random() * innerWidth; }
      }
      ctx.globalAlpha = p.a;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    if (!RIDOTTO) requestAnimationFrame(nevica);
  })(0);
})();
