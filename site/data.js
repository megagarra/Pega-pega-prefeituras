// Dados públicos já conferidos e publicados em cidades/*/relatorios.
// Regra: só entra aqui o que já está num relatório publicado do repositório,
// com a fonte oficial e a data de cobertura.
// Regra obrigatória: todo dado novo que entra no git (relatório, CSV em dados/,
// cruzamento, alerta, cidade nova) precisa aparecer aqui. Relatório vai em
// "arquivo", planilha em "dados". A trava  node site/ferramentas/verificar-site.mjs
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
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/franco-da-rocha/relatorios/campanha-x-folha-2026-12-18.md',
      dados: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/franco-da-rocha/dados/campanha-x-folha-resumo.csv'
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
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/francisco-morato/relatorios/publicidade-2026.md',
      dados: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/francisco-morato/dados/publicidade-resumo.csv'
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
        arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/conceicao-do-caninde/relatorios/combustivel-e-decimo-terceiro.md',
        dados: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/conceicao-do-caninde/dados/combustivel-resumo.csv'
      }
    ]
  },
  { id: 'caieiras', ibge: '3509007', nome: 'Caieiras', uf: 'SP', lat: -23.3644, lon: -46.7408, regiao: 'norte-sp', alerta: null, pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/caieiras/', relatorios: [] },
  { id: 'cajamar', ibge: '3509205', nome: 'Cajamar', uf: 'SP', lat: -23.3556, lon: -46.8769, regiao: 'norte-sp', alerta: null, pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/cajamar/', relatorios: [] },
  { id: 'mairipora', ibge: '3528502', nome: 'Mairiporã', uf: 'SP', lat: -23.3189, lon: -46.5869, regiao: 'norte-sp', alerta: null, pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/mairipora/', relatorios: [] }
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
