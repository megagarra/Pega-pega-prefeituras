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
const estado = { vista: 'geral', cidade: null, rel: 0, aba: 'lugar', regiao: null };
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
function itemCidade(c) {
  const reg = REGIOES.find(r => r.id === c.regiao);
  return `<li><button class="item ${c.alerta ? 'alerta-' + c.alerta : ''} ${c.relatorios.length ? '' : 'vazio'}" data-ir="#/${c.id}" data-foco="${c.id}">
    <span class="mais">+</span><span class="nome">${esc(c.nome)}<small>${c.uf}${reg ? ', ' + esc(reg.nome) : ''}</small></span><span class="qtd">${nRel(c)}</span></button></li>`;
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
    else h += `<ul class="lista">${CIDADES.flatMap(c => c.relatorios.map((r, i) => `<li><button class="item" data-ir="#/${c.id}/${i + 1}" data-foco="${c.id}"><span class="mais">+</span><span class="nome">${esc(r.titulo)}<small>${esc(c.nome)}, ${c.uf}</small></span><span class="qtd"></span></button></li>`)).join('')}</ul>`;
    h += `<p class="nota">Indício não é prova. Cada número traz a fonte oficial e a data de cobertura, e passa pelo mantenedor antes de entrar aqui.</p>`;
  } else if (estado.vista === 'regiao') {
    const g = GRUPOS.find(g => g.id === estado.regiao);
    h = `<button class="voltar" data-ir="#/">← Todas as prefeituras</button>
      <h1 class="titulo">${esc(g.regiao ? g.regiao.nome : g.cidades.length + ' prefeituras')}</h1>
      <p class="sub">${g.cidades.length} prefeituras${g.regiao?.sub ? ', ' + esc(g.regiao.sub) : ''}</p>
      <ul class="lista" style="margin-top:22px">${g.cidades.slice().sort((a, b) => b.relatorios.length - a.relatorios.length).map(itemCidade).join('')}</ul>`;
  } else {
    const c = CIDADES.find(x => x.id === estado.cidade);
    const reg = REGIOES.find(r => r.id === c.regiao);
    h = `<button class="voltar" data-ir="${reg ? '#/regiao/' + reg.id : '#/'}">← ${reg ? esc(reg.nome) : 'Todas as prefeituras'}</button>
      <h1 class="titulo">${esc(c.nome)}</h1>
      <p class="sub">${c.uf === 'SP' ? 'São Paulo' : c.uf === 'PI' ? 'Piauí' : c.uf}${reg ? ', ' + esc(reg.sub || reg.nome) : ''}</p>
      ${c.alerta ? `<span class="selo ${c.alerta}">Alerta ${c.alerta}</span>` : ''}`;
    if (!c.relatorios.length) {
      h += `<p class="vazio-txt">Ainda não há relatório publicado para ${esc(c.nome)}. Os achados só entram aqui depois de conferidos.</p>
        <a class="ler" href="${c.pasta}" target="_blank" rel="noopener">Ver a pasta da cidade</a>`;
    } else {
      h += `<div class="relatorios">${c.relatorios.map((r, i) => relHTML(r, i, i === estado.rel)).join('')}</div>`;
    }
  }
  conteudo.innerHTML = h;
  conteudo.scrollTop = 0;
}
function relHTML(r, i, aberto) {
  let b = '';
  if (aberto) {
    b += `<div class="fatos">${(r.fatos || []).map(f => `<div class="fato"><b>${esc(f.v)}</b><span>${esc(f.d)}</span></div>`).join('')}</div>`;
    if (r.estagios) {
      const e = r.estagios, pct = Math.min(100, e.pago / e.contratado * 100);
      b += `<div class="estagios"><dl><dt>Contratado</dt><dd>${esc(e.contratadoTxt)}</dd><dt>Pago ${esc(e.pagoAte)}</dt><dd>${esc(e.pagoTxt)}</dd></dl>
        <div class="barra" role="img" aria-label="Pago: ${pct.toFixed(0)}% do contratado"><i style="width:${pct}%"></i></div><p>${esc(e.faltam)}</p></div>`;
    }
    if (r.alerta) b += `<p class="caixa-alerta ${r.alerta.nivel}"><b>Alerta ${esc(r.alerta.nivel)}.</b> ${esc(r.alerta.texto)}</p>`;
    b += `<div class="meta"><div><h3>Fonte</h3>${esc(r.fonte)}</div><div><h3>Cobertura</h3>${esc(r.cobertura)}</div><div><h3>O que isto não prova</h3>${esc(r.limite)}</div></div>
      <a class="ler" href="${r.arquivo}" target="_blank" rel="noopener">Ler o relatório completo</a>${r.dados ? `
      <a class="ler dados" href="${r.dados}" target="_blank" rel="noopener">Ver os dados (CSV)</a>` : ''}`;
  }
  return `<div class="rel ${aberto ? 'aberto' : ''}"><button class="item" data-rel="${i}" aria-expanded="${aberto}"><span class="mais">${aberto ? '−' : '+'}</span><span class="nome">${esc(r.titulo)}<small>${esc(r.cobertura)}</small></span><span class="qtd"></span></button><div class="corpo">${b}</div></div>`;
}
conteudo.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.ir) ir(b.dataset.ir);
  else if (b.dataset.aba) { estado.aba = b.dataset.aba; renderPainel(); }
  else if (b.dataset.rel) {
    const i = +b.dataset.rel;
    ir(`#/${estado.cidade}/${i + 1}`);
  }
});
let focoLista = null;
conteudo.addEventListener('pointerover', e => { const b = e.target.closest('[data-foco]'); focoLista = b ? b.dataset.foco : null; });
conteudo.addEventListener('pointerleave', () => { focoLista = null; });
$('#alca').addEventListener('click', () => { painel.classList.toggle('recolhido'); });

// ---------- Rotas da página ----------
function ir(h) { if (location.hash === h) aoMudar(); else location.hash = h; }
function aoMudar(primeira) {
  const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  let dest;
  if (partes[0] === 'regiao' && GRUPOS.find(g => g.id === partes[1])) {
    Object.assign(estado, { vista: 'regiao', regiao: partes[1], cidade: null });
    dest = camGrupo(GRUPOS.find(g => g.id === partes[1]).cidades);
  } else if (partes[0] && mun[partes[0]]) {
    const mudouCidade = estado.cidade !== partes[0];
    const c = CIDADES.find(x => x.id === partes[0]);
    const rel = Math.max(0, Math.min((+partes[1] || 1) - 1, c.relatorios.length - 1));
    Object.assign(estado, { vista: 'cidade', cidade: partes[0], rel });
    if (celular()) painel.classList.remove('recolhido');
    dest = mudouCidade || !voo ? camCidade(partes[0]) : null;
  } else {
    Object.assign(estado, { vista: 'geral', cidade: null, regiao: null });
    if (celular()) painel.classList.add('recolhido');
    dest = camGeral();
  }
  renderPainel();
  const c = CIDADES.find(x => x.id === estado.cidade);
  mostrarDados(c, c?.relatorios[estado.rel]);
  if (primeira) return dest;
  if (dest) voar(dest, estado.vista === 'cidade' ? 2.6 : 2.2);
}
addEventListener('hashchange', () => aoMudar());
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (estado.vista === 'cidade') { const c = CIDADES.find(x => x.id === estado.cidade); ir(c.regiao ? '#/regiao/' + c.regiao : '#/'); }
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
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { sobre = pegar(e); canvas.style.cursor = sobre ? 'pointer' : ''; } });
canvas.addEventListener('pointerdown', e => { apertou = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', e => {
  if (!apertou || Math.hypot(e.clientX - apertou.x, e.clientY - apertou.y) > 6) return;
  const id = pegar(e);
  if (id && id !== estado.cidade) ir('#/' + id);
});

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
