// Eleições para vereador: mapa por escola, dossiê, comparador, concentração e exportação.
// Dados: window.ELEICOES (site/eleicoes/franco-da-rocha.js), gerado dos arquivos oficiais do TSE.
(function () {
  const E = window.ELEICOES;
  const GEO = window.GEO || { municipios: {}, vizinhos: [] };
  const $ = s => document.querySelector(s);
  const vista = $('#vista');
  const dica = $('#dica');
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = n => Number(n).toLocaleString('pt-BR');
  const pct = (n, d = 1) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%';
  const ANOS = E.anos;
  const ULTIMO = ANOS[ANOS.length - 1];
  const CORES = ['#ffd400', '#f4f4f2', '#ff7a45', '#5cc8c8'];

  $('#fonte').textContent = E.fonte;
  $('#coleta').textContent = E.coletado;
  $('#pasta').href = E.pasta;

  // ---------- Índices ----------
  const C = E.C.map((c, i) => ({ i, ano: c[0], p: c[1], urna: c[2], numero: c[3], partido: c[4], votos: c[5], ranking: c[6], situacao: c[7] === '#NULO#' ? '' : c[7] }));
  const L = E.L.map((l, i) => ({ i, ano: l[0], nome: l[1], end: l[2], bairro: l[3], lat: l[4], lon: l[5], secoes: l[6], zona: l[7], nr: l[8], validos: E.validosLocal[i] || 0 }));
  const eleito = c => /^ELEITO/.test(c.situacao);
  const porLocal = L.map(() => []), porCand = C.map(() => []);
  for (const [ci, li, v] of E.V) { porLocal[li].push([ci, v]); porCand[ci].push([li, v]); }
  porLocal.forEach(a => a.sort((x, y) => y[1] - x[1]));
  porCand.forEach(a => a.sort((x, y) => y[1] - x[1]));
  const pessoas = E.P.map((nome, p) => ({ p, nome, cands: [] }));
  for (const c of C) pessoas[c.p].cands.push(c);
  pessoas.forEach(x => x.cands.sort((a, b) => a.ano - b.ano));
  const urnaDe = x => x.cands[x.cands.length - 1].urna;
  const iniciais = s => s.replace(/^(DR|DRA|PROF|PROFª|PASTOR|IRMÃO|IRMÃ)\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('');
  const localChave = l => `${l.zona}-${l.nr}`;
  const dist = (a, b) => (a.lat == null || b.lat == null) ? Infinity : Math.hypot((a.lat - b.lat) * 110.57, (a.lon - b.lon) * 102) * 1000;
  // O mesmo lugar em outro ano: mesmo número de local ou coordenada a menos de 120 m
  function equivalente(l, ano) {
    if (l.ano === ano) return l;
    const cand = L.filter(x => x.ano === ano);
    const mesmo = cand.find(x => localChave(x) === localChave(l) && (x.nome === l.nome || dist(x, l) < 150));
    if (mesmo) return mesmo;
    let melhor = null, dm = 120;
    for (const x of cand) { const d = dist(x, l); if (d < dm) { dm = d; melhor = x; } }
    return melhor;
  }
  const H = c => { const h = E.H[c.i]; return h && { hhi: h[0], top1: h[1], top3: h[2], top5: h[3], locais: h[4], perfil: h[5] }; };

  // ---------- Projeção e mapa SVG ----------
  const LON0 = -46.73, LAT0 = -23.32, KX = 111.32 * Math.cos(LAT0 * Math.PI / 180), KY = 110.57;
  const px = (lon, lat) => [(lon - LON0) * KX, -(lat - LAT0) * KY];
  const caminho = polys => polys.map(p => p.map(anel => 'M' + anel.map(([lo, la]) => px(lo, la).map(v => v.toFixed(3)).join(',')).join('L') + 'Z').join('')).join('');
  const FRANCO = GEO.municipios[E.ibge] || [];
  let caixaF = [Infinity, -Infinity, Infinity, -Infinity];
  for (const p of FRANCO) for (const [lo, la] of p[0]) { const [x, y] = px(lo, la); caixaF = [Math.min(caixaF[0], x), Math.max(caixaF[1], x), Math.min(caixaF[2], y), Math.max(caixaF[3], y)]; }
  const perto = polys => polys.some(p => p[0].some(([lo, la]) => { const [x, y] = px(lo, la); return x > caixaF[0] - 25 && x < caixaF[1] + 25 && y > caixaF[2] - 25 && y < caixaF[3] + 25; }));
  const vizinhos = [...GEO.vizinhos, ...Object.entries(GEO.municipios).filter(([k]) => k !== E.ibge).map(([, v]) => v)].filter(perto);
  const NOMES_VIZ = { '3516309': 'Francisco Morato', '3509007': 'Caieiras', '3509205': 'Cajamar', '3528502': 'Mairiporã' };
  const rotVizinhos = Object.entries(NOMES_VIZ).filter(([k]) => GEO.municipios[k]).map(([k, nome]) => {
    let sx = 0, sy = 0, n = 0;
    for (const p of GEO.municipios[k]) for (const [lo, la] of p[0]) { const [x, y] = px(lo, la); sx += x; sy += y; n++; }
    return { nome, x: sx / n, y: sy / n };
  });

  // mapa({ alvo, pesos: [[local, valor]], sel, aoClicar, legenda, rotulos })
  function mapa(alvo, o) {
    // Enquadra os locais de votação (com folga); o município inteiro fica a um "−" de distância
    const pts = o.pesos.filter(([l]) => l.lat != null).map(([l]) => px(l.lon, l.lat));
    const cx = pts.length ? [Math.min(...pts.map(p => p[0])), Math.max(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[1]))] : caixaF;
    const pad = 1.4;
    let vb = { x: cx[0] - pad, y: cx[2] - pad, w: cx[1] - cx[0] + pad * 2, h: cx[3] - cx[2] + pad * 2 };
    const max = Math.max(1, ...o.pesos.map(p => p[1]));
    const escala = Math.max(vb.w, vb.h) * 0.045 / Math.sqrt(max); // o maior círculo tem ~4,5% da largura
    const itens = o.pesos.filter(([l]) => l.lat != null).sort((a, b) => b[1] - a[1]);
    const semCoord = o.pesos.filter(([l]) => l.lat == null);
    const rotulos = new Set(o.rotulos || []);
    alvo.innerHTML = `<div class="mapa ${o.classe || ''}">
      <svg viewBox="${vb.x} ${vb.y} ${vb.w} ${vb.h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(o.titulo || 'Mapa dos locais de votação')}">
        <defs><pattern id="pp-pontos" width=".5" height=".5" patternUnits="userSpaceOnUse"><circle cx=".25" cy=".25" r=".035" class="grade-pontos"/></pattern></defs>
        <rect x="-200" y="-200" width="400" height="400" fill="url(#pp-pontos)"/>
        ${vizinhos.map(v => `<path class="vizinho" d="${caminho(v)}"/>`).join('')}
        <path class="municipio" d="${caminho(FRANCO)}"/>
        ${rotVizinhos.map(r => `<text class="rot-ref" x="${r.x.toFixed(2)}" y="${r.y.toFixed(2)}" text-anchor="middle" class-ajuste="ref">${esc(r.nome)}</text>`).join('')}
        ${itens.map(([l, v], k) => {
          const [x, y] = px(l.lon, l.lat), r = Math.max(.07, Math.sqrt(v) * escala);
          return `<circle class="escola${o.sel === l.i ? ' sel' : ''}${v === 0 ? ' apagada' : ''}" data-l="${l.i}" cx="${x.toFixed(3)}" cy="${y.toFixed(3)}" r="${r.toFixed(3)}" style="--d:${(.6 + k * .025).toFixed(3)}s"><title>${esc(l.nome)}</title></circle>`;
        }).join('')}
        ${itens.filter(([l]) => o.sel === l.i).map(([l, v]) => { const [x, y] = px(l.lon, l.lat), r = Math.max(.07, Math.sqrt(v) * escala); return `<circle class="pulso" cx="${x}" cy="${y}" r="${r}"/>`; }).join('')}
        ${itens.filter(([l]) => o.sel === l.i || rotulos.has(l.i)).map(([l, v]) => { const [x, y] = px(l.lon, l.lat), r = Math.max(.07, Math.sqrt(v) * escala); return `<text class="rot" x="${(x + r + .12).toFixed(3)}" y="${(y + .14).toFixed(3)}" class-ajuste="rot">${esc(l.nome)}</text>`; }).join('')}
      </svg>
      <div class="mapa-ctl"><button data-z="1.6" aria-label="Aproximar">+</button><button data-z=".625" aria-label="Afastar">−</button><button data-z="0" aria-label="Ver o município inteiro">⤢</button></div>
      <div class="mapa-leg">${o.legenda || '<i></i>Tamanho do círculo: votos nominais no local.'}${semCoord.length ? `<br>${semCoord.length} local sem coordenada na fonte do TSE: ${semCoord.map(([l]) => esc(l.nome)).join(', ')}.` : ''}</div>
    </div>`;
    const caixa = alvo.querySelector('.mapa'), svg = caixa.querySelector('svg');
    const base = { ...vb };
    const textos = [...svg.querySelectorAll('[class-ajuste]')];
    const aplicar = () => {
      svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
      const r = svg.getBoundingClientRect(), u = Math.max(vb.w / (r.width || 600), vb.h / (r.height || 500)); // unidades por pixel
      for (const t of textos) { t.setAttribute('font-size', (t.getAttribute('class-ajuste') === 'rot' ? 13 : 12) * u); t.setAttribute('stroke-width', 3 * u); }
    };
    aplicar();
    const ponto = (cx, cy) => {
      const r = svg.getBoundingClientRect(), s = Math.max(vb.w / r.width, vb.h / r.height);
      const ox = (r.width * s - vb.w) / 2, oy = (r.height * s - vb.h) / 2;
      return [vb.x - ox + (cx - r.left) * s, vb.y - oy + (cy - r.top) * s, s];
    };
    function zoom(f, cx, cy) {
      const r = svg.getBoundingClientRect();
      const [mx, my] = ponto(cx ?? r.left + r.width / 2, cy ?? r.top + r.height / 2);
      const w = Math.min(base.w * 5, Math.max(base.w / 10, vb.w / f)), k = w / vb.w;
      vb = { x: mx - (mx - vb.x) * k, y: my - (my - vb.y) * k, w, h: vb.h * k };
      aplicar();
    }
    caixa.querySelector('.mapa-ctl').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (+b.dataset.z === 0) { vb = { ...base }; aplicar(); } else zoom(+b.dataset.z);
    });
    svg.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.25 : .8, e.clientX, e.clientY); }, { passive: false });
    const toques = new Map();
    let arrastou = 0, distPinca = 0;
    svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); toques.set(e.pointerId, [e.clientX, e.clientY]); arrastou = 0; if (toques.size === 2) { const [a, b] = [...toques.values()]; distPinca = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    svg.addEventListener('pointermove', e => {
      if (!toques.has(e.pointerId)) { mostrarDicaMapa(e); return; }
      const ant = toques.get(e.pointerId);
      toques.set(e.pointerId, [e.clientX, e.clientY]);
      if (toques.size === 2) {
        const [a, b] = [...toques.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (distPinca) zoom(d / distPinca, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        distPinca = d; arrastou = 99; return;
      }
      const s = ponto(0, 0)[2];
      vb.x -= (e.clientX - ant[0]) * s; vb.y -= (e.clientY - ant[1]) * s;
      arrastou += Math.abs(e.clientX - ant[0]) + Math.abs(e.clientY - ant[1]);
      aplicar(); dica.hidden = true;
    });
    const solta = e => {
      const clique = toques.size === 1 && arrastou < 6;
      toques.delete(e.pointerId); distPinca = 0;
      if (clique && o.aoClicar) { const c = document.elementFromPoint(e.clientX, e.clientY)?.closest('.escola'); if (c) o.aoClicar(L[+c.dataset.l]); }
    };
    svg.addEventListener('pointerup', solta);
    svg.addEventListener('pointercancel', e => { toques.delete(e.pointerId); });
    svg.addEventListener('pointerleave', () => { dica.hidden = true; });
    const pesoDe = new Map(o.pesos.map(([l, v]) => [l.i, v]));
    function mostrarDicaMapa(e) {
      const c = e.target.closest?.('.escola');
      if (!c || e.pointerType !== 'mouse') { dica.hidden = true; return; }
      const l = L[+c.dataset.l];
      dica.innerHTML = `<b>${esc(l.nome)}</b>${o.dica ? o.dica(l, pesoDe.get(l.i)) : `${fmt(pesoDe.get(l.i))} votos nominais`}<br><small>${esc(l.bairro || l.end)}</small>`;
      dica.hidden = false;
      dica.style.transform = `translate(${Math.min(e.clientX + 14, innerWidth - dica.offsetWidth - 8)}px, ${Math.max(e.clientY - dica.offsetHeight - 12, 50)}px)`;
    }
  }

  // ---------- Peças ----------
  const anosHTML = (sel, extra = '') => `<div class="anos" role="group" aria-label="Ano da eleição"${extra}>${ANOS.map(a => `<button data-ano="${a}" aria-pressed="${a === sel}">${a}</button>`).join('')}</div>`;
  const situacaoHTML = c => c.situacao ? `<span class="chip${eleito(c) ? ' eleito' : ''}">${esc(c.situacao.toLowerCase().replace(/^./, s => s.toUpperCase()))}</span>` : '';
  const linkCand = c => `<a href="#/candidato/${c.p}">${esc(c.urna)}</a>`;
  function tabela(cols, linhas, o = {}) {
    return `<div class="tabela-wrap"><table><thead><tr>${cols.map((c, k) => `<th class="${c.n ? 'n' : ''}"${o.ordenar ? ` data-ord="${k}"` : ''}>${esc(c.t)}</th>`).join('')}</tr></thead>
      <tbody>${linhas.join('') || `<tr><td colspan="${cols.length}" class="vazio">Nada encontrado com esses filtros.</td></tr>`}</tbody></table></div>`;
  }
  function baixar(blob, nome) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function csvDe(linhas) {
    const cel = v => typeof v === 'number' ? String(v).replace('.', ',') : /[;"\n]/.test(String(v ?? '')) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? '');
    return new Blob(['\uFEFF' + linhas.map(l => l.map(cel).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  }
  const exportarHTML = id => `<div class="exportar" data-exp="${id}"><button class="botao" data-f="csv">Baixar CSV</button><button class="botao" data-f="xlsx">Baixar Excel</button><button class="botao" data-f="pdf">Imprimir ou salvar PDF</button></div>`;
  function ligarExportar(raizEl, obter, nome) {
    raizEl.querySelectorAll('.exportar').forEach(el => el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.f === 'pdf') { print(); return; }
      const abas = obter();
      if (b.dataset.f === 'csv') baixar(csvDe(abas[0].linhas), nome + '.csv');
      else baixar(window.gerarXLSX(abas), nome + '.xlsx');
    }));
  }

  // ---------- Vista: mapa por escola ----------
  let anoMapa = ULTIMO;
  function vistaMapa(sel) {
    if (sel) anoMapa = sel.ano;
    const locais = L.filter(l => l.ano === anoMapa);
    const r = E.resumo[anoMapa];
    vista.innerHTML = `<div class="barra-ferr">${anosHTML(anoMapa)}<span class="sub">${r.locais} locais de votação, ${fmt(r.votosNominais)} votos nominais para vereador em ${anoMapa}.</span></div>
      <div class="mapa-grade"><div class="mapa-caixa" id="mapaEscolas"></div><div class="painel-escola" id="painelEscola"></div></div>`;
    mapa($('#mapaEscolas'), {
      pesos: locais.map(l => [l, l.validos]), sel: sel?.i, rotulos: locais.slice().sort((a, b) => b.validos - a.validos).slice(0, 3).map(l => l.i),
      aoClicar: l => { location.hash = '#/escola/' + l.i; }, titulo: `Locais de votação de Franco da Rocha em ${anoMapa}`
    });
    vista.querySelector('.anos').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      anoMapa = +b.dataset.ano;
      if (sel) { const eq = equivalente(sel, anoMapa); location.hash = eq ? '#/escola/' + eq.i : '#/'; } else vistaMapa();
    });
    const pn = $('#painelEscola');
    if (!sel) {
      const top = locais.slice().sort((a, b) => b.validos - a.validos);
      pn.innerHTML = `<h2>Escolha um local</h2><p class="sub" style="margin:8px 0 18px">Toque num círculo do mapa ou na lista para ver o ranking completo das candidaturas naquele local e comparar com as outras eleições.</p>
        ${tabela([{ t: 'Local de votação' }, { t: 'Bairro' }, { t: 'Seções', n: 1 }, { t: 'Votos nominais', n: 1 }],
          top.map(l => `<tr class="clica" data-l="${l.i}"><td>${esc(l.nome)}</td><td>${esc(l.bairro)}</td><td class="n">${l.secoes}</td><td class="n">${fmt(l.validos)}</td></tr>`))}`;
      pn.querySelectorAll('tr[data-l]').forEach(tr => tr.addEventListener('click', () => { location.hash = '#/escola/' + tr.dataset.l; }));
      return;
    }
    const ranking = porLocal[sel.i];
    const total = sel.validos || ranking.reduce((s, [, v]) => s + v, 0);
    const lider = ranking[0] && C[ranking[0][0]];
    pn.innerHTML = `<a class="sub" href="#/" style="text-decoration:none">← Todos os locais</a>
      <h2 style="margin-top:8px">${esc(sel.nome)}</h2>
      <div class="meta-linha"><span>${esc(sel.end)}${sel.bairro ? ', ' + esc(sel.bairro) : ''}</span><span>Zona <b>${sel.zona}</b>, local <b>${sel.nr}</b></span><span><b>${sel.secoes}</b> seções</span></div>
      <div class="blocos"><div class="bloco"><b class="num">${fmt(total)}</b><span>votos nominais para vereador</span></div>
        <div class="bloco"><b class="num">${ranking.length}</b><span>candidaturas com voto aqui</span></div>
        <div class="bloco"><b>${lider ? esc(lider.urna) : '—'}</b><span>mais votada no local${lider ? ', ' + pct(ranking[0][1] / total * 100) : ''}</span></div></div>
      <h3>O mesmo local nas três eleições</h3>
      <div class="comparacao">${ANOS.map(a => {
        const eq = equivalente(sel, a);
        if (!eq) return `<div><div class="ano">${a}</div><p class="sem">Local não encontrado nesta eleição.</p></div>`;
        const rk = porLocal[eq.i].slice(0, 5);
        return `<div${eq.i === sel.i ? ' style="border-color:var(--amarelo)"' : ''}><div class="ano">${a}</div><div class="tot">${fmt(eq.validos)} votos nominais</div>
          <ol>${rk.map(([ci, v]) => `<li><a href="#/candidato/${C[ci].p}">${esc(C[ci].urna)}</a> <span class="sub">${esc(C[ci].partido)}, ${fmt(v)}</span></li>`).join('')}</ol></div>`;
      }).join('')}</div>
      <h3>Ranking completo em ${sel.ano}</h3>
      ${tabela([{ t: '#' , n: 1 }, { t: 'Candidatura' }, { t: 'Partido' }, { t: 'Votos', n: 1 }, { t: '% no local', n: 1 }, { t: 'Situação' }],
        ranking.map(([ci, v], k) => { const c = C[ci]; return `<tr><td class="n">${k + 1}</td><td>${linkCand(c)}</td><td>${esc(c.partido)}</td><td class="n">${fmt(v)}</td><td class="n"><span class="barrinha" style="width:${Math.round(v / ranking[0][1] * 60)}px"></span>${pct(v / total * 100)}</td><td>${situacaoHTML(c)}</td></tr>`; }))}
      <div style="margin-top:14px">${exportarHTML('escola')}</div>`;
    ligarExportar(pn, () => [{ nome: 'Ranking ' + sel.ano, linhas: [['Ano', 'Local', 'Posição', 'Candidatura', 'Número', 'Partido', 'Votos', '% no local', 'Situação'], ...ranking.map(([ci, v], k) => { const c = C[ci]; return [sel.ano, sel.nome, k + 1, c.urna, c.numero, c.partido, v, +(v / total * 100).toFixed(2), c.situacao]; })] }], `ranking-${sel.ano}-${sel.nome.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`);
  }

  // ---------- Vista: lista de candidatos ----------
  const filtrosCand = { q: '', ano: '', partido: '', sit: '' };
  function vistaCandidatos() {
    const partidos = [...new Set(C.map(c => c.partido))].sort();
    vista.innerHTML = `<div class="barra-ferr">
        <label class="campo">Buscar candidatura<input id="fq" type="search" placeholder="Nome de urna ou nome completo" value="${esc(filtrosCand.q)}"></label>
        <label class="campo">Ano<select id="fa"><option value="">Todos</option>${ANOS.map(a => `<option ${+filtrosCand.ano === a ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
        <label class="campo">Partido<select id="fp"><option value="">Todos</option>${partidos.map(p => `<option ${filtrosCand.partido === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></label>
        <label class="campo">Situação<select id="fs"><option value="">Todas</option><option value="eleito" ${filtrosCand.sit === 'eleito' ? 'selected' : ''}>Eleitos</option><option value="nao" ${filtrosCand.sit === 'nao' ? 'selected' : ''}>Não eleitos</option></select></label>
      </div><p class="sub" id="contagem" style="margin-bottom:10px"></p><div id="listaCand"></div>`;
    const desenhar = () => {
      const q = filtrosCand.q.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
      const lista = C.filter(c => (!filtrosCand.ano || c.ano === +filtrosCand.ano) && (!filtrosCand.partido || c.partido === filtrosCand.partido)
        && (!filtrosCand.sit || (filtrosCand.sit === 'eleito') === eleito(c))
        && (!q || (c.urna + ' ' + E.P[c.p]).normalize('NFD').replace(/\p{M}/gu, '').toUpperCase().includes(q))).sort((a, b) => b.votos - a.votos);
      $('#contagem').textContent = `${lista.length} candidaturas${lista.length > 300 ? ', mostrando as 300 mais votadas' : ''}.`;
      $('#listaCand').innerHTML = tabela([{ t: 'Candidatura' }, { t: 'Nome completo' }, { t: 'Ano' }, { t: 'Número' }, { t: 'Partido' }, { t: 'Votos', n: 1 }, { t: 'Posição', n: 1 }, { t: 'Situação' }],
        lista.slice(0, 300).map(c => `<tr class="clica" data-p="${c.p}"><td>${linkCand(c)}</td><td>${esc(E.P[c.p])}</td><td>${c.ano}</td><td>${c.numero}</td><td>${esc(c.partido)}</td><td class="n">${fmt(c.votos)}</td><td class="n">${c.ranking || ''}</td><td>${situacaoHTML(c)}</td></tr>`));
      $('#listaCand').querySelectorAll('tr[data-p]').forEach(tr => tr.addEventListener('click', e => { if (!e.target.closest('a')) location.hash = '#/candidato/' + tr.dataset.p; }));
    };
    $('#fq').addEventListener('input', e => { filtrosCand.q = e.target.value; desenhar(); });
    for (const [id, k] of [['#fa', 'ano'], ['#fp', 'partido'], ['#fs', 'sit']]) $(id).addEventListener('change', e => { filtrosCand[k] = e.target.value; desenhar(); });
    desenhar();
  }

  // ---------- Vista: dossiê ----------
  function vistaDossie(p, anoSel) {
    const x = pessoas[p];
    if (!x) { vista.innerHTML = '<p class="vazio">Candidatura não encontrada.</p>'; return; }
    const cs = x.cands;
    const ult = cs[cs.length - 1];
    const ano = anoSel && cs.some(c => c.ano === anoSel) ? anoSel : ult.ano;
    const cAno = cs.find(c => c.ano === ano);
    const maxV = Math.max(...cs.map(c => c.votos), 1);
    const partidosSeq = cs.map(c => c.partido).filter((v, k, a) => k === 0 || v !== a[k - 1]);
    const urnas = [...new Set(cs.map(c => c.urna))];
    const h = H(cAno);
    vista.innerHTML = `<div class="dossie-topo"><div class="avatar" aria-hidden="true">${esc(iniciais(urnaDe(x)))}</div>
        <div><h2>${esc(urnaDe(x))}</h2><p class="nome-completo">${esc(x.nome)}${urnas.length > 1 ? `. Também concorreu como ${urnas.filter(u => u !== urnaDe(x)).map(esc).join(', ')}` : ''}</p>
        <div class="linha-chips">${partidosSeq.map((s, k) => `${k ? '<span class="seta">→</span>' : ''}<span class="chip" title="${esc(E.partidos[s] || s)}">${esc(s)}</span>`).join('')}
          <span class="sub" style="margin-left:6px">${cs.length} ${cs.length > 1 ? 'eleições disputadas' : 'eleição disputada'}</span></div>
        <p class="foto-nota">A foto oficial e a prestação de contas de cada candidatura estão no <a href="https://divulgacandcontas.tse.jus.br/divulga/#/home" target="_blank" rel="noopener">DivulgaCandContas do TSE</a>.</p></div></div>
      <div class="dossie-grade">
        <section class="cartao"><h3>Votação histórica</h3><div class="historico">${ANOS.map((a, k) => {
          const c = cs.find(z => z.ano === a);
          return `<div class="linha"><span class="ano">${a}</span><div class="trilho">${c ? `<i class="${eleito(c) ? '' : 'nao'}" style="width:${Math.max(1, c.votos / maxV * 100)}%;--d:${.2 + k * .15}s"></i>` : ''}</div>
            <span class="valor">${c ? fmt(c.votos) + `<small>${c.ranking ? c.ranking + 'º lugar' : ''}${eleito(c) ? ', eleito' : ''}</small>` : '<small>não concorreu</small>'}</span></div>`;
        }).join('')}</div>
        ${cs.length > 1 ? `<p class="nota">${cs.slice(1).map((c, k) => { const a = cs[k]; const d = a.votos ? (c.votos - a.votos) / a.votos * 100 : null; return `De ${a.ano} para ${c.ano}: ${d === null ? 'sem base de comparação' : (d >= 0 ? '+' : '') + pct(d, 0)}`; }).join('. ')}.</p>` : ''}</section>
        <section class="cartao"><h3>Trajetória eleitoral</h3><ul class="trajetoria">${cs.map(c => `<li class="${eleito(c) ? 'eleito' : ''}"><b>${c.ano}</b> ${situacaoHTML(c)}
          <p>${esc(c.urna)}, número ${c.numero}, ${esc(c.partido)}${E.partidos[c.partido] ? ` (${esc(E.partidos[c.partido].toLowerCase())})` : ''}. ${fmt(c.votos)} votos${c.ranking ? `, ${c.ranking}º mais votado de ${E.resumo[c.ano].candidaturas}` : ''}.</p></li>`).join('')}</ul></section>
        <section class="cartao" style="grid-column:1/-1"><div class="barra-ferr" style="margin-bottom:12px"><h3 style="margin:0">Força por local de votação</h3>${cs.length > 1 ? anosHTML(ano, ' id="anosDossie"') : `<span class="chip">${ano}</span>`}</div>
          <div class="mapa-grade"><div id="mapaCand"></div><div>
            <h3>Locais com mais votos em ${ano}</h3>
            ${tabela([{ t: 'Local' }, { t: 'Votos', n: 1 }, { t: '% do candidato', n: 1 }, { t: '% no local', n: 1 }],
              porCand[cAno.i].slice(0, 5).map(([li, v]) => { const tot = porCand[cAno.i].reduce((s, z) => s + z[1], 0); return `<tr class="clica" data-l="${li}"><td>${esc(L[li].nome)}</td><td class="n">${fmt(v)}</td><td class="n">${pct(v / tot * 100)}</td><td class="n">${pct(v / (L[li].validos || 1) * 100)}</td></tr>`; }))}
            ${h ? `<h3 style="margin-top:18px">Concentração em ${ano}</h3><div class="indice"><div><b>${pct(h.top1, 0)}</b><span>dos votos no local mais forte</span></div><div><b>${pct(h.top3, 0)}</b><span>nos 3 locais mais fortes</span></div><div><b>${h.locais}</b><span>locais com pelo menos 1 voto</span></div></div>
              <span class="perfil">Votação ${esc(h.perfil)}</span><p class="nota">HHI ${h.hhi.toLocaleString('pt-BR', { maximumFractionDigits: 3 })}. <a href="#/concentracao/${ano}">Como o índice funciona</a></p>` : ''}
          </div></div></section>
      </div>
      <div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap">${exportarHTML('dossie')}<a class="botao" href="#/comparar/candidato/${p}">Comparar com outra candidatura</a></div>`;
    const tot = porCand[cAno.i].reduce((s, z) => s + z[1], 0);
    const pesos = L.filter(l => l.ano === ano).map(l => [l, (porCand[cAno.i].find(z => z[0] === l.i) || [0, 0])[1]]);
    mapa($('#mapaCand'), {
      classe: 'mini-mapa', pesos, rotulos: porCand[cAno.i].slice(0, 3).map(z => z[0]),
      legenda: `<i></i>Votos de ${esc(cAno.urna)} em cada local, ${ano}.`,
      dica: (l, v) => `${fmt(v)} votos de ${esc(cAno.urna)} (${pct(v / (tot || 1) * 100)} do total dele)`,
      aoClicar: l => { location.hash = '#/escola/' + l.i; }, titulo: `Votos de ${cAno.urna} por local em ${ano}`
    });
    vista.querySelectorAll('tr[data-l]').forEach(tr => tr.addEventListener('click', () => { location.hash = '#/escola/' + tr.dataset.l; }));
    $('#anosDossie')?.addEventListener('click', e => { const b = e.target.closest('button'); if (b) location.hash = `#/candidato/${p}/${b.dataset.ano}`; });
    ligarExportar(vista, () => [
      { nome: 'Trajetória', linhas: [['Ano', 'Nome de urna', 'Nome completo', 'Número', 'Partido', 'Votos', 'Posição', 'Situação'], ...cs.map(c => [c.ano, c.urna, x.nome, c.numero, c.partido, c.votos, c.ranking, c.situacao])] },
      { nome: 'Votos por local', linhas: [['Ano', 'Local', 'Bairro', 'Votos', '% do candidato', '% no local'], ...cs.flatMap(c => { const t = porCand[c.i].reduce((s, z) => s + z[1], 0); return porCand[c.i].map(([li, v]) => [c.ano, L[li].nome, L[li].bairro, v, +(v / (t || 1) * 100).toFixed(2), +(v / (L[li].validos || 1) * 100).toFixed(2)]); })] }
    ], 'dossie-' + urnaDe(x).toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  }

  // ---------- Vista: comparador ----------
  function vistaComparar(tipo = 'candidato', ids = []) {
    const opcoes = {
      candidato: pessoas.map(x => ({ id: String(x.p), nome: urnaDe(x), extra: x.cands.map(c => c.ano).join(', '), busca: urnaDe(x) + ' ' + x.nome })),
      partido: [...new Set(C.map(c => c.partido))].sort().map(s => ({ id: s, nome: s, extra: E.partidos[s] || '', busca: s + ' ' + (E.partidos[s] || '') })),
      local: Object.values(L.reduce((m, l) => { const k = localChave(l); (m[k] ??= { id: k, nome: l.nome, extra: l.bairro, busca: l.nome + ' ' + l.bairro }); if (l.ano === ULTIMO) Object.assign(m[k], { nome: l.nome, extra: l.bairro }); return m; }, {})).sort((a, b) => a.nome.localeCompare(b.nome))
    }[tipo];
    const escolhidos = ids.map(id => opcoes.find(o => o.id === id)).filter(Boolean).slice(0, 4);
    const ir = novos => { location.hash = `#/comparar/${tipo}/${novos.map(o => encodeURIComponent(o.id)).join(',')}`; };
    // Valores por ano
    const series = escolhidos.map((o, k) => {
      const anos = ANOS.map(a => {
        if (tipo === 'candidato') { const c = pessoas[+o.id].cands.find(z => z.ano === a); return c ? { v: c.votos, info: `${c.partido}${eleito(c) ? ', eleito' : ''}` } : null; }
        if (tipo === 'partido') { const cs = C.filter(c => c.ano === a && c.partido === o.id); return cs.length ? { v: cs.reduce((s, c) => s + c.votos, 0), info: `${cs.length} candidaturas, ${cs.filter(eleito).length} eleitos` } : null; }
        const l = L.find(z => z.ano === a && localChave(z) === o.id); if (!l) return null;
        const lid = porLocal[l.i][0]; return { v: l.validos, info: lid ? `mais votado: ${C[lid[0]].urna}` : '' };
      });
      return { o, cor: CORES[k], anos };
    });
    vista.innerHTML = `<div class="barra-ferr"><div class="tipos" role="group" aria-label="O que comparar">${[['candidato', 'Candidatos'], ['partido', 'Partidos'], ['local', 'Locais de votação']].map(([t, n]) => `<button data-t="${t}" aria-pressed="${t === tipo}">${n}</button>`).join('')}</div></div>
      <div class="barra-ferr"><label class="campo busca">Adicionar à comparação (até 4)<input id="bq" type="search" autocomplete="off" placeholder="${tipo === 'candidato' ? 'Nome de urna ou nome completo' : tipo === 'partido' ? 'Sigla ou nome do partido' : 'Nome da escola ou bairro'}" ${escolhidos.length >= 4 ? 'disabled' : ''}><ul class="sugestoes" id="sug" hidden></ul></label></div>
      <div class="escolhidos">${series.map(s => `<span class="escolhido" style="--c:${s.cor}">${esc(s.o.nome)}<button data-tirar="${esc(s.o.id)}" aria-label="Tirar ${esc(s.o.nome)}">×</button></span>`).join('')}</div>
      <div id="resComp"></div>`;
    vista.querySelector('.tipos').addEventListener('click', e => { const b = e.target.closest('button'); if (b) location.hash = '#/comparar/' + b.dataset.t; });
    vista.querySelectorAll('[data-tirar]').forEach(b => b.addEventListener('click', () => ir(escolhidos.filter(o => o.id !== b.dataset.tirar))));
    const bq = $('#bq'), sug = $('#sug');
    const norm = s => s.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
    bq.addEventListener('input', () => {
      const q = norm(bq.value.trim());
      if (!q) { sug.hidden = true; return; }
      const r = opcoes.filter(o => !escolhidos.includes(o) && norm(o.busca).includes(q)).slice(0, 12);
      sug.innerHTML = r.map(o => `<li><button data-id="${esc(o.id)}">${esc(o.nome)}<small>${esc(o.extra)}</small></button></li>`).join('') || '<li><span class="vazio" style="display:block;padding:8px 10px">Nada encontrado.</span></li>';
      sug.hidden = false;
    });
    sug.addEventListener('click', e => { const b = e.target.closest('button'); if (b) ir([...escolhidos, opcoes.find(o => o.id === b.dataset.id)]); });
    bq.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = sug.querySelector('button'); if (b) b.click(); } });
    const res = $('#resComp');
    if (!series.length) { res.innerHTML = `<p class="vazio">Escolha ${tipo === 'candidato' ? 'candidaturas' : tipo === 'partido' ? 'partidos' : 'locais'} para ver lado a lado os votos de 2016, 2020 e 2024.</p>`; return; }
    // Gráfico de barras agrupadas
    const W = 760, Hh = 300, m = { l: 56, r: 10, t: 16, b: 34 };
    const maxV = Math.max(1, ...series.flatMap(s => s.anos.map(a => a ? a.v : 0)));
    const gw = (W - m.l - m.r) / ANOS.length, bw = Math.min(46, (gw - 24) / series.length);
    const y = v => m.t + (Hh - m.t - m.b) * (1 - v / maxV);
    const marcas = [0, .25, .5, .75, 1].map(f => Math.round(maxV * f));
    res.innerHTML = `<div class="cartao"><svg class="grafico" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Votos por ano">
        ${marcas.map(v => `<line class="eixo" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join('')}
        ${ANOS.map((a, k) => { const x0 = m.l + gw * k + (gw - bw * series.length) / 2; return `<text x="${m.l + gw * k + gw / 2}" y="${Hh - 10}" text-anchor="middle">${a}</text>` + series.map((s, j) => { const d = s.anos[k]; if (!d) return ''; const x = x0 + j * bw; return `<rect class="bar" x="${x + 2}" y="${y(d.v)}" width="${bw - 4}" height="${Hh - m.b - y(d.v)}" fill="${s.cor}" style="--d:${(.1 + k * .12 + j * .05).toFixed(2)}s"/><text class="val" x="${x + bw / 2}" y="${y(d.v) - 5}" text-anchor="middle">${fmt(d.v)}</text>`; }).join(''); }).join('')}
      </svg></div>
      <div style="margin-top:16px">${tabela([{ t: tipo === 'local' ? 'Local' : tipo === 'partido' ? 'Partido' : 'Candidatura' }, ...ANOS.map(a => ({ t: String(a), n: 1 }))],
        series.map(s => `<tr><td><span class="barrinha" style="width:10px;background:${s.cor}"></span>${tipo === 'candidato' ? `<a href="#/candidato/${s.o.id}">${esc(s.o.nome)}</a>` : esc(s.o.nome)}</td>${s.anos.map(d => `<td class="n">${d ? fmt(d.v) + `<br><span class="sub">${esc(d.info)}</span>` : '<span class="sub">—</span>'}</td>`).join('')}</tr>`))}</div>
      <p class="nota">${tipo === 'partido' ? 'Soma dos votos nominais das candidaturas do partido; votos de legenda ficam de fora.' : tipo === 'local' ? 'Votos nominais para vereador no local. O mesmo local é reconhecido pelo número do local de votação na zona.' : 'Votos nominais de cada candidatura no município.'}</p>
      <div style="margin-top:14px">${exportarHTML('comp')}</div>`;
    ligarExportar(res, () => [{ nome: 'Comparação', linhas: [[tipo, ...ANOS.flatMap(a => [String(a), a + ' detalhe'])], ...series.map(s => [s.o.nome, ...s.anos.flatMap(d => d ? [d.v, d.info] : ['', ''])])] }], 'comparacao-' + tipo);
  }

  // ---------- Vista: concentração ----------
  let minVotos = 300;
  function vistaConcentracao(ano = ULTIMO) {
    const cs = C.filter(c => c.ano === ano && H(c) && c.votos >= minVotos);
    vista.innerHTML = `<div class="explica">
        <div><b>O que mede</b>Se a votação de uma candidatura depende de poucos locais ou se espalha pelo município.</div>
        <div><b>Top 3</b>Parte dos votos da candidatura que veio dos 3 locais onde ela foi melhor. Perto de 100%: muito concentrada.</div>
        <div><b>HHI</b>Soma dos quadrados das fatias de cada local, de 0 a 1. Quanto maior, mais concentrada. Concentração não é irregularidade: pode ser só um bairro onde a pessoa é conhecida.</div>
      </div>
      <div class="barra-ferr">${anosHTML(ano)}<label class="campo">Votos mínimos<select id="minv">${[50, 100, 300, 500, 1000].map(v => `<option ${v === minVotos ? 'selected' : ''} value="${v}">${fmt(v)}</option>`).join('')}</select></label><span class="sub">${cs.length} candidaturas. Amarelo: eleitas.</span></div>
      <div id="disp"></div><div style="margin-top:18px" id="tabConc"></div>`;
    vista.querySelector('.anos').addEventListener('click', e => { const b = e.target.closest('button'); if (b) location.hash = '#/concentracao/' + b.dataset.ano; });
    $('#minv').addEventListener('change', e => { minVotos = +e.target.value; vistaConcentracao(ano); });
    const W = 860, Hh = 420, m = { l: 52, r: 16, t: 14, b: 40 };
    const maxV = Math.max(...cs.map(c => c.votos), 10), minV = Math.max(10, minVotos);
    const xs = v => m.l + (W - m.l - m.r) * (Math.log(v / minV) / Math.log(maxV / minV || 2));
    const ys = p => m.t + (Hh - m.t - m.b) * (1 - p / 100);
    const marcasX = [minV, ...[100, 300, 1000, 3000, 10000].filter(v => v > minV * 1.4 && v < maxV)];
    $('#disp').innerHTML = `<svg class="dispersao" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Votos contra concentração nos 3 locais mais fortes">
      <rect class="faixa" x="${m.l}" y="${ys(100)}" width="${W - m.l - m.r}" height="${ys(60) - ys(100)}"/>
      ${[0, 20, 40, 60, 80, 100].map(p => `<line class="eixo" x1="${m.l}" x2="${W - m.r}" y1="${ys(p)}" y2="${ys(p)}"/><text x="${m.l - 8}" y="${ys(p) + 4}" text-anchor="end">${p}%</text>`).join('')}
      ${marcasX.map(v => `<text x="${xs(v)}" y="${Hh - 18}" text-anchor="middle">${fmt(v)}</text>`).join('')}
      <text x="${(W + m.l) / 2}" y="${Hh - 3}" text-anchor="middle">votos da candidatura (escala logarítmica)</text>
      <text x="${m.l + 6}" y="${ys(100) + 14}">mais de 60% dos votos em 3 locais</text>
      ${cs.map((c, k) => { const h = H(c); return `<circle class="ponto${eleito(c) ? ' eleito' : ''}" data-c="${c.i}" cx="${xs(c.votos).toFixed(1)}" cy="${ys(h.top3).toFixed(1)}" r="${eleito(c) ? 6 : 4.5}" style="--d:${(k * .006).toFixed(3)}s"/>`; }).join('')}
    </svg>`;
    const svg = $('#disp svg');
    svg.addEventListener('pointermove', e => {
      const p = e.target.closest('.ponto');
      if (!p) { dica.hidden = true; return; }
      const c = C[+p.dataset.c], h = H(c);
      dica.innerHTML = `<b>${esc(c.urna)}</b>${esc(c.partido)}, ${fmt(c.votos)} votos<br>${pct(h.top3, 0)} nos 3 locais mais fortes, perfil ${esc(h.perfil)}`;
      dica.hidden = false;
      dica.style.transform = `translate(${Math.min(e.clientX + 14, innerWidth - dica.offsetWidth - 8)}px, ${Math.max(e.clientY - dica.offsetHeight - 12, 50)}px)`;
    });
    svg.addEventListener('pointerleave', () => { dica.hidden = true; });
    svg.addEventListener('click', e => { const p = e.target.closest('.ponto'); if (p) location.hash = `#/candidato/${C[+p.dataset.c].p}/${ano}`; });
    const ord = cs.slice().sort((a, b) => H(b).top3 - H(a).top3);
    $('#tabConc').innerHTML = tabela([{ t: 'Candidatura' }, { t: 'Partido' }, { t: 'Votos', n: 1 }, { t: 'Local mais forte', n: 1 }, { t: 'Top 3', n: 1 }, { t: 'HHI', n: 1 }, { t: 'Locais', n: 1 }, { t: 'Perfil' }, { t: 'Situação' }],
      ord.map(c => { const h = H(c); return `<tr class="clica" data-p="${c.p}"><td>${linkCand(c)}</td><td>${esc(c.partido)}</td><td class="n">${fmt(c.votos)}</td><td class="n">${pct(h.top1, 0)}</td><td class="n">${pct(h.top3, 0)}</td><td class="n">${h.hhi.toLocaleString('pt-BR', { maximumFractionDigits: 3 })}</td><td class="n">${h.locais}</td><td>${esc(h.perfil)}</td><td>${situacaoHTML(c)}</td></tr>`; }))
      + `<div style="margin-top:14px">${exportarHTML('conc')}</div>`;
    $('#tabConc').querySelectorAll('tr[data-p]').forEach(tr => tr.addEventListener('click', e => { if (!e.target.closest('a')) location.hash = `#/candidato/${tr.dataset.p}/${ano}`; }));
    ligarExportar($('#tabConc'), () => [{ nome: 'Concentração ' + ano, linhas: [['Ano', 'Candidatura', 'Partido', 'Votos', '% no local mais forte', '% nos 3 mais fortes', '% nos 5 mais fortes', 'HHI', 'Locais com voto', 'Perfil', 'Situação'], ...ord.map(c => { const h = H(c); return [ano, c.urna, c.partido, c.votos, h.top1, h.top3, h.top5, h.hhi, h.locais, h.perfil, c.situacao]; })] }], 'concentracao-' + ano);
  }

  // ---------- Vista: dados e exportação ----------
  const filtrosDados = { ano: String(ULTIMO), q: '', partido: '', local: '' };
  function vistaDados() {
    const partidos = [...new Set(C.map(c => c.partido))].sort();
    const locaisOp = Object.values(L.reduce((m, l) => { (m[localChave(l)] ??= { k: localChave(l), nome: l.nome }); if (l.ano === ULTIMO) m[localChave(l)].nome = l.nome; return m; }, {})).sort((a, b) => a.nome.localeCompare(b.nome));
    vista.innerHTML = `<p class="sub" style="margin-bottom:14px;max-width:72ch">Votos de cada candidatura em cada local de votação. Filtre e baixe o resultado completo. A planilha do Excel leva também as candidaturas e os locais do filtro, cada um numa aba.</p>
      <div class="barra-ferr">
        <label class="campo">Ano<select id="da"><option value="">Todos</option>${ANOS.map(a => `<option ${filtrosDados.ano === String(a) ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
        <label class="campo">Candidatura<input id="dq" type="search" placeholder="Nome de urna ou nome completo" value="${esc(filtrosDados.q)}"></label>
        <label class="campo">Partido<select id="dp"><option value="">Todos</option>${partidos.map(p => `<option ${filtrosDados.partido === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></label>
        <label class="campo">Local de votação<select id="dl"><option value="">Todos</option>${locaisOp.map(o => `<option value="${o.k}" ${filtrosDados.local === o.k ? 'selected' : ''}>${esc(o.nome)}</option>`).join('')}</select></label>
      </div>
      <div class="barra-ferr" style="justify-content:space-between"><span class="sub" id="dcont"></span>${exportarHTML('dados')}</div>
      <div id="dtab"></div>`;
    let linhas = [];
    const desenhar = () => {
      const q = filtrosDados.q.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
      linhas = E.V.filter(([ci, li]) => {
        const c = C[ci], l = L[li];
        return (!filtrosDados.ano || c.ano === +filtrosDados.ano) && (!filtrosDados.partido || c.partido === filtrosDados.partido)
          && (!filtrosDados.local || localChave(l) === filtrosDados.local)
          && (!q || (c.urna + ' ' + E.P[c.p]).normalize('NFD').replace(/\p{M}/gu, '').toUpperCase().includes(q));
      }).sort((a, b) => C[a[0]].ano - C[b[0]].ano || b[2] - a[2]);
      const total = linhas.reduce((s, z) => s + z[2], 0);
      $('#dcont').textContent = `${fmt(linhas.length)} linhas, ${fmt(total)} votos${linhas.length > 400 ? '. Na tela aparecem as 400 primeiras; o arquivo baixado leva todas' : ''}.`;
      $('#dtab').innerHTML = tabela([{ t: 'Ano' }, { t: 'Local' }, { t: 'Bairro' }, { t: 'Candidatura' }, { t: 'Número' }, { t: 'Partido' }, { t: 'Votos', n: 1 }, { t: '% no local', n: 1 }, { t: 'Situação' }],
        linhas.slice(0, 400).map(([ci, li, v]) => { const c = C[ci], l = L[li]; return `<tr><td>${c.ano}</td><td><a href="#/escola/${li}">${esc(l.nome)}</a></td><td>${esc(l.bairro)}</td><td>${linkCand(c)}</td><td>${c.numero}</td><td>${esc(c.partido)}</td><td class="n">${fmt(v)}</td><td class="n">${pct(v / (l.validos || 1) * 100)}</td><td>${situacaoHTML(c)}</td></tr>`; }));
    };
    for (const [id, k, ev] of [['#da', 'ano', 'change'], ['#dq', 'q', 'input'], ['#dp', 'partido', 'change'], ['#dl', 'local', 'change']]) $(id).addEventListener(ev, e => { filtrosDados[k] = e.target.value; desenhar(); });
    desenhar();
    ligarExportar(vista, () => {
      const cis = [...new Set(linhas.map(z => z[0]))].sort((a, b) => C[a].ano - C[b].ano || C[b].votos - C[a].votos);
      const lis = [...new Set(linhas.map(z => z[1]))].sort((a, b) => L[a].ano - L[b].ano || L[a].nome.localeCompare(L[b].nome));
      return [
        { nome: 'Votos por local', linhas: [['Ano', 'Zona', 'Nº local', 'Local', 'Bairro', 'Candidatura', 'Nome completo', 'Número', 'Partido', 'Votos', '% no local', 'Situação'], ...linhas.map(([ci, li, v]) => { const c = C[ci], l = L[li]; return [c.ano, l.zona, l.nr, l.nome, l.bairro, c.urna, E.P[c.p], c.numero, c.partido, v, +(v / (l.validos || 1) * 100).toFixed(2), c.situacao]; })] },
        { nome: 'Candidaturas', linhas: [['Ano', 'Candidatura', 'Nome completo', 'Número', 'Partido', 'Votos no município', 'Posição', 'Situação'], ...cis.map(ci => { const c = C[ci]; return [c.ano, c.urna, E.P[c.p], c.numero, c.partido, c.votos, c.ranking, c.situacao]; })] },
        { nome: 'Locais', linhas: [['Ano', 'Zona', 'Nº local', 'Local', 'Endereço', 'Bairro', 'Seções', 'Votos nominais', 'Latitude', 'Longitude'], ...lis.map(li => { const l = L[li]; return [l.ano, l.zona, l.nr, l.nome, l.end, l.bairro, l.secoes, l.validos, l.lat ?? '', l.lon ?? '']; })] },
        { nome: 'Fonte', linhas: [['Informação'], [E.fonte], ['Coleta: ' + E.coletado], ['Coordenadas: ' + E.coordenadas], ['Base completa: ' + E.pasta], ['Votos e candidaturas não dizem nada sobre a conduta de quem concorreu ou se elegeu.']] }
      ];
    }, 'eleicoes-franco-da-rocha' + (filtrosDados.ano ? '-' + filtrosDados.ano : ''));
  }

  // ---------- Rotas ----------
  function rota() {
    const partes = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    const v = partes[0] || 'mapa';
    dica.hidden = true;
    const aba = { escola: 'mapa', candidato: 'candidatos' }[v] || v;
    document.querySelectorAll('#abas a').forEach(a => a.classList.toggle('ativa', a.dataset.v === aba));
    vista.style.animation = 'none'; void vista.offsetWidth; vista.style.animation = '';
    if (v === 'escola' && L[+partes[1]]) vistaMapa(L[+partes[1]]);
    else if (v === 'candidatos') vistaCandidatos();
    else if (v === 'candidato') vistaDossie(+partes[1], +partes[2] || null);
    else if (v === 'comparar') vistaComparar(['candidato', 'partido', 'local'].includes(partes[1]) ? partes[1] : 'candidato', (partes[2] || '').split(',').filter(Boolean));
    else if (v === 'concentracao') vistaConcentracao(ANOS.includes(+partes[1]) ? +partes[1] : ULTIMO);
    else if (v === 'dados') vistaDados();
    else vistaMapa();
    if (v !== 'mapa' && v !== 'escola' && scrollY > 200) scrollTo({ top: 0, behavior: 'smooth' });
  }
  addEventListener('hashchange', rota);
  rota();
})();
