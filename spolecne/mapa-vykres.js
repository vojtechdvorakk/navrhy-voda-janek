// Vykreslení mapy okolí (data v mapa.js). Mapa vyplní svůj rámeček jako fotka (object-fit: cover)
// a vystředí se na bod data-focus="lat,lon". Prvky s data-geo="lat,lon" uvnitř rámečku se na mapě
// samy umístí. Barvy a písmo řeší CSS jednotlivých návrhů (třídy m-*).
(() => {
  const D = window.MAPA;
  if (!D) return;
  const ns = 'http://www.w3.org/2000/svg';
  const proj = (lat, lon) => [(lon - D.lon0) * D.cosm * D.k, (D.lat1 - lat) * D.k];
  const geo = s => s.split(',').map(Number);
  const order = ['obce', 'voda', 'reky', 'labe', 'zeleznice', 'silnice3', 'silnice2', 'silnice1', 'dalnice'];

  document.querySelectorAll('[data-mapa]').forEach(box => {
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'm-svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    for (const key of order) {
      const d = D.vrstvy[key];
      if (!d) continue;
      if (/^(silnice|dalnice)/.test(key)) {
        const casing = document.createElementNS(ns, 'path');
        casing.setAttribute('d', d);
        casing.setAttribute('class', `m-case m-case--${key}`);
        svg.append(casing);
      }
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      p.setAttribute('class', `m-${key}`);
      svg.append(p);
    }
    box.prepend(svg);

    const items = [...box.querySelectorAll('[data-geo]')].map(el => ({ el, xy: proj(...geo(el.dataset.geo)) }));
    const pins = items.filter(i => i.el.hasAttribute('data-pin'));
    // "počítač|mobil|tablet" (mobil = rámeček užší než 700 px, tablet = okno do 1100 px; tablet je nepovinný)
    // – platí pro data-zoom, data-focus i data-fit
    const tablet = matchMedia('(max-width: 1100px)');
    const pick = (v, w) => { const p = (v || '').split('|'); return w < 700 && p[1] ? p[1] : p[2] && tablet.matches ? p[2] : p[0]; };
    const focusOf = w => { const f = pick(box.dataset.focus, w); return f ? proj(...geo(f)) : [D.w / 2, D.h / 2]; };
    const zoomOf = w => +pick(box.dataset.zoom, w) || 1;
    // data-fit="x0,y0,x1,y1": všechny špendlíky se vejdou do tohoto obdélníku (zlomky šířky a výšky mapy),
    // takže jsou na každé obrazovce na stejném místě – na širokém monitoru se nic neusekne
    const fitOf = w => { const f = pick(box.dataset.fit, w); return f ? f.split(',').map(Number) : null; };

    const place = () => {
      const w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) return;
      const cover = Math.max(w / D.w, h / D.h);
      const area = pins.length ? fitOf(w) : null;
      let s, cx, cy, ax = 0.5, ay = 0.5;
      if (area) {
        const xs = pins.map(p => p.xy[0]), ys = pins.map(p => p.xy[1]);
        const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys);
        s = Math.min((area[2] - area[0]) * w / Math.max(bx1 - bx0, 1), (area[3] - area[1]) * h / Math.max(by1 - by0, 1));
        s = Math.min(Math.max(s, cover), cover * 6);
        cx = (bx0 + bx1) / 2; cy = (by0 + by1) / 2;
        ax = (area[0] + area[2]) / 2; ay = (area[1] + area[3]) / 2;
      } else {
        [cx, cy] = focusOf(w);
        s = cover * zoomOf(w);
      }
      const vw = w / s, vh = h / s;
      const x0 = Math.min(Math.max(cx - ax * vw, 0), Math.max(0, D.w - vw));
      const y0 = Math.min(Math.max(cy - ay * vh, 0), Math.max(0, D.h - vh));
      svg.setAttribute('viewBox', `${x0.toFixed(1)} ${y0.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);
      box.style.setProperty('--m-scale', s.toFixed(4));
      for (const { el, xy } of items) {
        const l = (xy[0] - x0) / vw * 100, t = (xy[1] - y0) / vh * 100;
        el.style.left = l.toFixed(3) + '%';
        el.style.top = t.toFixed(3) + '%';
        const edge = el.classList.contains('place') ? 9 : -2;   // názvy měst u okraje by byly useknuté
        el.hidden = l < edge || l > 100 - edge || t < edge / 2 || t > 100 - edge / 2;
        el.classList.toggle('flip', l > 60);          // popisek u pravého okraje se otočí doleva
      }
    };
    place();
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(box);
    else addEventListener('resize', place);
  });

  // místo v seznamu ↔ špendlík na mapě
  document.querySelectorAll('[data-map-link]').forEach(card => {
    const pins = document.querySelectorAll(`[data-pin="${card.dataset.mapLink}"]`);
    const on = v => pins.forEach(p => p.classList.toggle('hl', v));
    card.addEventListener('mouseenter', () => on(true));
    card.addEventListener('mouseleave', () => on(false));
    card.addEventListener('focusin', () => on(true));
    card.addEventListener('focusout', () => on(false));
  });
})();
