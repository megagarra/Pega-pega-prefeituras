# Inteligência Eleitoral — Franco da Rocha (vereadores 2016, 2020, 2024)

Base estruturada para o frontend de Alexandre. Sem dashboard nesta entrega, por ordem dele.

## Fontes oficiais TSE (baixadas em 19/12/2026)
- consulta_cand_ANO.zip — cadastro de candidaturas
- votacao_candidato_munzona_ANO.zip — votos nominais por município/zona
- votacao_secao_ANO_SP.zip — votos por seção, com nome e endereço do local de votação
URLs: https://cdn.tse.jus.br/estatistica/sead/odsele/<conjunto>/<arquivo>
Filtro: município TSE 64297 (FRANCO DA ROCHA), cargo VEREADOR, 1º turno.

## Cobertura conferida
- Candidaturas: 223 (2016), 244 (2020), 160 (2024); 492 candidatos únicos.
- Eleitos: 11 (2016), 11 (2020), 13 (2024).
- Locais de votação: 30 (2016), 33 (2020), 33 (2024); seções: 258, 252, 289.
- Votos nominais válidos: 59.039 (2016), 60.041 (2020), 66.618 (2024).
- Novos em 2024 (sem disputa anterior nas 3 eleições): 96 candidaturas.
- Renovação: 2016→2020, 4 reeleitos de 11; 2020→2024, 8 reeleitos, Câmara de 11 para 13 cadeiras.

## Arquivos
- csv/candidaturas.csv — todas as candidaturas, votos, ranking, situação, partido/coligação/federação
- csv/candidatos.csv — pessoa única entre eleições (identidade por título eleitoral com hash, sem expor CPF/título)
- csv/historico_candidatos.csv — comparador: votos 2016/2020/2024 e crescimento %
- csv/votos_por_local.csv — candidato x escola/local: votos, % no local, posição no local, % do total do candidato
- csv/votos_por_secao.csv — auditoria: seção a seção, incluindo legenda/branco/nulo (tipo_voto)
- csv/votos_legenda_branco_nulo.csv — legenda por partido e branco/nulo por ano
- csv/locais_votacao.csv — nome, endereço, zona, nº de seções. Latitude/longitude: indisponíveis na fonte TSE usada; campos vazios, sem inventar ponto.
- csv/indice_concentracao.csv — HHI, % top1/top3/top5 locais, perfil distribuído→muito concentrado, escola mais forte
- csv/dossie_top5_escolas_por_candidatura.csv — dossiê em dados: 5 escolas fortes de cada candidatura
- csv/partidos_por_ano.csv, csv/partidos_por_local.csv, csv/top10_por_local.csv
- csv/ranking_top50_ANO.csv, ranking_eleitos_ANO.csv, ranking_expressivos_nao_eleitos_ANO.csv
- csv/novos_2024.csv, csv/nao_disputaram_2024.csv, csv/renovacao_camara.csv
- csv/validacao_totais.csv — soma das seções x total municipal por candidato
- json/*.json — mesmos agregados para consumo do frontend
- inteligencia_eleitoral_franco.sqlite — tabelas relacionais
- inteligencia-eleitoral-franco.xlsx — planilha exportável (abas principais + votos_por_local)
- relatorios/resumo.pdf — resumo em PDF

## Validação e limites
- Soma dos votos nominais por seção bate com o total válido municipal em 2024 (66.618) e diverge só em 9 candidaturas de 2016/2020: são votos em seções de candidaturas sem votos válidos computados no munzona (ex.: Valdir da Santa Casa, 2.305 votos em seções em 2016, 0 válidos) — registrado em validacao_totais.csv, não corrigido nem inventado.
- Votos nominais ≠ votos de legenda: legenda/branco/nulo estão separados por tipo_voto.
- Percentual de votos válidos aqui é sobre votos nominais válidos de vereador (sem legenda); para quociente eleitoral somar legenda de votos_legenda_branco_nulo.csv.
- Fotos oficiais: indisponíveis nesta entrega (consulta_cand não traz foto; lote de fotos do DivulgaCand não foi baixado).
- Coordenadas: não constam no votacao_secao; geocodificar pelo endereço é etapa do frontend, sem ponto inventado aqui.
- Identidade entre eleições por título eleitoral (hash); nome completo confere. CPF não é exposto (em 2024 vem mascarado na fonte).

## Publicação neste repositório (19/12/2026)
Base completa em CSV e JSON nesta pasta. Por limite de tamanho do envio, `votos_por_secao.csv` foi publicado dividido por ano (`votos_por_secao_2016/2020/2024.csv`, mesmos dados) e `votos_por_local.json` dividido por ano (`votos_por_local_2016/2020/2024.json`). PDF resumo, SQLite e Excel não entraram no Git (binários); ficam no acervo local e o conteúdo deles está integralmente nos CSVs/JSONs aqui. Painel interativo: Space "Inteligência Eleitoral — Franco da Rocha" na Muse.
