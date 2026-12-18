(() => {
  'use strict';
  const CIDADES = window.CIDADES || [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SP = reduce ? 0.3 : 1;              // movimento nunca para; só desacelera
  const TAU = Math.PI * 2;
  const NS = 'http://www.w3.org/2000/svg';
  const $ = s => document.querySelector(s);
  const stage = $('#stage'), links = $('#links'), panel = $('#panel'), inner = $('#panelInner');
  const body = document.body;

  let W = innerWidth, H = innerHeight, mobile = W < 760;

  const plural = (n, s, p) => n === 1 ? s : p;
  const subtitulo = c => {
    const n = c.relatorios.length;
    return n ? `${n} ${plural(n, 'relatório', 'relatórios')}` : 'sem relatório publicado';
  };

  /* ---------- planetas ---------- */
  const items = CIDADES.map((c, i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'body';
    const n = c.relatorios.length;
    const anel = c.alerta || (n ? '' : 'vazio');
    el.setAttribute('aria-label', `${c.nome}, ${c.uf}. ${subtitulo(c)}${c.alerta ? '. Alerta ' + c.alerta : ''}`);
    el.innerHTML =
      `<span class="globe ${anel}"><span class="ring"></span>` +
      `<span class="planet t-${c.tema}"><span class="surface"></span><span class="shade"></span></span></span>` +
      `<span class="pname">${c.nome}<small>${c.uf} / ${subtitulo(c)}</small>` +
      (c.alerta ? `<span class="tag ${c.alerta}">alerta ${c.alerta}</span>` : '') + `</span>`;
    el.addEventListener('click', () => go(c.id));
    el.addEventListener('pointerenter', () => { hovering = true; });
    el.addEventListener('pointerleave', () => { hovering = false; });
    el.addEventListener('focus', () => { hovering = true; });
    el.addEventListener('blur', () => { hovering = false; });
    stage.appendChild(el);
    return {
      c, el, globe: el.querySelector('.globe'), label: el.querySelector('.pname'),
      th: i / CIDADES.length * TAU - Math.PI / 2 + 0.35,
      x: 0, y: 0, size: 0, o: 0, init: false
    };
  });

  let focus = null, sel = 0, hovering = false, spd = 1, phi = 0;
  let moons = [], stars = [];

  function layout() {
    if (mobile) {
      return { cx: W / 2, cy: H * 0.6, rx: W * 0.28, ry: Math.min(H * 0.2, 190),
               fx: W / 2, fy: H * 0.23 + 22, F: Math.min(140, W * 0.34), showStars: false };
    }
    const panelW = 440 + 24;
    const avail = W - panelW - 24;
    const showStars = W >= 1180 && H >= 620;
    const F = Math.min(230, avail * 0.3, H * 0.3);
    return { cx: W / 2, cy: H * 0.6, rx: Math.min(W * 0.38, 600), ry: Math.min(H * 0.23, 210),
             fx: showStars ? avail * 0.34 + 20 : avail / 2 + 12, fy: H * 0.56, F, showStars };
  }
  let L = layout();

  /* ---------- navegação ---------- */
  function go(id) {
    const h = id ? '#/' + id : '#/';
    if (location.hash !== h) location.hash = h; else route();
  }
  function route() {
    const id = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    const c = CIDADES.find(x => x.id === id);
    setFocus(c ? c.id : null);
  }
  addEventListener('hashchange', route);
  $('#back').addEventListener('click', () => go(null));
  addEventListener('keydown', e => { if (e.key === 'Escape' && focus) go(null); });

  function clearSystem() {
    moons.forEach(m => m.el.remove());
    clearStars();
    moons = [];
  }
  function clearStars() {
    stars.forEach(s => { s.el.remove(); s.line.remove(); });
    stars = [];
  }

  function setFocus(id) {
    if (id === focus) return;
    const prev = focus;
    focus = id;
    body.classList.toggle('city', !!id);
    clearSystem();
    items.forEach(it => {
      const far = !!id && it.c.id !== id;
      it.el.classList.toggle('far', far);
      it.el.tabIndex = far ? -1 : 0;
      it.el.setAttribute('aria-hidden', far ? 'true' : 'false');
    });
    if (!id) {
      panel.classList.remove('open');
      document.title = 'Pega-pega Prefeituras: o universo das prefeituras';
      const was = items.find(it => it.c.id === prev);
      if (was) was.el.focus({ preventScroll: true });
      return;
    }
    const c = CIDADES.find(x => x.id === id);
    document.title = `${c.nome}: Pega-pega Prefeituras`;
    $('#crumbCity').textContent = c.nome;
    $('#cityName').textContent = c.nome;
    $('#cityMeta').textContent = `${c.uf === 'SP' ? 'São Paulo' : c.uf === 'PI' ? 'Piauí' : c.uf} / ${subtitulo(c)}${c.relatorios.length ? ' publicado' + (c.relatorios.length > 1 ? 's' : '') : ''}`;
    sel = 0;
    phi = -0.9;
    c.relatorios.forEach((r, k) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'moon';
      el.setAttribute('aria-label', `Relatório: ${r.titulo}`);
      el.innerHTML = `<span class="m"></span><span class="ml">${r.lua}<small>${r.cobertura.split(';')[0]}</small></span>`;
      el.addEventListener('click', () => select(k));
      stage.appendChild(el);
      moons.push({ el, x: 0, y: 0 });
    });
    select(0, true);
    panel.classList.add('open');
    panel.scrollTop = 0;
    setTimeout(() => { const h = inner.querySelector('h2'); if (h) h.focus({ preventScroll: true }); }, 450);
  }

  function select(k, first) {
    sel = k;
    moons.forEach((m, j) => m.el.classList.toggle('sel', j === k));
    renderPanel();
    buildStars();
    if (!first) panel.scrollTop = 0;
  }

  function buildStars() {
    clearStars();
    if (!L.showStars) return;
    const c = CIDADES.find(x => x.id === focus);
    const r = c && c.relatorios[sel];
    if (!r || !r.estrelas) return;
    r.estrelas.slice(0, 3).forEach((s, k) => {
      const el = document.createElement('div');
      el.className = 'dstar';
      el.style.animationDelay = (0.35 + k * 0.18) + 's';
      el.innerHTML = `<i></i><span class="dl"><b>${s.t}</b><span>${s.d}</span></span>`;
      stage.appendChild(el);
      const line = document.createElementNS(NS, 'line');
      line.style.animationDelay = (0.2 + k * 0.18) + 's';
      links.appendChild(line);
      stars.push({ el, line, k });
    });
  }

  /* ---------- painel ---------- */
  function renderPanel() {
    const c = CIDADES.find(x => x.id === focus);
    if (!c) return;
    let html = `<p class="city">${c.nome}, ${c.uf}</p>`;
    if (!c.relatorios.length) {
      html +=
        `<h2 tabindex="-1">Nenhum relatório publicado ainda</h2>` +
        `<p class="lead">Fiscalização iniciada em dezembro/2026 a partir de fontes oficiais. Os relatórios entram aqui depois de conferidos e liberados pelo mantenedor.</p>` +
        `<div class="limit"><strong>Ausência não é conclusão.</strong> Planeta sem lua quer dizer só que nada foi publicado ainda, não que a prefeitura está limpa ou suja.</div>` +
        `<div class="actions"><a class="btn ghost" href="${c.pasta}">Ver a pasta da cidade</a></div>`;
    } else {
      const r = c.relatorios[sel];
      if (c.relatorios.length > 1) {
        html += `<div class="tabs" role="tablist" aria-label="Relatórios">` +
          c.relatorios.map((x, k) => `<button type="button" role="tab" aria-selected="${k === sel}" data-k="${k}">${x.lua}</button>`).join('') +
          `</div>`;
      }
      html += `<h2 tabindex="-1">${r.titulo}</h2>`;
      html += `<div class="src"><span class="ok" aria-hidden="true"></span><div>${r.fonte}<span class="when">${r.cobertura}</span></div></div>`;
      if (r.estagios) {
        const e = r.estagios;
        const p = Math.min(100, e.pago / e.contratado * 100).toFixed(1);
        html += `<div class="stages" role="img" aria-label="Pago ${e.pagoTxt} de ${e.contratadoTxt} contratados">` +
          `<div class="bar"><i style="--p:${p}%"></i></div>` +
          `<div class="row"><div><b>${e.pagoTxt}</b><span>pago ${e.pagoAte}</span></div>` +
          `<div><b>${e.contratadoTxt}</b><span>contratado</span></div></div>` +
          `<p class="miss">${e.faltam}</p></div>`;
      }
      html += `<ul class="facts">` + r.fatos.map(f => `<li><b>${f.v}</b><span>${f.d}</span></li>`).join('') + `</ul>`;
      if (r.alerta) html += `<div class="alert ${r.alerta.nivel}"><strong>Alerta ${r.alerta.nivel}.</strong> ${r.alerta.texto}</div>`;
      html += `<div class="limit"><strong>Limite deste dado.</strong> ${r.limite}</div>`;
      html += `<div class="actions"><a class="btn" href="${r.arquivo}">Ler relatório completo</a>` +
              `<p class="note">Indício não é prova. Toda informação aqui vem de fonte oficial pública.</p></div>`;
    }
    inner.innerHTML = html;
    [...inner.children].forEach((ch, i) => ch.style.setProperty('--i', i));
    inner.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => select(+b.dataset.k)));
  }

  /* ---------- céu ---------- */
  const cv = $('#sky'), g = cv.getContext('2d');
  let sky = [], shooters = [], nextShoot = 2.5, pX = 0, pY = 0, tX = 0, tY = 0;
  function initSky() {
    const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * d; cv.height = H * d;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    g.setTransform(d, 0, 0, d, 0, 0);
    const N = Math.round(W * H / 2300);
    sky = Array.from({ length: N }, () => {
      const l = Math.random() < 0.62 ? 1 : Math.random() < 0.75 ? 2 : 3;
      return {
        x: Math.random() * W, y: Math.random() * H, l,
        r: l === 1 ? 0.4 + Math.random() * 0.5 : l === 2 ? 0.8 + Math.random() * 0.6 : 1.3 + Math.random() * 0.8,
        ph: Math.random() * TAU, tw: 0.6 + Math.random() * 2.2,
        c: Math.random() < 0.14 ? '#ffd9b0' : Math.random() < 0.3 ? '#c9d8ff' : '#ffffff'
      };
    });
  }
  addEventListener('pointermove', e => { tX = e.clientX / W - 0.5; tY = e.clientY / H - 0.5; }, { passive: true });

  function drawSky(t, dt) {
    pX += (tX - pX) * Math.min(1, dt * 2);
    pY += (tY - pY) * Math.min(1, dt * 2);
    g.clearRect(0, 0, W, H);
    for (const s of sky) {
      s.x -= dt * s.l * 3.2 * SP;
      if (s.x < -6) s.x += W + 12;
      const x = s.x - pX * s.l * 16, y = s.y - pY * s.l * 11;
      const a = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.tw + s.ph));
      g.fillStyle = s.c;
      g.globalAlpha = a * (s.l === 1 ? 0.55 : 1);
      g.beginPath(); g.arc(x, y, s.r, 0, TAU); g.fill();
      if (s.l === 3) { g.globalAlpha = a * 0.1; g.beginPath(); g.arc(x, y, s.r * 4.5, 0, TAU); g.fill(); }
    }
    if (!reduce) {
      nextShoot -= dt;
      if (nextShoot <= 0) {
        nextShoot = 3.5 + Math.random() * 6;
        const ang = Math.PI * (0.76 + Math.random() * 0.1), sp = 650 + Math.random() * 450;
        shooters.push({ x: W * (0.25 + Math.random() * 0.75), y: Math.random() * H * 0.45,
                        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0, max: 0.8 + Math.random() * 0.6 });
      }
    }
    shooters = shooters.filter(s => (s.life += dt) < s.max);
    g.globalAlpha = 1;
    g.lineWidth = 1.6;
    for (const s of shooters) {
      s.x += s.vx * dt; s.y += s.vy * dt;
      const f = Math.sin(Math.PI * s.life / s.max);
      const ex = s.x - s.vx * 0.13, ey = s.y - s.vy * 0.13;
      const grad = g.createLinearGradient(s.x, s.y, ex, ey);
      grad.addColorStop(0, `rgba(255,255,255,${0.95 * f})`);
      grad.addColorStop(1, 'rgba(180,200,255,0)');
      g.strokeStyle = grad;
      g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(ex, ey); g.stroke();
    }
  }

  /* ---------- laço de animação ---------- */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    const k = 1 - Math.exp(-dt * 3);
    spd += ((hovering && !focus ? 0.12 : 1) - spd) * Math.min(1, dt * 3);

    for (const it of items) {
      it.th += dt * (TAU / 150) * spd * SP;
      const n = it.c.relatorios.length;
      const base = mobile ? (n ? 86 : 56) : (n ? 132 : 84);
      const depth = (Math.sin(it.th) + 1) / 2;
      let tx, ty, ts, to, tz;
      if (focus === it.c.id) {
        tx = L.fx; ty = L.fy + Math.sin(t * 0.7) * 6; ts = L.F; to = 1; tz = 500;
      } else if (focus) {
        tx = W / 2 + Math.cos(it.th) * W * 0.62;
        ty = H / 2 + Math.sin(it.th) * H * 0.55;
        ts = base * 0.32; to = 0.32; tz = 1;
      } else {
        tx = L.cx + Math.cos(it.th) * L.rx;
        ty = L.cy + Math.sin(it.th) * L.ry;
        ts = base * (0.62 + 0.5 * depth); to = 0.55 + 0.45 * depth; tz = 10 + Math.round(depth * 100);
      }
      if (!it.init) { it.x = L.cx; it.y = L.cy; it.size = 1; it.o = 0; it.init = true; }
      it.x += (tx - it.x) * k;
      it.y += (ty - it.y) * k;
      it.size += (ts - it.size) * k;
      it.o += (to - it.o) * k;
      it.el.style.transform = `translate3d(${it.x.toFixed(1)}px,${it.y.toFixed(1)}px,0)`;
      it.globe.style.transform = `translate(-50%,-50%) scale(${(it.size / 120).toFixed(4)})`;
      it.label.style.transform = `translate(-50%,${(it.size / 2 + 14).toFixed(1)}px)`;
      it.el.style.opacity = it.o.toFixed(3);
      it.el.style.zIndex = tz;
    }

    if (focus && moons.length) {
      const f = items.find(i => i.c.id === focus);
      phi += dt * (TAU / 38) * SP;
      moons.forEach((m, j) => {
        const a = phi + j * TAU / moons.length;
        m.x = f.x + Math.cos(a) * f.size * 0.98;
        m.y = f.y + Math.sin(a) * f.size * 0.36;
        const front = Math.sin(a) > 0;
        m.el.style.transform = `translate3d(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px,0)`;
        m.el.style.zIndex = front ? 600 : 400;
        m.el.style.setProperty('--ms', (0.78 + 0.34 * (Math.sin(a) + 1) / 2).toFixed(3));
      });
      const m = moons[sel];
      for (const s of stars) {
        const sx = f.x + f.size + 60 + (s.k === 1 ? 60 : 0);
        const sy = f.y - f.size * 0.62 + s.k * f.size * 0.62 + Math.sin(t * 0.9 + s.k * 2) * 7;
        s.el.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0)`;
        s.line.setAttribute('x1', m.x.toFixed(1)); s.line.setAttribute('y1', m.y.toFixed(1));
        s.line.setAttribute('x2', sx.toFixed(1)); s.line.setAttribute('y2', sy.toFixed(1));
      }
    }

    drawSky(t, dt);
    requestAnimationFrame(frame);
  }

  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const wasMobile = mobile, wasStars = L.showStars;
      W = innerWidth; H = innerHeight; mobile = W < 760; L = layout();
      initSky();
      if (focus && (wasMobile !== mobile || wasStars !== L.showStars)) buildStars();
    }, 120);
  });

  initSky();
  route();
  requestAnimationFrame(frame);
})();
