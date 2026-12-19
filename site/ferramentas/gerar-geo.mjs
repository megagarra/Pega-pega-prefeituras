// Gera site/geo.js com os limites oficiais do IBGE (API de malhas v3).
// Uso:  node site/ferramentas/gerar-geo.mjs
// Lê os códigos "ibge" de site/data.js e baixa:
//   - os 27 estados (qualidade intermediária), para o mapa do Brasil;
//   - o limite de cada município fiscalizado (qualidade máxima);
//   - os municípios vizinhos de cada um (qualidade intermediária), só como contexto.
// Fonte: IBGE, https://servicodados.ibge.gov.br/api/docs/malhas?versao=3
import { readFile, writeFile } from 'node:fs/promises';
import vm from 'node:vm';

const raiz = new URL('..', import.meta.url);
const API = 'https://servicodados.ibge.gov.br/api/v3/malhas';
const GJ = 'formato=application/vnd.geo%2Bjson';
const RAIO_VIZINHOS = 0.45; // graus em volta da cidade

const ctx = { window: {} };
vm.runInNewContext(await readFile(new URL('data.js', raiz), 'utf8'), ctx);
const cidades = ctx.window.CIDADES.filter(c => c.ibge);

async function baixar(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} em ${url}`);
  return r.json();
}

// Polígonos como listas de anéis [[lon,lat],...], com 4 casas decimais (≈ 11 m).
function aneis(geom) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  return polys.map(p => p.map(anel => anel.map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)])));
}
function centro(polys) {
  let sx = 0, sy = 0, n = 0;
  for (const p of polys) for (const [x, y] of p[0]) { sx += x; sy += y; n++; }
  return [sx / n, sy / n];
}

const ufs = (await baixar(`${API}/paises/BR?${GJ}&qualidade=intermediaria&intrarregiao=UF`))
  .features.map(f => ({ c: f.properties.codarea, p: aneis(f.geometry) }));

const municipios = {};
const vizinhos = {};
const malhasUF = {};
for (const c of cidades) {
  const m = await baixar(`${API}/municipios/${c.ibge}?${GJ}&qualidade=maxima`);
  municipios[c.ibge] = aneis(m.features[0].geometry);
  const uf = c.ibge.slice(0, 2);
  malhasUF[uf] ??= await baixar(`${API}/estados/${uf}?${GJ}&qualidade=intermediaria&intrarregiao=municipio`);
  const [cx, cy] = centro(municipios[c.ibge]);
  for (const f of malhasUF[uf].features) {
    const cod = f.properties.codarea;
    if (vizinhos[cod]) continue;
    const p = aneis(f.geometry);
    const [x, y] = centro(p);
    if (Math.hypot(x - cx, y - cy) < RAIO_VIZINHOS) vizinhos[cod] = p;
  }
  console.log('ok', c.nome, c.ibge);
}
for (const cod of Object.keys(municipios)) delete vizinhos[cod];

const saida = `// Gerado por site/ferramentas/gerar-geo.mjs em ${new Date().toISOString().slice(0, 10)}.
// Fonte: IBGE, API de malhas territoriais v3. Coordenadas em graus (lon, lat).
window.GEO = ${JSON.stringify({ ufs, municipios, vizinhos: Object.values(vizinhos) })};
`;
await writeFile(new URL('geo.js', raiz), saida);
console.log('geo.js:', (saida.length / 1024).toFixed(0), 'KB,', Object.keys(vizinhos).length, 'vizinhos');
