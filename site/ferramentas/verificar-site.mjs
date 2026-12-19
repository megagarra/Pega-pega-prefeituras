// Trava: todo dado que entra no git precisa estar no site.
//
// Confere, contra site/data.js (a versão que vai no commit):
//   - cada pasta cidades/<id>/ tem a cidade no mapa (id e "pasta");
//   - cada relatório cidades/<id>/relatorios/*.md aparece em "arquivo"
//     (só resumo-inicial.md, que é texto de abertura, fica de fora);
//   - cada arquivo de cidades/<id>/dados/ aparece em "dados";
//   - qualquer outro arquivo dentro de cidades/<id>/ (uma base de dados numa
//     pasta nova, por exemplo) aparece no site; ficam de fora só o README.md da
//     cidade, alertas-publicos.md e .gitkeep;
//   - cada arquivo de cruzamentos/ (menos README.md) aparece no site;
//   - alerta em alertas-publicos.md (título "## Amarelo …", "## Vermelho …")
//     aparece no mapa com o mesmo nível;
//   - os pontos do mapa (site/itens.js) batem com os alertas e contratos dos
//     espaços de fiscalização (cidades/*/relatorios/espaco-completo-*.md).
//
// Uso:  node site/ferramentas/verificar-site.mjs
// Roda sozinho antes de cada commit (.githooks/pre-commit) e no GitHub.
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
import { PADRAO_ESPACO, montarItens, textoItensJs } from './itens-lib.mjs';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const raiz = git('rev-parse', '--show-toplevel').trim();
process.chdir(raiz);

// Arquivos que vão no commit (o índice do git, com os novos já adicionados).
const arquivos = git('ls-files', '--cached', '-z').split('\0').filter(Boolean)
  .filter(f => { try { git('cat-file', '-e', ':' + f); return true; } catch { return false; } });

let dataJs;
try { dataJs = git('show', ':site/data.js'); } catch { dataJs = git('show', 'HEAD:site/data.js'); }
const ctx = { window: {} };
vm.runInNewContext(dataJs, ctx, { filename: 'site/data.js' });
const CIDADES = ctx.window.CIDADES || [];

const refs = { arquivo: new Set(), dados: new Set(), todos: new Set() };
const caminho = url => String(url).replace(/^https:\/\/github\.com\/[^/]+\/[^/]+\/(blob|tree)\/[^/]+\//, '');
(function varre(o, chave) {
  if (Array.isArray(o)) return o.forEach(x => varre(x, chave));
  if (o && typeof o === 'object') return Object.entries(o).forEach(([k, v]) => varre(v, k));
  if (typeof o === 'string' && /^(https?:|cidades\/|cruzamentos\/)/.test(o)) {
    const c = caminho(o);
    refs.todos.add(c);
    if (refs[chave]) refs[chave].add(c);
  }
})(CIDADES);

const erros = [];
const porId = new Map(CIDADES.map(c => [c.id, c]));
const pastas = [...new Set(arquivos.filter(f => f.startsWith('cidades/')).map(f => f.split('/')[1]))];

for (const id of pastas) {
  const c = porId.get(id);
  if (!c) { erros.push(`cidades/${id}/ não está no mapa: acrescente a cidade em site/data.js (e rode gerar-geo.mjs).`); continue; }
  if (!c.pasta || !caminho(c.pasta).startsWith(`cidades/${id}/`)) erros.push(`${id}: falta "pasta" apontando para cidades/${id}/ em site/data.js.`);

  const alertas = arquivos.includes(`cidades/${id}/alertas-publicos.md`) ? git('show', `:cidades/${id}/alertas-publicos.md`) : '';
  const niveis = [...alertas.matchAll(/^##\s+(amarelo|laranja|vermelho)\b/gim)].map(m => m[1].toLowerCase());
  if (niveis.length) {
    const ordem = ['amarelo', 'laranja', 'vermelho'];
    const maior = niveis.sort((a, b) => ordem.indexOf(b) - ordem.indexOf(a))[0];
    if (c.alerta !== maior) erros.push(`${id}: alertas-publicos.md tem alerta ${maior}, mas o mapa mostra alerta: ${JSON.stringify(c.alerta)}.`);
  }
}

for (const f of arquivos) {
  const p = f.split('/');
  if (p[0] === 'cidades' && p[2] === 'relatorios' && p.length === 4 && f.endsWith('.md') && p[3] !== 'resumo-inicial.md') {
    if (!refs.arquivo.has(f)) erros.push(`${f} não está no site: ponha num relatório de site/data.js em "arquivo".`);
  } else if (p[0] === 'cidades' && p[2] === 'dados' && p.length >= 4 && p.at(-1) !== '.gitkeep') {
    if (!refs.dados.has(f)) erros.push(`${f} não está no site: ponha no relatório correspondente de site/data.js em "dados".`);
  } else if (p[0] === 'cidades' && p.length >= 3 && p.at(-1) !== '.gitkeep' && p.at(-1) !== 'resumo-inicial.md'
    && !(p.length === 3 && (p[2] === 'README.md' || p[2] === 'alertas-publicos.md'))) {
    if (!refs.todos.has(f)) erros.push(`${f} não está no site: ligue o arquivo a um relatório ou base de site/data.js (base.arquivos).`);
  } else if (p[0] === 'cruzamentos' && p.length >= 2 && p.at(-1) !== 'README.md' && p.at(-1) !== '.gitkeep') {
    if (!refs.todos.has(f)) erros.push(`${f} não está no site: ligue o cruzamento a um relatório em site/data.js.`);
  }
}

// O que o site aponta precisa existir no repositório.
for (const r of refs.todos) {
  if (!/^(cidades|cruzamentos)\//.test(r)) continue;
  const existe = r.endsWith('/') ? arquivos.some(f => f.startsWith(r)) : arquivos.includes(r);
  if (!existe) erros.push(`site/data.js aponta para ${r}, que não está no repositório.`);
}

// Os pontos do mapa precisam bater com os espaços de fiscalização.
const espacos = arquivos.filter(f => PADRAO_ESPACO.test(f)).map(caminho => ({ caminho, texto: git('show', ':' + caminho) }));
const esperado = textoItensJs(montarItens(espacos)).replace(/\r/g, '');
let atual = '';
try { atual = git('show', ':site/itens.js').replace(/\r/g, ''); } catch { /* ainda não existe */ }
if (atual !== esperado) erros.push('site/itens.js não bate com os espaços de fiscalização: rode  node site/ferramentas/gerar-itens.mjs  e adicione o arquivo.');

if (erros.length) {
  console.error('\nDado no git que não está no site (regra 8 de regras.md):\n');
  for (const e of erros) console.error('  - ' + e);
  console.error('\nCorrija e adicione de novo (git add).\n');
  process.exit(1);
}
const nItens = (esperado.match(/"tipo":/g) || []).length;
const nBase = arquivos.filter(f => f.startsWith('cidades/') && refs.todos.has(f) && !refs.arquivo.has(f) && !refs.dados.has(f)).length;
console.log(`Site em dia: ${pastas.length} cidades, ${refs.arquivo.size} relatórios, ${refs.dados.size} planilhas, ${nBase} arquivos de bases de dados e ${nItens} pontos no mapa.`);
