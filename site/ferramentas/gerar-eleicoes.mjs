// Gera site/eleicoes/franco-da-rocha.js a partir da base eleitoral do repositório
// (cidades/franco-da-rocha/inteligencia-eleitoral/csv, arquivos oficiais do TSE).
//
// Uso:
//   node site/ferramentas/gerar-eleicoes.mjs
//   node site/ferramentas/gerar-eleicoes.mjs <eleitorado_local_votacao_2016.csv> <..._2020.csv> <..._2024.csv>
//
// Com os três CSVs do TSE "Eleitorado - locais de votação" (dados abertos,
// https://cdn.tse.jus.br/estatistica/sead/odsele/eleitorado_locais_votacao/eleitorado_local_votacao_ANO.zip)
// o script atualiza site/eleicoes/locais-tse.json com a latitude e a longitude oficiais de cada local.
// Sem argumentos, usa o locais-tse.json que já existe.
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const raiz = new URL('../../', import.meta.url);
const BASE = 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/';
const MUNICIPIO_TSE = '64297';
const ANOS = [2016, 2020, 2024];

function csv(texto, sep = ',') {
  const linhas = [];
  let campo = '', linha = [], aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const ch = texto[i];
    if (aspas) {
      if (ch === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (ch === '"') aspas = false;
      else campo += ch;
    } else if (ch === '"') aspas = true;
    else if (ch === sep) { linha.push(campo); campo = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && texto[i + 1] === '\n') i++;
      linha.push(campo); campo = '';
      if (linha.length > 1 || linha[0] !== '') linhas.push(linha);
      linha = [];
    } else campo += ch;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  const [cab, ...resto] = linhas;
  return resto.map(l => Object.fromEntries(cab.map((c, i) => [c, l[i] ?? ''])));
}
const ler = async nome => csv((await readFile(new URL(BASE + nome, raiz), 'utf8')).replace(/^\uFEFF/, ''));

// 1. Coordenadas oficiais dos locais de votação
const arqLocais = new URL('site/eleicoes/locais-tse.json', raiz);
let coords;
if (process.argv.length > 2) {
  coords = { fonte: 'TSE, dados abertos, Eleitorado - locais de votação (eleitorado_local_votacao_ANO.csv)', coletado: new Date().toISOString().slice(0, 10), locais: {} };
  for (const f of process.argv.slice(2)) {
    for (const r of csv((await readFile(f)).toString('latin1'), ';')) {
      if (r.CD_MUNICIPIO !== MUNICIPIO_TSE) continue;
      const id = `${r.AA_ELEICAO}-${r.NR_ZONA}-${r.NR_LOCAL_VOTACAO}`;
      if (coords.locais[id]) continue;
      const lat = +r.NR_LATITUDE, lon = +r.NR_LONGITUDE;
      coords.locais[id] = { lat: lat && lat !== -1 ? lat : null, lon: lon && lon !== -1 ? lon : null, bairro: r.NM_BAIRRO };
    }
  }
  await mkdir(new URL('site/eleicoes/', raiz), { recursive: true });
  await writeFile(arqLocais, JSON.stringify(coords, null, 1));
  console.log('locais-tse.json:', Object.keys(coords.locais).length, 'locais');
} else {
  coords = JSON.parse(await readFile(arqLocais, 'utf8'));
}

// 2. Base do repositório
const [candidaturas, votosLocal, locais, concentracao, legenda, partidosAno] = await Promise.all(
  ['candidaturas.csv', 'votos_por_local.csv', 'locais_votacao.csv', 'indice_concentracao.csv', 'votos_legenda_branco_nulo.csv', 'partidos_por_ano.csv'].map(ler));

const pessoas = {};   // candidato_id -> índice
const P = [];         // pessoas: [nome_completo]
const C = [];         // candidaturas: [ano, pessoa, nome_urna, numero, partido, votos, ranking, situacao, sq]
const idxC = {};      // `${ano}:${sq}` -> índice
for (const r of candidaturas) {
  if (!(r.candidato_id in pessoas)) { pessoas[r.candidato_id] = P.length; P.push(r.nome_completo); }
  idxC[`${r.ano}:${r.sq_candidato}`] = C.length;
  C.push([+r.ano, pessoas[r.candidato_id], r.nome_urna, r.numero, r.partido_sigla, +r.votos_nominais || 0, +r.ranking_municipal || 0, r.situacao_totalizacao, r.sq_candidato]);
}

const L = [];         // locais: [ano, nome, endereco, bairro, lat, lon, secoes, zona, nr]
const idxL = {};
for (const r of locais) {
  const c = coords.locais[r.local_id] || {};
  idxL[r.local_id] = L.length;
  L.push([+r.ano, r.nome_local, r.endereco, c.bairro || '', c.lat ?? null, c.lon ?? null, +r.secoes, r.zona, r.nr_local]);
}

const V = [];         // votos: [candidatura, local, votos]
const validosLocal = {};
for (const r of votosLocal) {
  const ci = idxC[`${r.ano}:${r.sq_candidato}`], li = idxL[r.local_id];
  if (ci === undefined || li === undefined) continue;
  V.push([ci, li, +r.votos]);
  validosLocal[li] = +r.votos_nominais_validos_local;
}

const H = {};         // concentração por candidatura
for (const r of concentracao) {
  const ci = idxC[`${r.ano}:${r.sq_candidato}`];
  if (ci === undefined) continue;
  H[ci] = [+r.hhi, +r.pct_top1_local, +r.pct_top3_locais, +r.pct_top5_locais, +r.locais_com_voto, r.perfil];
}

const resumo = {};
for (const ano of ANOS) {
  const cs = C.filter(c => c[0] === ano);
  resumo[ano] = {
    candidaturas: cs.length,
    eleitos: cs.filter(c => /^ELEITO/.test(c[7])).length,
    locais: L.filter(l => l[0] === ano).length,
    votosNominais: cs.reduce((s, c) => s + c[5], 0),
    legenda: legenda.filter(r => +r.ano === ano && r.tipo_voto === 'legenda').reduce((s, r) => s + +r.votos, 0),
    branco: legenda.filter(r => +r.ano === ano && r.tipo_voto === 'branco').reduce((s, r) => s + +r.votos, 0),
    nulo: legenda.filter(r => +r.ano === ano && r.tipo_voto === 'nulo').reduce((s, r) => s + +r.votos, 0)
  };
}
const partidos = Object.fromEntries(partidosAno.map(r => [r.partido_sigla, r.partido_nome]));

const saida = `// Gerado por site/ferramentas/gerar-eleicoes.mjs em ${new Date().toISOString().slice(0, 10)}.
// Fonte: TSE, dados abertos (candidaturas, votos por município e zona, votos por seção e locais de votação),
// eleições para vereador de Franco da Rocha (município TSE ${MUNICIPIO_TSE}), 1º turno de 2016, 2020 e 2024.
// Base completa em ${BASE}
window.ELEICOES = ${JSON.stringify({
  cidade: 'Franco da Rocha', ibge: '3516408', anos: ANOS,
  fonte: 'Tribunal Superior Eleitoral, dados abertos: consulta_cand, votacao_candidato_munzona, votacao_secao e eleitorado_local_votacao de 2016, 2020 e 2024',
  coletado: '19/12/2026', coordenadas: coords.fonte,
  pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/' + BASE.replace('csv/', ''),
  resumo, partidos, P, C, L, V, H, validosLocal
})};
`;
await writeFile(new URL('site/eleicoes/franco-da-rocha.js', raiz), saida);
const semCoord = L.filter(l => l[4] === null).length;
console.log(`franco-da-rocha.js: ${(saida.length / 1024).toFixed(0)} KB, ${C.length} candidaturas, ${L.length} locais (${semCoord} sem coordenada), ${V.length} votos por local`);
