# Pega-pega Prefeituras

Fiscalização cidadã de prefeituras com dados oficiais públicos.

Este repositório é público e guarda somente material provado e liberado para publicação: dados de fontes oficiais, relatórios fechados e o método de trabalho. Investigação em andamento não entra aqui.

## Cidades
- Franco da Rocha (SP)
- Francisco Morato (SP)
- Caieiras (SP)
- Cajamar (SP)
- Mairiporã (SP)
- Conceição do Canindé (PI)
- Roncador (PR)

## Como participar
Qualquer pessoa pode ler. Quem tiver um achado com documento oficial pode enviar ao mantenedor, que confere a fonte antes de publicar. Assistentes de IA (Muse, GPT, Claude ou outro) podem ler este repositório pela URL e seguir as instruções em INSTRUCOES-PARA-AS-IAS.md.

## Site
A pasta `site/` tem o mapa 3D (Three.js) com os limites oficiais do IBGE: o Brasil em maquete, cada prefeitura fiscalizada em relevo no lugar real e os destaques de cada relatório presos ao município. Os dados ficam em `site/data.js` e só podem repetir o que já está nos relatórios de `cidades/`.

Para pôr uma prefeitura nova no mapa:
1. acrescente a cidade em `site/data.js` com o código IBGE (`ibge`), `lat` e `lon`; cidades vizinhas podem ser agrupadas numa `regiao`;
2. rode `node site/ferramentas/gerar-geo.mjs` para baixar o limite do município da API de malhas do IBGE (gera `site/geo.js`).

Cada alerta e contrato monitorado dos espaços de fiscalização (`cidades/*/relatorios/espaco-completo-*.md`) vira um ponto no mapa, dentro do limite da cidade; a posição não indica endereço. Quando um espaço mudar, rode `node site/ferramentas/gerar-itens.mjs` (gera `site/itens.js`). A trava confere se os pontos estão em dia.

### Regra: dado no git = dado no site
Todo dado novo que entra no git precisa estar no site no mesmo commit (regra 8 de `regras.md`): relatório em `arquivo`, planilha de `dados/` em `dados`, qualquer outro arquivo dentro de `cidades/` (como a base de eleições de Franco da Rocha) em `base.arquivos`, cidade nova no mapa e alerta com o mesmo nível. A trava `node site/ferramentas/verificar-site.mjs` confere isso antes de cada commit e no GitHub a cada push. Depois de clonar, ligue a trava local uma vez:

```
git config core.hooksPath .githooks
```
