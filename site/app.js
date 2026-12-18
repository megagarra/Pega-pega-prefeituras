(() => {
  'use strict';
  const CIDADES = window.CIDADES || [];
  const REGIOES = window.REGIOES || [];
  const REFS = window.REFERENCIAS || [];
  const ESTADOS = window.ESTADOS || [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SP = reduce ? 0.3 : 1;                 // o movimento nunca para; só desacelera
  const TAU = Math.PI * 2;
  const NS = 'http://www.w3.org/2000/svg';
  const $ = s => document.querySelector(s);
  const stage = $('#stage'), links = $('#links'), panel = $('#panel'), inner = $('#panelInner');
  const body = document.body;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  let W = innerWidth, H = innerHeight, mobile = W < 760;

  /* ---------- projeção: latitude e longitude reais ---------- */
  const K = Math.cos(15.6 * Math.PI / 180);
  const proj = (lat, lon) => ({ x: lon * K, y: -lat });
  function km(a, b) {
    const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  }

  /* ---------- câmera ---------- */
  const cam = { x: 0, y: 0, z: 1 }, tgt = { x: 0, y: 0, z: 1 };
  let intro = null, routeT = 0;
  const Z_MAX = 14000;
  let zMin = 5;
  const sx = wx => (wx - cam.x) * cam.z + W / 2;
  const sy = wy => (wy - cam.y) * cam.z + H / 2;

  function fit(points, pad, area) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    points.forEach(p => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); });
    const w = Math.max(x1 - x0, 0.02), h = Math.max(y1 - y0, 0.02);
    const z = Math.min(area.w * (1 - pad) / w, area.h * (1 - pad) / h);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return { z, x: cx - (area.x + area.w / 2 - W / 2) / z, y: cy - (area.y + area.h / 2 - H / 2) / z };
  }

  /* ---------- elementos ---------- */
  const plural = (n, s, p) => n === 1 ? s : p;
  const subtitulo = c => {
    const n = c.relatorios.length;
    return n ? `${n} ${plural(n, 'relatório', 'relatórios')}` : 'sem relatório publicado';
  };
  const estadoNome = uf => ({ SP: 'São Paulo', PI: 'Piauí' }[uf] || uf);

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
      `<span class="pname r">${c.nome}<small>${c.uf} / ${subtitulo(c)}</small>` +
      (c.alerta ? `<span class="tag ${c.alerta}">alerta ${c.alerta}</span>` : '') + `</span>`;
    el.addEventListener('click', () => go(c.id));
    stage.appendChild(el);
    const p = proj(c.lat, c.lon);
    return { c, el, globe: el.querySelector('.globe'), label: el.querySelector('.pname'),
      wx: p.x, wy: p.y, ws: n ? 0.03 : 0.022, ph: i * 1.7, side: 'r', sx: 0, sy: 0, size: 0, clickable: true };
  });

  const clusters = REGIOES.map(r => {
    const mem = items.filter(it => it.c.regiao === r.id);
    const cx = mem.reduce((a, it) => a + it.wx, 0) / mem.length;
    const cy = mem.reduce((a, it) => a + it.wy, 0) / mem.length;
    const rw = Math.max(...mem.map(it => Math.hypot(it.wx - cx, it.wy - cy))) + 0.05;
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'cluster';
    el.setAttribute('aria-label', `${r.nome}, ${r.sub}. ${mem.length} prefeituras. Aproximar.`);
    el.innerHTML = `<span class="halo"><i></i></span><span class="clabel">${r.nome}<small>${r.sub} / ${mem.length} prefeituras</small><em>Toque para aproximar</em></span>`;
    el.addEventListener('click', () => go('regiao/' + r.id));
    stage.appendChild(el);
    return { r, mem, cx, cy, rw, el, halo: el.querySelector('.halo'), label: el.querySelector('.clabel') };
  });

  const refs = REFS.map(r => {
    const el = document.createElement('div');
    el.className = 'ref' + (r.perto ? ' perto' : '');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<i></i><span>${r.nome}</span>`;
    stage.appendChild(el);
    const p = proj(r.lat, r.lon);
    return { r, el, wx: p.x, wy: p.y };
  });
  const estados = ESTADOS.map(e => {
    const el = document.createElement('div');
    el.className = 'estado';
    el.setAttribute('aria-hidden', 'true');
    el.textContent = e.nome;
    stage.appendChild(el);
    const p = proj(e.lat, e.lon);
    return { el, wx: p.x, wy: p.y };
  });

  // rota entre o Piauí e a Grande SP, com a distância real em linha reta
  const caninde = items.find(it => it.c.id === 'conceicao-do-caninde');
  const franco = items.find(it => it.c.id === 'franco-da-rocha');
  const sp = clusters[0];
  const routeEl = document.createElement('div');
  routeEl.className = 'route';
  if (caninde && franco) {
    const d = Math.round(km(caninde.c, franco.c) / 10) * 10;
    routeEl.innerHTML = `<b>≈ ${d.toLocaleString('pt-BR')} km</b><span>em linha reta até Franco da Rocha</span>`;
    stage.appendChild(routeEl);
  }

  /* ---------- estado ---------- */
  let view = 'overview', focus = null, regiao = null, sel = 0, phi = 0;
  let moons = [], stars = [];

  function focusGeom() {
    if (mobile) return { fx: W / 2, fy: H * 0.23 + 22, F: Math.min(140, W * 0.34), showStars: false };
    const avail = W - 464 - 24;
    const showStars = W >= 1180 && H >= 620;
    return { fx: showStars ? avail * 0.34 + 20 : avail / 2 + 12, fy: H * 0.56,
             F: Math.min(230, avail * 0.3, H * 0.3), showStars };
  }
  let G = focusGeom();

  function overviewCam() {
    const pts = items.map(it => ({ x: it.wx, y: it.wy }));
    const area = mobile ? { x: 0, y: 240, w: W, h: H - 400 } : { x: W * 0.22, y: 90, w: W * 0.56, h: H - 240 };
    return fit(pts, mobile ? 0.3 : 0.24, area);
  }
  function regionCam(id) {
    const pts = items.filter(it => it.c.regiao === id).map(it => ({ x: it.wx, y: it.wy }));
    const area = mobile ? { x: 0, y: 120, w: W, h: H - 240 } : { x: 0, y: 90, w: W, h: H - 190 };
    return fit(pts, mobile ? 0.16 : 0.45, area);
  }
  function cityCam(it) {
    const z = G.F / it.ws;
    return { z, x: it.wx - (G.fx - W / 2) / z, y: it.wy - (G.fy - H / 2) / z };
  }
  function viewCam() {
    if (view === 'city') return cityCam(items.find(it => it.c.id === focus));
    if (view === 'regiao') return regionCam(regiao);
    return overviewCam();
  }
  function aim(c, instant) {
    Object.assign(tgt, c);
    if (instant) Object.assign(cam, c);
  }

  /* ---------- navegação ---------- */
  function go(path) {
    const h = '#/' + (path || '');
    if (location.hash !== h) location.hash = h; else route();
  }
  function route() {
    const p = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    if (p.startsWith('regiao/') && REGIOES.some(r => r.id === p.slice(7))) return setView('regiao', p.slice(7));
    if (CIDADES.some(c => c.id === p)) return setView('city', p);
    setView('overview');
  }
  addEventListener('hashchange', route);
  $('#back').addEventListener('click', () => {
    if (view === 'city') {
      const c = CIDADES.find(x => x.id === focus);
      go(c.regiao ? 'regiao/' + c.regiao : '');
    } else go('');
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && view !== 'overview') $('#back').click(); });
  $('#zin').addEventListener('click', () => zoomAt(W / 2, H / 2, 1.8));
  $('#zout').addEventListener('click', () => zoomAt(W / 2, H / 2, 1 / 1.8));
  $('#zall').addEventListener('click', () => { if (view === 'overview') aim(overviewCam()); else go(''); });

  function setView(v, id) {
    const prevFocus = focus;
    if (v === 'city' && id === focus && view === 'city') return;
    view = v;
    focus = v === 'city' ? id : null;
    regiao = v === 'regiao' ? id : (v === 'city' ? CIDADES.find(c => c.id === id).regiao : null);
    body.classList.toggle('city', v === 'city');
    body.classList.toggle('regiao', v === 'regiao');
    body.classList.toggle('overview', v === 'overview');
    clearSystem();
    if (!intro) aim(viewCam());

    const r = REGIOES.find(x => x.id === regiao);
    $('#chips').innerHTML = v === 'regiao' ? items.filter(it => it.c.regiao === regiao)
      .map(it => `<a href="#/${it.c.id}" class="chip${it.c.alerta ? ' ' + it.c.alerta : ''}">${it.c.nome}</a>`).join('') : '';
    const crumbs = [`<a href="#/">Mapa</a>`];
    if (r) crumbs.push(v === 'regiao' ? `<b>${r.nome}</b>` : `<a href="#/regiao/${r.id}">${r.nome}</a>`);
    if (v === 'city') crumbs.push(`<b>${CIDADES.find(c => c.id === id).nome}</b>`);
    $('#crumb').innerHTML = crumbs.join('<span class="sep" aria-hidden="true">/</span>');

    if (v !== 'city') {
      panel.classList.remove('open');
      $('#back').textContent = 'Voltar ao mapa';
      document.title = v === 'regiao' ? `${r.nome}: Pega-pega Prefeituras` : 'Pega-pega Prefeituras: o mapa das prefeituras';
      const was = items.find(it => it.c.id === prevFocus);
      if (was) was.el.focus({ preventScroll: true });
      return;
    }
    const c = CIDADES.find(x => x.id === id);
    $('#back').textContent = c.regiao ? 'Voltar à região' : 'Voltar ao mapa';
    document.title = `${c.nome}: Pega-pega Prefeituras`;
    $('#cityName').textContent = c.nome;
    const n = c.relatorios.length;
    $('#cityMeta').textContent = `${estadoNome(c.uf)} / ${subtitulo(c)}${n ? ' publicado' + (n > 1 ? 's' : '') : ''}`;
    sel = 0;
    phi = -0.9;
    c.relatorios.forEach((rel, k) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'moon';
      el.setAttribute('aria-label', `Relatório: ${rel.titulo}`);
      el.innerHTML = `<span class="m"></span><span class="ml">${rel.lua}<small>${rel.cobertura.split(';')[0]}</small></span>`;
      el.addEventListener('click', () => select(k));
      stage.appendChild(el);
      moons.push({ el, x: 0, y: 0 });
    });
    select(0, true);
    panel.classList.add('open');
    panel.scrollTop = 0;
    setTimeout(() => { const h = inner.querySelector('h2'); if (h) h.focus({ preventScroll: true }); }, 500);
  }

  function clearSystem() {
    moons.forEach(m => m.el.remove());
    moons = [];
    clearStars();
  }
  function clearStars() {
    stars.forEach(s => { s.el.remove(); s.line.remove(); });
    stars = [];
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
    if (!G.showStars || view !== 'city') return;
    const c = CIDADES.find(x => x.id === focus);
    const r = c && c.relatorios[sel];
    if (!r || !r.estrelas) return;
    r.estrelas.slice(0, 3).forEach((s, k) => {
      const el = document.createElement('div');
      el.className = 'dstar';
      el.style.animationDelay = (0.6 + k * 0.18) + 's';
      el.innerHTML = `<i></i><span class="dl"><b>${s.t}</b><span>${s.d}</span></span>`;
      stage.appendChild(el);
      const line = document.createElementNS(NS, 'line');
      line.style.animationDelay = (0.5 + k * 0.18) + 's';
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

  /* ---------- arrastar e dar zoom ---------- */
  function zoomAt(px, py, f, instant) {
    intro = null;
    const wx = (px - W / 2) / tgt.z + tgt.x, wy = (py - H / 2) / tgt.z + tgt.y;
    const nz = clamp(tgt.z * f, zMin, Z_MAX);
    tgt.x = wx - (px - W / 2) / nz;
    tgt.y = wy - (py - H / 2) / nz;
    tgt.z = nz;
    if (instant) Object.assign(cam, tgt);
  }
  const ptrs = new Map();
  let pinch = 0;
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('button, a')) return;
    stage.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    body.classList.add('grabbing');
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
  });
  stage.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId);
    if (!p) return;
    intro = null;
    if (ptrs.size === 1) {
      Object.assign(tgt, cam);
      tgt.x -= (e.clientX - p.x) / cam.z;
      tgt.y -= (e.clientY - p.y) / cam.z;
      Object.assign(cam, tgt);
    }
    p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) { Object.assign(tgt, cam); zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinch, true); }
      pinch = d;
    }
  });
  const up = e => { ptrs.delete(e.pointerId); pinch = 0; if (!ptrs.size) body.classList.remove('grabbing'); };
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);
  addEventListener('wheel', e => {
    if (e.target.closest('.panel')) return;
    e.preventDefault();
    zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0016));
  }, { passive: false });

  /* ---------- céu ---------- */
  const cv = $('#sky'), g = cv.getContext('2d');
  let sky = [], shooters = [], nextShoot = 5, pX = 0, pY = 0, tX = 0, tY = 0;
  const prev = { x: 0, y: 0, z: 1 };
  function newStar(central) {
    const l = Math.random() < 0.62 ? 1 : Math.random() < 0.75 ? 2 : 3;
    const s = central ? 0.25 : 1;
    return {
      x: W / 2 + (Math.random() - 0.5) * W * s, y: H / 2 + (Math.random() - 0.5) * H * s, l,
      r: l === 1 ? 0.4 + Math.random() * 0.5 : l === 2 ? 0.8 + Math.random() * 0.6 : 1.3 + Math.random() * 0.8,
      ph: Math.random() * TAU, tw: 0.6 + Math.random() * 2.2,
      c: Math.random() < 0.14 ? '#ffd9b0' : Math.random() < 0.3 ? '#c9d8ff' : '#ffffff'
    };
  }
  function initSky() {
    const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * d; cv.height = H * d;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    g.setTransform(d, 0, 0, d, 0, 0);
    sky = Array.from({ length: Math.round(W * H / 2300) }, () => newStar(false));
  }
  addEventListener('pointermove', e => { tX = e.clientX / W - 0.5; tY = e.clientY / H - 0.5; }, { passive: true });

  const fmtDeg = (v, pos, neg, step) => `${Math.abs(v).toFixed(step < 0.1 ? 2 : step < 1 ? 1 : 0).replace('.', ',')}° ${v < 0 ? neg : pos}`;
  function drawGrid() {
    const steps = [0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10];
    const step = steps.find(s => s * cam.z >= 120) || 10;
    const latTop = -((0 - H / 2) / cam.z + cam.y), latBot = -((H - H / 2) / cam.z + cam.y);
    const lonL = ((0 - W / 2) / cam.z + cam.x) / K, lonR = ((W - W / 2) / cam.z + cam.x) / K;
    g.globalAlpha = 1;
    g.lineWidth = 1;
    g.strokeStyle = 'rgba(160,175,255,.07)';
    g.fillStyle = 'rgba(170,180,230,.38)';
    g.font = '11px "Instrument Sans", sans-serif';
    g.beginPath();
    for (let lat = Math.ceil(latBot / step) * step; lat <= latTop; lat += step) {
      const y = sy(-lat);
      g.moveTo(0, y); g.lineTo(W, y);
    }
    for (let lon = Math.ceil(lonL / step) * step; lon <= lonR; lon += step) {
      const x = sx(lon * K);
      g.moveTo(x, 0); g.lineTo(x, H);
    }
    g.stroke();
    if (!mobile || view === 'overview') {
      for (let lat = Math.ceil(latBot / step) * step; lat <= latTop; lat += step) {
        const y = sy(-lat);
        if (y > 80 && y < H - 20 && view !== 'city') g.fillText(fmtDeg(lat, 'N', 'S', step), 10, y - 5);
      }
      for (let lon = Math.ceil(lonL / step) * step; lon <= lonR; lon += step) {
        const x = sx(lon * K);
        if (x > 60 && x < W - 60) g.fillText(fmtDeg(lon, 'L', 'O', step), x + 5, H - 10);
      }
    }
  }

  function drawRoute(t, dt) {
    if (!caninde || !sp) return;
    if (!intro || (intro && (t - intro.t0) / intro.dur > 0.7)) routeT = Math.min(1, routeT + dt / 1.4);
    const a = { x: sx(caninde.wx), y: sy(caninde.wy) }, b = { x: sx(sp.cx), y: sy(sp.cy) };
    const e = ease(routeT);
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const vis = clamp((2600 - len) / 1200, 0, 1) * (len > 60 ? 1 : 0);
    if (vis > 0 && routeT > 0) {
      g.save();
      g.globalAlpha = 0.55 * vis;
      g.strokeStyle = '#9fb4ff';
      g.lineWidth = 1.4;
      g.setLineDash([2, 9]);
      g.lineDashOffset = -t * 18 * SP;
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e);
      g.stroke();
      // cometa viajando pela rota
      if (routeT >= 1) {
        const u = (t * 0.12 * SP) % 1;
        const cx = a.x + (b.x - a.x) * u, cy = a.y + (b.y - a.y) * u;
        const grd = g.createRadialGradient(cx, cy, 0, cx, cy, 10);
        grd.addColorStop(0, 'rgba(230,240,255,.95)');
        grd.addColorStop(1, 'rgba(160,190,255,0)');
        g.setLineDash([]);
        g.globalAlpha = vis;
        g.fillStyle = grd;
        g.beginPath(); g.arc(cx, cy, 10, 0, TAU); g.fill();
      }
      g.restore();
    }
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    routeEl.classList.toggle('l', mx > W * 0.55);
    routeEl.style.transform = `translate3d(${mx.toFixed(1)}px,${my.toFixed(1)}px,0)`;
    routeEl.style.opacity = (routeT >= 1 && view !== 'city' ? vis : 0).toFixed(2);
  }

  function drawSky(t, dt) {
    pX += (tX - pX) * Math.min(1, dt * 2);
    pY += (tY - pY) * Math.min(1, dt * 2);
    const dzr = Math.log(cam.z / prev.z);
    const dxs = (cam.x - prev.x) * cam.z, dys = (cam.y - prev.y) * cam.z;
    Object.assign(prev, cam);
    g.clearRect(0, 0, W, H);
    drawGrid();
    for (let i = 0; i < sky.length; i++) {
      const s = sky[i];
      const kz = dzr * 0.45 * s.l;
      s.x = W / 2 + (s.x - W / 2) * (1 + kz) - dxs * 0.03 * s.l - dt * s.l * 3.2 * SP;
      s.y = H / 2 + (s.y - H / 2) * (1 + kz) - dys * 0.03 * s.l;
      if (s.x < -10 || s.x > W + 10 || s.y < -10 || s.y > H + 10) {
        if (Math.abs(kz) > 0.004) { sky[i] = newStar(false); continue; }
        s.x = ((s.x % W) + W) % W; s.y = ((s.y % H) + H) % H;
      }
      const x = s.x - pX * s.l * 16, y = s.y - pY * s.l * 11;
      const a = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.tw + s.ph));
      g.globalAlpha = a * (s.l === 1 ? 0.55 : 1);
      const streak = clamp(kz * 7, -0.5, 0.5);
      if (Math.abs(streak) > 0.012) {
        g.strokeStyle = s.c;
        g.lineWidth = s.r * 1.3;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - (x - W / 2) * streak, y - (y - H / 2) * streak);
        g.stroke();
      } else {
        g.fillStyle = s.c;
        g.beginPath(); g.arc(x, y, s.r, 0, TAU); g.fill();
        if (s.l === 3) { g.globalAlpha = a * 0.1; g.beginPath(); g.arc(x, y, s.r * 4.5, 0, TAU); g.fill(); }
      }
    }
    if (!reduce && !intro) {
      nextShoot -= dt;
      if (nextShoot <= 0) {
        nextShoot = 3.5 + Math.random() * 6;
        const ang = Math.PI * (0.76 + Math.random() * 0.1), v = 650 + Math.random() * 450;
        shooters.push({ x: W * (0.25 + Math.random() * 0.75), y: Math.random() * H * 0.45,
                        vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, life: 0, max: 0.8 + Math.random() * 0.6 });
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
    drawRoute(t, dt);
  }

  /* ---------- laço de animação ---------- */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;

    // câmera
    if (intro) {
      const u = clamp((t - intro.t0) / intro.dur, 0, 1), e = ease(u);
      cam.z = Math.exp(Math.log(intro.from.z) + (Math.log(intro.to.z) - Math.log(intro.from.z)) * e);
      cam.x = intro.from.x + (intro.to.x - intro.from.x) * e;
      cam.y = intro.from.y + (intro.to.y - intro.from.y) * e;
      if (u >= 1) { intro = null; Object.assign(tgt, cam); body.classList.remove('intro'); }
    } else if (!ptrs.size) {
      const k = 1 - Math.exp(-dt * 3.2);
      cam.x += (tgt.x - cam.x) * k;
      cam.y += (tgt.y - cam.y) * k;
      cam.z = Math.exp(Math.log(cam.z) + (Math.log(tgt.z) - Math.log(cam.z)) * k);
    }
    const ov = overviewCam().z;
    zMin = ov * 0.35;
    body.classList.toggle('deep', cam.z > ov * 2.2);

    // planetas
    const city = view === 'city';
    for (const it of items) {
      const me = it.c.id === focus;
      const wob = me ? 0 : it.ws * 0.18;
      const wx = it.wx + Math.cos(t * 0.25 * SP + it.ph) * wob;
      const wy = it.wy + Math.sin(t * 0.25 * SP + it.ph) * wob * 0.6;
      let size = it.ws * cam.z;
      if (city && !me) size = Math.min(size * 0.38, 90);
      size = Math.max(size, it.c.regiao ? 3 : 26);
      it.sx = sx(wx); it.sy = sy(wy) + (me ? Math.sin(t * 0.7) * 5 : 0); it.size = size;
      const off = it.sx < -size || it.sx > W + size || it.sy < -size || it.sy > H + size;
      it.el.style.visibility = off ? 'hidden' : 'visible';
      if (off) continue;
      it.el.style.transform = `translate3d(${it.sx.toFixed(1)}px,${it.sy.toFixed(1)}px,0)`;
      it.globe.style.transform = `translate(-50%,-50%) scale(${(size / 120).toFixed(4)})`;
      it.el.style.opacity = city && !me ? 0.5 : 1;
      it.el.style.zIndex = me ? 500 : 20;
      const clickable = size >= 16;
      if (clickable !== it.clickable) { it.clickable = clickable; it.el.classList.toggle('tiny', !clickable); it.el.tabIndex = clickable ? 0 : -1; }
      const showLabel = size >= (mobile ? 14 : 22) && !city;
      it.label.style.opacity = showLabel ? 1 : 0;
      let side = (view === 'regiao' && it.c.rotulo) || (it.sx > W / 2 + 8 ? 'l' : 'r');
      if (showLabel) {
        const lw = it.label.offsetWidth, gp = size / 2 + 14;
        if (side === 'r' && it.sx + gp + lw > W - 6) side = 'l';
        else if (side === 'l' && it.sx - gp - lw < 6) side = 'r';
      }
      if (side !== it.side) { it.side = side; it.label.classList.toggle('l', side === 'l'); it.label.classList.toggle('r', side === 'r'); }
      const gap = size / 2 + 14;
      it.label.style.transform = side === 'r' ? `translate(${gap.toFixed(1)}px,-50%)` : `translate(calc(-100% - ${gap.toFixed(1)}px),-50%)`;
    }

    // aglomerado da Grande SP visto de longe
    for (const cl of clusters) {
      const r = cl.rw * cam.z;
      const d = Math.max(54, r * 2);
      const o = city ? 0 : clamp((260 - r * 2) / 150, 0, 1);
      cl.el.style.transform = `translate3d(${sx(cl.cx).toFixed(1)}px,${sy(cl.cy).toFixed(1)}px,0)`;
      cl.halo.style.width = cl.halo.style.height = d.toFixed(1) + 'px';
      cl.label.style.transform = `translate(-50%,${(d / 2 + 14).toFixed(1)}px)`;
      cl.el.style.opacity = o.toFixed(2);
      cl.el.style.pointerEvents = o > 0.3 ? 'auto' : 'none';
      cl.el.tabIndex = o > 0.3 ? 0 : -1;
    }

    // referências do mapa e estados
    for (const rf of refs) {
      const ry = sy(rf.wy);
      const o = city || ry < 84 ? 0 : rf.r.perto ? clamp((cam.z - 250) / 300, 0, 1) : clamp((400 - cam.z) / 250, 0, 1);
      rf.el.style.opacity = (o * 0.85).toFixed(2);
      if (o > 0) rf.el.style.transform = `translate3d(${sx(rf.wx).toFixed(1)}px,${sy(rf.wy).toFixed(1)}px,0)`;
    }
    for (const es of estados) {
      const o = city ? 0 : clamp((300 - cam.z) / 200, 0, 1);
      es.el.style.opacity = o.toFixed(2);
      if (o > 0) es.el.style.transform = `translate3d(${sx(es.wx).toFixed(1)}px,${sy(es.wy).toFixed(1)}px,0) translate(-50%,-50%)`;
    }

    // luas e estrelas de dados
    if (city && moons.length) {
      const f = items.find(i => i.c.id === focus);
      phi += dt * (TAU / 38) * SP;
      moons.forEach((m, j) => {
        const a = phi + j * TAU / moons.length;
        m.x = f.sx + Math.cos(a) * f.size * 0.98;
        m.y = f.sy + Math.sin(a) * f.size * 0.36;
        m.el.style.transform = `translate3d(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px,0)`;
        m.el.style.zIndex = Math.sin(a) > 0 ? 600 : 400;
        m.el.style.setProperty('--ms', (0.78 + 0.34 * (Math.sin(a) + 1) / 2).toFixed(3));
      });
      const m = moons[sel];
      for (const s of stars) {
        const x = f.sx + f.size + 60 + (s.k === 1 ? 60 : 0);
        const y = f.sy - f.size * 0.62 + s.k * f.size * 0.62 + Math.sin(t * 0.9 + s.k * 2) * 7;
        s.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        s.line.setAttribute('x1', m.x.toFixed(1)); s.line.setAttribute('y1', m.y.toFixed(1));
        s.line.setAttribute('x2', x.toFixed(1)); s.line.setAttribute('y2', y.toFixed(1));
      }
    }

    drawSky(t, dt);
    requestAnimationFrame(frame);
  }

  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const wasStars = G.showStars;
      W = innerWidth; H = innerHeight; mobile = W < 760; G = focusGeom();
      initSky();
      if (!intro) aim(viewCam(), true);
      if (view === 'city' && wasStars !== G.showStars) buildStars();
    }, 120);
  });

  /* ---------- abertura: vem do espaço profundo até o mapa ---------- */
  initSky();
  route();
  const to = viewCam();
  const from = { z: to.z * (view === 'overview' ? 0.03 : 0.004), x: to.x - 0.4, y: to.y + 0.8 };
  if (view !== 'overview') { const ov = overviewCam(); from.x = ov.x; from.y = ov.y; }
  Object.assign(cam, from);
  Object.assign(prev, from);
  intro = { t0: performance.now() / 1000, dur: reduce ? 0.9 : (view === 'overview' ? 3.4 : 4.2), from, to };
  body.classList.add('intro');
  requestAnimationFrame(frame);
})();
