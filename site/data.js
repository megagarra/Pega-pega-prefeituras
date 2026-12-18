// Dados públicos já conferidos e publicados em cidades/*/relatorios.
// Regra: só entra aqui o que já está num relatório publicado do repositório.
// Cada relatório cita a fonte oficial e a data de cobertura.
window.CIDADES = [
  {
    id: 'franco-da-rocha', nome: 'Franco da Rocha', uf: 'SP', tema: 'franco', alerta: null,
    pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/franco-da-rocha/',
    relatorios: [{
      lua: 'Campanha × folha',
      titulo: 'Campanha 2024 × folha da Prefeitura',
      fonte: 'Prestação de contas da campanha da prefeita Lorena Oliveira (TSE, 703 despesas, 255 pessoas físicas pagas) cruzada com a folha da Prefeitura (servidores ativos 12/2026, 3.927 pessoas; remuneração 11/2026).',
      cobertura: 'Conferido em 18/12/2026',
      estrelas: [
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
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/franco-da-rocha/relatorios/campanha-x-folha-2026-12-18.md'
    }]
  },
  {
    id: 'francisco-morato', nome: 'Francisco Morato', uf: 'SP', tema: 'morato', alerta: 'amarelo',
    pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/francisco-morato/',
    relatorios: [{
      lua: 'Publicidade 2026',
      titulo: 'Publicidade 2026',
      fonte: 'Dois contratos de 2026 com a agência Vargon Comunicação, um da Prefeitura e um da Câmara. Fontes: Portal da Transparência da Prefeitura (contratos e empenhos), Portal da Transparência da Câmara Municipal e PNCP.',
      cobertura: 'Verificado em dezembro/2026; cobertura até outubro/2026, coleta em 14/12/2026',
      estagios: {
        contratado: 2600000, contratadoTxt: 'R$ 2,6 mi',
        pago: 1236769.19, pagoTxt: 'R$ 1.236.769,19', pagoAte: 'até out/2026',
        faltam: 'Empenhado e liquidado não constam neste relatório.'
      },
      estrelas: [
        { t: 'R$ 2,6 mi', d: 'contratados em 2026' },
        { t: 'R$ 1,24 mi', d: 'pagos até out/2026' },
        { t: 'Sem detalhe', d: 'do que foi entregue' }
      ],
      fatos: [
        { v: '2 contratos', d: 'de 2026 com a mesma agência, somando R$ 2,6 milhões contratados.' }
      ],
      alerta: { nivel: 'amarelo', texto: 'Não foi localizada decomposição pública do que foi entregue. Isso é indício e pergunta, não prova de falta de nota ou de serviço.' },
      limite: 'Valor contratado não é valor gasto. O relatório compara contratado com pago, sem decomposição por peça ou campanha.',
      arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/francisco-morato/relatorios/publicidade-2026.md'
    }]
  },
  {
    id: 'conceicao-do-caninde', nome: 'Conceição do Canindé', uf: 'PI', tema: 'caninde', alerta: null,
    pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/conceicao-do-caninde/',
    relatorios: [
      {
        lua: 'Combustível 2026',
        titulo: 'Combustível da frota em 2026',
        fonte: 'Portal da Transparência da Prefeitura de Conceição do Canindé, abastecimentos de 2026.',
        cobertura: 'Coleta em dezembro/2026; empenhos até 31/10/2026',
        estrelas: [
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
        arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/conceicao-do-caninde/relatorios/combustivel-e-decimo-terceiro.md'
      },
      {
        lua: 'Décimo terceiro',
        titulo: 'Décimo terceiro dos servidores',
        fonte: 'Portal da Transparência da Prefeitura de Conceição do Canindé. Empenhos publicados até 31/10/2026; dezembro/2026 ainda não publicado.',
        cobertura: 'Verificado em 18/12/2026',
        estrelas: [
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
        arquivo: 'https://github.com/megagarra/Pega-pega-prefeituras/blob/main/cidades/conceicao-do-caninde/relatorios/combustivel-e-decimo-terceiro.md'
      }
    ]
  },
  { id: 'caieiras', nome: 'Caieiras', uf: 'SP', tema: 'caieiras', alerta: null, pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/caieiras/', relatorios: [] },
  { id: 'cajamar', nome: 'Cajamar', uf: 'SP', tema: 'cajamar', alerta: null, pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/cajamar/', relatorios: [] },
  { id: 'mairipora', nome: 'Mairiporã', uf: 'SP', tema: 'mairi', alerta: null, pasta: 'https://github.com/megagarra/Pega-pega-prefeituras/tree/main/cidades/mairipora/', relatorios: [] }
];
