// Pega-pega Prefeituras: mapa 3D (Three.js) com os limites oficiais do IBGE.
// Escala: 1 unidade = 1 km. O eixo x aponta para o leste, o z para o sul e o y para cima.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const CIDADES = window.CIDADES || [];
const REGIOES = window.REGIOES || [];
const REFS = window.REFERENCIAS || [];
const GEO = window.GEO || { ufs: [], municipios: {}, vizinhos: [] };
const CALMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);

// ---------- Projeção (senoidal centrada no Brasil) ----------
const LON0 = -52, LAT0 = -14, KX = 111.32, KY = 110.57, RAD = Math.PI / 180;
const px = (lon, lat) => (lon - LON0) * KX * Math.cos(lat * RAD);
const pz = (lon, lat) => -(lat - LAT0) * KY;
function km(a, b) { // distância real entre dois pontos {lat, lon}
  const dLat = (b.lat - a.lat) * RAD, dLon = (b.lon - a.lon) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
const SIGLAS = { 11: 'RO', 12: 'AC', 13: 'AM', 14: 'RR', 15: 'PA', 16: 'AP', 17: 'TO', 21: 'MA', 22: 'PI', 23: 'CE', 24: 'RN', 25: 'PB', 26: 'PE', 27: 'AL', 28: 'SE', 29: 'BA', 31: 'MG', 32: 'ES', 33: 'RJ', 35: 'SP', 41: 'PR', 42: 'SC', 43: 'RS', 50: 'MS', 51: 'MT', 52: 'GO', 53: 'DF' };

// ---------- Estado ----------
const estado = { vista: 'geral', cidade: null, rel: null, ler: null, item: null, aba: 'lugar', regiao: null };
const painel = $('#painel'), conteudo = $('#painelConteudo');
const celular = () => innerWidth <= 760;

// ---------- Cena ----------
let renderer;
const canvas = $('#cena');
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('#semgl').hidden = false;
  document.body.classList.remove('carregando');
}

const COR_FUNDO = new THREE.Color('#2a2c2e');
const AMARELO = new THREE.Color('#ffd400');
const scene = new THREE.Scene();
scene.background = COR_FUNDO;
scene.fog = new THREE.Fog(COR_FUNDO, 100, 1000);
const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 1, 100000);

scene.add(new THREE.HemisphereLight(0xe8eaec, 0x3a3c3e, 1.15));
const sol = new THREE.DirectionalLight(0xffffff, 1.6);
sol.position.set(-0.6, 1, 0.45);
scene.add(sol);

const ESP = 7;      // espessura da maquete do Brasil, em km
const ALT = 0.9;    // altura dos municípios fiscalizados, em km

// Anéis [lon,lat] -> Shape
function forma(anel, buracos) {
  const s = new THREE.Shape(anel.map(([lo, la]) => new THREE.Vector2(px(lo, la), -pz(lo, la))));
  for (const b of buracos) s.holes.push(new THREE.Path(b.map(([lo, la]) => new THREE.Vector2(px(lo, la), -pz(lo, la)))));
  return s;
}
function linhas(polys, y) {
  const v = [];
  for (const p of polys) for (const anel of p) for (let i = 0; i < anel.length - 1; i++) {
    const [a, b] = [anel[i], anel[i + 1]];
    v.push(px(...a), y, pz(...a), px(...b), y, pz(...b));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  return g;
}
function centroide(polys) {
  let A = 0, cx = 0, cz = 0, minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const p of polys) {
    const anel = p[0];
    for (let i = 0; i < anel.length - 1; i++) {
      const x0 = px(...anel[i]), z0 = pz(...anel[i]), x1 = px(...anel[i + 1]), z1 = pz(...anel[i + 1]);
      const f = x0 * z1 - x1 * z0;
      A += f; cx += (x0 + x1) * f; cz += (z0 + z1) * f;
      minX = Math.min(minX, x0); maxX = Math.max(maxX, x0); minZ = Math.min(minZ, z0); maxZ = Math.max(maxZ, z0);
    }
  }
  return { x: cx / (3 * A), z: cz / (3 * A), caixa: [minX, maxX, minZ, maxZ] };
}

// Maquete do Brasil
const brasil = new THREE.Group();
scene.add(brasil);
const matTopo = new THREE.MeshStandardMaterial({ color: 0x6c6f72, roughness: 1, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 });
const matLado = new THREE.MeshStandardMaterial({ color: 0x3c3e40, roughness: 1 });
const aneisBR = []; // para saber se um ponto está em terra
let caixaBR = [Infinity, -Infinity, Infinity, -Infinity];
const rotulosUF = [];
for (const uf of GEO.ufs) {
  for (const p of uf.p) {
    const g = new THREE.ExtrudeGeometry(forma(p[0], p.slice(1)), { depth: ESP, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -ESP, 0);
    brasil.add(new THREE.Mesh(g, [matTopo, matLado]));
    const anel = p[0].map(([lo, la]) => [px(lo, la), pz(lo, la)]);
    let bx = [Infinity, -Infinity, Infinity, -Infinity];
    for (const [x, z] of anel) { bx = [Math.min(bx[0], x), Math.max(bx[1], x), Math.min(bx[2], z), Math.max(bx[3], z)]; }
    aneisBR.push({ anel, bx });
    caixaBR = [Math.min(caixaBR[0], bx[0]), Math.max(caixaBR[1], bx[1]), Math.min(caixaBR[2], bx[2]), Math.max(caixaBR[3], bx[3])];
  }
  const maior = uf.p.slice().sort((a, b) => b[0].length - a[0].length)[0];
  const c = centroide([maior]);
  rotulosUF.push({ sigla: SIGLAS[uf.c] || uf.c, x: c.x, z: c.z });
}
function emTerra(x, z) {
  for (const { anel, bx } of aneisBR) {
    if (x < bx[0] || x > bx[1] || z < bx[2] || z > bx[3]) continue;
    let dentro = false;
    for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
      const [xi, zi] = anel[i], [xj, zj] = anel[j];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) dentro = !dentro;
    }
    if (dentro) return true;
  }
  return false;
}

// Camada que acompanha a superfície (linhas e pontos), erguida um pouco conforme a distância
const superficie = new THREE.Group();
scene.add(superficie);
const matUF = new THREE.LineBasicMaterial({ color: 0xe6e8ea, transparent: true, opacity: 0.55 });
superficie.add(new THREE.LineSegments(linhas(GEO.ufs.flatMap(u => u.p), 0), matUF));
const matViz = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2 });
const linhasViz = new THREE.LineSegments(linhas(GEO.vizinhos, 0), matViz);
superficie.add(linhasViz);

// Mesa quadriculada sob o mapa
const mesa = new THREE.Mesh(
  new THREE.PlaneGeometry(40000, 40000).rotateX(-Math.PI / 2),
  new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false,
    uniforms: { uPasso: { value: 250 }, uCor: { value: new THREE.Color('#4a4d50') }, uFundo: { value: COR_FUNDO } },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `uniform float uPasso; uniform vec3 uCor; varying vec2 vP;
      void main(){ vec2 g = abs(fract(vP/uPasso - .5) - .5) / fwidth(vP/uPasso);
        float l = 1. - min(min(g.x, g.y), 1.); float r = length(vP) / 9000.;
        gl_FragColor = vec4(uCor, l * .5 * (1. - smoothstep(.2, 1., r))); }`
  })
);
mesa.position.y = -ESP - 0.5;
scene.add(mesa);

// Malha de pontos sobre a terra: grossa no país, fina perto das cidades
function pontos(lista, escala, borda) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(lista.flatMap(([x, z]) => [x, 0, z]), 3));
  g.setAttribute('aR', new THREE.Float32BufferAttribute(lista.map(() => Math.random()), 1));
  g.setAttribute('aB', new THREE.Float32BufferAttribute(borda || lista.map(() => 1), 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uT: { value: 0 }, uFoco: { value: new THREE.Vector2() }, uDist: { value: 1000 }, uEsc: { value: escala }, uPx: { value: Math.min(devicePixelRatio, 2) }, uRevela: { value: 0 }, uPxKm: { value: 1 } },
    vertexShader: `uniform float uT, uDist, uEsc, uPx, uRevela, uPxKm; uniform vec2 uFoco; attribute float aR, aB; varying float vA;
      void main(){
        float d = distance(position.xz, uFoco);
        float onda = pow(.5 + .5 * sin(d / uDist * 9. - uT * 1.6), 10.);
        float perto = uEsc < 5. ? smoothstep(900., 250., uDist) : smoothstep(150., 400., uDist);
        float R = uRevela * 7000.; float rev = 1. - smoothstep(R - 500., R, d);
        vA = (.22 + .18 * aR + .6 * onda) * perto * rev * aB * smoothstep(3., 8., uEsc * uPxKm);
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        gl_PointSize = uPx * (1.6 + 1.6 * onda);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ if (vA < .01) discard; vec2 c = gl_PointCoord - .5; if (dot(c,c) > .25) discard; gl_FragColor = vec4(vec3(.93), vA); }`
  });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  superficie.add(p);
  return m;
}
const grade = [];
{
  const passo = 24, lista = [];
  for (let x = caixaBR[0]; x <= caixaBR[1]; x += passo) for (let z = caixaBR[2]; z <= caixaBR[3]; z += passo) if (emTerra(x, z)) lista.push([x, z]);
  grade.push(pontos(lista, passo));
  const fino = 1.1, vistos = new Set(), lf = [];
  for (const c of CIDADES) {
    const cx = px(c.lon, c.lat), cz = pz(c.lon, c.lat);
    for (let i = Math.floor((cx - 45) / fino); i <= (cx + 45) / fino; i++) for (let j = Math.floor((cz - 45) / fino); j <= (cz + 45) / fino; j++) {
      const k = i + ':' + j;
      if (vistos.has(k)) continue;
      vistos.add(k);
      const x = i * fino, z = j * fino;
      if (Math.hypot(x - cx, z - cz) < 45 && emTerra(x, z)) lf.push([x, z]);
    }
  }
  const centros = CIDADES.map(c => [px(c.lon, c.lat), pz(c.lon, c.lat)]);
  const borda = lf.map(([x, z]) => {
    const d = Math.min(...centros.map(([a, b]) => Math.hypot(x - a, z - b)));
    return 1 - Math.min(1, Math.max(0, (d - 22) / 23)) ** 1.5;
  });
  grade.push(pontos(lf, fino, borda));
}

// ---------- Municípios fiscalizados ----------
const matMun = new THREE.MeshStandardMaterial({ color: 0xb5b8bb, roughness: .9, emissive: AMARELO, emissiveIntensity: 0 });
const matMunLado = new THREE.MeshStandardMaterial({ color: 0x7d8083, roughness: 1 });
const shaderCortina = {
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: `attribute float aV; varying float vV; void main(){ vV = aV; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `uniform float uT, uOp; uniform vec3 uCor; varying float vV;
    void main(){ float faixa = step(.9, fract(vV * 7. - uT * .45));
      float a = pow(1. - vV, 1.6) * (.55 + .45 * faixa) * uOp; gl_FragColor = vec4(uCor * a, a); }`
};
const mun = {}; // por id da cidade
for (const c of CIDADES) {
  const polys = GEO.municipios[c.ibge];
  const ponto = { x: px(c.lon, c.lat), z: pz(c.lon, c.lat) };
  const info = { cidade: c, ...ponto, caixa: [ponto.x - 3, ponto.x + 3, ponto.z - 3, ponto.z + 3], raio: 4, malha: [] };
  if (polys) {
    const ct = centroide(polys);
    Object.assign(info, ct);
    const g = new THREE.Group();
    for (const p of polys) {
      const geo = new THREE.ExtrudeGeometry(forma(p[0], p.slice(1)), { depth: ALT, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(geo, [matMun.clone(), matMunLado]);
      m.userData.cidade = c.id;
      info.malha.push(m);
      g.add(m);
    }
    const contorno = new THREE.LineSegments(linhas(polys, ALT + 0.01), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9 }));
    g.add(contorno);
    info.contorno = contorno;
    // Cortina luminosa em volta do limite (aparece quando a cidade está em foco)
    const anel = polys.slice().sort((a, b) => b[0].length - a[0].length)[0][0];
    const pos = [], av = [], idx = [];
    anel.forEach(([lo, la], i) => { pos.push(px(lo, la), ALT, pz(lo, la), px(lo, la), ALT + 1, pz(lo, la)); av.push(0, 1); if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i); });
    const gc = new THREE.BufferGeometry();
    gc.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    gc.setAttribute('aV', new THREE.Float32BufferAttribute(av, 1));
    gc.setIndex(idx);
    const cortina = new THREE.Mesh(gc, new THREE.ShaderMaterial({ ...shaderCortina, uniforms: { uT: { value: 0 }, uOp: { value: 0 }, uCor: { value: AMARELO.clone() } } }));
    cortina.position.y = -ALT; // a escala em y parte da superfície
    const pivo = new THREE.Group();
    pivo.position.y = ALT;
    pivo.add(cortina);
    pivo.scale.y = 0.001;
    g.add(pivo);
    info.cortina = cortina; info.pivo = pivo;
    const [a, b, d, e] = info.caixa;
    info.raio = Math.max(b - a, e - d) / 2;
    scene.add(g);
  }
  // Farol vertical e pulso no chão, visíveis de longe
  const farol = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 1, 20, 1, true).translate(0, .5, 0),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uCor: { value: new THREE.Color(c.alerta === 'amarelo' ? '#ffd400' : '#ffffff') }, uOp: { value: 1 } },
      vertexShader: `varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `uniform vec3 uCor; uniform float uOp; varying float vY; void main(){ float a = pow(1. - vY, 2.) * .55 * uOp; gl_FragColor = vec4(uCor * a, a); }`
    })
  );
  farol.position.set(info.x, ALT, info.z);
  scene.add(farol);
  const pulso = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 64).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: c.alerta === 'amarelo' ? 0xffd400 : 0xffffff, transparent: true, depthWrite: false, fog: false }));
  pulso.position.set(info.x, ALT + .02, info.z);
  scene.add(pulso);
  Object.assign(info, { farol, pulso, fase: Math.random() });
  mun[c.id] = info;
}
const malhasClicaveis = Object.values(mun).flatMap(m => m.malha);

// ---------- Itens dos espaços de fiscalização: um ponto por alerta ou contrato ----------
// Os itens não têm endereço: a posição dentro do município é só para mostrar quantos são.
const ITENS = window.ITENS || {};
const caminhoRepo = url => String(url).replace(/^https:\/\/github\.com\/[^/]+\/[^/]+\/(blob|tree)\/[^/]+\//, '');
const COR_ITEM = { vermelho: '#e4002b', laranja: '#ff8a00', amarelo: '#ffd400', acompanhar: '#f4f4f2', interno: '#8e9195' };
const ORDEM_ITEM = ['vermelho', 'laranja', 'amarelo', 'acompanhar', 'interno'];
const pontosItens = [];
function sorteador(semente) { // aleatório com semente: os pontos ficam sempre no mesmo lugar
  let h = 2166136261;
  for (const ch of semente) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function dentroDe(aneis, x, z) {
  let dentro = false;
  for (const anel of aneis) for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
    const [xi, zi] = anel[i], [xj, zj] = anel[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) dentro = !dentro;
  }
  return dentro;
}
function distBorda(aneis, x, z) {
  let d = Infinity;
  for (const anel of aneis) for (let i = 0; i < anel.length - 1; i++) {
    const [ax, az] = anel[i], [bx, bz] = anel[i + 1], vx = bx - ax, vz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1)));
    d = Math.min(d, Math.hypot(x - ax - t * vx, z - az - t * vz));
  }
  return d;
}
for (const c of CIDADES) {
  const dados = ITENS[c.id], polys = GEO.municipios[c.ibge], m = mun[c.id];
  if (!dados || !polys || !dados.itens.length) continue;
  const rel = c.relatorios.findIndex(r => caminhoRepo(r.arquivo) === dados.arquivo);
  const aneis = polys.flatMap(p => p.map(a => a.map(([lo, la]) => [px(lo, la), pz(lo, la)])));
  let area = 0;
  for (const anel of aneis) for (let i = 0; i < anel.length - 1; i++) area += anel[i][0] * anel[i + 1][1] - anel[i + 1][0] * anel[i][1];
  area = Math.abs(area / 2);
  const itens = dados.itens.slice().sort((a, b) =>
    (a.tipo === 'alerta' ? 0 : 1) - (b.tipo === 'alerta' ? 0 : 1) || ORDEM_ITEM.indexOf(a.nivel) - ORDEM_ITEM.indexOf(b.nivel));
  const rnd = sorteador(c.id), [x0, x1, z0, z1] = m.caixa, postos = [];
  let dmin = Math.sqrt(area / itens.length) * .8;
  const margem = dmin * .35;
  for (const item of itens) {
    let ok = null;
    for (let tent = 0; !ok; tent++) {
      if (tent && tent % 120 === 0) dmin *= .85;
      const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0);
      if (!dentroDe(aneis, x, z) || (tent < 600 && distBorda(aneis, x, z) < margem)) continue;
      if (postos.every(([a, b]) => Math.hypot(x - a, z - b) >= dmin)) ok = [x, z];
    }
    postos.push(ok);
    pontosItens.push({ x: ok[0], z: ok[1], cidade: c, item, rel });
  }
}
let matItens = null;
const vermelho = p => p.item.nivel === 'vermelho';
pontosItens.sort((a, b) => vermelho(a) - vermelho(b)); // vermelhos desenhados por último, por cima
if (pontosItens.length) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pontosItens.flatMap(p => [p.x, ALT + .02, p.z]), 3));
  g.setAttribute('aCor', new THREE.Float32BufferAttribute(pontosItens.flatMap(p => new THREE.Color(p.item.tipo === 'alerta' ? COR_ITEM[p.item.nivel] || '#d0d0ce' : '#f4f4f2').toArray()), 3));
  g.setAttribute('aTipo', new THREE.Float32BufferAttribute(pontosItens.map(p => p.item.tipo === 'alerta' ? 0 : 1), 1));
  g.setAttribute('aPulsa', new THREE.Float32BufferAttribute(pontosItens.map(p => p.item.nivel === 'vermelho' ? 1 : 0), 1));
  g.setAttribute('aId', new THREE.Float32BufferAttribute(pontosItens.map((p, i) => i), 1));
  g.setAttribute('aFase', new THREE.Float32BufferAttribute(pontosItens.map(() => Math.random()), 1));
  matItens = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false,
    uniforms: { uPx: { value: Math.min(devicePixelRatio, 2) }, uT: { value: 0 }, uPxKm: { value: 1 }, uRev: { value: 0 }, uSel: { value: -1 }, uCidade: { value: -1 } },
    vertexShader: `uniform float uPx, uT, uPxKm, uRev, uSel; attribute vec3 aCor; attribute float aTipo, aPulsa, aId, aFase;
      varying vec3 vCor; varying float vTipo, vA, vSel, vPulsa;
      void main(){
        vCor = aCor; vPulsa = aPulsa; vTipo = aTipo; vSel = step(abs(aId - uSel), .5);
        float base = clamp(uPxKm * .5, 3., 10.);
        float pulso = aPulsa * .22 * (.5 + .5 * sin(uT * 3.2 + aFase * 6.28));
        gl_PointSize = uPx * (base + aPulsa * 3.) * (aTipo > .5 ? .85 : 1.) * (1. + aPulsa * .45 + pulso + vSel * .8);
        vA = uRev;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec3 vCor; varying float vTipo, vA, vSel, vPulsa;
      void main(){
        vec2 c = gl_PointCoord - .5;
        if (vTipo < .5) {
          float d = length(c); if (d > .5) discard;
          vec3 col = d > .36 ? mix(vec3(.05), vec3(1.), max(vSel, step(.5, vPulsa))) : vCor;
          gl_FragColor = vec4(col, vA);
        } else {
          float q = max(abs(c.x), abs(c.y)); if (q > .5) discard;
          vec3 col = q > .3 ? mix(vCor, vec3(1., .83, 0.), vSel) : vec3(.05);
          gl_FragColor = vec4(col, (q > .3 ? 1. : .6) * vA);
        } }`
  });
  const pts = new THREE.Points(g, matItens);
  pts.frustumCulled = false;
  pts.renderOrder = 3;
  scene.add(pts);
}
// Destaque dos vermelhos: onda no chão e feixe de luz vertical, visíveis de longe
const vermelhos = pontosItens.filter(vermelho);
let matOnda = null;
const feixes = [];
if (vermelhos.length) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(vermelhos.flatMap(p => [p.x, ALT + .02, p.z]), 3));
  g.setAttribute('aFase', new THREE.Float32BufferAttribute(vermelhos.map((p, i) => i / vermelhos.length), 1));
  matOnda = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    uniforms: { uPx: { value: Math.min(devicePixelRatio, 2) }, uT: { value: 0 }, uPxKm: { value: 1 }, uRev: { value: 0 } },
    vertexShader: `uniform float uPx, uPxKm; attribute float aFase; varying float vFase;
      void main(){ vFase = aFase; gl_PointSize = uPx * clamp(uPxKm * 2.6, 26., 60.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float uT, uRev; varying float vFase;
      void main(){
        float d = length(gl_PointCoord - .5); if (d > .5) discard;
        float f = fract(uT * .5 + vFase), r = .08 + f * .42;
        float a = (1. - f) * smoothstep(.05, 0., abs(d - r)) * .9 * uRev;
        if (a < .01) discard;
        gl_FragColor = vec4(vec3(.89, 0., .17) * a, a); }`
  });
  const onda = new THREE.Points(g, matOnda);
  onda.frustumCulled = false;
  onda.renderOrder = 2;
  scene.add(onda);
  const geoFeixe = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true).translate(0, .5, 0);
  const matFeixe = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uOp: { value: 0 } },
    vertexShader: `varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `uniform float uOp; varying float vY; void main(){ float a = pow(1. - vY, 1.6) * .8 * uOp; gl_FragColor = vec4(vec3(.89, 0., .17) * a, a); }`
  });
  for (const p of vermelhos) {
    const f = new THREE.Mesh(geoFeixe, matFeixe);
    f.position.set(p.x, ALT, p.z);
    f.renderOrder = 2;
    scene.add(f);
    feixes.push(f);
  }
}

// ---------- Rotas entre grupos distantes ----------
function grupos() {
  const g = {};
  for (const c of CIDADES) (g[c.regiao || c.id] ??= []).push(c);
  return Object.entries(g).map(([id, cs]) => ({
    id, cidades: cs, regiao: REGIOES.find(r => r.id === id),
    lat: cs.reduce((s, c) => s + c.lat, 0) / cs.length, lon: cs.reduce((s, c) => s + c.lon, 0) / cs.length
  }));
}
const GRUPOS = grupos();
const rotas = [];
{
  const hub = GRUPOS.slice().sort((a, b) => b.cidades.length - a.cidades.length)[0];
  for (const g of GRUPOS) {
    if (g === hub) continue;
    const dist = km(g, hub);
    if (dist < 150) continue;
    const a = new THREE.Vector3(px(g.lon, g.lat), ALT, pz(g.lon, g.lat));
    const b = new THREE.Vector3(px(hub.lon, hub.lat), ALT, pz(hub.lon, hub.lat));
    const n = 160, pos = [], ts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = a.clone().lerp(b, t);
      p.y += Math.sin(Math.PI * t) * a.distanceTo(b) * 0.16;
      pos.push(p.x, p.y, p.z); ts.push(t);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aT', new THREE.Float32BufferAttribute(ts, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uT: { value: 0 }, uOp: { value: 0 } },
      vertexShader: `attribute float aT; varying float vT; void main(){ vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `uniform float uT, uOp; varying float vT;
        void main(){ float traco = step(.45, fract(vT * 70. - uT * .8));
          float cab = fract(uT * .09); float brilho = smoothstep(.06, 0., abs(vT - cab));
          float a = (traco * .5 + brilho) * uOp; if (a < .01) discard;
          gl_FragColor = vec4(mix(vec3(.9), vec3(1., .83, 0.), brilho), a); }`
    });
    const linha = new THREE.Line(geo, mat);
    linha.frustumCulled = false;
    scene.add(linha);
    const meio = a.clone().lerp(b, .5); meio.y += a.distanceTo(b) * .16;
    rotas.push({ mat, meio, texto: `≈ ${(Math.round(dist / 100) * 100).toLocaleString('pt-BR')} km em linha reta`, de: g, ate: hub });
  }
}

// ---------- Câmera e controles ----------
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, {
  enableDamping: true, dampingFactor: 0.08, screenSpacePanning: false, zoomToCursor: true,
  minDistance: 3, maxDistance: 14000, maxPolarAngle: 1.25, rotateSpeed: 0.6, autoRotateSpeed: 0.22
});
controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };

let ocioso = 0, voo = null;
controls.addEventListener('start', () => { voo = null; ocioso = 0; controls.autoRotate = false; esconderAviso(); });

function enquadrar(caixa, polar, azim, folga = 1.25) {
  const [x0, x1, z0, z1] = caixa;
  const w = Math.max(x1 - x0, 1), h = Math.max(z1 - z0, 1);
  const livre = areaLivre();
  const asp = livre.w / livre.h;
  const fov = camera.fov * RAD;
  const hVis = Math.max(h * (0.55 + 0.45 * Math.cos(polar)), w / asp) * folga;
  const dist = hVis / (2 * Math.tan(fov / 2)) * (innerHeight / livre.h);
  const alvo = new THREE.Vector3((x0 + x1) / 2, 0, (z0 + z1) / 2);
  // Desloca o alvo para o conteúdo ficar no centro da área que o painel não cobre
  const visH = 2 * dist * Math.tan(fov / 2), visW = visH * camera.aspect;
  const dx = (livre.cx - innerWidth / 2) / innerWidth * visW;
  const dy = (livre.cy - innerHeight / 2) / innerHeight * visH;
  const dir = new THREE.Vector3(Math.cos(azim), 0, -Math.sin(azim)); // direita na tela
  const frente = new THREE.Vector3(-Math.sin(azim), 0, -Math.cos(azim)); // para cima na tela
  alvo.addScaledVector(dir, -dx).addScaledVector(frente, dy / Math.max(Math.cos(polar), .35));
  return { alvo, dist, polar, azim };
}
function areaLivre() {
  if (celular()) {
    const h = painel.classList.contains('recolhido') ? 150 : painel.offsetHeight;
    const topo = 42, util = innerHeight - topo - h;
    return { w: innerWidth, h: util, cx: innerWidth / 2, cy: topo + util / 2 };
  }
  const esq = 380, topo = 46;
  return { w: innerWidth - esq, h: innerHeight - topo, cx: esq + (innerWidth - esq) / 2, cy: topo + (innerHeight - topo) / 2 };
}
function camAtual() {
  const off = camera.position.clone().sub(controls.target);
  const s = new THREE.Spherical().setFromVector3(off);
  return { alvo: controls.target.clone(), dist: s.radius, polar: s.phi, azim: s.theta };
}
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
function voar(dest, dur = 2.2) {
  const de = camAtual();
  let dAz = dest.azim - de.azim;
  dAz = Math.atan2(Math.sin(dAz), Math.cos(dAz));
  const viagem = de.alvo.distanceTo(dest.alvo);
  const pico = Math.max(de.dist, dest.dist, viagem * 1.1);
  const l0 = Math.log(de.dist), l1 = Math.log(dest.dist);
  const lp = pico > Math.max(de.dist, dest.dist) * 1.05 ? 2 * Math.log(pico) - .5 * (l0 + l1) : (l0 + l1) / 2;
  voo = { de, dest, dAz, l0, l1, lp, t: 0, dur: CALMO ? .01 : dur };
  controls.autoRotate = false;
}
function aplicarCam(alvo, dist, polar, azim) {
  controls.target.copy(alvo);
  camera.position.copy(alvo).add(new THREE.Vector3().setFromSphericalCoords(dist, polar, azim));
  camera.lookAt(alvo);
}
function passoVoo(dt) {
  if (!voo) return;
  voo.t = Math.min(1, voo.t + dt / voo.dur);
  const t = easeIO(voo.t), u = 1 - t;
  const alvo = voo.de.alvo.clone().lerp(voo.dest.alvo, t);
  const dist = Math.exp(u * u * voo.l0 + 2 * u * t * voo.lp + t * t * voo.l1);
  aplicarCam(alvo, dist, voo.de.polar + (voo.dest.polar - voo.de.polar) * t, voo.de.azim + voo.dAz * t);
  if (voo.t >= 1) voo = null;
}

const AZ = 0.18;
const camGeral = () => enquadrar(caixaBR, .62, AZ, 1.08);
function camGrupo(cs) {
  let c = [Infinity, -Infinity, Infinity, -Infinity];
  for (const ci of cs) { const k = mun[ci.id].caixa; c = [Math.min(c[0], k[0]), Math.max(c[1], k[1]), Math.min(c[2], k[2]), Math.max(c[3], k[3])]; }
  return enquadrar(c, .8, AZ, 1.05);
}
const camCidade = id => enquadrar(mun[id].caixa, .92, AZ + .25, 2.1);

// ---------- Etiquetas HTML presas a pontos 3D ----------
const camadaTags = $('#etiquetas');
const tags = [];
function tag(classe, html, pos, opts = {}) {
  const el = document.createElement('div');
  el.className = 'tag ' + classe;
  el.innerHTML = `<i class="linha"></i><i class="ponto"></i><div class="caixa">${html}</div>`;
  camadaTags.appendChild(el);
  const t = { el, caixa: el.querySelector('.caixa'), pos, h: opts.h ?? 34, vis: true, ...opts };
  el.style.setProperty('--h', t.h + 'px');
  if (opts.clique) t.caixa.addEventListener('click', opts.clique);
  tags.push(t);
  return t;
}
function removerTag(t) { t.el.remove(); tags.splice(tags.indexOf(t), 1); }

const vec = new THREE.Vector3();
for (const u of rotulosUF) if (u.sigla !== 'DF') tag('uf', u.sigla, new THREE.Vector3(u.x, 0, u.z), { h: 0, tipo: 'uf' });
for (const r of REFS) tag('ref', r.nome, new THREE.Vector3(px(r.lon, r.lat), 0, pz(r.lon, r.lat)), { h: 0, tipo: 'ref', nivel: r.nivel });
for (const r of rotas) r.tag = tag('rota', r.texto, r.meio, { h: 0, tipo: 'rota' });
for (const c of CIDADES) {
  const n = c.relatorios.length;
  const m = mun[c.id];
  m.tag = tag('cidade' + (c.alerta ? ' alerta-' + c.alerta : ''), `${c.nome}<small>${n ? n + (n > 1 ? ' relatórios' : ' relatório') : 'sem relatório publicado'}</small>`,
    new THREE.Vector3(m.x, ALT, m.z), { tipo: 'cidade', cidade: c, clique: () => ir('#/' + c.id) });
}
for (const g of GRUPOS) {
  if (g.cidades.length < 2) continue;
  g.tag = tag('cidade grupo', `${g.regiao ? g.regiao.nome : g.cidades.length + ' prefeituras'}<small>${g.cidades.length} prefeituras${g.regiao?.sub ? ', ' + g.regiao.sub : ''}</small>`,
    new THREE.Vector3(px(g.lon, g.lat), ALT, pz(g.lon, g.lat)), { tipo: 'grupo', h: 46, clique: () => ir('#/regiao/' + g.id) });
}

// Destaques do relatório aberto, em volta do município
let tagsDados = [];
function mostrarDados(c, rel) {
  tagsDados.forEach(removerTag);
  tagsDados = [];
  if (!c || !rel || !rel.destaques) return;
  const m = mun[c.id], n = rel.destaques.length;
  rel.destaques.forEach((d, i) => {
    const ang = -Math.PI * .75 + i * (Math.PI * 1.5 / Math.max(n - 1, 1));
    const r = m.raio * .55;
    const p = new THREE.Vector3(m.x + Math.cos(ang) * r, ALT, m.z + Math.sin(ang) * r * .6);
    const t = tag('dado', `<b>${d.t}</b><small>${d.d}</small>`, p, { tipo: 'dado', h: 70 + (i % 2) * 46 });
    t.el.style.setProperty('--d', (0.5 + i * .18) + 's');
    tagsDados.push(t);
  });
}

function atualizarTags() {
  const W = innerWidth, H = innerHeight;
  const { dist } = camAtual();
  const caixas = [];
  // Grupos se fecham quando as cidades ficam muito próximas na tela
  const tela = {};
  for (const c of CIDADES) {
    vec.copy(mun[c.id].tag.pos).project(camera);
    tela[c.id] = { x: (vec.x + 1) / 2 * W, y: (1 - vec.y) / 2 * H, atras: vec.z > 1 };
  }
  const fechado = {};
  for (const g of GRUPOS) {
    if (!g.tag) continue;
    let maior = 0;
    for (const a of g.cidades) for (const b of g.cidades) maior = Math.max(maior, Math.hypot(tela[a.id].x - tela[b.id].x, tela[a.id].y - tela[b.id].y));
    g.fechado = maior < 120 && estado.vista === 'geral';
    for (const c of g.cidades) fechado[c.id] = g.fechado;
  }
  const ordem = tags.slice().sort((a, b) => peso(b) - peso(a));
  for (const c of CIDADES) { const p = tela[c.id]; if (!p.atras && !fechado[c.id]) caixas.push([p.x - 5, p.y - 5, p.x + 5, p.y + 5]); }
  for (const t of ordem) {
    vec.copy(t.pos).project(camera);
    let x = (vec.x + 1) / 2 * W, y = (1 - vec.y) / 2 * H;
    let vis = vec.z < 1 && x > -40 && x < W + 40 && y > 30 && y < H + 40;
    if (introT < .8 && t.tipo !== 'uf') vis = false;
    if (t.tipo === 'uf') vis &&= dist > 1100 && dist < 12000 && introT > .5;
    if (t.tipo === 'ref') vis &&= t.nivel === 1 ? dist > 350 && dist < 12000 : dist < 700;
    if (t.tipo === 'rota') vis &&= dist > 700 && estado.vista === 'geral';
    if (t.tipo === 'cidade') vis &&= !fechado[t.cidade.id];
    if (t.tipo === 'grupo') vis &&= GRUPOS.find(g => g.tag === t).fechado;
    if (t.tipo === 'cidade' && estado.vista === 'cidade' && t.cidade.id !== estado.cidade) {
      const c = t.cidade;
      vis &&= mun[estado.cidade] && Math.hypot(mun[c.id].x - mun[estado.cidade].x, mun[c.id].z - mun[estado.cidade].z) < dist * 1.2;
    }
    if (t.tipo === 'cidade' && estado.vista === 'cidade' && t.cidade.id === estado.cidade) vis = false;
    // Nada aparece atrás do painel
    if (vis && t.tipo !== 'rota') {
      if (!celular() && x < 392) vis = false;
      if (celular() && y > innerHeight - (painel.classList.contains('recolhido') ? 150 : painel.offsetHeight)) vis = false;
    }
    // Procura um lugar livre para a caixa: à direita ou à esquerda, subindo a linha guia
    if (vis && (t.tipo === 'cidade' || t.tipo === 'grupo' || t.tipo === 'dado')) {
      t.w ??= t.caixa.offsetWidth || 120;
      t.bh ??= t.caixa.offsetHeight || 34;
      let h = t.h, esq = false, b;
      for (let k = 0; k < 8; k++) {
        h = t.h + Math.floor(k / 2) * 38;
        esq = k % 2 === 1;
        b = esq ? [x - t.w, y - h - t.bh, x, y - h] : [x, y - h - t.bh, x + t.w, y - h];
        if (b[0] < 0 || b[2] > W) continue;
        if (!caixas.some(o => b[0] < o[2] + 4 && b[2] + 4 > o[0] && b[1] < o[3] + 4 && b[3] + 4 > o[1])) break;
      }
      caixas.push(b);
      if (h !== t.hAtual) { t.hAtual = h; t.el.style.setProperty('--h', h + 'px'); }
      if (esq !== t.esq) { t.esq = esq; t.el.classList.toggle('esq', esq); }
    }
    if (vis && (t.tipo === 'ref' || t.tipo === 'rota')) {
      t.w ??= t.caixa.offsetWidth || 80;
      const b = t.tipo === 'ref' ? [x - 4, y - 10, x + t.w + 6, y + 8] : [x - t.w / 2, y - 10, x + t.w / 2, y + 10];
      if (caixas.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) vis = false;
    }
    if (vis !== t.vis) { t.vis = vis; t.el.classList.toggle('oculta', !vis); }
    if (vis) t.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  }
}
const peso = t => (t.tipo === 'dado' ? 5 : t.tipo === 'cidade' ? (t.cidade.id === estado.cidade ? 4 : t.cidade.relatorios.length ? 3 : 2) : t.tipo === 'grupo' ? 3 : 0);

// ---------- Painel ----------
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const nRel = c => c.relatorios.length ? c.relatorios.length + (c.relatorios.length > 1 ? ' relatórios' : ' relatório') : 'sem relatório';
const ordenadas = () => CIDADES.slice().sort((a, b) => b.relatorios.length - a.relatorios.length || a.nome.localeCompare(b.nome));
const NIVEIS = [
  { id: 'vermelho', um: 'vermelho', varios: 'vermelhos' },
  { id: 'amarelo', um: 'amarelo', varios: 'amarelos' },
  { id: 'acompanhar', um: 'para acompanhar', varios: 'para acompanhar' },
  { id: 'interno', um: 'interno', varios: 'internos' }
];
const ESPACO = 'Espaço completo';
const ufNome = uf => ({ SP: 'São Paulo', PI: 'Piauí' }[uf] || uf);
function itemCidade(c) {
  const reg = REGIOES.find(r => r.id === c.regiao);
  return `<li><button class="item ${c.alerta ? 'alerta-' + c.alerta : ''} ${c.relatorios.length ? '' : 'vazio'}" data-ir="#/${c.id}" data-foco="${c.id}">
    <span class="mais">+</span><span class="nome">${esc(c.nome)}<small>${c.uf}${reg ? ', ' + esc(reg.nome) : ''}</small></span><span class="qtd">${nRel(c)}</span></button></li>`;
}
function itemRel(c, r, i) {
  return `<li><button class="item item-rel" data-ir="#/${c.id}/${i + 1}" data-foco="${c.id}">
    <span class="nome"><em class="tipo">${esc(r.tipo || 'Relatório')}</em>${esc(r.titulo)}<small>${esc(r.cobertura)}</small></span><span class="seta" aria-hidden="true">›</span></button></li>`;
}
function barraNiveis(ct) {
  const ns = NIVEIS.filter(n => ct[n.id]);
  const txt = ns.map(n => `${ct[n.id]} ${ct[n.id] > 1 ? n.varios : n.um}`);
  return `<div class="niveis" role="img" aria-label="Alertas: ${txt.join(', ')}">${ns.map(n => `<i class="n-${n.id}" style="flex:${ct[n.id]}"></i>`).join('')}</div>
    <p class="legenda">${ns.map((n, k) => `<span class="n-${n.id}">${txt[k]}</span>`).join('')}</p>`;
}
const totalNiveis = ct => Object.values(ct || {}).reduce((a, b) => a + b, 0);
function espacoHTML(c, r, i) {
  const extra = (r.fatos || []).slice(1).map(f => `${f.v} ${f.d.replace(/\.$/, '')}`).join(', ');
  return `<section class="espaco" aria-labelledby="esp-${c.id}">
    <h2 id="esp-${c.id}" class="secao">Espaço de fiscalização</h2>
    <p class="espaco-txt">Tudo o que está sendo acompanhado em ${esc(c.nome)}. ${esc(r.cobertura)}. Cada ponto no mapa é um alerta ou contrato deste espaço: passe o mouse ou toque para ver.</p>
    ${r.contagem ? `<p class="espaco-num"><b>${totalNiveis(r.contagem)}</b> alertas</p>${barraNiveis(r.contagem)}` : ''}
    ${extra ? `<p class="espaco-extra">${esc(extra)}.</p>` : ''}
    <div class="acoes"><button class="botao" data-ir="#/${c.id}/${i + 1}/ler">Abrir o espaço</button><button class="botao sec" data-ir="#/${c.id}/${i + 1}">Fonte e limites</button></div>
  </section>`;
}
function cidadeHTML(c) {
  const reg = REGIOES.find(r => r.id === c.regiao);
  let h = `<button class="voltar" data-ir="${reg ? '#/regiao/' + reg.id : '#/'}">← ${reg ? esc(reg.nome) : 'Todas as prefeituras'}</button>
    <h1 class="titulo">${esc(c.nome)}</h1>
    <p class="sub">${ufNome(c.uf)}${reg ? ', ' + esc(reg.sub || reg.nome) : ''}</p>
    ${c.alerta ? `<span class="selo ${c.alerta}">Alerta ${c.alerta}</span>` : ''}`;
  if (!c.relatorios.length) {
    return h + `<p class="vazio-txt">Ainda não há relatório publicado para ${esc(c.nome)}. Os achados só entram aqui depois de conferidos.</p>
      <a class="botao sec" href="${c.pasta}" target="_blank" rel="noopener">Ver a pasta da cidade</a>`;
  }
  const todos = c.relatorios.map((r, i) => ({ r, i }));
  const outros = todos.filter(x => x.r.tipo !== ESPACO);
  const esp = todos.find(x => x.r.tipo === ESPACO);
  if (outros.length) h += `<h2 class="secao">${outros.length > 1 ? outros.length + ' relatórios' : '1 relatório'}</h2>
    <ul class="lista indice">${outros.map(x => itemRel(c, x.r, x.i)).join('')}</ul>`;
  if (esp) h += espacoHTML(c, esp.r, esp.i);
  return h;
}
function detalheHTML(c, i) {
  const r = c.relatorios[i], n = c.relatorios.length;
  let h = `<button class="voltar" data-ir="#/${c.id}">← ${esc(c.nome)}</button>
    <p class="tipo">${esc(r.tipo || 'Relatório')}</p>
    <h1 class="titulo t-rel">${esc(r.titulo)}</h1>
    <p class="quando">${esc(r.cobertura)}</p>`;
  if (r.contagem) h += `<div class="bloco">${barraNiveis(r.contagem)}</div>`;
  if (r.fatos?.length) h += `<div class="fatos">${r.fatos.map(f => `<div class="fato"><b>${esc(f.v)}</b><span>${esc(f.d)}</span></div>`).join('')}</div>`;
  if (r.estagios) {
    const e = r.estagios, pct = Math.min(100, e.pago / e.contratado * 100);
    h += `<div class="estagios"><dl><dt>Contratado</dt><dd>${esc(e.contratadoTxt)}</dd><dt>Pago ${esc(e.pagoAte)}</dt><dd>${esc(e.pagoTxt)}</dd></dl>
      <div class="barra" role="img" aria-label="Pago: ${pct.toFixed(0)}% do contratado"><i style="width:${pct}%"></i></div><p>${esc(e.faltam)}</p></div>`;
  }
  if (r.alerta) h += `<p class="caixa-alerta ${r.alerta.nivel}"><b>Alerta ${esc(r.alerta.nivel)}.</b> ${esc(r.alerta.texto)}</p>`;
  h += `<div class="nao-prova"><h2>O que isto não prova</h2><p>${esc(r.limite)}</p></div>
    <dl class="meta"><dt>Fonte</dt><dd>${esc(r.fonte)}</dd><dt>Cobertura</dt><dd>${esc(r.cobertura)}</dd></dl>
    <div class="acoes"><button class="botao" data-ir="#/${c.id}/${i + 1}/ler">${r.tipo === ESPACO ? 'Abrir o espaço' : r.base ? 'Abrir a base' : 'Ler o relatório'}</button>${r.dados ? `<button class="botao sec" data-ir="#/${c.id}/${i + 1}/dados">Ver a planilha</button>` : ''}</div>
    <a class="externo" href="${r.arquivo}" target="_blank" rel="noopener">Abrir o arquivo no GitHub</a>`;
  if (n > 1) {
    const ant = i > 0 ? c.relatorios[i - 1] : null, prox = i < n - 1 ? c.relatorios[i + 1] : null;
    h += `<nav class="vizinhos" aria-label="Outros relatórios de ${esc(c.nome)}">
      ${ant ? `<button data-ir="#/${c.id}/${i}"><span>‹ Anterior</span>${esc(ant.titulo)}</button>` : '<span></span>'}
      ${prox ? `<button class="prox" data-ir="#/${c.id}/${i + 2}"><span>Próximo ›</span>${esc(prox.titulo)}</button>` : ''}
    </nav>`;
  }
  return h;
}
function renderPainel() {
  let h = '';
  if (estado.vista === 'geral') {
    h = `<h1 class="titulo">Pega-pega Prefeituras</h1>
      <p class="sub">O que os documentos oficiais mostram</p>
      <div class="abas" role="group" aria-label="Organizar a lista">
        <button data-aba="lugar" aria-pressed="${estado.aba === 'lugar'}">Por lugar</button>
        <button data-aba="relatorio" aria-pressed="${estado.aba === 'relatorio'}">Por relatório</button>
      </div>`;
    if (estado.aba === 'lugar') h += `<ul class="lista">${ordenadas().map(itemCidade).join('')}</ul>`;
    else h += ordenadas().filter(c => c.relatorios.length).map(c => `<h2 class="secao">${esc(c.nome)}, ${c.uf}</h2>
      <ul class="lista indice">${c.relatorios.map((r, i) => itemRel(c, r, i)).join('')}</ul>`).join('');
    h += `<p class="nota">Indício não é prova. Cada número traz a fonte oficial e a data de cobertura, e passa pelo mantenedor antes de entrar aqui.</p>`;
  } else if (estado.vista === 'regiao') {
    const g = GRUPOS.find(g => g.id === estado.regiao);
    h = `<button class="voltar" data-ir="#/">← Todas as prefeituras</button>
      <h1 class="titulo">${esc(g.regiao ? g.regiao.nome : g.cidades.length + ' prefeituras')}</h1>
      <p class="sub">${g.cidades.length} prefeituras${g.regiao?.sub ? ', ' + esc(g.regiao.sub) : ''}</p>
      <ul class="lista" style="margin-top:22px">${g.cidades.slice().sort((a, b) => b.relatorios.length - a.relatorios.length).map(itemCidade).join('')}</ul>`;
  } else {
    const c = CIDADES.find(x => x.id === estado.cidade);
    h = estado.rel == null ? cidadeHTML(c) : detalheHTML(c, estado.rel);
  }
  conteudo.innerHTML = h;
  conteudo.scrollTop = 0;
}
conteudo.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.ir) ir(b.dataset.ir);
  else if (b.dataset.aba) { estado.aba = b.dataset.aba; renderPainel(); }
});

// ---------- Leitor: o relatório inteiro dentro do site ----------
const leitor = $('#leitor');
const REPO = 'https://raw.githubusercontent.com/megagarra/Pega-pega-prefeituras/main/';
let leitorChave = null;
async function baixar(p) {
  // No ar o site serve cidades/ ao lado do mapa; no computador, a pasta fica um nível acima; por último, o GitHub.
  for (const base of [location.pathname.includes('/site/') ? '../' : '', REPO]) {
    try {
      const res = await fetch(base + p, { cache: 'no-cache' });
      if (!res.ok) continue;
      const t = await res.text();
      if (!/^\s*<(!doctype|html)/i.test(t)) return t;
    } catch { /* tenta o próximo */ }
  }
  throw new Error('sem acesso');
}
const fmtData = d => d.replace(/^(\d{4})-(\d{2})-(\d{2}).*/, '$3/$2/$1');
const hostDe = u => { try { return new URL(u.replace(/&amp;/g, '&')).hostname.replace(/^www\./, ''); } catch { return u; } };
function inline(s) {
  let t = esc(s);
  t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (m, a, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${a}</a>`);
  t = t.replace(/(^|[\s(;:])(https?:\/\/[^\s<)]+[^\s<).,;])/g, (m, p, u) => `${p}<a href="${u}" target="_blank" rel="noopener noreferrer">${hostDe(u)}</a>`);
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  return t;
}
const NOME_NIVEL = { vermelho: 'Vermelho', amarelo: 'Amarelo', interno: 'Interno', acompanhar: 'Acompanhar', laranja: 'Laranja' };
function mdHTML(txt) {
  const out = [], secoes = [], contagem = {};
  let alvo = out, card = null, lista = null, tabela = null, modo = '', nCard = -1;
  const fechaTabela = () => {
    if (!tabela) return;
    const linhas = tabela.filter(l => !/^\|?\s*:?-{2,}/.test(l)).map(l => l.replace(/^\||\|$/g, '').split('|').map(x => x.trim()));
    const [cab, ...corpo] = linhas;
    const num = x => /^[-–]?\s*(R\$\s*)?[\d.,]+\s*(%|mi|mil)?$/.test(x);
    alvo.push(`<div class="tabela"><table><thead><tr>${cab.map(x => `<th>${inline(x)}</th>`).join('')}</tr></thead><tbody>${corpo.map(l => `<tr>${l.map(x => `<td${num(x) ? ' class="num"' : ''}>${inline(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    tabela = null;
  };
  const fechaLista = () => { if (lista) { alvo.push(`<${lista.tag}${lista.cls ? ` class="${lista.cls}"` : ''}>${lista.itens.join('')}</${lista.tag}>`); lista = null; } };
  const fechaCard = () => {
    fechaLista(); fechaTabela();
    if (!card) return;
    out.push(`<article id="item-${card.n}" tabindex="-1" class="cartao${card.nivel ? ' n-' + card.nivel : ''}"${card.alerta ? ` data-nivel="${card.nivel}"` : ''}>
      ${card.nivel ? `<span class="nivel n-${card.nivel}">${NOME_NIVEL[card.nivel] || esc(card.nivel)}</span>` : ''}<h3>${inline(card.titulo)}</h3>${card.partes.join('')}</article>`);
    card = null; alvo = out;
  };
  const poeItem = (tag, cls, html) => {
    if (!lista || lista.tag !== tag || lista.cls !== cls) { fechaLista(); lista = { tag, cls, itens: [] }; }
    lista.itens.push(html);
  };
  for (const linha of txt.replace(/\r/g, '').split('\n')) {
    let m;
    if (!/^\s*\|/.test(linha)) fechaTabela();
    if (/^\s*$/.test(linha)) { fechaLista(); continue; }
    if (/^# /.test(linha)) { fechaCard(); continue; }
    if ((m = linha.match(/^## (.+)/))) {
      fechaCard();
      const t = m[1].trim(), n = t.match(/\((\d+)\)\s*$/), nome = t.replace(/\s*\(\d+\)\s*$/, '');
      const id = 'sec-' + secoes.length;
      if (secoes.some(s => s.nome === nome)) continue; // títulos repetidos no arquivo
      secoes.push({ id, nome, n: n ? +n[1] : null });
      modo = /^alertas/i.test(nome) ? 'alertas' : /^(linha do tempo|verifica)/i.test(nome) ? 'tempo' : '';
      out.push(`<h2 id="${id}" class="sec">${inline(nome)}${n ? ` <span>${n[1]}</span>` : ''}</h2>${modo === 'alertas' ? '%%FILTROS%%' : ''}`);
      continue;
    }
    if ((m = linha.match(/^#{3,} (?:\[([^\]]+)\]\s*)?(.+)/))) {
      fechaCard();
      const nivel = m[1] ? m[1].toLowerCase() : null;
      card = { n: ++nCard, nivel, titulo: m[2], partes: [], alerta: !!nivel && modo === 'alertas' };
      if (card.alerta) contagem[nivel] = (contagem[nivel] || 0) + 1;
      alvo = card.partes;
      continue;
    }
    if (/^\s*\|/.test(linha)) { fechaLista(); (tabela ||= []).push(linha.trim()); continue; }
    if ((m = linha.match(/^\s*[-*] (.+)/))) {
      const item = m[1];
      let k;
      if (modo === 'tempo' && !card && (k = item.match(/^\*\*(\d{4}-\d{2}-\d{2})(?:T[\d:.]+Z?)?\s*(?:—\s*)?(.*?):\*\*\s*(.*)$/))) {
        const tit = k[2].replace(/^\((.*)\)$/, '$1');
        poeItem('ol', 'linha-tempo', `<li><time datetime="${k[1]}">${fmtData(k[1])}</time>${tit ? `<strong>${inline(tit)}</strong>` : ''}<p>${inline(k[3])}</p></li>`);
      } else if (card && (k = item.match(/^\*\*([^*]{1,40}):\*\*\s*(.*)$/) || item.match(/^([A-ZÀ-Ú][\wÀ-ú/ ]{1,24}):\s+(.*)$/))) {
        poeItem('dl', 'campos', `<div><dt>${inline(k[1])}</dt><dd>${inline(k[2])}</dd></div>`);
      } else poeItem('ul', '', `<li>${inline(item)}</li>`);
      continue;
    }
    if ((m = linha.match(/^\s*\d+\. (.+)/))) { poeItem('ol', 'numerada', `<li>${inline(m[1])}</li>`); continue; }
    fechaLista();
    alvo.push(`<p>${inline(linha.replace(/^\\\*/, '*'))}</p>`);
  }
  fechaCard();
  const ns = NIVEIS.filter(n => contagem[n.id]).concat(Object.keys(contagem).filter(k => !NIVEIS.some(n => n.id === k)).map(k => ({ id: k, um: k })));
  const filtros = ns.length > 1 ? `<div class="filtros" role="group" aria-label="Mostrar alertas por nível">
    <button data-filtro="" aria-pressed="true">Todos <b>${totalNiveis(contagem)}</b></button>
    ${ns.map(n => `<button data-filtro="${n.id}" aria-pressed="false" class="n-${n.id}">${NOME_NIVEL[n.id] || esc(n.id)} <b>${contagem[n.id]}</b></button>`).join('')}</div>` : '';
  return { html: out.join('\n').replace('%%FILTROS%%', filtros), secoes };
}
function csvHTML(txt) {
  const linhas = txt.replace(/\r/g, '').trim().split('\n').map(l => {
    const cel = []; let atual = '', aspas = false;
    for (const ch of l) {
      if (ch === '"') aspas = !aspas;
      else if (ch === ',' && !aspas) { cel.push(atual); atual = ''; }
      else atual += ch;
    }
    cel.push(atual);
    return cel;
  });
  const [cab, ...corpo] = linhas;
  const num = x => /^-?[\d.]+$/.test(x);
  const col = cab.findIndex(x => /^valor$/i.test(x.trim()));
  const br = (x, j) => j === col && num(x) ? Number(x).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) : x;
  return `<p class="lead">Planilha publicada no repositório, com os números do relatório. A coluna de valor aparece no formato brasileiro; o resto está como no arquivo.</p>
    <div class="tabela"><table><thead><tr>${cab.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead>
    <tbody>${corpo.map(l => `<tr>${l.map((x, j) => `<td${j === col ? ' class="num"' : ''}>${esc(br(x, j))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
// ---------- Base de dados: eleições para vereador ----------
function lerCSV(txt) {
  const linhas = [];
  let linha = [], cel = '', aspas = false;
  const t = txt.replace(/\r/g, '');
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (aspas) {
      if (ch === '"' && t[i + 1] === '"') { cel += '"'; i++; }
      else if (ch === '"') aspas = false;
      else cel += ch;
    } else if (ch === '"') aspas = true;
    else if (ch === ',') { linha.push(cel); cel = ''; }
    else if (ch === '\n') { linha.push(cel); linhas.push(linha); linha = []; cel = ''; }
    else cel += ch;
  }
  if (cel || linha.length) { linha.push(cel); linhas.push(linha); }
  const [cab, ...corpo] = linhas;
  return corpo.filter(l => l.length > 1).map(l => Object.fromEntries(cab.map((k, j) => [k, l[j] ?? ''])));
}
const cacheBase = new Map();
const baseArq = (base, nome) => {
  const p = base.pasta + nome;
  if (!cacheBase.has(p)) cacheBase.set(p, baixar(p).then(t => (p.endsWith('.json') ? JSON.parse(t) : lerCSV(t))).catch(e => { cacheBase.delete(p); throw e; }));
  return cacheBase.get(p);
};
const nBR = v => Number(v).toLocaleString('pt-BR');
const pctBR = v => Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
const MINUSC = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);
const nomeProprio = s => String(s).toLowerCase().replace(/(^|[\s(/-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(Da|De|Do|Das|Dos|E)\b/g, (m, w, i) => (i ? w.toLowerCase() : w));
const eleito = c => /^ELEITO/.test(c.situacao_totalizacao);
const SITUACAO = { 'ELEITO POR QP': 'eleito por quociente partidário', 'ELEITO POR MÉDIA': 'eleito por média', SUPLENTE: 'suplente', 'NÃO ELEITO': 'não eleito' };
const situacao = c => SITUACAO[c.situacao_totalizacao] || 'sem votos computados';
const ANOS = ['2016', '2020', '2024'];
const eleicao = { ano: '2024', d: null };

async function renderBase(c, r, corpo, chave) {
  const b = r.base;
  try {
    const [cands, partidos, renov, resumo, locais, outros] = await Promise.all(
      ['csv/candidaturas.csv', 'csv/partidos_por_ano.csv', 'csv/renovacao_camara.csv', 'resumo.json', 'csv/locais_votacao.csv', 'csv/votos_legenda_branco_nulo.csv'].map(n => baseArq(b, n)));
    if (leitorChave !== chave) return;
    eleicao.d = { b, cands, partidos, renov, resumo, locais, outros };
  } catch {
    if (leitorChave !== chave) return;
    corpo.innerHTML = `<p class="lead">Não deu para abrir a base aqui. Os arquivos continuam no GitHub.</p><a class="botao" href="${esc(r.arquivo)}" target="_blank" rel="noopener">Abrir a pasta no GitHub</a>`;
    return;
  }
  corpo.classList.add('base');
  corpo.innerHTML = `<div class="nao-prova"><h2>O que isto não prova</h2><p>${esc(r.limite)}</p></div>
    <div class="anos" role="group" aria-label="Escolher a eleição">${ANOS.map(a => `<button data-ano="${a}" aria-pressed="${a === eleicao.ano}">${a}</button>`).join('')}</div>
    <div id="baseAno"></div>
    <h2 id="sec-cand" class="sec">Procurar candidato</h2>
    <p class="nota-base">Todas as ${nBR(eleicao.d.cands.length)} candidaturas das três eleições. Escreva parte do nome de urna ou do nome completo.</p>
    <input id="buscaCand" class="busca" type="search" placeholder="Nome do candidato" autocomplete="off" aria-label="Procurar candidato pelo nome">
    <div id="resCand" aria-live="polite"></div>
    <h2 id="sec-arq" class="sec">Arquivos da base <span>${b.arquivos.length + 1}</span></h2>
    <p class="nota-base">Tudo o que está nesta base, como saiu da conferência. Cada arquivo abre no GitHub.</p>
    <ul class="arquivos">
      <li><a href="${esc(r.arquivo)}" target="_blank" rel="noopener">README.md</a><span>Fontes, cobertura conferida, validação e limites.</span></li>
      ${b.arquivos.map(a => `<li><a href="https://github.com/megagarra/Pega-pega-prefeituras/blob/main/${esc(a.caminho)}" target="_blank" rel="noopener">${esc(a.caminho.slice(b.pasta.length))}</a><span>${esc(a.sobre)}</span></li>`).join('')}
    </ul>`;
  const nav = leitor.querySelector('.leitor-secoes');
  nav.innerHTML = [['sec-camara', 'Câmara eleita'], ['sec-partidos', 'Partidos'], ['sec-locais', 'Locais de votação'], ['sec-cand', 'Procurar candidato'], ['sec-arq', 'Arquivos']]
    .map(([id, n]) => `<button data-alvo="${id}">${n}</button>`).join('');
  nav.hidden = false;
  desenharAno();
  corpo.addEventListener('click', e => {
    const bt = e.target.closest('button');
    if (!bt) return;
    if (bt.dataset.ano) { eleicao.ano = bt.dataset.ano; corpo.querySelectorAll('[data-ano]').forEach(x => x.setAttribute('aria-pressed', x === bt)); desenharAno(); }
    else if (bt.dataset.cand) abrirCandidato(bt);
  });
  corpo.addEventListener('change', e => { if (e.target.id === 'localSel') desenharLocal(e.target.value); });
  corpo.addEventListener('input', e => { if (e.target.id === 'buscaCand') buscarCand(e.target.value); });
}

function desenharAno() {
  const { cands, partidos, renov, resumo, locais, outros } = eleicao.d, ano = eleicao.ano;
  const doAno = cands.filter(x => x.ano === ano);
  const eleitos = doAno.filter(eleito).sort((a, b) => b.votos_nominais - a.votos_nominais);
  const anterior = ANOS[ANOS.indexOf(ano) - 1];
  const eleitosAntes = anterior ? new Set(cands.filter(x => x.ano === anterior && eleito(x)).map(x => x.candidato_id)) : null;
  const rv = renov.find(x => x.para === ano);
  const brancos = outros.filter(x => x.ano === ano && x.tipo_voto === 'branco').reduce((s, x) => s + +x.votos, 0);
  const nulos = outros.filter(x => x.ano === ano && x.tipo_voto === 'nulo').reduce((s, x) => s + +x.votos, 0);
  const legenda = outros.filter(x => x.ano === ano && x.tipo_voto === 'legenda').reduce((s, x) => s + +x.votos, 0);
  const maxV = eleitos.length ? +eleitos[0].votos_nominais : 1;
  const ps = partidos.filter(x => x.ano === ano).sort((a, b) => b.votos_nominais_validos - a.votos_nominais_validos);
  const maxP = ps.length ? +ps[0].votos_nominais_validos : 1;
  const ls = locais.filter(x => x.ano === ano).sort((a, b) => a.nome_local.localeCompare(b.nome_local));
  const marca = x => (eleitosAntes ? (eleitosAntes.has(x.candidato_id) ? 'reeleito' : 'novo') : '');

  $('#baseAno').innerHTML = `
    <div class="fatos fatos-base">
      <div class="fato"><b>${nBR(resumo.candidaturas_por_ano[ano])}</b><span>candidaturas a vereador</span></div>
      <div class="fato"><b>${eleitos.length}</b><span>cadeiras na Câmara</span></div>
      <div class="fato"><b>${nBR(resumo.votos_validos_nominais_por_ano[ano])}</b><span>votos nominais válidos</span></div>
      <div class="fato"><b>${resumo.locais_por_ano[ano]}</b><span>locais de votação, com ${nBR(resumo.secoes_por_ano[ano])} seções</span></div>
    </div>
    <p class="nota-base">Fora dos votos nominais: ${nBR(legenda)} votos de legenda (no partido), ${nBR(brancos)} brancos e ${nBR(nulos)} nulos.</p>

    <h2 id="sec-camara" class="sec">Câmara eleita em ${ano} <span>${eleitos.length}</span></h2>
    <div class="cadeiras" role="img" aria-label="${eleitos.length} cadeiras${rv ? `: ${rv.reeleitos} reeleitos e ${rv.novos_na_camara} novos` : ''}">
      ${eleitos.map(x => `<i class="${marca(x)}" title="${esc(nomeProprio(x.nome_urna))} (${esc(x.partido_sigla)}), ${nBR(x.votos_nominais)} votos${marca(x) ? ', ' + (marca(x) === 'reeleito' ? 'reeleito' : 'novo na Câmara') : ''}"></i>`).join('')}
    </div>
    ${rv ? `<p class="legenda-cad"><span class="reeleito">${rv.reeleitos} reeleitos de ${anterior}</span><span class="novo">${rv.novos_na_camara} novos na Câmara</span>${rv.eleitos_de !== rv.eleitos_para ? `<span class="obs">A Câmara passou de ${rv.eleitos_de} para ${rv.eleitos_para} cadeiras.</span>` : ''}</p>`
      : `<p class="legenda-cad"><span class="obs">2016 é a primeira eleição desta base: não há como marcar quem se reelegeu.</span></p>`}
    <ol class="ranking">
      ${eleitos.map((x, i) => `<li class="${marca(x)}">
        <span class="pos">${i + 1}</span>
        <span class="quem"><button data-cand="${esc(x.candidato_id)}">${esc(nomeProprio(x.nome_urna))}</button><small>${esc(x.partido_sigla)}, ${esc(situacao(x))}${marca(x) === 'reeleito' ? ', reeleito' : marca(x) === 'novo' ? ', novo na Câmara' : ''}</small></span>
        <span class="vot"><b>${nBR(x.votos_nominais)}</b><small>${pctBR(x.pct_votos_validos_nominais)}</small></span>
        <span class="trilho" aria-hidden="true"><i style="width:${(x.votos_nominais / maxV * 100).toFixed(1)}%"></i></span>
      </li>`).join('')}
    </ol>

    <h2 id="sec-partidos" class="sec">Partidos em ${ano} <span>${ps.length}</span></h2>
    <p class="nota-base">Votos nominais nos candidatos de cada partido. Cada quadrado é uma cadeira conquistada.</p>
    <ol class="partidos">
      ${ps.map(p => `<li title="${esc(p.partido_sigla)}: ${nBR(p.votos_nominais_validos)} votos, ${p.candidatos} candidatos, ${p.eleitos} eleitos">
        <span class="sigla">${esc(p.partido_sigla)}</span>
        <span class="trilho"><i style="width:${(p.votos_nominais_validos / maxP * 100).toFixed(1)}%"></i></span>
        <span class="vot">${nBR(p.votos_nominais_validos)}<small>${pctBR(p.pct)}</small></span>
        <span class="cad" aria-label="${p.eleitos} eleitos">${'<i></i>'.repeat(+p.eleitos)}</span>
      </li>`).join('')}
    </ol>

    <h2 id="sec-locais" class="sec">Locais de votação em ${ano} <span>${ls.length}</span></h2>
    <p class="nota-base">Escolha uma escola ou local para ver as 10 candidaturas mais votadas ali.</p>
    <select id="localSel" class="busca" aria-label="Escolher local de votação">
      <option value="">Escolha um local</option>
      ${ls.map(l => `<option value="${esc(l.local_id)}">${esc(nomeProprio(l.nome_local))}</option>`).join('')}
    </select>
    <div id="resLocal" aria-live="polite"></div>`;
}

async function desenharLocal(id) {
  const alvo = $('#resLocal');
  if (!id) { alvo.innerHTML = ''; return; }
  const l = eleicao.d.locais.find(x => x.local_id === id);
  alvo.innerHTML = '<p class="nota-base">Abrindo…</p>';
  try {
    const top = (await baseArq(eleicao.d.b, 'csv/top10_por_local.csv')).filter(x => x.local_id === id).sort((a, b) => a.posicao_no_local - b.posicao_no_local);
    if ($('#localSel')?.value !== id) return;
    alvo.innerHTML = `<p class="nota-base">${esc(l.endereco)}. Zona ${esc(l.zona)}, ${l.secoes} seções, ${nBR(top[0]?.votos_nominais_validos_local || 0)} votos nominais válidos.</p>
      <div class="tabela"><table><thead><tr><th>#</th><th>Candidatura</th><th>Partido</th><th class="num">Votos aqui</th><th class="num">% do local</th><th class="num">% dos votos do candidato</th></tr></thead>
      <tbody>${top.map(x => `<tr><td>${x.posicao_no_local}</td><td><button class="link" data-cand="${esc(x.candidato_id)}">${esc(nomeProprio(x.nome_urna))}</button></td><td>${esc(x.partido_sigla)}</td><td class="num">${nBR(x.votos)}</td><td class="num">${pctBR(x.pct_no_local)}</td><td class="num">${pctBR(x.pct_do_candidato)}</td></tr>`).join('')}</tbody></table></div>`;
  } catch { alvo.innerHTML = '<p class="nota-base">Não deu para abrir os votos deste local.</p>'; }
}

const semAcento = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function buscarCand(q) {
  const alvo = $('#resCand'), t = semAcento(q.trim());
  if (t.length < 2) { alvo.innerHTML = ''; return; }
  const porPessoa = new Map();
  for (const x of eleicao.d.cands) {
    if (!semAcento(x.nome_urna + ' ' + x.nome_completo).includes(t)) continue;
    if (!porPessoa.has(x.candidato_id)) porPessoa.set(x.candidato_id, []);
    porPessoa.get(x.candidato_id).push(x);
  }
  const lista = [...porPessoa.values()].sort((a, b) => Math.max(...b.map(x => +x.votos_nominais)) - Math.max(...a.map(x => +x.votos_nominais)));
  alvo.innerHTML = lista.length ? `<p class="nota-base">${lista.length > 30 ? `30 de ${lista.length} pessoas, das mais votadas para as menos` : lista.length + (lista.length > 1 ? ' pessoas' : ' pessoa')}.</p>
    <ul class="pessoas">${lista.slice(0, 30).map(cs => {
      const u = cs[cs.length - 1];
      return `<li><button data-cand="${esc(u.candidato_id)}"><b>${esc(nomeProprio(u.nome_urna))}</b><small>${cs.map(x => `${x.ano}: ${esc(x.partido_sigla)}, ${nBR(x.votos_nominais || 0)} votos${eleito(x) ? ', eleito' : ''}`).join(' · ')}</small></button></li>`;
    }).join('')}</ul>` : '<p class="nota-base">Nenhuma candidatura com esse nome nas três eleições.</p>';
}

async function abrirCandidato(bt) {
  const id = bt.dataset.cand, cs = eleicao.d.cands.filter(x => x.candidato_id === id).sort((a, b) => a.ano - b.ano);
  if (!cs.length) return;
  const u = cs[cs.length - 1];
  const fecha = document.querySelector('.ficha');
  if (fecha) { const mesmo = fecha.dataset.id === id; fecha.remove(); if (mesmo) return; }
  const ficha = document.createElement('section');
  ficha.className = 'ficha'; ficha.dataset.id = id; ficha.tabIndex = -1;
  ficha.setAttribute('aria-label', 'Ficha de ' + nomeProprio(u.nome_urna));
  ficha.innerHTML = `<button class="fechar-ficha" aria-label="Fechar a ficha">×</button>
    <h3>${esc(nomeProprio(u.nome_urna))}</h3><p class="nota-base">${esc(nomeProprio(u.nome_completo))}</p>
    <div class="tabela"><table><thead><tr><th>Eleição</th><th>Partido</th><th>Número</th><th class="num">Votos</th><th class="num">Posição</th><th>Resultado</th></tr></thead>
    <tbody>${cs.map(x => `<tr><td>${x.ano}</td><td>${esc(x.partido_sigla)}</td><td>${esc(x.numero)}</td><td class="num">${nBR(x.votos_nominais || 0)}</td><td class="num">${x.ranking_municipal ? x.ranking_municipal + 'º' : '–'}</td><td>${esc(situacao(x))}</td></tr>`).join('')}</tbody></table></div>
    <h4>Onde teve mais votos</h4><div class="onde"><p class="nota-base">Abrindo…</p></div>`;
  const li = bt.closest('li, tr');
  (li && li.closest('#resCand, #resLocal, .ranking') ? li.closest('.tabela') || li : bt).after(ficha);
  ficha.querySelector('.fechar-ficha').addEventListener('click', () => { ficha.remove(); bt.focus(); });
  ficha.focus({ preventScroll: true });
  ficha.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  try {
    const dossie = await baseArq(eleicao.d.b, 'csv/dossie_top5_escolas_por_candidatura.csv');
    const sqs = new Set(cs.map(x => x.sq_candidato));
    const linhas = dossie.filter(x => sqs.has(x.sq_candidato));
    ficha.querySelector('.onde').innerHTML = linhas.length ? cs.filter(x => linhas.some(l => l.ano === x.ano)).map(x => `<p class="onde-ano">${x.ano}</p><ol class="onde-lista">${linhas.filter(l => l.ano === x.ano).sort((a, b) => b.votos - a.votos)
      .map(l => `<li><span>${esc(nomeProprio(l.nome_local))}</span><b>${nBR(l.votos)}</b><small>${pctBR(l.pct_do_candidato)} dos votos dele(a)</small></li>`).join('')}</ol>`).join('')
      : '<p class="nota-base">Sem votos por local para esta candidatura.</p>';
  } catch { ficha.querySelector('.onde').innerHTML = '<p class="nota-base">Não deu para abrir os votos por local.</p>'; }
}

async function renderLeitor() {
  const c = CIDADES.find(x => x.id === estado.cidade);
  const r = c && estado.rel != null ? c.relatorios[estado.rel] : null;
  const url = r && (estado.ler === 'dados' ? r.dados : estado.ler === 'ler' ? r.arquivo : null);
  if (!url) {
    if (!leitor.hidden) { leitor.hidden = true; document.body.classList.remove('lendo'); }
    leitorChave = null;
    return;
  }
  const chave = estado.ler + url;
  leitor.hidden = false;
  document.body.classList.add('lendo');
  if (chave === leitorChave) { irParaItem(); return; }
  leitorChave = chave;
  const volta = `#/${c.id}/${estado.rel + 1}`;
  const titulo = estado.ler === 'dados' ? 'Planilha: ' + r.titulo : r.titulo;
  leitor.innerHTML = `<header class="leitor-topo">
      <div class="leitor-tit"><p class="tipo">${esc(r.tipo || 'Relatório')}, ${esc(c.nome)}</p><h2 id="leitorTitulo">${esc(titulo)}</h2><p class="quando">${esc(r.cobertura)}</p></div>
      <button class="fechar" data-ir="${volta}" aria-label="Fechar e voltar ao resumo">×</button>
    </header>
    <nav class="leitor-secoes" aria-label="Partes do relatório" hidden></nav>
    <div class="leitor-corpo" tabindex="-1"><div class="texto"><p class="lead">Abrindo o relatório…</p></div></div>
    <footer class="leitor-pe"><a href="${url}" target="_blank" rel="noopener">Abrir o arquivo no GitHub</a></footer>`;
  leitor.querySelector('.fechar').focus({ preventScroll: true });
  const corpo = leitor.querySelector('.texto');
  const aviso = `<div class="nao-prova"><h2>O que isto não prova</h2><p>${esc(r.limite)}</p></div>`;
  if (r.base) {
    corpo.innerHTML = '<p class="lead">Abrindo a base…</p>';
    leitor.querySelector('.leitor-pe a').textContent = 'Abrir a pasta no GitHub';
    leitor.querySelector('.leitor-pe a').href = 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/' + r.base.pasta;
    return renderBase(c, r, corpo, chave);
  }
  try {
    const txt = await baixar(caminhoRepo(url));
    if (leitorChave !== chave) return;
    if (estado.ler === 'dados') { corpo.innerHTML = aviso + csvHTML(txt); return; }
    const { html, secoes } = mdHTML(txt);
    corpo.innerHTML = aviso + html;
    irParaItem();
    if (secoes.length > 1) {
      const nav = leitor.querySelector('.leitor-secoes');
      nav.innerHTML = secoes.map(s => `<button data-alvo="${s.id}">${esc(s.nome)}${s.n != null ? ` <b>${s.n}</b>` : ''}</button>`).join('');
      nav.hidden = false;
    }
  } catch {
    if (leitorChave !== chave) return;
    corpo.innerHTML = `<p class="lead">Não deu para abrir o relatório aqui. Ele continua disponível no GitHub.</p><a class="botao" href="${url}" target="_blank" rel="noopener">Abrir o arquivo no GitHub</a>`;
  }
}
function irParaItem() {
  if (estado.item == null) return;
  const el = leitor.querySelector('#item-' + estado.item);
  if (!el) return;
  leitor.querySelectorAll('.filtros button').forEach((x, i) => x.setAttribute('aria-pressed', i === 0));
  leitor.querySelectorAll('.cartao[data-nivel]').forEach(c => { c.hidden = false; });
  el.scrollIntoView({ block: 'start' });
  el.classList.remove('marcado'); void el.offsetWidth; el.classList.add('marcado');
  el.focus({ preventScroll: true });
}
leitor.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.ir) ir(b.dataset.ir);
  else if (b.dataset.alvo) leitor.querySelector('#' + b.dataset.alvo)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  else if (b.dataset.filtro != null) {
    const f = b.dataset.filtro;
    b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    leitor.querySelectorAll('.cartao[data-nivel]').forEach(el => { el.hidden = !!f && el.dataset.nivel !== f; });
  }
});
let focoLista = null;
conteudo.addEventListener('pointerover', e => { const b = e.target.closest('[data-foco]'); focoLista = b ? b.dataset.foco : null; });
conteudo.addEventListener('pointerleave', () => { focoLista = null; });
$('#alca').addEventListener('click', () => { painel.classList.toggle('recolhido'); });

// ---------- Rotas da página ----------
let painelChave = null;
function ir(h) { if (location.hash === h) aoMudar(); else location.hash = h; }
function aoMudar(primeira) {
  if (typeof esconderDica === 'function') esconderDica();
  const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  let dest;
  if (partes[0] === 'regiao' && GRUPOS.find(g => g.id === partes[1])) {
    Object.assign(estado, { vista: 'regiao', regiao: partes[1], cidade: null, rel: null, ler: null });
    dest = camGrupo(GRUPOS.find(g => g.id === partes[1]).cidades);
  } else if (partes[0] && mun[partes[0]]) {
    const mudouCidade = estado.cidade !== partes[0];
    const c = CIDADES.find(x => x.id === partes[0]);
    const rel = partes[1] && c.relatorios.length ? Math.max(0, Math.min(+partes[1] - 1, c.relatorios.length - 1)) : null;
    const ler = rel != null && (partes[2] === 'ler' || partes[2] === 'dados') ? partes[2] : null;
    const item = ler === 'ler' && /^\d+$/.test(partes[3] || '') ? +partes[3] : null;
    Object.assign(estado, { vista: 'cidade', cidade: partes[0], rel, ler, item });
    if (celular()) painel.classList.remove('recolhido');
    dest = mudouCidade || !voo ? camCidade(partes[0]) : null;
  } else {
    Object.assign(estado, { vista: 'geral', cidade: null, regiao: null, rel: null, ler: null });
    if (celular()) painel.classList.add('recolhido');
    dest = camGeral();
  }
  const antes = painelChave;
  painelChave = [estado.vista, estado.cidade, estado.regiao, estado.rel].join('/');
  if (painelChave !== antes) renderPainel();
  renderLeitor();
  const c = CIDADES.find(x => x.id === estado.cidade);
  mostrarDados(c, estado.rel != null ? c?.relatorios[estado.rel] : c?.relatorios.find(r => r.destaques));
  if (primeira) return dest;
  if (dest) voar(dest, estado.vista === 'cidade' ? 2.6 : 2.2);
}
addEventListener('hashchange', () => aoMudar());
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (estado.ler) ir(`#/${estado.cidade}/${estado.rel + 1}`);
  else if (estado.vista === 'cidade' && estado.rel != null) ir('#/' + estado.cidade);
  else if (estado.vista === 'cidade') { const c = CIDADES.find(x => x.id === estado.cidade); ir(c.regiao ? '#/regiao/' + c.regiao : '#/'); }
  else if (estado.vista === 'regiao') ir('#/');
});

// ---------- Clique e passar o mouse no 3D ----------
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
let sobre = null, apertou = null;
function pegar(e) {
  mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const hit = ray.intersectObjects(malhasClicaveis, false)[0];
  return hit ? hit.object.userData.cidade : null;
}
let sobreItem = null;
const dica = $('#dica');
const NOME_ITEM = { vermelho: 'Alerta vermelho', laranja: 'Alerta laranja', amarelo: 'Alerta amarelo', acompanhar: 'Para acompanhar', interno: 'Alerta interno' };
function itemPerto(e, raio) {
  if (!matItens || matItens.uniforms.uRev.value < .5) return null;
  const r = canvas.getBoundingClientRect();
  let melhor = null, dm = raio;
  for (const p of pontosItens) {
    vec.set(p.x, ALT, p.z).project(camera);
    if (vec.z > 1) continue;
    const d = Math.hypot((vec.x + 1) / 2 * r.width - (e.clientX - r.left), (1 - vec.y) / 2 * r.height - (e.clientY - r.top));
    const dd = vermelho(p) ? d - 6 : d; // na dúvida, o vermelho ganha
    if (dd < dm) { dm = dd; melhor = p; }
  }
  return melhor;
}
function mostrarDica(p, e) {
  if (!p) { dica.hidden = true; return; }
  const it = p.item, nivel = it.tipo === 'alerta' ? it.nivel : 'contrato';
  dica.innerHTML = `<span class="nivel n-${nivel}">${it.tipo === 'alerta' ? (NOME_ITEM[it.nivel] || 'Alerta') : 'Contrato monitorado'}</span>
    <b>${esc(it.titulo)}</b><small>${esc(p.cidade.nome)}${it.status ? ', ' + esc(it.status) : ''}. ${estado.vista === 'cidade' && p.cidade.id === estado.cidade ? 'Clique para ler.' : 'Clique para aproximar.'}</small>`;
  dica.hidden = false;
  const w = dica.offsetWidth, h = dica.offsetHeight;
  dica.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - w - 10)}px, ${Math.max(e.clientY - h - 14, 56)}px)`;
}
function esconderDica() { sobreItem = null; dica.hidden = true; }
controls.addEventListener('start', esconderDica);
canvas.addEventListener('wheel', esconderDica, { passive: true });
const legendaMapa = $('#legendaMapa'), legendaBotao = $('#legendaBotao');
legendaBotao.addEventListener('click', () => { const ab = legendaMapa.classList.toggle('aberta'); legendaBotao.setAttribute('aria-expanded', ab); });
controls.addEventListener('start', () => { if (celular()) { legendaMapa.classList.remove('aberta'); legendaBotao.setAttribute('aria-expanded', false); } });
const abrirItem = p => ir(`#/${p.cidade.id}/${p.rel + 1}/ler/${p.item.k}`);
canvas.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  if (e.buttons) { sobreItem = null; dica.hidden = true; return; }
  sobreItem = itemPerto(e, 10);
  if (sobreItem) { ocioso = 0; controls.autoRotate = false; } // o ponto não foge do mouse
  sobre = sobreItem ? null : pegar(e);
  mostrarDica(sobreItem, e);
  canvas.style.cursor = sobreItem || sobre ? 'pointer' : '';
});
canvas.addEventListener('pointerleave', () => { sobreItem = null; dica.hidden = true; });
canvas.addEventListener('pointerdown', e => { apertou = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', e => {
  if (!apertou || Math.hypot(e.clientX - apertou.x, e.clientY - apertou.y) > 6) return;
  const p = (e.pointerType === 'mouse' && sobreItem) || itemPerto(e, e.pointerType === 'mouse' ? 10 : 18);
  dica.hidden = true;
  // Um nível por clique: Brasil -> região -> cidade. O item só abre com a cidade aberta.
  if (p && p.rel >= 0 && estado.vista === 'cidade' && p.cidade.id === estado.cidade) { abrirItem(p); return; }
  const id = p ? p.cidade.id : pegar(e);
  if (id && id !== estado.cidade) aproximar(id);
});
function aproximar(id) {
  const c = CIDADES.find(x => x.id === id);
  const g = c && c.regiao && GRUPOS.find(x => x.id === c.regiao && x.cidades.length > 1);
  if (estado.vista === 'geral' && g) ir('#/regiao/' + g.id);
  else ir('#/' + id);
}

// ---------- Régua de zoom e escala ----------
const regua = $('#regua'), LMIN = Math.log(controls.minDistance), LMAX = Math.log(controls.maxDistance);
let mexendoRegua = false;
function porDist(d) {
  const off = camera.position.clone().sub(controls.target).setLength(d);
  camera.position.copy(controls.target).add(off);
}
regua.addEventListener('input', () => { mexendoRegua = true; voo = null; porDist(Math.exp(LMAX - regua.value / 1000 * (LMAX - LMIN))); });
regua.addEventListener('change', () => { mexendoRegua = false; });
$('#mais').addEventListener('click', () => voar({ ...camAtual(), dist: camAtual().dist / 2.2 }, .7));
$('#menos').addEventListener('click', () => voar({ ...camAtual(), dist: Math.min(controls.maxDistance, camAtual().dist * 2.2) }, .7));
const escala = $('#escala');
function atualizarEscala(dist) {
  const kmPx = 2 * dist * Math.tan(camera.fov * RAD / 2) / innerHeight;
  const alvo = kmPx * 90, p = 10 ** Math.floor(Math.log10(alvo));
  const n = [1, 2, 5, 10].map(k => k * p).filter(v => v <= alvo).pop() || p;
  escala.firstChild.style.width = (n / kmPx).toFixed(0) + 'px';
  escala.lastChild.textContent = (n >= 1 ? n.toLocaleString('pt-BR') + ' km' : Math.round(n * 1000) + ' m');
}

// ---------- Aviso de entrada ----------
const aviso = $('#aviso');
function esconderAviso() { if (!aviso.hidden) aviso.hidden = true; }
$('#fecharAviso').addEventListener('click', esconderAviso);

// ---------- Laço de animação ----------
const relogio = new THREE.Clock();
let tempo = 0, introT = 0;
function redimensionar() {
  if (!renderer) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  for (const t of tags) { t.w = undefined; t.bh = undefined; }
}
addEventListener('resize', redimensionar);

function quadro() {
  const dt = Math.min(relogio.getDelta(), .05);
  tempo += CALMO ? dt * .2 : dt;
  introT = Math.min(1, introT + dt / 3.6);
  passoVoo(dt);
  if (!voo) controls.update();
  ocioso += dt;
  if (!voo && ocioso > 7 && !CALMO && !controls.autoRotate) controls.autoRotate = true;

  const { dist } = camAtual();
  camera.near = Math.max(dist * .01, .05);
  camera.far = dist * 40 + 2000;
  camera.updateProjectionMatrix();
  scene.fog.near = dist * 1.1;
  scene.fog.far = dist * 4.5;
  superficie.position.y = Math.max(.004, dist * .00012);

  // Revela a maquete na abertura
  const rev = easeIO(introT);
  brasil.scale.y = Math.max(.001, rev);
  matUF.opacity = .55 * rev;
  matViz.opacity = .22 * Math.min(1, Math.max(0, (900 - dist) / 600));

  const foco = estado.cidade ? mun[estado.cidade] : null;
  for (const g of grade) {
    g.uniforms.uT.value = tempo;
    g.uniforms.uDist.value = dist;
    g.uniforms.uRevela.value = rev;
    g.uniforms.uPxKm.value = innerHeight / (2 * dist * Math.tan(camera.fov * RAD / 2));
    g.uniforms.uFoco.value.set(foco ? foco.x : controls.target.x, foco ? foco.z : controls.target.z);
  }
  for (const id in mun) {
    const m = mun[id], ativo = id === estado.cidade, quente = ativo || id === sobre || id === focoLista;
    const s = dist * .0006, h = dist * .13;
    m.farol.scale.set(s, h, s);
    m.farol.material.uniforms.uOp.value += (((ativo && estado.vista === 'cidade') ? 0 : quente ? 1.6 : 1) - m.farol.material.uniforms.uOp.value) * .1;
    const f = (tempo * .45 + m.fase) % 1;
    m.pulso.scale.setScalar(dist * .028 * f + .01);
    m.pulso.material.opacity = (1 - f) * .7 * rev;
    for (const malha of m.malha) {
      const mt = malha.material[0];
      mt.emissiveIntensity += ((ativo ? .22 + .1 * Math.sin(tempo * 2.4) : quente ? .18 : 0) - mt.emissiveIntensity) * .1;
    }
    if (m.cortina) {
      const alvoOp = ativo ? .5 : 0;
      const u = m.cortina.material.uniforms;
      u.uOp.value += (alvoOp - u.uOp.value) * .06;
      u.uT.value = tempo;
      const alvoH = ativo ? m.raio * .28 : .001;
      m.pivo.scale.y += (alvoH - m.pivo.scale.y) * .06;
      m.pivo.visible = u.uOp.value > .01;
      m.contorno.material.color.set(ativo ? 0xffd400 : 0xffffff);
    }
    m.tag.el.classList.toggle('foco', quente);
  }
  if (matItens) {
    const u = matItens.uniforms;
    u.uT.value = tempo;
    u.uRev.value = Math.min(1, Math.max(0, (introT - .55) / .3));
    u.uPxKm.value = innerHeight / (2 * dist * Math.tan(camera.fov * RAD / 2));
    u.uSel.value = sobreItem ? pontosItens.indexOf(sobreItem) : -1;
  }
  if (matOnda) {
    const u = matOnda.uniforms, pxKm = innerHeight / (2 * dist * Math.tan(camera.fov * RAD / 2));
    u.uT.value = tempo;
    u.uPxKm.value = pxKm;
    u.uRev.value = matItens.uniforms.uRev.value;
    const s = dist * .0007, h = dist * .07;
    for (const f of feixes) f.scale.set(s, h, s);
    feixes[0].material.uniforms.uOp.value = matItens.uniforms.uRev.value * (estado.ler ? .3 : 1);
  }
  for (const r of rotas) {
    r.mat.uniforms.uT.value = tempo;
    r.mat.uniforms.uOp.value += (((estado.vista === 'geral' && introT > .6) ? 1 : 0) - r.mat.uniforms.uOp.value) * .05;
  }

  renderer.render(scene, camera);
  atualizarTags();
  if (!mexendoRegua) regua.value = (LMAX - Math.log(dist)) / (LMAX - LMIN) * 1000;
  atualizarEscala(dist);
  requestAnimationFrame(quadro);
}

// ---------- Início ----------
const destino = aoMudar(true);
if (renderer) {
  redimensionar();
  const ini = { ...destino, dist: destino.dist * (estado.vista === 'geral' ? 9 : 400), polar: .02, azim: destino.azim - .9 };
  ini.dist = Math.min(ini.dist, 60000);
  aplicarCam(ini.alvo, ini.dist, ini.polar, ini.azim);
  voar(destino, estado.vista === 'geral' ? 3.8 : 4.6);
  requestAnimationFrame(() => document.body.classList.remove('carregando'));
  setTimeout(() => {
    if (sessionStorage.getItem('pp-aviso') || estado.vista !== 'geral') return;
    sessionStorage.setItem('pp-aviso', '1');
    aviso.hidden = false;
    setTimeout(esconderAviso, 9000);
  }, CALMO ? 0 : 4200);
  window.__mapaOk = true;
  quadro();
} else {
  window.__mapaOk = true;
  renderPainel();
}
