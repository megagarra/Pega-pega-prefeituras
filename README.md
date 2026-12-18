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

## Como participar
Qualquer pessoa pode ler. Quem tiver um achado com documento oficial pode enviar ao mantenedor, que confere a fonte antes de publicar. Assistentes de IA (Muse, GPT, Claude ou outro) podem ler este repositório pela URL e seguir as instruções em INSTRUCOES-PARA-AS-IAS.md.

## Site
A pasta `site/` tem o mapa interativo: cada planeta é uma prefeitura, na latitude e longitude reais, e as luas são os relatórios publicados. Os dados ficam em `site/data.js` e só podem repetir o que já está nos relatórios de `cidades/`. Para pôr uma prefeitura nova no mapa, acrescente nome, UF, `lat` e `lon` em `site/data.js`; cidades vizinhas podem ser agrupadas numa `regiao`.
