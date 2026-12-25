// Dados públicos já conferidos e publicados em cidades/*/relatorios.
// Regra: só entra aqui o que já está num relatório publicado do repositório,
// com a fonte oficial e a data de cobertura.
// Regra obrigatória: todo dado novo que entra no git (relatório, CSV em dados/,
// cruzamento, alerta, cidade nova) precisa aparecer aqui. Relatório vai em
// "arquivo", planilha em "dados", qualquer outro arquivo de cidades/ (uma
// base de dados, por exemplo) em "base.arquivos". A trava  node site/ferramentas/verificar-site.mjs
// roda antes de cada commit e no GitHub e barra o que ficar de fora.
//
// Para pôr uma prefeitura nova no mapa:
//   1. acrescente a cidade abaixo com o código IBGE (ibge), lat e lon;
//   2. rode  node site/ferramentas/gerar-geo.mjs  para baixar o limite oficial do município (IBGE);
//   3. cidades vizinhas com a mesma "regiao" aparecem agrupadas quando o mapa está afastado.
window.CIDADES = [
  {
    id: 'franco-da-rocha', ibge: '3516408', nome: 'Franco da Rocha', uf: 'SP', lat: -23.3217, lon: -46.7266, regiao: 'norte-sp', alerta: null,
    pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/franco-da-rocha/',
    relatorios: [{
      curto: 'Campanha × folha',
      titulo: 'Campanha 2024 × folha da Prefeitura',
      fonte: 'Prestação de contas da campanha da prefeita Lorena Oliveira (TSE, 703 despesas, 255 pessoas físicas pagas) cruzada com a folha da Prefeitura (servidores ativos 12/2026, 3.927 pessoas; remuneração 11/2026).',
      cobertura: 'Conferido em 18/12/2026',
      destaques: [
        { t: '21 pessoas', d: 'na campanha e na folha' },
        { t: 'R$ 74 mil', d: 'pagos na campanha 2024' },
        { t: 'R$ 160 mil/mês', d: 'na folha, nov/2026' }
      ],
      fatos: [
        { v: '21', d: 'pessoas confirmadas nos dois lados, com nome e CPF parcial conferindo. 2 homônimos descartados.' },
        { v: 'R$ 74.217,45', d: 'recebidos juntas na campanha de 2024.' },
        { v: 'R$ 159.954,42', d: 'por mês, somando o que ganham na Prefeitura em nov/2026.' },
        { v: '20 de 21', d: 'em cargo comissionado ou função de coordenação; 15 admitidas em jan–fev/2025. 1 já era efetiva desde 2016.' }
      ],
      limite: 'Contratar apoiador para cargo comissionado não é crime por si. Voluntários e pagos por coligação, vereadores ou terceirizadas não aparecem nesta base. Nomes individuais não são publicados.',
      tipo: 'Cruzamento',
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/franco-da-rocha/relatorios/campanha-x-folha-2026-12-18.md',
      dados: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/franco-da-rocha/dados/campanha-x-folha-resumo.csv'
    }, {
      curto: 'Portal Dois Pontos',
      titulo: 'Denúncias e fiscalizações no Portal Dois Pontos',
      fonte: 'Sitemap do Portal Dois Pontos (2.629 URLs, 1.678 notícias), filtrado por termos de denúncia, irregularidade, TCE e MP ligados a Franco da Rocha.',
      cobertura: 'Coleta em 14/12/2026',
      fatos: [
        { v: '38', d: 'matérias catalogadas, de 45 filtradas; 7 excluídas por não tratarem de gestão pública.' },
        { v: '6 temas', d: 'contas e limites fiscais, licitações suspensas, saúde, pessoal e Câmara, tributos e merenda, outros.' }
      ],
      limite: 'Matéria de portal é pista, não prova. Cada item precisa de cruzamento com documento oficial antes de virar alerta.',
      tipo: 'Catálogo de notícias',
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/franco-da-rocha/relatorios/catalogo-denuncias-franco.md'
    }, {
      curto: 'Portal × documentos',
      titulo: 'Cruzamento Portal Dois Pontos × documentos oficiais',
      fonte: 'Matérias do Portal Dois Pontos cruzadas com o Balanço Financeiro 2024 da Prefeitura, a API de empenhos GeoSiap 2025–2026 e o SICONFI.',
      cobertura: '14/12/2026; empenhos coletados em 13/12/2026',
      fatos: [
        { v: '4 itens', d: 'contas de 2024 com parecer desfavorável do TCE-SP, limite de despesa corrente (art. 167-A), farmácias e medicamentos, cestas básicas.' },
        { v: 'R$ 690,2 mi × R$ 735,5 mi', d: 'receita e despesa orçamentárias de 2024 no Balanço Financeiro da Prefeitura.' }
      ],
      limite: 'Matéria não é prova. Onde o documento oficial integral do TCE-SP ainda não foi lido, o relatório diz.',
      tipo: 'Cruzamento',
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/franco-da-rocha/relatorios/cruzamento-portal-dois-pontos-2026-12-14.md'
    }, {
      curto: 'Fila do portal',
      titulo: 'Fila do Portal Dois Pontos × documentos oficiais',
      fonte: 'Matérias do portal cruzadas com TCE-SP (pautas, atas e despacho), PNCP, Diários Oficiais do Estado e do Município, sites da Prefeitura e da Câmara, MPSP, MPC-SP e API de empenhos GeoSiap.',
      cobertura: '14/12/2026; empenhos até 03/12/2026',
      fatos: [
        { v: '5 itens', d: 'reformas de 122 imóveis, material escolar, videomonitoramento, nomeações e um caso na Câmara.' },
        { v: '0 vermelho', d: 'nenhum item desta fila atingiu alerta vermelho.' }
      ],
      limite: 'Matéria não é prova. Onde o documento integral não foi lido (consulta com captcha ou sem número de procedimento), isso é limite de acesso, não ausência.',
      tipo: 'Cruzamento',
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/franco-da-rocha/relatorios/cruzamento-fila-portal-dois-pontos-2026-12-14.md'
    }, {
      curto: 'e-SAJ e e-TCESP',
      titulo: 'Consulta ao e-SAJ e ao e-TCESP',
      fonte: 'Consulta pública, sem login, ao e-SAJ (TJ-SP) e ao e-TCESP (TCE-SP).',
      cobertura: 'Consulta em 14/12/2026',
      fatos: [
        { v: 'TC 4411/989/24', d: 'contas de 2024: parecer prévio desfavorável da Segunda Câmara do TCE-SP, publicado no DOE-TCESP em 07/12/2026.' },
        { v: 'Não localizada', d: 'a sentença procurada no e-SAJ público.' }
      ],
      limite: 'O que não tem documento oficial público segue sem prova e não deve ser repetido como fato provado.',
      tipo: 'Consulta',
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/franco-da-rocha/relatorios/esaj-etcsp-2026-12-14.md'
    }, {
      curto: 'Festas e shows',
      titulo: 'Gastos com festas e shows, 2017–2026',
      fonte: 'API de empenhos do Portal da Transparência GeoSiap (Prefeitura, 2017 a 2026) e SICONFI/RREO Anexo 02, função Cultura. Valores empenhados.',
      cobertura: 'Pesquisa em 12/12/2026',
      fatos: [
        { v: 'R$ 811.739,60', d: 'em Festividades em 2026, contra média de R$ 63.676,63 por ano em 2017–2024.' },
        { v: 'R$ 1.074.200,00', d: 'em cachês e apresentação natalina em 2026, até 03/12.' },
        { v: 'R$ 5,90 mi', d: 'na função Cultura até out/2026, abaixo de 2023 (R$ 6,82 mi) e 2024 (R$ 6,42 mi).' }
      ],
      limite: 'Não existe rubrica única de festas e shows: o objeto dos empenhos antigos é genérico, o que subconta o passado. Credores de estrutura também prestam serviços que não são festa.',
      tipo: 'Série histórica',
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/franco-da-rocha/relatorios/comparativo-festas-shows-2017-2026.md'
    }, {
      curto: 'IPTU e dívida ativa',
      titulo: 'IPTU e dívida ativa',
      fonte: 'SICONFI RREO Anexo 3 e DCA Anexos I-AB/I-C (ente 3516408), API de publicações GeoSiap, Diário Oficial municipal e site da Prefeitura.',
      cobertura: 'Verificação de 13/12/2026; IPTU de 2026 até outubro',
      fatos: [
        { v: 'R$ 44,91 mi', d: 'de IPTU nos 12 meses até out/2026, +14,7% sobre 2025.' },
        { v: 'R$ 246', d: 'de IPTU por habitante em 2025; Caieiras R$ 369, Mairiporã R$ 596, Cajamar R$ 758.' },
        { v: 'R$ 280,9 mi', d: 'de dívida ativa em 31/12/2025, contra R$ 673,0 mi um ano antes, sem explicação localizada.' }
      ],
      limite: 'Não há indício de desvio no IPTU. O portal não publica a dívida ativa por tributo e idade nem o resultado do PPI 2025.',
      tipo: 'Verificação',
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/franco-da-rocha/relatorios/iptu-divida-ativa-2026-12-13.md'
    }, {
      curto: 'Frota e diárias',
      titulo: 'Diárias, combustível, frota e passagens',
      fonte: 'API de empenhos do Portal da Transparência GeoSiap: Prefeitura em 2023–2026 e Câmara/SEPREV em 2025–2026.',
      cobertura: 'Verificação de 13/12/2026',
      fatos: [
        { v: 'R$ 2,08 mi', d: 'liquidados em combustível em 2025, cerca de R$ 14 por habitante, contra R$ 522 em Conceição do Canindé.' },
        { v: 'R$ 154 mil → R$ 5,38 mi', d: 'empenhados em locação de veículos, de 2023 a 2026.' },
        { v: 'R$ 12.460,60', d: 'numa passagem São Paulo–Fortaleza–São Paulo da prefeita em out/2025.' }
      ],
      limite: 'Indício não é prova. A liquidação de 2026 estava incompleta na coleta. Sem os abastecimentos individuais do cartão de frota, não dá para cruzar diária com abastecimento.',
      tipo: 'Verificação',
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/franco-da-rocha/relatorios/metodo-conceicao-diarias-combustivel-frota-2026-12-13.md'
    }, {
      curto: 'Eleições',
      titulo: 'Eleições para vereador: 2016, 2020 e 2024',
      fonte: 'Dados abertos do Tribunal Superior Eleitoral (TSE): candidaturas (consulta_cand), votos por município e zona (votacao_candidato_munzona) e votos por seção (votacao_secao) de 2016, 2020 e 2024. Município TSE 64297, cargo vereador, 1º turno.',
      cobertura: 'Arquivos do TSE baixados em 19/12/2026',
      fatos: [
        { v: '627', d: 'candidaturas nas três eleições, de 492 pessoas diferentes.' },
        { v: '35', d: 'vereadores eleitos: 11 em 2016, 11 em 2020 e 13 em 2024.' },
        { v: '8 de 11', d: 'vereadores de 2020 se reelegeram em 2024; em 2020 tinham sido 4 de 11.' },
        { v: '66.618', d: 'votos nominais válidos para vereador em 2024, em 33 locais de votação.' }
      ],
      limite: 'São votos e candidaturas, não dizem nada sobre a conduta de candidato ou eleito. Em 9 candidaturas de 2016 e 2020 a soma das seções não bate com o total válido do TSE; a diferença está registrada, não corrigida. Votos de legenda, branco e nulo ficam separados. As coordenadas das escolas vêm do cadastro de locais de votação do TSE (eleitorado_local_votacao); 1 local de 2024 não tem coordenada lá e fica fora do mapa. Mapa por escola, dossiê, comparador e exportação na página Eleições (site/eleicoes.html).',
      tipo: 'Base de dados',
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/franco-da-rocha/inteligencia-eleitoral/README.md',
      base: {
        pasta: 'cidades/franco-da-rocha/inteligencia-eleitoral/',
        arquivos: [
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/resumo.json', sobre: 'Números gerais de cada eleição, conferidos.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/candidaturas.csv', sobre: 'Todas as candidaturas: votos, posição, situação, partido, coligação ou federação.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/candidatos.csv', sobre: 'Uma linha por pessoa, juntando as três eleições.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/historico_candidatos.csv', sobre: 'Votos de cada pessoa em 2016, 2020 e 2024 e o crescimento entre elas.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/votos_por_local.csv', sobre: 'Votos de cada candidatura em cada escola ou local de votação.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/top10_por_local.csv', sobre: 'As 10 candidaturas mais votadas em cada local.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/dossie_top5_escolas_por_candidatura.csv', sobre: 'Os 5 locais com mais votos de cada candidatura.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/indice_concentracao.csv', sobre: 'Quanto os votos de cada candidatura se concentram em poucos locais.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/locais_votacao.csv', sobre: 'Locais de votação: nome, endereço, zona e número de seções.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/partidos_por_ano.csv', sobre: 'Votos e eleitos por partido em cada eleição.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/partidos_por_local.csv', sobre: 'Votos por partido em cada local.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/votos_legenda_branco_nulo.csv', sobre: 'Votos de legenda, brancos e nulos.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/renovacao_camara.csv', sobre: 'Quantos vereadores foram reeleitos e quantos entraram.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/novos_2024.csv', sobre: 'Candidaturas de 2024 sem disputa nas eleições anteriores.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/nao_disputaram_2024.csv', sobre: 'Quem disputou antes e não concorreu em 2024.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/ranking_top50_2016.csv', sobre: 'As 50 candidaturas mais votadas em 2016.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/ranking_top50_2020.csv', sobre: 'As 50 candidaturas mais votadas em 2020.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/ranking_top50_2024.csv', sobre: 'As 50 candidaturas mais votadas em 2024.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/ranking_eleitos_2016.csv', sobre: 'Eleitos em 2016, por votos.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/ranking_eleitos_2020.csv', sobre: 'Eleitos em 2020, por votos.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/ranking_eleitos_2024.csv', sobre: 'Eleitos em 2024, por votos.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/ranking_expressivos_nao_eleitos_2016.csv', sobre: 'As 30 mais votadas que não se elegeram em 2016.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/ranking_expressivos_nao_eleitos_2020.csv', sobre: 'As 30 mais votadas que não se elegeram em 2020.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/ranking_expressivos_nao_eleitos_2024.csv', sobre: 'As 30 mais votadas que não se elegeram em 2024.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/validacao_totais.csv', sobre: 'Conferência: soma das seções contra o total do TSE, por candidatura.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/json/candidaturas.json', sobre: 'Candidaturas, em JSON.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/json/candidatos.json', sobre: 'Pessoas, em JSON.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/json/historico_candidatos.json', sobre: 'Histórico de votos, em JSON.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/json/indice_concentracao.json', sobre: 'Concentração dos votos, em JSON.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/json/locais.json', sobre: 'Locais de votação, em JSON.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/json/partidos_por_ano.json', sobre: 'Partidos por ano, em JSON.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/INSTRUCOES-PARA-OUTRAS-IAS.md', sobre: 'Instruções para outras IAs lerem e contribuírem com a base.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/votos_por_secao_2016.csv', sobre: 'Votos de cada candidatura em cada seção eleitoral, 2016.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/votos_por_secao_2020.csv', sobre: 'Votos de cada candidatura em cada seção eleitoral, 2020.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/csv/votos_por_secao_2024.csv', sobre: 'Votos de cada candidatura em cada seção eleitoral, 2024.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/json/votos_por_local_2016.json', sobre: 'Votos por local de votação em 2016, em JSON.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/json/votos_por_local_2020.json', sobre: 'Votos por local de votação em 2020, em JSON.' },
          { caminho: 'cidades/franco-da-rocha/inteligencia-eleitoral/json/votos_por_local_2024.json', sobre: 'Votos por local de votação em 2024, em JSON.' }
        ]
      }
    }, {
      curto: 'Espaço completo',
      titulo: 'Espaço de fiscalização completo',
      fonte: 'Exportação completa do espaço de fiscalização de Franco da Rocha: alertas, contratos e itens monitorados, linha do tempo e verificações, cada item com a fonte oficial citada no relatório.',
      cobertura: 'Sincronizado em 19/12/2026',
      fatos: [
        { v: '30', d: 'alertas registrados no espaço: 18 amarelos e 12 internos.' },
        { v: '8', d: 'contratos e itens monitorados.' },
        { v: '15', d: 'eventos na linha do tempo.' }
      ],
      limite: 'Exportação do espaço de fiscalização: alertas são indícios e perguntas, não prova. Contratado, empenhado, liquidado e pago são estágios diferentes. O nível de alerta do mapa segue alertas-publicos.md.',
      tipo: 'Espaço completo',
      contagem: { amarelo: 18, interno: 12 },
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/franco-da-rocha/relatorios/espaco-completo-2026-12-19.md'
    }, {
      curto: 'Semana 19-24/12',
      titulo: 'Resumo semanal 19 a 24/12/2026',
      fonte: 'Diário Oficial municipal (21 a 23/12), Portal da Transparência GeoSiap (publicações e empenhos) e PNCP (contratações e contratos publicados de 19 a 24/12/2026).',
      cobertura: 'Verificado em 24/12/2026; empenhos da Prefeitura até 17/12/2026 e da Câmara até 21/12/2026',
      destaques: [
        { t: 'R$ 62,3 mi', d: 'estimados, pavimentos (015/2026)' },
        { t: 'R$ 20,7 mi', d: 'estimados, pavimentação (016/2026)' },
        { t: 'Sem alerta novo', d: 'vermelho ou amarelo na semana' }
      ],
      fatos: [
        { v: 'R$ 62.296.011,38', d: 'estimados na Concorrência 015/2026, manutenção de pavimentos em vias municipais, propostas até 11/01/2027. Estimado não é gasto.' },
        { v: 'R$ 20.694.128,55', d: 'estimados na Concorrência 016/2026, pavimentação de ruas específicas, propostas até 11/01/2027.' },
        { v: 'R$ 860.791,20', d: 'contratados com a Colab (plataforma de atendimento ao cidadão, 12 meses); empenhado um mês, R$ 71.732,60, sem liquidação nem pagamento.' }
      ],
      limite: 'Valores de licitação são estimados, não gasto. Perguntas de monitoramento (sobreposição entre as concorrências, divergências formais de registro) não são prova de irregularidade.',
      tipo: 'Resumo semanal',
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/franco-da-rocha/relatorios/resumo-semanal-2026-12-24.md'
    }]
  },
  {
    id: 'francisco-morato', ibge: '3516309', nome: 'Francisco Morato', uf: 'SP', lat: -23.2817, lon: -46.7453, regiao: 'norte-sp', alerta: 'amarelo',
    pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/francisco-morato/',
    relatorios: [{
      curto: 'Publicidade 2026',
      titulo: 'Publicidade 2026',
      fonte: 'Dois contratos de 2026 com a agência Vargon Comunicação, um da Prefeitura e um da Câmara. Fontes: Portal da Transparência da Prefeitura (contratos e empenhos), Portal da Transparência da Câmara Municipal e PNCP.',
      cobertura: 'Verificado em dezembro/2026; cobertura até outubro/2026, coleta em 14/12/2026',
      estagios: {
        contratado: 2600000, contratadoTxt: 'R$ 2,6 mi',
        pago: 1236769.19, pagoTxt: 'R$ 1.236.769,19', pagoAte: 'até out/2026',
        faltam: 'Empenhado e liquidado não constam neste relatório.'
      },
      destaques: [
        { t: 'R$ 2,6 mi', d: 'contratados em 2026' },
        { t: 'R$ 1,24 mi', d: 'pagos até out/2026' },
        { t: 'Sem detalhe', d: 'do que foi entregue' }
      ],
      fatos: [
        { v: '2 contratos', d: 'de 2026 com a mesma agência, somando R$ 2,6 milhões contratados.' }
      ],
      alerta: { nivel: 'amarelo', texto: 'Não foi localizada decomposição pública do que foi entregue. Isso é indício e pergunta, não prova de falta de nota ou de serviço.' },
      limite: 'Valor contratado não é valor gasto. O relatório compara contratado com pago, sem decomposição por peça ou campanha.',
      tipo: 'Verificação',
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/francisco-morato/relatorios/publicidade-2026.md',
      dados: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/francisco-morato/dados/publicidade-resumo.csv'
    }, {
      curto: 'Espaço completo',
      titulo: 'Espaço de fiscalização completo',
      fonte: 'Exportação completa do espaço de fiscalização de Francisco Morato: alertas, contratos e itens monitorados, linha do tempo e verificações, cada item com a fonte oficial citada no relatório.',
      cobertura: 'Sincronizado em 19/12/2026',
      fatos: [
        { v: '20', d: 'alertas registrados no espaço: 14 amarelos e 6 internos.' },
        { v: '23', d: 'contratos e itens monitorados.' },
        { v: '9', d: 'eventos na linha do tempo.' }
      ],
      limite: 'Exportação do espaço de fiscalização: alertas são indícios e perguntas, não prova. Contratado, empenhado, liquidado e pago são estágios diferentes. O nível de alerta do mapa segue alertas-publicos.md.',
      tipo: 'Espaço completo',
      contagem: { amarelo: 14, interno: 6 },
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/francisco-morato/relatorios/espaco-completo-2026-12-19.md'
    }]
  },
  {
    id: 'conceicao-do-caninde', ibge: '2202802', nome: 'Conceição do Canindé', uf: 'PI', lat: -7.8756, lon: -41.5939, regiao: null, alerta: null,
    pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/conceicao-do-caninde/',
    relatorios: [
      {
        curto: 'Combustível 2026',
        titulo: 'Combustível da frota em 2026',
        fonte: 'Portal da Transparência da Prefeitura de Conceição do Canindé, abastecimentos de 2026.',
        cobertura: 'Coleta em dezembro/2026; empenhos até 31/10/2026',
        destaques: [
          { t: 'R$ 72.152', d: 'Hilux do prefeito no ano' },
          { t: '9.053 litros', d: 'em 181 abastecimentos' },
          { t: 'R$ 2,66 mi', d: 'combustível de toda a frota' }
        ],
        fatos: [
          { v: 'R$ 72.152', d: 'no ano com a Hilux do prefeito: 181 abastecimentos, 9.053 litros.' },
          { v: '≈ R$ 2,66 mi', d: 'em combustível para toda a frota no ano.' },
          { v: 'R$ 316.372', d: 'em maio/2026, o mês mais caro: 39.842 litros em 665 abastecimentos.' }
        ],
        limite: 'O relatório não informa se os valores são empenhados, liquidados ou pagos. Consumo alto é pergunta, não prova de desvio.',
        tipo: 'Verificação',
        arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/conceicao-do-caninde/relatorios/combustivel-e-decimo-terceiro.md',
        dados: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/conceicao-do-caninde/dados/combustivel-resumo.csv'
      },
      {
        curto: 'Décimo terceiro',
        titulo: 'Décimo terceiro dos servidores',
        fonte: 'Portal da Transparência da Prefeitura de Conceição do Canindé. Empenhos publicados até 31/10/2026; dezembro/2026 ainda não publicado.',
        cobertura: 'Verificado em 18/12/2026',
        destaques: [
          { t: 'R$ 452.737', d: 'empenhados em adiantamentos' },
          { t: 'R$ 855,43', d: 'líquido mediano, dez/2025' },
          { t: '56%', d: 'abaixo de R$ 1.000 líquidos' }
        ],
        fatos: [
          { v: 'R$ 452.737,00', d: 'empenhados em adiantamentos mensais de 13º, de fevereiro a outubro de 2026.' },
          { v: 'R$ 855,43', d: 'foi o líquido mediano no fechamento de dez/2025.' },
          { v: '56%', d: 'ficaram abaixo de R$ 1.000 líquidos em dez/2025. O maior foi R$ 9.652,74, de uma professora efetiva antiga de 40h.' }
        ],
        limite: 'A diferença se explica por adiantamento mensal, salários baixos e professores antigos no topo. Não é, por si, irregularidade.',
        tipo: 'Verificação',
        arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/conceicao-do-caninde/relatorios/combustivel-e-decimo-terceiro.md',
        dados: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/conceicao-do-caninde/dados/combustivel-resumo.csv'
      },
      {
        curto: 'Espaço completo',
        titulo: 'Espaço de fiscalização completo',
        fonte: 'Exportação completa do espaço de fiscalização de Conceição do Canindé: alertas, contratos e itens monitorados, linha do tempo e verificações, cada item com a fonte oficial citada no relatório.',
        cobertura: 'Sincronizado em 19/12/2026',
        fatos: [
          { v: '34', d: 'alertas registrados no espaço: 9 vermelhos, 21 amarelos e 4 para acompanhar.' },
          { v: '14', d: 'contratos e itens monitorados.' },
          { v: '23', d: 'eventos na linha do tempo.' }
        ],
        limite: 'Exportação do espaço de fiscalização: alertas são indícios e perguntas, não prova. Contratado, empenhado, liquidado e pago são estágios diferentes. O nível de alerta do mapa segue alertas-publicos.md.',
        tipo: 'Espaço completo',
        contagem: { vermelho: 9, amarelo: 21, acompanhar: 4 },
        arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/conceicao-do-caninde/relatorios/espaco-completo-2026-12-19.md'
      }
    ]
  },
  { id: 'caieiras', ibge: '3509007', nome: 'Caieiras', uf: 'SP', lat: -23.3644, lon: -46.7408, regiao: 'norte-sp', alerta: null, pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/caieiras/',
    relatorios: [
      {
        curto: 'Espaço completo',
        titulo: 'Espaço de fiscalização completo',
        fonte: 'Exportação completa do espaço de fiscalização de Caieiras: alertas, contratos e itens monitorados, linha do tempo e verificações, cada item com a fonte oficial citada no relatório.',
        cobertura: 'Sincronizado em 19/12/2026',
        fatos: [
          { v: '10', d: 'alertas registrados no espaço: 6 amarelos e 4 internos.' },
          { v: '24', d: 'contratos e itens monitorados.' },
          { v: '10', d: 'eventos na linha do tempo.' }
        ],
        limite: 'Exportação do espaço de fiscalização: alertas são indícios e perguntas, não prova. Contratado, empenhado, liquidado e pago são estágios diferentes. O nível de alerta do mapa segue alertas-publicos.md.',
        tipo: 'Espaço completo',
        contagem: { amarelo: 6, interno: 4 },
        arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/caieiras/relatorios/espaco-completo-2026-12-19.md'
      }
    ]
  },
  { id: 'cajamar', ibge: '3509205', nome: 'Cajamar', uf: 'SP', lat: -23.3556, lon: -46.8769, regiao: 'norte-sp', alerta: null, pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/cajamar/',
    relatorios: [
      {
        curto: 'Espaço completo',
        titulo: 'Espaço de fiscalização completo',
        fonte: 'Exportação completa do espaço de fiscalização de Cajamar: alertas, contratos e itens monitorados, linha do tempo e verificações, cada item com a fonte oficial citada no relatório.',
        cobertura: 'Sincronizado em 19/12/2026',
        fatos: [
          { v: '15', d: 'alertas registrados no espaço: 2 vermelhos, 12 amarelos e 1 interno.' },
          { v: '14', d: 'contratos e itens monitorados.' },
          { v: '9', d: 'eventos na linha do tempo.' }
        ],
        limite: 'Exportação do espaço de fiscalização: alertas são indícios e perguntas, não prova. Contratado, empenhado, liquidado e pago são estágios diferentes. O nível de alerta do mapa segue alertas-publicos.md.',
        tipo: 'Espaço completo',
        contagem: { vermelho: 2, amarelo: 12, interno: 1 },
        arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/cajamar/relatorios/espaco-completo-2026-12-19.md'
      }
    ]
  },
  { id: 'mairipora', ibge: '3528502', nome: 'Mairiporã', uf: 'SP', lat: -23.3189, lon: -46.5869, regiao: 'norte-sp', alerta: null, pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/mairipora/',
    relatorios: [
      {
        curto: 'Espaço completo',
        titulo: 'Espaço de fiscalização completo',
        fonte: 'Exportação completa do espaço de fiscalização de Mairiporã: alertas, contratos e itens monitorados, linha do tempo e verificações, cada item com a fonte oficial citada no relatório.',
        cobertura: 'Sincronizado em 19/12/2026',
        fatos: [
          { v: '14', d: 'alertas registrados no espaço: 1 vermelho, 8 amarelos e 5 internos.' },
          { v: '20', d: 'contratos e itens monitorados.' },
          { v: '9', d: 'eventos na linha do tempo.' }
        ],
        limite: 'Exportação do espaço de fiscalização: alertas são indícios e perguntas, não prova. Contratado, empenhado, liquidado e pago são estágios diferentes. O nível de alerta do mapa segue alertas-publicos.md.',
        tipo: 'Espaço completo',
        contagem: { vermelho: 1, amarelo: 8, interno: 5 },
        arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/mairipora/relatorios/espaco-completo-2026-12-19.md'
      }
    ]
  },
  { id: 'roncador', ibge: '4122503', nome: 'Roncador', uf: 'PR', lat: -24.5600, lon: -52.2202, regiao: null, alerta: 'amarelo', pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/roncador/',
    relatorios: [
      {
        curto: 'Relatório inicial',
        titulo: 'Fiscalização inicial de Roncador',
        fonte: 'SICONFI (RREO até out/2026, RGF até jun/2026), PNCP (145 contratos 2025–2026), portal municipal, TCE-PR e Câmara.',
        cobertura: 'Verificação em 21/12/2026',
        fatos: [
          { v: 'R$ 102,4 mi', d: 'de receita já até outubro/2026, puxada por transferência estadual para pavimentação.' },
          { v: '48,96%', d: 'da RCL ajustada com pessoal em jun/2026, acima do limite de alerta de 48,6%.' },
          { v: '0 vermelho, 7 amarelos', d: 'contando as apurações complementares de combustível e transporte escolar do mesmo dia.' }
        ],
        limite: 'Indício não é prova. Emendas Pix e CAUC via agregador declarado, a confirmar no oficial; folha nominal completa ainda não extraída.',
        tipo: 'Relatório inicial',
        contagem: { amarelo: 7 },
        arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/roncador/relatorios/relatorio-inicial-2026-12-21.md',
        dados: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/roncador/dados/linha-de-base.csv'
      },
      {
        curto: 'Combustível',
        titulo: 'Combustível: contratos, pagamentos e preço',
        fonte: 'Portal da Transparência municipal (Elotech), PNCP, Diário Oficial e ANP-Paraná.',
        cobertura: 'Pagamentos até 18/12/2026',
        fatos: [
          { v: 'R$ 3,42 mi', d: 'pagos em combustíveis e lubrificantes em 2026 até 18/12.' },
          { v: '90,1%', d: 'do pago de 2026 em um único fornecedor local.' },
          { v: '17/12/2026', d: 'dispensa emergencial de 30 dias após atas vencerem sem pregão sucessor.' }
        ],
        limite: 'Preço contratado na média ou abaixo da ANP do mês; preço executado após reequilíbrios e abastecimento por veículo não são publicados.',
        tipo: 'Apuração temática',
        arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/roncador/relatorios/combustivel-2026-12-21.md',
        dados: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/roncador/dados/combustivel-resumo.csv'
      },
      {
        curto: 'Transporte escolar',
        titulo: 'Transporte escolar e a F. Souza Transportes',
        fonte: 'Portal da Transparência municipal (Elotech), PNCP, cadastro CNPJ e Câmara/SAPL.',
        cobertura: 'Verificação em 21/12/2026; pagamentos até 09/12/2026',
        fatos: [
          { v: 'R$ 888.940/ano', d: '5 lotes do Pregão 130/2023, 47% do certame, para empresa aberta 3 dias depois do edital.' },
          { v: 'R$ 2,59 mi', d: 'pagos à F. Souza de 2024 a 2026, com referência de nota nas 111 liquidações.' },
          { v: 'R$ 4,84 → R$ 11,33/km', d: 'preço médio do pregão entre 2021 e 2024, com redesenho de linhas no meio.' }
        ],
        limite: 'Empresa nova licitar não é ilegal. Sem habilitação, frota real e planilha de custos públicas, não se afirma sobrepreço nem irregularidade.',
        tipo: 'Apuração temática',
        arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/roncador/relatorios/transporte-escolar-2026-12-21.md',
        dados: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/roncador/dados/transporte-escolar-empresas.csv'
      },
      {
        curto: 'Empresas e CNPJs',
        titulo: 'CNPJ de todas as empresas do transporte escolar',
        fonte: 'Contratos do Portal da Transparência municipal e cadastro CNPJ.',
        cobertura: 'Verificação em 21/12/2026',
        fatos: [
          { v: '7 empresas', d: '5 prestam hoje, 2 saíram; 3 continuaram dos dois pregões.' },
          { v: 'Correção', d: 'Timoteo arrematou os lotes 3 e 5 na ata e sumiu da homologação; não foi simples derrota no pregão.' }
        ],
        limite: 'CNPJ é dado cadastral público; nenhum CPF listado.',
        tipo: 'Levantamento',
        arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/roncador/relatorios/transporte-escolar-empresas-cnpj.md'
      },
      {
        curto: 'Lote 11',
        titulo: 'Lote 11 arrematado e sem contrato localizado',
        fonte: 'Edital, ata, homologação, contratos, empenhos e liquidações do portal municipal; PNCP; Câmara/SAPL.',
        cobertura: 'Apuração em 21/12/2026, execução 2024–2026',
        fatos: [
          { v: 'R$ 149.200', d: 'arrematado na ata de 18/01/2024 para a linha Vista Alegre (Zé Bolinho).' },
          { v: 'R$ 0', d: 'contratado, empenhado, liquidado e pago localizáveis para a linha em 2024–2026.' },
          { v: 'Sem ato público', d: 'localizado revogando, anulando ou explicando a exclusão entre ata e homologação.' }
        ],
        limite: 'Ausência de pagamento terceirizado identificado não prova que alunos não foram transportados; quem executa a linha não está provado em fonte pública.',
        tipo: 'Apuração temática',
        arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/roncador/relatorios/transporte-escolar-lote-11.md'
      }
    ]
  }
];

// Regiões: cidades vizinhas que se agrupam quando o mapa está afastado.
window.REGIOES = [
  { id: 'norte-sp', nome: 'Norte da Grande São Paulo', sub: 'perto de Jundiaí' }
];

// Cidades de referência para se localizar no mapa (não são fiscalizadas aqui).
// nivel 1 aparece de longe; nivel 2 só quando o mapa está perto.
window.REFERENCIAS = [
  { nome: 'Jundiaí', lat: -23.1864, lon: -46.8842, nivel: 2 },
  { nome: 'São Paulo', lat: -23.5505, lon: -46.6333, nivel: 2 },
  { nome: 'Teresina', lat: -5.0892, lon: -42.8019, nivel: 1 },
  { nome: 'Brasília', lat: -15.7939, lon: -47.8828, nivel: 1 },
  { nome: 'Belo Horizonte', lat: -19.9167, lon: -43.9345, nivel: 1 },
  { nome: 'Rio de Janeiro', lat: -22.9068, lon: -43.1729, nivel: 1 },
  { nome: 'Salvador', lat: -12.9777, lon: -38.5016, nivel: 1 }
];
