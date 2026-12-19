// Lê os itens (alertas e contratos monitorados) da exportação do espaço de fiscalização.
// Usado por gerar-itens.mjs, que escreve site/itens.js, e por verificar-site.mjs, que confere se está em dia.

export const PADRAO_ESPACO = /^cidades\/([^/]+)\/relatorios\/espaco-completo-[^/]*\.md$/;

export function itensDoMarkdown(txt) {
  const itens = [];
  let secao = '', k = -1, atual = null;
  for (const linha of txt.replace(/\r/g, '').split('\n')) {
    let m;
    if ((m = linha.match(/^## (.+)/))) {
      secao = /^alertas/i.test(m[1]) ? 'alerta' : /^contratos/i.test(m[1]) ? 'contrato' : '';
      atual = null;
      continue;
    }
    if ((m = linha.match(/^#{3,} (?:\[([^\]]+)\]\s*)?(.+)/))) {
      k++; // conta todos os cartões do arquivo, na mesma ordem do leitor do site
      atual = null;
      if (!secao) continue;
      atual = { k, tipo: secao, titulo: m[2].trim() };
      if (secao === 'alerta') atual.nivel = (m[1] || 'sem nível').trim().toLowerCase();
      itens.push(atual);
      continue;
    }
    if (atual && (m = linha.match(/^\s*[-*] \*\*Status:\*\*\s*(.+)/))) atual.status = m[1].trim();
  }
  return itens;
}

// arquivos: [{ caminho, texto }]. Se uma cidade tiver mais de uma exportação, vale a mais recente pelo nome.
export function montarItens(arquivos) {
  const out = {};
  for (const { caminho, texto } of arquivos.slice().sort((a, b) => a.caminho.localeCompare(b.caminho))) {
    const m = caminho.match(PADRAO_ESPACO);
    if (m) out[m[1]] = { arquivo: caminho, itens: itensDoMarkdown(texto) };
  }
  return out;
}

export const textoItensJs = dados =>
  '// Gerado por site/ferramentas/gerar-itens.mjs a partir de cidades/*/relatorios/espaco-completo-*.md.\n' +
  '// Não edite à mão: rode  node site/ferramentas/gerar-itens.mjs\n' +
  `window.ITENS = ${JSON.stringify(dados, null, 1)};\n`;
