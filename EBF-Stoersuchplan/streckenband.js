/* Streckenband: Kilometer, Signale, Weichen, Bahnsteige, Sizu und Fazu.
   Quelle: Streckenband Btst Spurplaneingabe (Excel, Stand V001), Kilometer der Betriebsstellen aus dem Kopf des Mittellastfahrplans 2012.
   Es sind Quellenwerte, keine Messwerte. Zwei Zeichnungen:
   Streckenband.uebersicht()  Hauptring als Linie (Betriebsstellen, Signale, Streckenblock, Haltepunkte)
   Streckenband.detail(id)    eine Betriebsstelle auf der Kilometerachse (oder null, wenn keine Daten vorliegen) */
(function (root) {
  'use strict';
  /* km der Betriebsstellen im Hauptring. Hörsel steht im Mittellastfahrplan falsch (23,200), richtig ist 33,400. */
  const STELLEN = [
    { id: 'adorf', name: 'Adorf', km: 0 }, { id: 'gruen', name: 'Bk Grün', km: 5.5, bk: true }, { id: 'tessin', name: 'Abzw Tessin', km: 10.2 },
    { id: 'heide', name: 'Bk Heide', km: 13.8, bk: true }, { id: 'schoenhausen', name: 'Schönhausen', km: 20 }, { id: 'langmoor', name: 'Langmoor', km: 24.2 },
    { id: 'hoersel', name: 'Hörsel', km: 33.4 }, { id: 'adorf2', name: 'Adorf', km: 51.1, ende: true },
  ];
  /* Signale im Hauptring: [Stelle, Art, Bezeichnung, km, Richtung]. Art: E Einfahrsignal, A Ausfahrsignal, V Vorsignal, B Blocksignal */
  const SIG = [
    ['adorf2', 'A', '44, 42, 40', 50.775, 2], ['adorf', 'A', '55, 57, 59', 0.307, 1], ['adorf', 'E', '66, 66L', 0.88, 2], ['adorf', 'V', 'V66', 1.58, 2],
    ['gruen', 'V', 'a', 4.78, 1], ['gruen', 'B', 'A', 5.48, 1], ['gruen', 'B', 'B', 5.6, 2], ['gruen', 'V', 'b', 6.3, 2],
    ['tessin', 'V', 'V301', 9.2, 1], ['tessin', 'B', '301 (A), 301 (L)', 9.735, 1], ['tessin', 'B', '300 (B)', 10.66, 2], ['tessin', 'V', 'V300', 11.37, 2],
    ['heide', 'V', 'a', 12.98, 1], ['heide', 'E', 'A', 13.68, 1], ['heide', 'E', 'B', 13.89, 2], ['heide', 'V', 'b', 14.59, 2],
    ['schoenhausen', 'V', 'a', 18.5, 1], ['schoenhausen', 'E', 'A', 19.2, 1], ['schoenhausen', 'V', 'g (f)', 19.2, 1], ['schoenhausen', 'A', 'C, B', 19.74, 2], ['schoenhausen', 'A', 'F', 20.3, 1], ['schoenhausen', 'A', 'G', 20.36, 1],
    ['schoenhausen', 'V', 'b, (c)', 20.522, 2], ['schoenhausen', 'E', 'H', 20.84, 2], ['schoenhausen', 'V', 'h', 21.54, 2],
    ['langmoor', 'V', 'a', 22.85, 1], ['langmoor', 'E', 'A', 23.55, 1], ['langmoor', 'A', 'B, C, D', 23.94, 2], ['langmoor', 'A', 'E, F', 24.69, 1], ['langmoor', 'V', 'c (d)', 25.186, 2], ['langmoor', 'E', 'G', 25.186, 2], ['langmoor', 'V', 'g', 25.886, 2],
    ['hoersel', 'V', 'V11', 31.76, 1], ['hoersel', 'E', '11', 32.46, 1], ['hoersel', 'A', '12, 14', 33.032, 2], ['hoersel', 'A', '15, 13', 33.648, 1], ['hoersel', 'E', '18, 16', 34.225, 2],
  ];
  const SBK = [[36.05, 1, '19'], [36.15, 2, '116 (118)'], [37.75, 1, '21'], [37.85, 2, '24 (22)'], [40.05, 1, '121'], [40.15, 2, '124 (122)'], [44.35, 1, '221'], [44.45, 2, '224 (222)'], [46.75, 1, '25'], [46.85, 2, '30 (28)'], [48.641, 1, '125'], [48.688, 2, '130 (128)']];
  const HP = [[36.2, 'Frohdorf'], [38, 'Friedelsdorf'], [40.3, 'Schönheide/Mitte'], [44.6, 'Grüner Grund'], [47, 'Blumenthal']];
  const gSig = (id) => SIG.filter((s) => s[0] === id);
  /* Einzelheiten je Betriebsstelle. Nebenring: im Streckenband steht keine Signalart, dort Art N (neutral). */
  const NR = (liste) => liste.map((s) => ['', 'N', s[0], s[1], s[2]]);
  const DETAIL = {
    langmoor: { von: 22.6, bis: 26.1, ring: 'Hauptring', weichen: [['EW 1', 23.805], ['EKW 2', 23.892], ['EW 3', 23.862], ['EW 6', 24.794]], steige: [['Gl. 2', 23.99, 140], ['Gl. 3', 24.14, 140]], sig: gSig('langmoor'), sf: [['A', 23.8, 24.0], ['B, C, D', 23.6, 23.6], ['G', 24.55, 24.55]] },
    hoersel: { von: 31.6, bis: 34.4, ring: 'Hauptring', weichen: [['EW 1', 32.825], ['EW 2', 32.912], ['EW 3', 32.873], ['EW 4', 32.969], ['EW 5', 33.702], ['EW 6', 33.75], ['EW 7', 33.795], ['EW 8', 33.84]], steige: [['Bst.', 33.22, 160], ['Bst.', 33.38, 160]], sig: gSig('hoersel'),
      sf: [['11/1', 32.873, 32.91], ['11/3', 32.873, 33.0], ['12', 32.969, 32.796], ['14', 32.852, 32.796], ['13', 33.702, 33.824], ['15', 33.795, 33.824], ['16/2', 33.89, 33.801], ['16/3, 18/3', 33.89, 33.673]] },
    schoenhausen: { von: 18.3, bis: 21.7, ring: 'Hauptring', weichen: [['W 1', 19.511], ['W 2', 19.544], ['W 3', 19.646], ['W 4', 19.679], ['W 8a', 19.997], ['W 8b', 20.045], ['W 9', 20.303], ['W 10', 20.339], ['W 11', 20.381], ['W 12', 20.468], ['W 13', 20.515]],
      steige: [['Bst. 1, 3', 19.8, 350], ['Bst. 2, 3', 20.27, 350]], sig: gSig('schoenhausen'), sf: [['A', 19.5, 19.7], ['B, C', 19.45, 19.45], ['F, G', 20.6, 20.6], ['H', 20.4, 20.32]],
      hinweis: 'Weichen nach Streckenband. Der Lageplan zeigt dort teils andere Weichen (14, 15), das ist noch offen.' },
    tessin: { von: 8.9, bis: 11.7, ring: 'Hauptring', weichen: [['W 1', 10.166], ['W 2', 10.265]], steige: [], sig: gSig('tessin'), sf: [['301 (A), 301 (L)', 10.2, 10.4], ['300 (B)', 10.2, 10.0]],
      hinweis: 'Tessin liegt an beiden Ringen. Hier stehen die Hauptring-Kilometer. Im Streckenband steht für Sizu und Fazu bei 301 zusätzlich „0,000“ bzw. „0,200“ für den Nebenring.' },
    muehlbach: { von: 7.4, bis: 8.9, ring: 'Nebenring', weichen: [['EW 101', 7.829], ['EW 102', 7.887], ['EW 111', 8.275], ['EW 112', 8.332]], steige: [['Gl. 1, 2', 8.145, 140], ['Gl. 1, 2', 8.005, 140]],
      sig: NR([['418', 8.63, 1], ['415, 417', 8.2, 2], ['416, 414', 7.95, 1], ['413', 7.56, 2]]),
      sf: [['418/1', 8.36, 8.293], ['418/2', 8.36, 8.246], ['415', 8.275, 8.36], ['417', 8.332, 8.36], ['414', 7.829, 7.802], ['416', 7.887, 7.802], ['413/1', 7.8, 7.868], ['413/2', 7.8, 7.916]] },
    neben: { von: 11.7, bis: 13.7, ring: 'Nebenring', weichen: [['EW 201', 12.572], ['EW 202', 12.622], ['EW 203', 12.612], ['EW 205', 12.642], ['EW 206', 12.691], ['EW 211', 13.072], ['EW 213', 13.129], ['EW 214', 13.12], ['EW 215', 13.17]],
      steige: [['Gl. 2, 3', 12.758, 250], ['Gl. 2, 3', 13.008, 250]], sig: NR([['432', 13.38, 1], ['429, 431', 13.063, 2], ['430, 428', 12.743, 1], ['427', 11.98, 2]]),
      sf: [['432/2', 13.2, 13.081], ['432/3', 13.2, 13.1], ['429', 13.129, 13.196], ['431', 13.12, 13.196], ['428', 12.622, 12.544], ['430', 12.642, 12.544], ['427/2', 12.54, 12.663], ['427/3', 12.54, 12.683]],
      hinweis: 'Die Laborunterlagen nennen einen Inselbahnsteig von Signal 429 bis 430 mit 220 m, das Streckenband 250 m. Das ist noch offen.' },
    carolafels: { von: 17.1, bis: 18.7, ring: 'Nebenring', weichen: [['EW 301', 17.536], ['EW 302', 17.606], ['EW 312', 18.06], ['EW 313', 18.108], ['EW 314', 18.164]], steige: [['Gl. 1, 2', 17.789, 160], ['Gl. 1, 2', 17.949, 160]],
      sig: NR([['448', 18.55, 1], ['445', 18.028, 2], ['447', 18.036, 2], ['444, 446', 17.682, 1], ['443', 17.25, 2]]),
      sf: [['448/1', 18.18, 18.124], ['448/2', 18.18, 18.058], ['445', 18.06, 18.193], ['447', 18.164, 18.193], ['444', 17.606, 17.507], ['446', 17.551, 17.507], ['443/1', 17.52, 17.577], ['443/2', 17.52, 17.635]] },
  };
  const KOL = { E: '#b3261e', A: '#1d5f93', V: '#7d8581', B: '#b8650f', N: '#4a5550' };
  const ART = { E: 'Einfahrsignal', A: 'Ausfahrsignal', V: 'Vorsignal', B: 'Blocksignal', N: 'Signal (Art im Streckenband nicht angegeben)' };
  const km3 = (k) => k.toFixed(3).replace('.', ',');
  const NS = 'http://www.w3.org/2000/svg';
  const el = (p, n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; if (p) p.appendChild(e); return e; };
  const html = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  function zeichen(p, art, x, y, ri, gr) {
    const c = KOL[art];
    if (art === 'E') el(p, 'rect', { x: x - gr, y: y - gr, width: 2 * gr, height: 2 * gr, fill: c });
    else if (art === 'A') el(p, 'path', { d: ri === 1 ? `M${x - gr},${y + gr}L${x + gr},${y + gr}L${x},${y - gr}Z` : `M${x - gr},${y - gr}L${x + gr},${y - gr}L${x},${y + gr}Z`, fill: c });
    else if (art === 'V') el(p, 'circle', { cx: x, cy: y, r: gr, fill: '#fff', stroke: c, 'stroke-width': 2 });
    else if (art === 'N') el(p, 'circle', { cx: x, cy: y, r: gr, fill: c });
    else el(p, 'rect', { x: x - gr * 0.55, y: y - gr, width: gr * 1.1, height: 2 * gr, fill: c });
  }
  function legende(punkte) {
    const d = html('div', 'sb-leg');
    for (const [art, text] of punkte) {
      const s = html('span'); const v = document.createElementNS(NS, 'svg'); v.setAttribute('width', 16); v.setAttribute('height', 16); v.setAttribute('aria-hidden', 'true');
      if (art === 'F') el(v, 'path', { d: 'M8,2L14,8L8,14L2,8Z', fill: '#3f7a52' });
      else if (art === 'S') el(v, 'path', { d: 'M8,2L14,8L8,14L2,8Z', fill: '#fff', stroke: '#3f7a52', 'stroke-width': 2 });
      else if (art === 'W') el(v, 'rect', { x: 7, y: 2, width: 2, height: 12, fill: '#1d2522' });
      else if (art === 'H') el(v, 'rect', { x: 2, y: 5, width: 12, height: 6, fill: '#e3b93a', stroke: '#1d2522' });
      else zeichen(v, art, 8, 8, 1, 5);
      s.appendChild(v); s.append(text); d.appendChild(s);
    }
    return d;
  }
  const gruppiere = (liste) => { const m = new Map(); for (const g of liste) { const k = g[4] + '|' + Math.round(g[3] * 10); (m.get(k) || m.set(k, []).get(k)).push(g); } return [...m.values()]; };

  /* ---------- A: Hauptring als Linie ---------- */
  function uebersicht() {
    const PX = 44; const X0 = 70; const KMAX = 51.1; const W = Math.round(X0 * 2 + KMAX * PX); const H = 430; const AX = 215;
    const box = html('div', 'sb-box');
    box.appendChild(legende([['E', 'Einfahrsignal'], ['A', 'Ausfahrsignal'], ['V', 'Vorsignal'], ['B', 'Blocksignal'], ['H', 'Haltepunkt']]));
    const wrap = html('div', 'sb-rahmen'); wrap.tabIndex = 0; wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', 'Streckenband Hauptring, seitlich scrollbar');
    const svg = el(null, 'svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'sb-svg', role: 'img', 'aria-label': 'Streckenband des Hauptrings von Adorf über Tessin, Schönhausen, Langmoor und Hörsel zurück nach Adorf' });
    const X = (k) => X0 + k * PX;
    for (let k = 0; k <= 51; k += 5) { el(svg, 'line', { x1: X(k), y1: 74, x2: X(k), y2: H - 38, stroke: '#e1e5e2' }); el(svg, 'text', { x: X(k), y: H - 14, 'text-anchor': 'middle', 'font-size': 12, fill: '#5b6661' }, k + ' km'); }
    for (const s of STELLEN) {
      const mine = gSig(s.id); let a = s.km - 0.15; let b = s.km + 0.15;
      if (mine.length) { a = Math.min(...mine.map((g) => g[3])); b = Math.max(...mine.map((g) => g[3])); }
      if (s.id === 'adorf') { a = 0; b = 1.6; } if (s.id === 'adorf2') { a = 49.6; b = 51.1; }
      el(svg, 'rect', { x: X(a) - 6, y: AX - 9, width: Math.max(X(b) - X(a), 6) + 12, height: 18, fill: s.bk ? '#d6dcd8' : '#bcd0c4', stroke: '#2f3b36', 'stroke-width': 1.2, rx: 3 });
      el(svg, 'line', { x1: X(s.km), y1: 74, x2: X(s.km), y2: AX - 9, stroke: '#9aa59f', 'stroke-dasharray': '2 3' });
      el(svg, 'text', { x: X(s.km), y: 36, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 600, fill: '#1d2522' }, s.name);
      el(svg, 'text', { x: X(s.km), y: 55, 'text-anchor': 'middle', 'font-size': 12, fill: '#5b6661' }, 'km ' + km3(s.km));
    }
    el(svg, 'line', { x1: X(0), y1: AX, x2: X(KMAX), y2: AX, stroke: '#1d2522', 'stroke-width': 3 });
    for (const liste of gruppiere(SIG)) {
      const ri = liste[0][4]; const k = Math.min(...liste.map((g) => g[3])); const x = X(k); const oben = ri === 1; const y = oben ? AX - 38 : AX + 38;
      el(svg, 'line', { x1: x, y1: AX, x2: x, y2: y, stroke: '#1d2522' });
      const art = liste.find((g) => g[1] === 'E') ? 'E' : liste[0][1]; zeichen(svg, art, x, y, ri, 6);
      const ty = oben ? y - 12 : y + 12;
      const tt = el(svg, 'text', { x: x + 4, y: ty, 'font-size': 12, 'font-weight': 600, fill: KOL[art], 'text-anchor': oben ? 'start' : 'end', transform: `rotate(-90 ${x + 4} ${ty})` }, liste.map((g) => g[2]).join(' · '));
      el(tt, 'title', {}, liste.map((g) => `${ART[g[1]]} ${g[2]}, km ${km3(g[3])}`).join('\n'));
    }
    for (const [k, ri, bez] of SBK) {
      const x = X(k); const oben = ri === 1; const y = oben ? AX - 24 : AX + 24; el(svg, 'line', { x1: x, y1: AX, x2: x, y2: y, stroke: '#1d2522' }); zeichen(svg, 'B', x, y, ri, 5);
      const ty = oben ? y - 10 : y + 10; const t = el(svg, 'text', { x: x + 4, y: ty, 'font-size': 11, fill: KOL.B, 'text-anchor': oben ? 'start' : 'end', transform: `rotate(-90 ${x + 4} ${ty})` }, bez); el(t, 'title', {}, `Blocksignal ${bez}, km ${km3(k)}`);
    }
    HP.forEach(([k, n], i) => {
      const x = X(k); const dy = (i % 2) * 34;
      el(svg, 'rect', { x: x - 9, y: AX - 4, width: 18, height: 8, fill: '#e3b93a', stroke: '#1d2522' });
      el(svg, 'line', { x1: x, y1: AX + 4, x2: x, y2: AX + 100 + dy, stroke: '#b9c0bb', 'stroke-dasharray': '3 3' });
      el(svg, 'text', { x, y: AX + 114 + dy, 'font-size': 13, 'font-weight': 600, 'text-anchor': 'middle', fill: '#1d2522' }, 'Hp ' + n);
      el(svg, 'text', { x, y: AX + 129 + dy, 'font-size': 11, 'text-anchor': 'middle', fill: '#5b6661' }, 'km ' + km3(k));
    });
    el(svg, 'line', { x1: X(29), y1: AX + 6, x2: X(29), y2: AX + 100, stroke: '#b9c0bb', 'stroke-dasharray': '3 3' });
    el(svg, 'text', { x: X(29), y: AX + 114, 'font-size': 13, 'text-anchor': 'middle', fill: '#5b6661' }, 'BÜ km 29,000');
    el(svg, 'text', { x: X0, y: H - 36, 'font-size': 12, fill: '#5b6661' }, 'Richtung 1 steht oben, Richtung 2 unten, wie im Streckenband.');
    wrap.appendChild(svg); box.appendChild(wrap);
    box.appendChild(html('p', 'leise klein', 'Kilometer der Betriebsstellen aus dem Mittellastfahrplan 2012, Signalkilometer aus dem Streckenband. Quellenwerte, nicht gemessen. Adorf steht am Anfang und am Ende des Rings.'));
    return box;
  }

  /* ---------- B: Betriebsstelle im Detail ---------- */
  function detail(id) {
    const d = DETAIL[id]; if (!d) return null;
    const PX = 340; const X0 = 70; const W = Math.round(X0 * 2 + (d.bis - d.von) * PX); const AX = 215; const H = 330 + d.sf.length * 26 + 90;
    const X = (k) => X0 + (k - d.von) * PX;
    const box = html('div', 'sb-box');
    const art = new Set(d.sig.map((s) => s[1]));
    box.appendChild(legende([...['E', 'A', 'V', 'B', 'N'].filter((a) => art.has(a)).map((a) => [a, ART[a].replace(' (Art im Streckenband nicht angegeben)', ' (Art nicht angegeben)')]), ['W', 'Weiche'], ['H', 'Bahnsteig (Länge im Tooltip)'], ['S', 'Sizu (Signalzielpunkt)'], ['F', 'Fazu (Fahrzeitzielpunkt)']]));
    const wrap = html('div', 'sb-rahmen'); wrap.tabIndex = 0; wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', 'Kilometerplan der Betriebsstelle, seitlich scrollbar');
    const svg = el(null, 'svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'sb-svg', role: 'img', 'aria-label': 'Kilometerplan: Signale, Weichen, Bahnsteige, Sizu und Fazu' });
    const sp = d.bis - d.von > 2.5 ? 0.5 : 0.25;
    for (let k = Math.ceil(d.von / sp) * sp; k <= d.bis; k += sp) { el(svg, 'line', { x1: X(k), y1: 70, x2: X(k), y2: H - 60, stroke: '#e6eae7' }); el(svg, 'text', { x: X(k), y: AX + 262, 'text-anchor': 'middle', 'font-size': 11, fill: '#7d8581' }, km3(k)); }
    el(svg, 'text', { x: 12, y: 26, 'font-size': 13, fill: '#5b6661' }, `${d.ring}. Kilometer laut Streckenband. Oben Richtung 1, unten Richtung 2.`);
    el(svg, 'line', { x1: X(d.von), y1: AX, x2: X(d.bis), y2: AX, stroke: '#1d2522', 'stroke-width': 3 });
    d.steige.forEach(([n, k, l]) => {
      const h = l / 1000; const r = el(svg, 'rect', { x: X(k - h / 2), y: AX + 7, width: h * PX, height: 15, fill: '#e3b93a', 'fill-opacity': 0.9, stroke: '#1d2522' });
      el(r, 'title', {}, `Bahnsteig ${n}, km ${km3(k)}, ${l} m lang`); el(svg, 'text', { x: X(k), y: AX + 19, 'font-size': 11, 'text-anchor': 'middle', fill: '#1d2522' }, n.length > 9 ? 'Bst.' : n);
    });
    const stufen = [];
    [...d.weichen].sort((a, b) => a[1] - b[1]).forEach(([n, k]) => {
      let s = 0; while (stufen[s] !== undefined && X(k) - stufen[s] < 48) s++; stufen[s] = X(k); const y = AX + 44 + s * 16;
      el(svg, 'line', { x1: X(k), y1: AX, x2: X(k), y2: y - 11, stroke: '#1d2522', 'stroke-width': 1.5 });
      el(svg, 'text', { x: X(k), y, 'font-size': 12, 'text-anchor': 'middle', fill: '#1d2522', stroke: '#fbfbf9', 'stroke-width': 4, 'paint-order': 'stroke' }, n);
    });
    const spur = { 1: [], 2: [] };
    for (const liste of gruppiere(d.sig).sort((a, b) => a[0][3] - b[0][3])) {
      const ri = liste[0][4]; const oben = ri === 1; const k = Math.min(...liste.map((g) => g[3])); const x = X(k); const lane = spur[ri];
      let s = 0; while (lane[s] !== undefined && x - lane[s] < 92) s++; lane[s] = x;
      const y = oben ? AX - 46 - s * 36 : AX + 150 + s * 36;
      el(svg, 'line', { x1: x, y1: AX, x2: x, y2: y, stroke: '#8a8f8c', 'stroke-dasharray': '2 3' });
      const a = liste.find((g) => g[1] === 'E') ? 'E' : liste[0][1]; zeichen(svg, a, x, y, ri, 7);
      const t = el(svg, 'text', { x: x + 11, y: y + 4, 'font-size': 13, 'font-weight': 600, fill: KOL[a] }, liste.map((g) => g[2]).join(' · '));
      el(t, 'title', {}, liste.map((g) => `${ART[g[1]]} ${g[2]}, km ${km3(g[3])}`).join('\n'));
      el(svg, 'text', { x: x + 11, y: y + 18, 'font-size': 11, fill: '#5b6661' }, 'km ' + km3(k));
    }
    el(svg, 'text', { x: 12, y: AX + 284, 'font-size': 14, 'font-weight': 600, fill: '#3f7a52' }, 'Fahrt auf Signal: Sizu (Signalzielpunkt) und Fazu (Fahrzeitzielpunkt)');
    d.sf.forEach(([n, sz, fz], i) => {
      const y = AX + 312 + i * 26; el(svg, 'line', { x1: X(sz), y1: y, x2: X(fz), y2: y, stroke: '#3f7a52', 'stroke-width': 2 });
      el(svg, 'path', { d: `M${X(sz)},${y - 6}L${X(sz) + 6},${y}L${X(sz)},${y + 6}L${X(sz) - 6},${y}Z`, fill: '#fff', stroke: '#3f7a52', 'stroke-width': 2 });
      el(svg, 'path', { d: `M${X(fz)},${y - 6}L${X(fz) + 6},${y}L${X(fz)},${y + 6}L${X(fz) - 6},${y}Z`, fill: '#3f7a52' });
      el(svg, 'text', { x: Math.min(X(sz), X(fz)) - 10, y: y + 4, 'font-size': 12, 'text-anchor': 'end', fill: '#1d2522' }, n);
      el(svg, 'text', { x: Math.max(X(sz), X(fz)) + 10, y: y + 4, 'font-size': 11, fill: '#5b6661' }, `Sizu ${km3(sz)} · Fazu ${km3(fz)}`);
    });
    wrap.appendChild(svg); box.appendChild(wrap);
    box.appendChild(html('p', 'leise klein', 'Quellenwerte aus dem Streckenband, nicht gemessen. Das ist ein Kilometerplan, kein Gleisplan. Die Lage der Fahrzeitenmesspunkte (FZMP) liegt noch nicht vor.' + (d.hinweis ? ' ' + d.hinweis : '')));
    return box;
  }
  /* km der Betriebsstellen im Hauptring für die Kopfzeile des Bildfahrplans */
  /* ---------- C: Gleisansicht (Gleise, Weichen, Signale, Bahnsteige auf der km-Achse) ----------
     Nur Langmoor als Vorschau. Gleisverbindungen sind aus dem Gleisplan gedeutet und müssen geprüft werden. */
  const GLEIS = {
    langmoor: {
      von: 22.6, bis: 26.1, links: 'nach Schönhausen', rechts: 'nach Hörsel',
      /* Reihenfolge von oben nach unten wie im Gleisplan; a/b = Anfang/Ende der Gleislänge in km */
      gleise: [
        { n: '1', a: 23.862, b: 24.794, text: 'Gleis 1, Überholungsgleis, 832 m nutzbar', strecke: false },
        { n: '2', a: 22.6, b: 26.1, text: 'Gleis 2, durchgehendes Hauptgleis, 832 m nutzbar', strecke: true },
        { n: '3', a: 22.6, b: 26.1, text: 'Gleis 3, durchgehendes Hauptgleis, 462 m nutzbar', strecke: true },
        { n: '4', a: 23.892, b: 24.352, text: 'Gleis 4, Ladegleis, 460 m nutzbar', strecke: false },
      ],
      /* Verbindungen: [Weiche, km, von-Gleis, nach-Gleis]. Aus dem Gleisplan gedeutet, noch zu prüfen. */
      verb: [['EW 3', 23.862, '2', '1'], ['EW 1', 23.805, '2', '3'], ['EKW 2', 23.892, '3', '4'], ['EW 6', 24.794, '1', '2']],
      weichen: DETAIL.langmoor.weichen,
      steige: [['Gl. 2', 23.99, 140, '2'], ['Gl. 3', 24.14, 140, '3']],
      /* Signale mit Gleis: [Bezeichnung, Art, km, Gleis, Richtung] */
      sig: [['a', 'V', 22.85, '3', 1], ['A', 'E', 23.55, '3', 1], ['B', 'A', 23.94, '3', 2], ['C', 'A', 23.94, '2', 2], ['D', 'A', 23.94, '1', 2], ['E', 'A', 24.69, '1', 1], ['F', 'A', 24.69, '2', 1],
        ['G', 'E', 25.186, '2', 2], ['c (d)', 'V', 25.186, '2', 2], ['g', 'V', 25.886, '2', 2]],
      sperre: [['Gs I', 23.949, '4']],
      sf: DETAIL.langmoor.sf,
      hinweis: 'Die Zuordnung der Signale zu den Gleisen folgt dem Verschlussplan (B, C, D auf Gleis 3, 2, 1) und der Angabe „/1, /2“ im Streckenband (E, F). Welches Gleis die Signale A und G, die Vorsignale und Ra 10 (km 24,986) betrifft, ist aus den Unterlagen gedeutet. Die Weichenverbindungen sind aus dem Gleisplan gelesen und gestrichelt gezeichnet, bis sie geprüft sind.',
    },
  };
  function gleisansicht(id) {
    const g = GLEIS[id]; if (!g) return null;
    const PX = 560; const X0 = 90; const W = Math.round(X0 * 2 + (g.bis - g.von) * PX); const Y0 = 120; const DY = 64;
    const yG = (n) => Y0 + g.gleise.findIndex((x) => x.n === n) * DY; const H = Y0 + g.gleise.length * DY + 90 + g.sf.length * 26 + 40;
    const X = (k) => X0 + (k - g.von) * PX;
    const box = html('div', 'sb-box');
    box.appendChild(legende([['E', 'Einfahrsignal'], ['A', 'Ausfahrsignal'], ['V', 'Vorsignal'], ['H', 'Bahnsteig (Länge im Tooltip)'], ['S', 'Sizu (Signalzielpunkt)'], ['F', 'Fazu (Fahrzeitzielpunkt)']]));
    const wrap = html('div', 'sb-rahmen'); wrap.tabIndex = 0; wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', 'Gleisansicht der Betriebsstelle, seitlich scrollbar');
    const svg = el(null, 'svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'sb-svg', role: 'img', 'aria-label': 'Gleisansicht mit Gleisen, Weichen, Signalen und Bahnsteigen auf der Kilometerachse' });
    el(svg, 'text', { x: 12, y: 26, 'font-size': 13, fill: '#5b6661' }, 'Kilometer laut Streckenband. Gleise von oben nach unten wie im Gleisplan, nicht maßstäblich in der Höhe.');
    for (let k = Math.ceil(g.von * 4) / 4; k <= g.bis; k += 0.25) { el(svg, 'line', { x1: X(k), y1: 60, x2: X(k), y2: Y0 + g.gleise.length * DY + 20, stroke: '#e6eae7' }); el(svg, 'text', { x: X(k), y: Y0 + g.gleise.length * DY + 36, 'text-anchor': 'middle', 'font-size': 11, fill: '#7d8581' }, km3(k)); }
    el(svg, 'text', { x: X0 - 8, y: 52, 'font-size': 13, 'text-anchor': 'start', fill: '#3f4a45' }, '← ' + g.links); el(svg, 'text', { x: W - X0 + 8, y: 52, 'font-size': 13, 'text-anchor': 'end', fill: '#3f4a45' }, g.rechts + ' →');
    /* Bahnsteige zwischen Gleis 2 und 3 */
    for (const [n, k, l] of g.steige) { const h = l / 1000; const y = (yG('2') + yG('3')) / 2; const r = el(svg, 'rect', { x: X(k - h / 2), y: y - 11, width: h * PX, height: 22, fill: '#e3b93a', 'fill-opacity': 0.9, stroke: '#1d2522' }); el(r, 'title', {}, `Bahnsteig ${n}, km ${km3(k)}, ${l} m lang`); el(svg, 'text', { x: X(k), y: y + 4, 'font-size': 11, 'text-anchor': 'middle', fill: '#1d2522' }, n); }
    /* Verbindungen (gestrichelt, gedeutet) */
    for (const [n, k, von, nach] of g.verb) { const y1 = yG(von); const y2 = yG(nach); el(svg, 'line', { x1: X(k), y1, x2: X(k) + 0.06 * PX, y2, stroke: '#1d2522', 'stroke-width': 3, 'stroke-dasharray': '6 3' }); }
    for (const gl of g.gleise) {
      const y = yG(gl.n); el(svg, 'line', { x1: X(gl.a), y1: y, x2: X(gl.b), y2: y, stroke: '#1d2522', 'stroke-width': 3.5 });
      const t = el(svg, 'text', { x: gl.strecke ? X(g.von) + 6 : X(gl.a) - 8, y: gl.strecke ? y - 10 : y + 5, 'font-size': 14, 'font-weight': 700, fill: '#1d2522', 'text-anchor': gl.strecke ? 'start' : 'end' }, 'Gleis ' + gl.n); el(t, 'title', {}, gl.text);
      if (!gl.strecke) el(svg, 'text', { x: X(gl.b) + 8, y: y + 4, 'font-size': 11, fill: '#5b6661' }, gl.n === '4' ? 'Ladegleis' : 'Überholungsgleis');
    }
    for (const [n, k, gl] of g.sperre) { const y = yG(gl); el(svg, 'rect', { x: X(k) - 4, y: y - 9, width: 8, height: 18, fill: '#4a5550' }); el(svg, 'text', { x: X(k), y: y + 28, 'font-size': 11, 'text-anchor': 'middle', fill: '#4a5550' }, n + ' · km ' + km3(k)); }
    /* Weichen */
    const stufe = [];
    [...g.verb].sort((a, b) => a[1] - b[1]).forEach(([n, k]) => { let s = 0; while (stufe[s] !== undefined && X(k) - stufe[s] < 120) s++; stufe[s] = X(k); const y = Y0 - 40 - s * 16; el(svg, 'line', { x1: X(k), y1: y + 4, x2: X(k), y2: Y0, stroke: '#8a8f8c', 'stroke-dasharray': '2 2' }); el(svg, 'text', { x: X(k), y, 'font-size': 12, 'font-weight': 600, 'text-anchor': 'middle', fill: '#1d2522', stroke: '#fbfbf9', 'stroke-width': 4, 'paint-order': 'stroke' }, n + ' · ' + km3(k)); });
    /* Signale auf ihrem Gleis; Richtung 1 zeigt nach rechts, Richtung 2 nach links */
    const gruppen = new Map(); for (const s of g.sig) { const kk = s[3] + '|' + Math.round(s[2] * 100); (gruppen.get(kk) || gruppen.set(kk, []).get(kk)).push(s); }
    for (const liste of gruppen.values()) {
      const [bez, art, k, gl, ri] = liste[0]; const y = yG(gl); const x = X(k); const oben = ri === 2; const dy = oben ? -22 : 22;
      el(svg, 'line', { x1: x, y1: y, x2: x, y2: y + dy, stroke: '#1d2522' }); zeichen(svg, art, x, y + dy, ri, 7);
      const t = el(svg, 'text', { x: x + (ri === 1 ? 11 : -11), y: y + dy + 4, 'font-size': 13, 'font-weight': 600, fill: KOL[art], 'text-anchor': ri === 1 ? 'start' : 'end', stroke: '#fbfbf9', 'stroke-width': 4, 'paint-order': 'stroke' }, liste.map((s) => s[0]).join(' · '));
      el(t, 'title', {}, liste.map((s) => `${ART[s[1]]} ${s[0]}, Gleis ${s[3]}, km ${km3(s[2])}`).join('\n'));
    }
    const y0 = Y0 + g.gleise.length * DY + 70;
    el(svg, 'text', { x: 12, y: y0 - 8, 'font-size': 14, 'font-weight': 600, fill: '#3f7a52' }, 'Fahrt auf Signal: Sizu (Signalzielpunkt) und Fazu (Fahrzeitzielpunkt)');
    g.sf.forEach(([n, sz, fz], i) => { const y = y0 + 14 + i * 26;
      el(svg, 'line', { x1: X(sz), y1: y, x2: X(fz), y2: y, stroke: '#3f7a52', 'stroke-width': 2 });
      el(svg, 'path', { d: `M${X(sz)},${y - 6}L${X(sz) + 6},${y}L${X(sz)},${y + 6}L${X(sz) - 6},${y}Z`, fill: '#fff', stroke: '#3f7a52', 'stroke-width': 2 });
      el(svg, 'path', { d: `M${X(fz)},${y - 6}L${X(fz) + 6},${y}L${X(fz)},${y + 6}L${X(fz) - 6},${y}Z`, fill: '#3f7a52' });
      el(svg, 'text', { x: Math.min(X(sz), X(fz)) - 10, y: y + 4, 'font-size': 12, 'text-anchor': 'end', fill: '#1d2522' }, n);
      el(svg, 'text', { x: Math.max(X(sz), X(fz)) + 10, y: y + 4, 'font-size': 11, fill: '#5b6661' }, `Sizu ${km3(sz)} · Fazu ${km3(fz)}`); });
    wrap.appendChild(svg); box.appendChild(wrap);
    box.appendChild(html('p', 'leise klein', g.hinweis + ' Die Lage der Fahrzeitenmesspunkte (FZMP) liegt noch nicht vor.'));
    return box;
  }
  const KM_HAUPTRING = { adorf: 0, tessin: 10.2, schoenhausen: 20, langmoor: 24.2, hoersel: 33.4 };
  /* km einer Spalte im Gesamt-Bildfahrplan: nur Hauptring; Adorf ist am Ende 51,1 */
  const kmWert = (id, i, n) => (KM_HAUPTRING[id] === undefined ? null : (id === 'adorf' && i === n - 1 ? 51.1 : KM_HAUPTRING[id]));
  const api = { uebersicht, detail, gleisansicht, kmWert, kmHauptring: (id) => (KM_HAUPTRING[id] === undefined ? null : km3(KM_HAUPTRING[id])), hatDetail: (id) => !!DETAIL[id], hatGleis: (id) => !!GLEIS[id] };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Streckenband = api;
})(typeof window !== 'undefined' ? window : globalThis);
