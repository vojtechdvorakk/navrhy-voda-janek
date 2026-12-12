// Voda Janek – společné chování a animace návrhů (3. kolo). Bez knihoven.
// Žádné zvýrazňování textu při rolování – jen klidné nástupy, fotky a pár užitečných přepínačů.
(() => {
  const d = document, root = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, el = d) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- české „vlny“: jednopísmenná předložka nezůstane na konci řádku, čísla se nerozdělí ----------
  const vlna = el => {
    const tw = d.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.parentElement.closest('script, style, textarea, [data-novlna]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    for (let n; (n = tw.nextNode());) {
      const t = n.nodeValue
        .replace(/(?<=^|[\s(„–])([aikosuvzAIKOSUVZ]) +/g, '$1 ')
        .replace(/(\d) (?=\d{3}\b)/g, '$1 ')
        .replace(/(\d) (Kč|m²|let|%)/g, '$1 $2');
      if (t !== n.nodeValue) n.nodeValue = t;
    }
  };

  // ---------- recenze (v náhledu z recenze.js, na webu z Googlu) ----------
  const R = window.RECENZE;
  const star = 'M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z';
  const stars = (n, cls = 'rv__stars') => {
    const one = `<svg viewBox="0 0 24 24" class="ic ic--fill" aria-hidden="true"><path d="${star}"/></svg>`;
    const pct = Math.max(0, Math.min(100, n / 5 * 100));
    return `<span class="${cls}" role="img" aria-label="${String(n).replace('.', ',')} z 5 hvězdiček">`
      + `<span class="st__bg">${one.repeat(5)}</span><span class="st__fg" style="width:${pct}%">${one.repeat(5)}</span></span>`;
  };
  const who = r => `<p class="rv__who"><strong>${esc(r.jmeno)}</strong>${r.kdy || r.zdroj ? `<span>${esc([r.kdy, r.zdroj].filter(Boolean).join(' · '))}</span>` : ''}</p>`;
  const card = r => `<article class="rv">${stars(r.hvezdy)}<p class="rv__text">${esc(r.text)}</p>${who(r)}</article>`;
  if (R) {
    $$('[data-rv-score]').forEach(el => el.textContent = String(R.hodnoceni).replace('.', ','));
    $$('[data-rv-count]').forEach(el => el.textContent = R.pocet);
    $$('[data-rv-stars]').forEach(el => el.innerHTML = stars(R.hodnoceni, el.dataset.rvStars || 'rv__stars'));
    $$('[data-rv-link]').forEach(el => el.href = R.odkaz);
    $$('[data-rv-bars]').forEach(el => {
      const max = Math.max(...Object.values(R.rozlozeni));
      el.innerHTML = [5, 4, 3, 2, 1].map(k => `<li><span>${k}</span><i><b style="--w:${(R.rozlozeni[k] / max * 100).toFixed(1)}%"></b></i><span>${R.rozlozeni[k]}</span></li>`).join('');
    });
    $$('[data-rv-list]').forEach(el => {
      const [from, n] = (el.dataset.rvList || '0,3').split(',').map(Number);
      const html = R.polozky.slice(from, from + n).map(card).join('');
      if (el.dataset.rvAppend !== undefined) el.insertAdjacentHTML('beforeend', html); else el.innerHTML = html;
    });
  }
  vlna(d.body);

  // ---------- telefonní čísla zabalí do <span class="tel">: v CSS mají větší mezery mezi trojčíslími ----------
  {
    const one = /\d{3}[  ]\d{3}[  ]\d{3}(?!\d)/, all = /(?:\+420[  ])?(?<!\d)\d{3}[  ]\d{3}[  ]\d{3}(?!\d)/g;
    const tw = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.parentElement.closest('script, style, textarea, .tel') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const hits = [];
    for (let n; (n = tw.nextNode());) if (one.test(n.nodeValue)) hits.push(n);
    hits.forEach(n => {
      const s = n.nodeValue, frag = d.createDocumentFragment();
      let last = 0;
      for (const m of s.matchAll(all)) {
        frag.append(s.slice(last, m.index), Object.assign(d.createElement('span'), { className: 'tel', textContent: m[0] }));
        last = m.index + m[0].length;
      }
      frag.append(s.slice(last));
      n.replaceWith(frag);
    });
  }

  // ---------- hlavička ----------
  const header = d.querySelector('[data-header]');
  const hero = d.querySelector('[data-hero]');
  const callbar = d.querySelector('[data-callbar]');
  const tones = $$('[data-tone]');            // co je zrovna pod hlavičkou: světlá / tmavá plocha
  const pxEls = reduce ? [] : $$('[data-px]');
  let lastY = scrollY, ticking = false;

  const frame = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
      const heroEnd = hero ? hero.offsetHeight * 0.85 : vh;
      header.classList.toggle('is-hidden', y > lastY + 2 && y > heroEnd && !header.classList.contains('menu-open'));
      if (y < lastY - 2 || y <= heroEnd) header.classList.remove('is-hidden');
      if (tones.length) {
        const hr = header.getBoundingClientRect(), probe = hr.top + hr.height / 2;
        let tone = 'dark';
        for (const s of tones) { const r = s.getBoundingClientRect(); if (r.top <= probe && r.bottom > probe) { tone = s.dataset.tone; break; } }
        header.classList.toggle('on-light', tone === 'light');
      }
    }
    if (callbar) callbar.classList.toggle('on', y > (hero ? hero.offsetHeight * 0.7 : vh * 0.7));
    lastY = y;
    for (const el of pxEls) {
      const box = el.parentElement.getBoundingClientRect();
      if (box.bottom < -50 || box.top > vh + 50) continue;
      const f = +el.dataset.px || 0.08;
      const c = box.top + box.height / 2 - vh / 2;
      const s = 1 + (2 * f * (vh / 2 + box.height / 2)) / box.height;
      el.style.transform = `translate3d(0, ${(-c * f).toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });

  // ---------- mobilní menu ----------
  $$('[data-menu-toggle]').forEach(b => b.addEventListener('click', () => {
    const open = !header.classList.contains('menu-open');
    header.classList.toggle('menu-open', open);
    b.setAttribute('aria-expanded', String(open));
    root.classList.toggle('lock', open);
  }));
  $$('[data-menu] a').forEach(a => a.addEventListener('click', () => {
    header.classList.remove('menu-open'); root.classList.remove('lock');
    $$('[data-menu-toggle]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && header && header.classList.contains('menu-open')) $$('[data-menu-toggle]')[0]?.click(); });

  // ---------- postupné nástupy ----------
  $$('[data-rs]').forEach(c => [...c.children].forEach((ch, i) => ch.style.setProperty('--d', (i * (+c.dataset.rs || 90) / 1000).toFixed(3) + 's')));
  $$('[data-lines], [data-hero]').forEach(c => $$('.ln > span', c).forEach((s, i) => { if (!s.style.getPropertyValue('--d')) s.style.setProperty('--d', (0.08 * i + (+c.dataset.linesDelay || 0)).toFixed(2) + 's'); }));

  // ---------- počítadla ----------
  const count = el => {
    const to = +el.dataset.count, from = +(el.dataset.from || 0), dur = 1500, t0 = performance.now();
    if (reduce) { el.textContent = to; return; }
    const tick = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  $$('[data-count]').forEach(el => { el.textContent = el.dataset.from || 0; });

  // ---------- odkrývání při rolování ----------
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    if (e.target.dataset.count !== undefined) count(e.target);
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -10% 0px', threshold: 0 }); /* 0, ne 0.01: fotky odkrývané přes clip-path mají v Chromu poměr 0 a jinak by se nikdy neodkryly */
  $$('[data-r], [data-rs], [data-lines], [data-count]').forEach(el => io.observe(el));

  // ---------- běžící recenze (data-mq) ----------
  // Jedou samy, i když je nad nimi myš – jen zpomalí, aby se daly číst (nezastaví se, jinak by to
  // při rolování kolečkem vypadalo, že stojí). Tlačítko data-mq-pause je zastaví úplně.
  // Prstem nebo myší se dají posunout. Kdo má v systému omezený pohyb, dostane obyčejný posuvník.
  const mqs = [];
  const mobile = matchMedia('(max-width: 760px)');
  $$('[data-mq]').forEach(box => {
    const track = box.querySelector('[data-mq-track]');
    const orig = track ? [...track.children] : [];
    if (!orig.length) return;
    const dirOf = () => { const p = (box.dataset.mqDir || 'left').split('|'); return mobile.matches && p[1] ? p[1] : p[0]; };
    if (reduce) { box.classList.add('mq--static'); box.classList.toggle('mq--v', /up|down/.test(dirOf())); return; }
    const speed = +box.dataset.mq || 30;                 // px za sekundu
    let dir, vert, back, len = 0, pos = 0, v = 0, slow = false, paused = false, drag = null, vis = false, raf = 0, last = 0, size = 0;
    const paint = () => {
      const off = back ? pos - len : -pos;
      track.style.transform = vert ? `translate3d(0,${off.toFixed(2)}px,0)` : `translate3d(${off.toFixed(2)}px,0,0)`;
    };
    const build = () => {
      dir = dirOf(); vert = dir === 'up' || dir === 'down'; back = dir === 'right' || dir === 'down';
      box.classList.toggle('mq--v', vert);
      track.style.transform = '';
      track.replaceChildren(...orig);
      const view = vert ? box.clientHeight : box.clientWidth;
      const one = vert ? track.offsetHeight : track.offsetWidth;
      size = view;
      if (!view || !one) { len = 0; return; }
      // jedna sada musí být delší než okno, jinak by na konci zůstala mezera
      const times = Math.max(1, Math.ceil(view / one));
      const all = [];
      for (let i = 0; i < times * 2; i++) for (const c of orig) {
        if (!i) { all.push(c); continue; }
        const n = c.cloneNode(true); n.setAttribute('aria-hidden', 'true'); all.push(n);
      }
      track.replaceChildren(...all);
      len = (vert ? track.offsetHeight : track.offsetWidth) / 2;
      pos = len ? pos % len : 0;
      paint();
    };
    const tick = t => {
      raf = 0;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
      const goal = paused ? 0 : slow ? speed * 0.32 : speed;
      v += (goal - v) * Math.min(1, dt * 3);
      if (!drag && len) { pos = (pos + v * dt) % len; paint(); }
      if (vis && (goal > 0 || v > 0.3 || drag)) raf = requestAnimationFrame(tick); else last = 0;
    };
    const run = () => { if (vis && !raf) { last = 0; raf = requestAnimationFrame(tick); } };
    box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { slow = true; run(); } });
    box.addEventListener('pointerleave', () => { slow = false; run(); });
    // posun prstem nebo myší (jen vodorovný pás)
    box.addEventListener('pointerdown', e => { if (!vert && e.button === 0) drag = { x: e.clientX, y: e.clientY, p: pos, id: e.pointerId, on: false }; });
    box.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id || !len) return;
      const dx = e.clientX - drag.x;
      if (!drag.on) {
        if (Math.abs(dx) < 6) return;
        if (Math.abs(e.clientY - drag.y) > Math.abs(dx)) { drag = null; return; }
        drag.on = true; box.setPointerCapture(e.pointerId); box.classList.add('is-drag');
      }
      pos = (((drag.p - dx * (back ? -1 : 1)) % len) + len) % len;
      paint();
    });
    const end = () => { if (drag) { drag = null; box.classList.remove('is-drag'); run(); } };
    box.addEventListener('pointerup', end);
    box.addEventListener('pointercancel', end);
    box.addEventListener('lostpointercapture', end);
    new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; if (vis) run(); })).observe(box);
    let rt;
    const re = () => { clearTimeout(rt); rt = setTimeout(() => { const now = vert ? box.clientHeight : box.clientWidth; if (dirOf() !== dir || Math.abs(now - size) > 40) build(); }, 160); };
    addEventListener('resize', re, { passive: true });
    mobile.addEventListener?.('change', build);
    build();
    d.fonts?.ready.then(build);
    mqs.push({ box, pause: p => { paused = p; run(); } });
  });
  // tlačítko pozastavit / spustit platí pro všechny pásy ve stejné sekci
  $$('[data-mq-pause]').forEach(b => {
    const sec = b.closest('section') || d.body;
    const own = mqs.filter(m => sec.contains(m.box));
    if (!own.length) { b.hidden = true; return; }
    b.addEventListener('click', () => {
      const p = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(p));
      b.setAttribute('aria-label', p ? 'Spustit posouvání recenzí' : 'Pozastavit posouvání recenzí');
      b.title = p ? 'Spustit' : 'Pozastavit';
      own.forEach(m => m.pause(p));
    });
  });

  // ---------- fotky s čísly, které se rozbalují (O firmě v A): samy se střídají, myš převezme řízení ----------
  $$('[data-fakta]').forEach(box => {
    const items = [...box.children];
    const every = reduce ? 0 : +(box.dataset.fakta || 0);
    const wide = matchMedia('(min-width: 901px)');      // na tabletu a mobilu jsou otevřené všechny
    let cur = 0, timer = 0, over = false, vis = false;
    const open = i => { cur = i; items.forEach((it, k) => it.classList.toggle('on', k === i)); };
    const loop = () => { clearTimeout(timer); if (every && vis && !over && wide.matches) timer = setTimeout(() => { open((cur + 1) % items.length); loop(); }, every); };
    wide.addEventListener?.('change', loop);
    items.forEach((it, k) => {
      it.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { over = true; clearTimeout(timer); open(k); } });
      it.addEventListener('click', () => { open(k); loop(); });
      it.addEventListener('focusin', () => open(k));
    });
    box.addEventListener('pointerleave', () => { over = false; loop(); });
    new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; loop(); }), { threshold: 0.35 }).observe(box);
    open(0);
  });

  // ---------- záložky služeb s velkou fotkou (návrh C) ----------
  // Přepínají se samy, kdykoli je sekce vidět – i když je nad nimi myš (při rolování kolečkem bývá
  // kurzor uprostřed obrazovky). Zastaví se jen při ovládání klávesnicí.
  $$('[data-tabs]').forEach(box => {
    const tabs = $$('[data-tab]', box), panels = $$('[data-panel]', box), imgs = $$('[data-tab-img]', box);
    const list = box.querySelector('[role="tablist"]');
    const every = reduce ? 0 : +(box.dataset.tabs || 0);
    let cur = 0, timer, hold = false, seen = false;
    box.style.setProperty('--every', every + 'ms');
    const show = (i, run = true) => {
      cur = i;
      tabs.forEach((t, k) => {
        t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1;
        t.classList.toggle('on', k === i); t.classList.remove('run');
      });
      panels.forEach((p, k) => { p.classList.toggle('on', k === i); p.setAttribute('aria-hidden', String(k !== i)); p.inert = k !== i; });
      imgs.forEach((im, k) => im.classList.toggle('on', k === i));
      // na mobilu je řada záložek posuvná – aktivní záložka se do ní vždy posune
      if (list && list.scrollWidth > list.clientWidth + 4) {
        const lr = list.getBoundingClientRect(), tr = tabs[i].getBoundingClientRect();
        list.scrollBy({ left: tr.left - lr.left - (lr.width - tr.width) / 2, behavior: reduce ? 'auto' : 'smooth' });
      }
      clearTimeout(timer);
      if (every && run && seen && !hold) {
        void tabs[i].offsetWidth; tabs[i].classList.add('run');
        timer = setTimeout(() => show((cur + 1) % tabs.length), every);
      }
    };
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => show(k));
      t.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const nx = (k + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        tabs[nx].focus(); show(nx);
      });
    });
    box.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { hold = true; clearTimeout(timer); tabs[cur].classList.remove('run'); } });
    box.addEventListener('focusout', () => { if (hold) { hold = false; show(cur); } });
    // odkazy na #sluzba-… přepnou na správnou záložku a odrolují na začátek záložek
    $$('a[href^="#"]').forEach(a => {
      const i = panels.findIndex(p => p.id && '#' + p.id === a.getAttribute('href'));
      if (i < 0) return;
      a.addEventListener('click', e => {
        e.preventDefault();
        show(i);
        box.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        history.replaceState(null, '', a.getAttribute('href'));
      });
    });
    new IntersectionObserver(es => es.forEach(e => { seen = e.isIntersecting; show(cur); }), { threshold: 0.4 }).observe(box);
    show(0, false);
  });

  // ---------- formulář v náhledu nic neodesílá ----------
  const toast = Object.assign(d.createElement('div'), { className: 'toast', role: 'status' });
  d.body.append(toast);
  $$('form[data-form]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    toast.textContent = 'Tohle je náhled – formulář zatím nic neodesílá.';
    toast.classList.add('on'); setTimeout(() => toast.classList.remove('on'), 3200);
  }));

  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  // ---------- start: úvod nastoupí, až je načtené písmo ----------
  const fontsReady = d.fonts && d.fonts.ready ? Promise.race([d.fonts.ready, new Promise(r => setTimeout(r, 1000))]) : Promise.resolve();
  fontsReady.then(() => requestAnimationFrame(() => { root.classList.add('is-loaded'); frame(); }));
  frame();
})();
