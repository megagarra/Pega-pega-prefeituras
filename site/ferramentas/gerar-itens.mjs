// Gera site/itens.js: um ponto no mapa para cada alerta e contrato monitorado dos espaços de fiscalização.
// Uso:  node site/ferramentas/gerar-itens.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { PADRAO_ESPACO, montarItens, textoItensJs } from './itens-lib.mjs';

const raiz = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
process.chdir(raiz);
const caminhos = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'cidades'], { encoding: 'utf8' })
  .split('\n').filter(f => PADRAO_ESPACO.test(f));
const dados = montarItens(caminhos.map(caminho => ({ caminho, texto: readFileSync(caminho, 'utf8') })));
writeFileSync('site/itens.js', textoItensJs(dados));
const total = Object.values(dados).reduce((s, d) => s + d.itens.length, 0);
console.log(`site/itens.js: ${total} itens em ${Object.keys(dados).length} cidades.`);
