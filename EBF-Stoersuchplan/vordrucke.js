/* Zugmeldebuch-Vordrucke (Ril 408, Einlage) als Zeichnung in Millimetern, A4 hoch.
   Eine Beschreibung dient zwei Zwecken: der Druck in der App (SVG) und die ausfüllbaren PDF-Dateien (werkzeuge/vordrucke-pdf-bauen.js).
   Nachgebaut nach den Vordrucken V408.0203V12 (eingleisig) und 408.0203V22 (zweigleisig). */
(function (root) {
  'use strict';
  const X0 = 10; const BR = 190;                       // linker Rand und Breite der Tabelle
  const DUENN = 0.18; const MITTEL = 0.36; const DICK = 0.7;

  function neu() {
    const ops = [];
    return {
      ops,
      linie: (x1, y1, x2, y2, w, strich) => ops.push({ t: 'linie', x1, y1, x2, y2, w: w || DUENN, strich: !!strich }),
      text: (x, y, s, o) => ops.push(Object.assign({ t: 'text', x, y, s, groesse: 8, anker: 'middle' }, o || {})),
      pfeil: (x1, x2, y, dick) => { // Pfeil waagerecht von x1 nach x2, Spitze bei x2
        const r = x2 >= x1 ? 1 : -1; const w = dick ? 0.5 : 0.3;
        ops.push({ t: 'linie', x1, y1: y, x2: x2 - r * 1.4, y2: y, w });
        ops.push({ t: 'dreieck', pkt: [[x2, y], [x2 - r * 2.2, y - 0.9], [x2 - r * 2.2, y + 0.9]] });
      },
      feld: (x, y, w, h, name) => ops.push({ t: 'feld', x, y, w, h, name }),
    };
  }

  /* ---------- eingleisig ---------- */
  function eingleisig(opt) {
    const z = neu(); const Y = 22; const ZH = 6.9; const N = 32;
    const w = [18, 19, 10, 10, 10, 10, 10, 10, 10, 10, 73];
    const xs = [X0]; w.forEach((b) => xs.push(xs[xs.length - 1] + b));
    const kopfEnde = Y + 33.8; const ende = kopfEnde + ZH * N; const um = Y + 30.5;
    const mitte = (i, j) => (xs[i] + xs[j]) / 2;

    z.text(X0, Y - 6, 'Richtung von und nach', { groesse: 9, fett: true, anker: 'start' });
    z.linie(X0 + 46, Y - 6.3, X0 + 130, Y - 6.3, DUENN);
    if (opt && opt.richtung) z.text(X0 + 48, Y - 7, opt.richtung, { groesse: 10, anker: 'start' });
    z.feld(X0 + 46, Y - 11, 84, 5.5, 'kopf_richtung');

    z.linie(X0, Y, X0 + BR, Y, DICK);                  // obere dicke Linie
    z.linie(X0, Y + 3.6, X0 + BR, Y + 3.6, DUENN);     // unter der Nummernzeile
    [['1', 0, 1], ['2', 1, 2], ['3', 2, 4], ['4', 4, 6], ['5', 6, 8], ['6', 8, 10], ['7', 10, 11]].forEach(([s, a, b]) => z.text(mitte(a, b), Y + 2.7, s, { groesse: 8 }));

    // linker Kopfblock
    z.text(X0 + 0.8, Y + 8, 'Tag', { groesse: 9.5, anker: 'start' });
    z.linie(X0 + 7, Y + 8.4, X0 + 36, Y + 8.4, DUENN, true);
    z.feld(X0 + 7, Y + 4.4, 29, 4.2, 'kopf_tag');
    [[11.9, 16.7], [20.8, 25.6]].forEach(([a, b], i) => {
      z.linie(X0, Y + a, xs[2], Y + a, DUENN); z.linie(X0, Y + b, xs[2], Y + b, DUENN);
      z.text(mitte(0, 1), Y + b - 1.4, i ? 'nach' : 'von', { groesse: 9.5 }); z.text(mitte(1, 2), Y + b - 1.4, i ? 'von' : 'nach', { groesse: 9.5 });
      z.linie(xs[1], Y + a, xs[1], Y + b, DUENN);
    });
    z.linie(X0, Y + 19.4, xs[2], Y + 19.4, DUENN, true); z.linie(X0, Y + 29, xs[2], Y + 29, DUENN, true);
    z.feld(X0, Y + 17, 37, 2.2, 'kopf_ort1'); z.feld(X0, Y + 26.7, 37, 2.2, 'kopf_ort2');
    z.text(mitte(0, 2), Y + 32.7, 'Zugnummer', { groesse: 9.5 });

    // Spaltenköpfe
    const zwei = (a, b, s1, s2) => { z.text(mitte(a, b), Y + 15.6, s1, { groesse: 9.5 }); z.text(mitte(a, b), Y + 19.3, s2, { groesse: 9.5 }); };
    zwei(2, 4, 'An-', 'nahme'); zwei(4, 6, 'Gemeldete', 'Abfahrt'); zwei(8, 10, 'Rück-', 'meldung');
    z.text(mitte(6, 8), Y + 8.3, 'Ankunft', { groesse: 9.5 });
    z.linie(mitte(6, 8) - 7, Y + 11.4, mitte(6, 8) + 7, Y + 11.4, DICK);
    z.text(mitte(6, 8), Y + 19, 'Abfahrt', { groesse: 9.5 }); z.text(mitte(6, 8), Y + 22.8, '(Abmel-', { groesse: 9.5 }); z.text(mitte(6, 8), Y + 26.4, 'dung)', { groesse: 9.5 });
    z.text(mitte(10, 11), Y + 18.6, 'Meldungen und Vermerke', { groesse: 9.5 });
    [2, 4, 6, 8].forEach((i) => { z.text(mitte(i, i + 1), Y + 33.3, 'U', { groesse: 8.5 }); z.text(mitte(i + 1, i + 2), Y + 33.3, 'M', { groesse: 8.5 }); });
    z.linie(xs[2], um, xs[10], um, DUENN);

    // senkrechte Linien
    const senk = (i, von, bis, w) => z.linie(xs[i], von, xs[i], bis, w);
    senk(0, Y, ende, DUENN);
    senk(1, Y, Y + 3.6, DUENN); senk(1, kopfEnde, ende, DUENN);
    senk(2, Y, ende, DICK); senk(10, Y, ende, DICK);
    [4, 6, 8].forEach((i) => senk(i, Y, ende, MITTEL));
    [3, 5, 7, 9].forEach((i) => senk(i, um, ende, DUENN));

    // Zeilen und Felder
    z.linie(X0, kopfEnde, X0 + BR, kopfEnde, MITTEL);
    const namen = ['c1', 'c2', 'aU', 'aM', 'gU', 'gM', 'kU', 'kM', 'rU', 'rM', 'mv'];
    for (let r = 0; r < N; r++) {
      const y = kopfEnde + r * ZH;
      z.linie(X0, y + ZH, X0 + BR, y + ZH, DUENN);
      namen.forEach((n, i) => z.feld(xs[i] + 0.3, y + 0.4, w[i] - 0.6, ZH - 0.8, 'z' + (r + 1) + '_' + n));
    }
    z.text(X0, ende + 5.2, 'V408.0203V12', { groesse: 7, fett: true, anker: 'start' });
    z.text(X0 + 19.5, ende + 5.2, 'Zugmeldebuch für eingleisige Strecken (Einlage)', { groesse: 7, anker: 'start' });
    return { b: 210, h: 297, ops: z.ops };
  }

  /* ---------- zweigleisig: linke und rechte Seite ---------- */
  function zweigleisig(seite, opt) {
    const z = neu(); const Y = 22; const ZH = 7.4; const N = 28;
    const rechts = seite === 1;
    const SUB = 14.6;
    // Blöcke der linken Seite von links nach rechts; Gruppen enthalten die Spalten 2-4 bzw. 6-8
    let bloecke = [
      { k: 'tag', nr: '1', w: 21 },
      { k: 'g1', nr: ['2', '3', '4'], namen: ['Annahme', 'Abfahrt', 'Rück-|meldung'], w: SUB * 3 },
      { k: 'ank', nr: '5', w: 14.4 },
      { k: 'g2', nr: ['6', '7', '8'], namen: ['Annahme', 'Abfahrt', 'Rück-|meldung'], w: SUB * 3 },
      { k: 'zug', nr: '9', w: 20.8 },
      { k: 'mv', nr: '10', w: 46.2 },
    ];
    if (rechts) bloecke = bloecke.slice().reverse().map((b) => (b.nr instanceof Array ? Object.assign({}, b, { nr: b.nr.slice().reverse(), namen: b.namen.slice().reverse() }) : b));
    let x = X0; bloecke.forEach((b) => { b.x = x; x += b.w; });
    const kopfEnde = Y + 44.2; const ende = kopfEnde + ZH * N; const gz = Y + 28.6; const um = Y + 40.5;
    const spiegel = rechts ? -1 : 1;
    const B = (k) => bloecke.find((b) => b.k === k);
    const mid = (b) => b.x + b.w / 2;

    z.text(X0 + 1, Y - 4, rechts ? '(rechte Seite)' : '(linke Seite)', { groesse: 10, anker: 'start', mono: true });
    z.linie(X0, Y, X0 + BR, Y, MITTEL); z.linie(X0, Y + 3, X0 + BR, Y + 3, DUENN);
    bloecke.forEach((b) => {
      if (b.nr instanceof Array) b.nr.forEach((s, i) => z.text(b.x + SUB * (i + 0.5), Y + 2.2, s, { groesse: 7.5 }));
      else z.text(mid(b), Y + 2.2, b.nr, { groesse: 7.5 });
    });

    // Tag
    const tag = B('tag');
    z.text(mid(tag), Y + 7, 'Tag', { groesse: 8 });
    z.linie(tag.x, Y + 15.6, tag.x + tag.w, Y + 15.6, DUENN); z.feld(tag.x + 1, Y + 8, tag.w - 2, 6.5, 'kopf_tag' + seite);
    // Gruppen
    [['g1', 'von', 'nach', opt && opt.t1], ['g2', 'nach', 'von', opt && opt.t2]].forEach(([k, a, b2, name], gi) => {
      const g = B(k); const cx = mid(g);
      // Regelgleis (fett) mit Pfeil in Fahrtrichtung, Gegengleis darunter mit Gegenpfeil; rechts gespiegelt
      z.text(cx, Y + 9, 'Regelgleis ' + a, { groesse: 8, fett: true });
      z.pfeil(cx - 12 * spiegel, cx + 12 * spiegel, Y + 10.6, true);
      z.text(cx, Y + 14, 'Gegengleis ' + b2, { groesse: 8 });
      z.pfeil(cx + 12 * spiegel, cx - 12 * spiegel, Y + 16.4, true);
      z.linie(cx - 13, Y + 23.4, cx + 13, Y + 23.4, DUENN, true);
      if (name) z.text(cx, Y + 22.6, name, { groesse: 9 });
      z.feld(cx - 13, Y + 18.2, 26, 5, 'kopf_g' + (gi + 1) + '_' + seite);
      z.linie(g.x, gz, g.x + g.w, gz, DUENN);
      g.namen.forEach((s, i) => {
        const cxs = g.x + SUB * (i + 0.5); const t = s.split('|');
        if (t.length === 2) { z.text(cxs, Y + 32.5, t[0], { groesse: 8 }); z.text(cxs, Y + 36, t[1], { groesse: 8 }); } else z.text(cxs, Y + 34.5, t[0], { groesse: 8 });
        z.text(cxs - SUB / 4, Y + 43.4, 'U', { groesse: 7.5 }); z.text(cxs + SUB / 4, Y + 43.4, 'M', { groesse: 7.5 });
      });
      z.linie(g.x, um, g.x + g.w, um, DUENN);
    });
    const ank = B('ank');
    z.text(mid(ank), Y + 34.5, 'Ankunft', { groesse: 8 });
    z.text(ank.x + ank.w / 4, Y + 43.4, 'U', { groesse: 7.5 }); z.text(ank.x + 3 * ank.w / 4, Y + 43.4, 'M', { groesse: 7.5 }); z.linie(ank.x, um, ank.x + ank.w, um, DUENN);
    const zug = B('zug'); z.text(mid(zug), Y + 34.5, 'Zugnummer', { groesse: 8 });
    const mv = B('mv'); z.text(mid(mv), Y + 34.5, 'Meldungen und Vermerke', { groesse: 8 });
    const tz = B('tag'); z.text(mid(tz), Y + 34.5, 'Zugnummer', { groesse: 8 });
    z.pfeil(mid(tz) - 7 * spiegel, mid(tz) + 7 * spiegel, Y + 39.2, true);   // Spalte 1: Richtung des Regelgleises
    z.pfeil(mid(zug) + 7 * spiegel, mid(zug) - 7 * spiegel, Y + 39.2, true); // Spalte 9: Gegenrichtung

    // senkrechte Linien
    const senk = (xx, von, bis, w) => z.linie(xx, von, xx, bis, w);
    senk(X0, Y, ende, DUENN);
    for (let i = 0; i < bloecke.length - 1; i++) {
      const a = bloecke[i]; const b = bloecke[i + 1]; const xx = a.x + a.w;
      const zugMv = (a.k === 'zug' && b.k === 'mv') || (a.k === 'mv' && b.k === 'zug');
      senk(xx, Y, ende, zugMv ? DUENN : DICK);
    }
    bloecke.forEach((b) => {
      if (b.nr instanceof Array) {
        [1, 2].forEach((i) => { const xx = b.x + SUB * i; senk(xx, Y, Y + 3, DUENN); senk(xx, gz, ende, DUENN); });
        [0, 1, 2].forEach((i) => senk(b.x + SUB * (i + 0.5), um, ende, DUENN));
      }
    });
    senk(ank.x + ank.w / 2, um, ende, DUENN);

    // Zeilen und Felder
    z.linie(X0, kopfEnde, X0 + BR, kopfEnde, MITTEL);
    for (let r = 0; r < N; r++) {
      const y = kopfEnde + r * ZH;
      z.linie(X0, y + ZH, X0 + BR, y + ZH, DUENN);
      bloecke.forEach((b) => {
        const f = (xx, ww, n) => z.feld(xx + 0.3, y + 0.4, ww - 0.6, ZH - 0.8, 'p' + seite + 'z' + (r + 1) + '_' + n);
        if (b.nr instanceof Array) b.nr.forEach((s, i) => { f(b.x + SUB * i, SUB / 2, 'sp' + s + 'U'); f(b.x + SUB * i + SUB / 2, SUB / 2, 'sp' + s + 'M'); });
        else if (b.k === 'ank') { f(b.x, b.w / 2, 'sp5U'); f(b.x + b.w / 2, b.w / 2, 'sp5M'); } else f(b.x, b.w, 'sp' + b.nr);
      });
    }
    z.text(X0, ende + 5.2, '408.0203V22 Zugmeldebuch für zweigleisige Strecken (Einlage)', { groesse: 8, anker: 'start' });
    return { b: 210, h: 297, ops: z.ops };
  }

  const Vordrucke = {
    arten: { ein: { name: 'Zugmeldebuch, eingleisige Strecke', seiten: 1, vordruck: 'V408.0203V12' }, zwei: { name: 'Zugmeldebuch, zweigleisige Strecke', seiten: 2, vordruck: '408.0203V22' } },
    seite: (art, nr, opt) => (art === 'ein' ? eingleisig(opt) : zweigleisig(nr || 0, opt)),
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Vordrucke; else root.Vordrucke = Vordrucke;
})(typeof window !== 'undefined' ? window : globalThis);
