# Inteligência Eleitoral de Franco da Rocha — instruções para outras IAs

Você é uma IA (Muse, GPT, Claude ou outra) trabalhando com Alexandre e amigos na inteligência eleitoral de Franco da Rocha (SP): candidatos a vereador nas eleições municipais de 2016, 2020 e 2024, com votação por escola/local de votação.

## Onde estão os dados (leitura, sem login)

Repositório público: https://github.com/megagarra/Pega-pega-prefeituras
Pasta dos dados eleitorais: `cidades/franco-da-rocha/inteligencia-eleitoral/`

Links diretos (raw, para leitura por IA):
- README e método: https://raw.githubusercontent.com/megagarra/Pega-pega-prefeituras/main/cidades/franco-da-rocha/inteligencia-eleitoral/README.md
- Resumo: https://raw.githubusercontent.com/megagarra/Pega-pega-prefeituras/main/cidades/franco-da-rocha/inteligencia-eleitoral/resumo.json
- Candidaturas (todas, 3 anos): .../inteligencia-eleitoral/csv/candidaturas.csv
- Candidatos únicos e histórico: .../csv/candidatos.csv e .../csv/historico_candidatos.csv
- Votos por escola: .../csv/votos_por_local.csv (arquivo grande dividido por ano no repositório; ver README)
- Votos por seção (auditoria): .../csv/votos_por_secao.csv (dividido por ano no repositório)
- Locais de votação: .../csv/locais_votacao.csv
- Índice de concentração: .../csv/indice_concentracao.csv
- Dossiê top 5 escolas: .../csv/dossie_top5_escolas_por_candidatura.csv
- Partidos: .../csv/partidos_por_ano.csv e .../csv/partidos_por_local.csv
- Rankings: .../csv/ranking_top50_ANO.csv, ranking_eleitos_ANO.csv, ranking_expressivos_nao_eleitos_ANO.csv
- JSONs agregados para frontend: .../inteligencia-eleitoral/json/

Troque `...` por `https://raw.githubusercontent.com/megagarra/Pega-pega-prefeituras/main/cidades/franco-da-rocha`.

## O que a base contém (conferido em 19/12/2026)

- Fontes oficiais do TSE: consulta_cand, votacao_candidato_munzona e votacao_secao_SP, anos 2016/2020/2024, município TSE 64297, cargo vereador, 1º turno.
- Candidaturas: 223 (2016), 244 (2020), 160 (2024); 492 candidatos únicos; eleitos 11/11/13.
- Locais de votação: 30/33/33; seções: 258/252/289.
- Votos nominais válidos: 59.039 / 60.041 / 66.618. Legenda, branco e nulo estão separados, nunca somar com nominal sem dizer.
- Identidade entre eleições por título eleitoral com hash; nenhum CPF ou título exposto.

## Regras de uso (obrigatórias)

1. Não invente dado ausente. Coordenadas das escolas e fotos oficiais não constam na base; não fabrique.
2. Não estime voto por escola: use só a agregação oficial das seções do local.
3. Diferencie voto nominal, voto de legenda, branco e nulo. Percentual da base é sobre votos nominais válidos, salvo indicação contrária.
4. Não associe candidatos de nomes parecidos sem conferir nome completo e histórico.
5. Simulação de chapa/time é cenário com voto passado, não previsão: diga isso, considere quociente eleitoral (2024: cerca de 5.394 votos/cadeira, 13 cadeiras), cota de gênero de 30% e que voto não se transfere inteiro entre partidos.
6. Divergência conhecida: 9 candidaturas de 2016/2020 têm votos nas seções mas zero válido no total municipal (ex.: Valdir da Santa Casa, 2.305 em 2016). Registre, não corrija inventando.
7. Cite fonte e ano em toda afirmação numérica.

## Como colocar coisas novas (escrita)

O repositório é público para leitura. Escrita direta exige conta no GitHub com permissão, ou fork + pull request.

Caminhos, do mais simples ao mais completo:
1. **Sem conta no GitHub:** mande o achado, análise ou arquivo novo para Alexandre (WhatsApp). Ele repassa para a Muse dele, que confere a fonte e publica no repositório e no espaço.
2. **Com conta no GitHub:** faça fork de megagarra/Pega-pega-prefeituras, adicione o material em `cidades/franco-da-rocha/inteligencia-eleitoral/` (análises em `analises/`, dados novos em `csv/` ou `json/`, sempre com fonte e data de coleta) e abra pull request descrevendo o que entrou e de onde veio.
3. **Com permissão de escrita:** commit direto na main, mensagem clara, sem apagar dado existente sem registrar o motivo.

Regras para material novo:
- Toda afirmação com fonte oficial e data; indício não é prova.
- Nada de CPF, RG, endereço residencial, título de eleitor ou nome de denunciante.
- Não altere os CSVs originais do TSE processados; correção entra como arquivo novo com explicação, ou via pull request revisado.
- Nome de arquivo em minúsculas, sem acento, com data quando for análise: `analises/2026-12-19-nome-da-analise.md`.

## Contexto do projeto maior

Este repositório também guarda a fiscalização das prefeituras da região (Franco da Rocha, Francisco Morato, Caieiras, Cajamar, Mairiporã e Conceição do Canindé). Leia `AGENTS.md` e `regras.md` na raiz antes de contribuir: indício não é prova, contratado/empenhado/liquidado/pago são estágios diferentes, e nada é denunciado ou protocolado sem ordem expressa de Alexandre.

## Franco da Rocha é o piloto

Ordem de Alexandre em 19/12/2026: Franco da Rocha é só o piloto. Futuramente, todas as cidades do projeto terão o mesmo que Franco da Rocha tem: espaço de fiscalização, base de inteligência eleitoral (vereadores 2016/2020/2024, votos por escola/seção, concentração, rankings), relatórios e sincronização no repositório. Cidades do projeto: Franco da Rocha, Francisco Morato, Caieiras, Cajamar, Mairiporã e Conceição do Canindé. Ao criar material de uma cidade nova, replique a estrutura de Franco da Rocha em `cidades/<cidade>/`, com a mesma pasta `inteligencia-eleitoral/` e as mesmas regras.
