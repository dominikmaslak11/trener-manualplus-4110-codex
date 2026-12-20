'use strict';
const Lathe = (() => {
  const G = typeof require === 'function' ? require('./geometry') : Geo;
  const {pt, line, points} = G, H = .0005, ix = z => Math.round(z / H),
                   clamp = (v, l, h) => Math.max(l, Math.min(v, h));
  const tools = () => Object.fromEntries([
    [1, 'Zdzierak', .8, 80, 200, .4], [2, 'Zdzierak 55°', .8, 55, 200, .4],
    [6, 'Wykańczak', .4, 55, 220, .25], [8, 'Gwint', 0, 60, 600, 1.5, 2],
    [10, 'Rowek', .2, 90, 120, .2, 3, 5], [12, 'Wiertło', 0, 118, 800, .15, 4, 10],
    [14, 'Wytaczak', .4, 55, 150, .2, 5]
  ].map(([t, name, r, b, s, f, type = 1, w = 0]) => [t, {
    t,
    name,
    r,
    b,
    s,
    f,
    type,
    w,
    a: 93,
    dx: 0,
    dz: 0,
    lx: 92,
    lz: 62,
    realX: 92,
    realZ: 62,
    md: 3
  }]));
  const defaults = () =>
      ({cx: 150, cz: 50, limit: 2000, zero: 0, zone: null, t: 1, s: 200, f: .4, css: 1, x: 150, z: 50});
  const rpm = (v, d, max, css = true) =>
      Math.round(Math.min(max, css ? 1000 * v / (Math.PI * Math.max(.001, Math.abs(d))) : v));
  function stock({x = 60, l = 100, k = 1, i = 0, b = 20} = {}) {
    if (!(x > 0 && x <= 2000 && l > 0 && l <= 1000 && b >= 0 && b < l && i >= 0 && i < x))
      throw Error('Sprawdź półwyrób i długość mocowania B');
    let n = ix(l) + 1, lo = ix(k - l);
    return {
      x,
      l,
      k,
      i,
      b,
      lo,
      n,
      chuck: k - l + b,
      out: new Float64Array(n).fill(x / 2),
      inside: new Float64Array(n).fill(i / 2)
    };
  }
  function measure(m, z) {
    let j = ix(z) - m.lo;
    if (j < 0 || j >= m.n || m.inside[j] >= m.out[j]) return {x: 0, i: 0};
    return {x: 2 * m.out[j], i: m.inside[j] * 2};
  }
  function blade(t) {
    let R = t.r || 0, groove = t.type === 3, w = groove ? t.w : Math.max(8, 2 * R),
        ang = clamp(180 - t.a - t.b, 0.1, 89) * Math.PI / 180, u = R * (1 + Math.sin(ang)), s = Math.tan(ang);
    if (w <= 0 || R < 0 || R > w / 2 || w > 300 || !isFinite(s))
      throw Error('Sprawdź szerokość i kąty płytki');
    let a = new Float64Array(ix(w) + 1);
    for (let j = 0; j < a.length; j++) {
      let z = H * j;
      if (groove) z = Math.min(z, w - z);
      a[j] = groove && z >= R ? 0 :
          !groove && z > u    ? R * (1 - Math.cos(ang)) + (z - u) * s :
                                R - Math.sqrt(Math.max(0, R * R - (z - R) ** 2));
    }
    return a;
  }
  // Obwiednia przesuwanego ostrza. Dla wypukłego profilu indeks punktu
  // styku jest monotoniczny. Podział zakresów ogranicza liczbę porównań.
  function envelope(src, edge, plan) {
    let result = new Float64Array(src.length), n = edge.length - 1;
    function search(l, h, a, b) {
      if (l > h) return;
      let j = (l + h) >> 1, start = Math.max(a, plan ? j : j - n), stop = Math.min(b, plan ? j + n : j),
          k = start;
      let best = Infinity, sg = plan ? -1 : 1;
      for (let q = start; q <= stop; q++) {
        let v = sg * src[q] + edge[Math.abs(j - q)];
        if (v < best) {
          best = v;
          k = q
        }
      }
      result[j] = sg * best;
      search(l, j - 1, a, k);
      search(j + 1, h, k, b);
    }
    search(0, src.length - 1, 0, src.length - 1);
    return result;
  }
  function raster(path, lo, array, sign = 1, shift = 0, dr = 0) {
    function mark(j, r) {
      if (j >= 0 && j < array.length) array[j] = Math.min(array[j], sign * r + dr)
    }
    let a = path[0];
    for (let b of path) {
      let l = (a.z + shift) / H - lo, h = (b.z + shift) / H - lo;
      if (Math.abs(l - Math.round(l)) < 1e-8) l = Math.round(l);
      if (Math.abs(h - Math.round(h)) < 1e-8) h = Math.round(h);
      if (l === h)
        mark(Math.round(l), Math.min(a.r * sign, b.r * sign) * sign);
      else
        for (let j = Math.max(0, Math.ceil(Math.min(l, h))); j <= Math.min(array.length - 1, Math.max(l, h));
            j++)
          mark(j, a.r + (b.r - a.r) * (j - l) / (h - l));
      a = b;
    }
  }
  function profile(m, path, inner = false) {
    let dst = new Float64Array(m.n).fill(Infinity);
    raster(path, m.lo, dst, inner ? -1 : 1);
    return dst;
  }
  function bounds(arr) {
    let a = 0, b = arr.length - 1;
    while (a <= b && !isFinite(arr[a])) a++;
    while (b >= a && !isFinite(arr[b])) b--;
    return [a, b];
  }
  function expand(arr, amount, allowance) {
    // Naddatek osiowy po obu stronach wybrania.
    let dst = new Float64Array(arr.length), queue = [], first = 0, k = 0;
    for (let j = 0; j < arr.length; j++) {
      for (; k < arr.length && k <= j + amount; k++) {
        while (queue.length > first && arr[queue.at(-1)] <= arr[k]) queue.pop();
        queue.push(k);
      }
      while (queue[first] < j - amount) first++;
      dst[j] = arr[queue[first]] + allowance;
    }
    return dst;
  }
  function contour(c, db) {
    if (c.path) return c.path;
    if (c.kind === 'long' || c.kind === 'face')
      return c.kind === 'long' ? [pt(c.z, c.x2 / 2), pt(c.z2, c.x2 / 2)] :
                                 [pt(c.z2, c.x / 2), pt(c.z2, c.x2 / 2)];
    if (c.kind === 'groove')
      return [pt(c.z, c.x / 2), pt(c.z, c.x2 / 2), pt(c.z - c.w, c.x2 / 2), pt(c.z - c.w, c.x / 2)];
    let data = db[c.n];
    if (!data) throw Error('Brak konturu ICP nr ' + c.n);
    let g = G.solve(data.items, data.rev);
    if (g.error || g.pending || !g.segments.length)
      throw Error(g.error || 'Nierozwiązany kontur ICP nr ' + c.n);
    return points(g.segments, .00002);
  }
  function plan(m, c, t, db, setup, start) {
    let moves = [], pos = start || pt(setup.cz, setup.cx / 2), kind = c.kind, inner = t.type === 5,
        sign = inner ? -1 : 1;
    function move(type, p, extra = {}) {
      let path = Array.isArray(p) ? p : [pos, p];
      if (path.some(p => !isFinite(p.r + p.z) || Math.abs(p.z) > 5000 || Math.abs(p.r) > 2000))
        throw Error('Sprawdź współrzędne');
      moves.push({type, path, t: t.t, ...extra});
      pos = path.at(-1);
    }
    let fast = p => move('rapid', p), cut = p => move('cut', p);
    let safe = Math.max(m.x / 2 + 2, (c.x || 0) / 2), front = Math.max(m.k + 2, c.z || 0);
    if (kind === 'change' || kind === 'rapid') {
      if (c.q != null && ![0, 1, 2].includes(c.q)) throw Error('Kolejność Q od 0 do 2');
      let b = kind === 'change' ? pt(setup.cz, setup.cx / 2) : pt(c.z, c.x / 2);
      if (c.q === 1) fast(pt(pos.z, b.r));
      if (c.q === 2) fast(pt(b.z, pos.r));
      fast(b);
    } else if (kind === 'din') {
      move('cut', c.path);
    } else if (kind === 'drill') {
      if (t.type !== 4 || !t.w) throw Error('Wybierz wiertło z podaną średnicą, np. T12');
      fast(pt(front, 0));
      move('drill', pt(c.z2, 0), {diam: t.w || c.w, angle: t.b});
      move('return', pt(front, 0));
    } else if (kind === 'thread') {
      if (t.type !== 2) throw Error('Wybierz nóż do gwintów, np. T8');
      if (!(c.f > 0 && c.z2 < c.z)) throw Error('Podaj dodatni skok i Z2 < Z');
      let depth = c.u || .61343 * c.f;
      for (let j = c.last ? 5 : 1; j <= 5; j++) {
        fast(pt(c.z, c.x / 2 + 1));
        move('thread', [pt(c.z, c.x / 2), pt(c.z2, c.x / 2)], {pitch: c.f, depth: depth * Math.sqrt(j / 5)});
        move('return', pt(c.z2, c.x / 2 + 1));
      }
      fast(pt(front, safe));
    } else {
      let path = contour(c, db), rough = !c.finish && kind !== 'groove', allow = rough ? (c.i || 0) / 2 : 0,
          extra = rough ? ix(c.k || 0) : 0, edge = blade(t), g = profile(m, path, inner);
      if (extra < 0 || allow < 0) throw Error('Ujemny naddatek');
      let [l, h] = bounds(g);
      if (l > h) throw Error('Kontur poza materiałem');
      if (path.some(p => p.z + setup.zero <= m.chuck)) throw Error('Kolizja z uchwytem');
      let side = kind === 'icpG' || kind === 'groove', transverse = kind === 'icpF' || kind === 'face';
      if (side && t.type !== 3) throw Error('Wybierz nóż do rowków');
      if (kind === 'groove' && c.w < t.w) throw Error('Nóż szerszy niż rowek');
      let bore = Infinity;
      if (inner)
        for (let j = l; j < m.n; j++)
          if (m.out[j] > m.inside[j]) bore = Math.min(bore, m.inside[j]);
      if (!isFinite(bore)) bore = 0;
      let top = inner ? -bore : m.x / 2, clear = inner ? Math.min(bore - 1, c.x / 2) : safe;
      if (inner && clear <= 0) throw Error('Najpierw wykonaj otwór');
      let base = new Float64Array(m.n).fill(top);
      base.set(g.subarray(l, h + 1), l);
      let face = Math.abs((h + m.lo) * H) < .001 && !inner && kind !== 'groove';
      if (face || kind === 'long' || kind === 'face') base.fill(-10000, h + 1);
      if (kind === 'face') {
        // Czoło jest pionowym ruchem, a nie funkcją r(z).
        let end = c.z2 + (c.k || 0) * (rough ? 1 : 0);
        let passes = rough ? Math.max(1, Math.ceil((m.k - end) / (c.p || 2))) : 1;
        if (passes > 2000) throw Error('Za mały dosuw P');
        fast(pt(front, safe));
        for (let j = 1; j <= passes; j++) {
          fast(pt(rough ? Math.max(end, m.k - j * (c.p || 2)) : end, safe));
          cut(pt(pos.z, c.x2 / 2 - t.r));
          move('return', pt(front, pos.r));
          fast(pt(front, safe));
        }
        return moves;
      }
      let ref = expand(base, extra, allow), route = envelope(ref, edge, true);
      let a = Math.max(0, l - edge.length + 1), b = Math.min(m.n - 1, h + extra);
      while (a < b && route[a] >= top - .000001) a++;
      if (!face && kind !== 'long')
        while (b > a && route[b] >= top - .000001) b--;
      let z = j => (j + m.lo) * H, tip = j => pt(z(j), sign * route[j]);
      if (face && h + extra + 1 < m.n) {
        // W symulatorze zbieramy też naddatek czołowy.
        let plane = z(h + extra + 1);
        fast(pt(front, safe));
        fast(pt(plane, safe));
        cut(pt(plane, -t.r));
        move('return', pt(front, -t.r));
        fast(pt(front, safe));
      }
      if (inner) fast(pt(front, clear));
      if (rough) {
        let step = c.p || (side ? t.w * .85 : 2);
        if (step < .01 || Math.max(m.l, m.x) / step > 3000) throw Error('Sprawdź dosuw P');
        if (side || transverse) {
          for (let j = b; j >= a; j -= Math.max(1, ix(step))) {
            if (route[j] >= top) continue;
            fast(pt(z(j), clear));
            cut(tip(j));
            move('return', pt(z(j), clear));
          }
        } else {
          let low = top;
          for (let j = a; j <= b; j++) low = Math.min(low, route[j]);
          for (let level = top - step; level > low; level -= step) {
            let j = b;
            while (j >= a) {
              while (j >= a && route[j] > level) j--;
              if (j < a) break;
              let k = j;
              while (j >= a && route[j] <= level) j--;
              fast(pt(z(k), clear));
              cut(pt(z(k), level * sign));
              cut(pt(z(j + 1), level * sign));
              move('return', pt(pos.z, clear));
            }
          }
        }
      }
      let actual = [], forward = path[0].z < path.at(-1).z;
      for (let i = a; i <= b; i++) actual.push(tip(forward ? i : b + a - i));
      let first = actual[0], last = actual.at(-1);
      fast(pt(first.z, clear));
      cut(first);
      // Oblicz resztki ze śladu ostrza przy nominalnych nastawach.
      let trace = new Float64Array(m.n).fill(Infinity);
      trace.set(route.subarray(a, b + 1), a);
      let reach = envelope(trace, edge, false), waste = 0, where = 0;
      for (let j = l; j <= h; j++) {
        // Oddziel naturalny promień u nasady końcowego stopnia od resztek w wybraniu.
        if (j <= l + extra + ix(t.r) && Math.abs(ref[l + extra] - ref[l + extra + ix(t.r)]) < .0001) continue;
        let v = Math.min(top, reach[j]) - ref[j];
        if (v > waste) {
          waste = v;
          where = z(j)
        }
      }
      move('cut', actual, {residue: waste > .025 ? {z: where, delta: 2 * waste} : null, profile: true});
      move('return', pt(last.z, clear));
      if (inner)
        move('return', pt(front, clear));
      else
        fast(pt(front, safe));
    }
    return moves;
  }
  function shifts(t, s) {
    return { dz: s.zero + (t.lz - t.realZ) - t.dz, dr: t.lx - t.realX - t.dx / 2 }
  }
  function execute(m, mv, t, s) {
    let {dz, dr} = shifts(t, s), {path, type} = mv, inner = t.type === 5, sign = inner ? -1 : 1;
    let min = Infinity, max = -Infinity, bottom = Infinity;
    for (let p of path) {
      min = Math.min(min, p.z + dz);
      max = Math.max(max, p.z + dz);
      bottom = Math.min(bottom, p.r + dr)
    }
    if (min <= m.chuck && bottom <= m.x / 2 + 12) throw Error('Kolizja z uchwytem');
    if (s.zone !== null && min < s.zone) throw Error('Przekroczona strefa ochronna Z');
    if (type === 'return') return;
    if (min > m.k + .001 || (!inner && bottom > m.x / 2 && type !== 'drill')) return;
    if (type === 'drill') {
      let slope = Math.tan(mv.angle * Math.PI / 360);
      for (let j = 0; j < m.n; j++) {
        let h = (j + m.lo) * H - min;
        if (h >= 0) m.inside[j] = Math.max(m.inside[j], Math.min(mv.diam / 2, h * slope));
      }
      return;
    }
    if (type === 'thread') {
      let s = Math.tan((90 - t.b / 2) * Math.PI / 180);
      for (let j = 0; j < m.n; j++) {
        let z = (m.lo + j) * H;
        if (z < min || z > max) continue;
        let d = Math.abs((z - max) / mv.pitch - Math.round((z - max) / mv.pitch)) * mv.pitch;
        let x = bottom - mv.depth + Math.max(0, d - mv.pitch / 16) * s;
        m.out[j] = Math.min(m.out[j], Math.max(0, x));
      }
      return;
    }
    let edge = blade(t), lo = ix(min), hi = Math.min(m.lo + m.n - 1, ix(max) + edge.length);
    if (hi < lo) return;
    let arr = new Float64Array(hi - lo + 1).fill(Infinity);
    raster(path, lo, arr, sign, dz, sign * dr);
    let sweep = envelope(arr, edge, false);
    for (let q = Math.max(0, m.lo - lo); q < sweep.length; q++) {
      let j = q + lo - m.lo, r = sweep[q];
      if (type === 'rapid') {
        if (m.out[j] > m.inside[j] && r < (inner ? -m.inside[j] : m.out[j]) - .0001)
          throw Error('Kolizja biegiem szybkim przy Z ' + ((lo + q) * H).toFixed(3));
      } else if (inner)
        m.inside[j] = Math.max(m.inside[j], -r);
      else
        m.out[j] = Math.max(0, Math.min(m.out[j], r));
    }
  }
  function run(cycles, db, tools, s = defaults()) {
    let m = stock(), pos = pt(s.cz, s.cx / 2), results = [];
    for (let c of cycles) {
      if (c.kind === 'blank') {
        m = stock(c);
        continue
      }
      let t = tools[c.t || s.t];
      if (!t) throw Error('Brak narzędzia');
      let moves = plan(m, c, t, db, s, pos);
      for (let mv of moves) {
        execute(m, mv, t, s);
        pos = mv.path.at(-1)
      }
      results.push({moves, residue: moves.find(x => x.residue)?.residue});
    }
    return {m, results, pos};
  }
  return {
    H,
    ix,
    tools,
    defaults,
    rpm,
    stock,
    measure,
    blade,
    envelope,
    contour,
    profile,
    plan,
    execute,
    shifts,
    run
  };
})();
if (typeof module !== 'undefined') module.exports = Lathe;
