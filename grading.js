'use strict';
function grade(m, index, sharp = false) {
  const node = typeof require === 'function', M = node ? require('./machine') : Lathe,
        G = node ? require('./geometry') : Geo, fmt = v => v.toFixed(3);
  let e = (node ? require('./examples') : Examples)[index],
      ref = M.profile(m, G.points(G.solve(e.items).segments, .00002));
  if (m.x !== e.x || m.l !== e.l) return 'Sprawdź półwyrób Ø' + e.x + ' × ' + e.l;
  let max = 0, z = 0;
  for (let j = 0; j < m.n; j++) {
    let a = (m.lo + j) * M.H, r = ref[j];
    if (!isFinite(r)) {
      r = a > 0 ? 0 : e.x / 2
    }
    if (index === 0) {
      if (!sharp && a >= -70 && a < -69.6) r = 27.9 - Math.sqrt(Math.max(0, .16 - (a + 69.6) ** 2));
      if (a >= -29 && a <= 0) {
        let u = (a - 4) / 1.5;
        r = Math.min(
            r, 8 - .61343 * 1.5 + Math.max(0, Math.abs(u - Math.round(u)) * 1.5 - 1.5 / 16) * Math.sqrt(3));
      }
    }
    let delta = 2 * (m.out[j] - r);
    if (m.inside[j] > .01) return 'Niezgodny otwór przy Z ' + fmt(a);
    if (Math.abs(delta) > Math.abs(max)) {
      max = delta;
      z = a
    }
  }
  return Math.abs(max) <= .020001 ?
      'Zaliczone · maks. błąd Ø ' + fmt(Math.abs(max)) + ' mm' :
      'Z ' + fmt(z) + ' · Ø ' + (max > 0 ? 'za duża' : 'za mała') + ' o ' + fmt(Math.abs(max)) + ' mm';
}
if (typeof module !== 'undefined') module.exports = grade;
