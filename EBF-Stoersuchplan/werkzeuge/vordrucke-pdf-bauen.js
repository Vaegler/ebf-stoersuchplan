/* Baut die ausfüllbaren Zugmeldebuch-PDFs aus der Beschreibung in vordrucke.js.
   Aufruf:  node werkzeuge/vordrucke-pdf-bauen.js
   Voraussetzung: npm install pdf-lib (einmalig, im Ordner dieses Werkzeugs oder darüber). Ergebnis: Ordner vordrucke/ */
const fs = require('fs');
const path = require('path');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const Vordrucke = require('../vordrucke.js');

const MM = 72 / 25.4;
const ziel = path.join(__dirname, '..', 'vordrucke');

async function bauen(art, datei, titel) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(titel); pdf.setAuthor('Eisenbahnbetriebsfeld Gotha'); pdf.setSubject('Vordruck zum Ausfüllen am Bildschirm, Nachbau nach Ril 408');
  const normal = await pdf.embedFont(StandardFonts.Helvetica);
  const fett = await pdf.embedFont(StandardFonts.HelveticaBold);
  const mono = await pdf.embedFont(StandardFonts.Courier);
  const form = pdf.getForm();
  const seiten = Vordrucke.arten[art].seiten;
  for (let s = 0; s < seiten; s++) {
    const d = Vordrucke.seite(art, s, {});
    const page = pdf.addPage([d.b * MM, d.h * MM]);
    const py = (y) => (d.h - y) * MM;
    for (const o of d.ops) {
      if (o.t === 'linie') {
        page.drawLine({ start: { x: o.x1 * MM, y: py(o.y1) }, end: { x: o.x2 * MM, y: py(o.y2) }, thickness: o.w * MM, color: rgb(0, 0, 0), dashArray: o.strich ? [1.4, 2] : undefined });
      } else if (o.t === 'dreieck') {
        page.drawSvgPath('M ' + o.pkt.map((p) => p.join(' ')).join(' L ') + ' Z', { x: 0, y: d.h * MM, scale: MM, color: rgb(0, 0, 0), borderWidth: 0 });
      } else if (o.t === 'text') {
        const font = o.mono ? mono : o.fett ? fett : normal; const size = o.groesse;
        const breite = font.widthOfTextAtSize(o.s, size);
        const x = o.anker === 'middle' ? o.x * MM - breite / 2 : o.anker === 'end' ? o.x * MM - breite : o.x * MM;
        page.drawText(o.s, { x, y: py(o.y), size, font, color: rgb(0, 0, 0) });
      } else if (o.t === 'feld') {
        const f = form.createTextField(o.name);
        f.addToPage(page, { x: o.x * MM, y: py(o.y + o.h), width: o.w * MM, height: o.h * MM, borderWidth: 0, font: normal, textColor: rgb(0.05, 0.1, 0.45) });
        f.setFontSize(Math.min(10, Math.max(7, o.h * MM * 0.55)));
      }
    }
  }
  form.updateFieldAppearances(normal);
  fs.mkdirSync(ziel, { recursive: true });
  fs.writeFileSync(path.join(ziel, datei), await pdf.save());
  console.log(datei, 'gebaut,', form.getFields().length, 'Felder');
}

(async () => {
  await bauen('ein', 'Zugmeldebuch-eingleisig.pdf', 'Zugmeldebuch für eingleisige Strecken (Einlage), ausfüllbar');
  await bauen('zwei', 'Zugmeldebuch-zweigleisig.pdf', 'Zugmeldebuch für zweigleisige Strecken (Einlage), ausfüllbar');
})();
