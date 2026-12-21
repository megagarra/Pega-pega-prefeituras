# Fiscalização Roncador (PR) — relatório inicial

**Data da verificação:** 21/12/2026
**Prefeita:** Marilia Perotta Bento Gonçalves, "Dra Marilia" (UNIÃO), gestão 01/01/2025 a 31/12/2028; vice Mario Choptian (PSB). Eleição 2024: 3.794 votos (52,72% dos válidos) contra 3.403 de João Gluchak (MDB). Marilia já foi prefeita em 2013–2020; o prefeito anterior foi Vivaldo Lessa Moreira (2021–2024).
**Câmara:** 9 vereadores (PP 3, UNIÃO 3, PSD 2, REPUBLICANOS 1); presidente Amadeu Elizio Santos (PP) — eleição da nova Mesa marcada para a noite de 21/12/2026, conferir antes de citar.
**Código IBGE:** **4122503** (confirmado na API de entes do SICONFI e no IBGE). **CNPJ da Prefeitura:** 75.371.401/0001-57 (SICONFI). **População:** 11.251 no Censo 2022; estimativa IBGE 2026 de 11.321 (SICONFI registra 11.339 para 2026 — divergência registrada sem arbitrar). Área 741,7 km², região de Campo Mourão/Maringá.

**Regra de leitura:** indício não é prova. Nenhum item deste relatório afirma crime ou irregularidade sem documento. Achados classificados em **vermelho** (indício documental forte, duas fontes oficiais), **amarelo** (merece acompanhamento) ou **interno** (contexto, sem alerta). Ninguém foi contatado e nada foi denunciado.

---

> **Atualização de 21/12/2026 (mesmo dia):** duas apurações complementares foram sincronizadas junto com este relatório. Combustível (`combustivel-2026-12-21.md`): o "zero contrato no PNCP" da seção 7 é ausência de publicação, não de contrato — há R$ 3,4–3,5 milhões pagos por ano, concentração de 90,1% em um fornecedor em 2026 e dispensa emergencial de 30 dias assinada em 17/12/2026. Transporte escolar (`transporte-escolar-2026-12-21.md`, `transporte-escolar-empresas-cnpj.md` e `transporte-escolar-lote-11.md`): sétimo alerta amarelo, com lote 11 arrematado e sem contrato/pagamento localizável e troca dos lotes 3 e 5 entre ata e homologação, sem ato público localizado. Total sincronizado: **nenhum vermelho, sete amarelos**.

## Resumo executivo — veredito

Roncador é município pequeno com receita crescendo forte (R$ 87,1 milhões em 2024 → R$ 104,7 milhões em 2025 → R$ 102,4 milhões já até outubro/2026, puxada por transferências de capital do Estado para pavimentação) e dívida baixa (dívida consolidada líquida negativa nos três períodos: caixa cobre a dívida). Não aparece, nos dados públicos, padrão de gasto desproporcional de viagem, show ou publicidade — publicidade, inclusive, tem **zero contrato localizado** no PNCP em 2025–2026.

O problema documentado é outro, em três frentes:

1. **Pessoal no limite de alerta da LRF:** despesa total com pessoal do Executivo em **48,96% da RCL ajustada em 30/06/2026**, acima do limite de alerta de 48,6% (folga de só R$ 1,89 milhão até o prudencial). Alerta do TCE-PR noticiado localmente confere com o RGF do SICONFI. Não é irregularidade; é margem curta.
2. **Pavimentação concentrada e publicação tardia:** 70% do valor contratado no PNCP em 2025–2026 é pavimentação/obras (R$ 41,34 milhões de R$ 59,09 milhões), com uma empresa, MONSTER LTDA, somando R$ 21,54 milhões (36,4%) em 4 contratos de 2026 — mitigado pela origem em convênios estaduais/federais (60,5% do contratado cita convênio/repasse/PAC). E a publicação no PNCP atrasa muito: mediana de 41 dias entre assinatura e publicação, 111 de 145 contratos acima de 20 dias, um lote de 30 contratos (R$ 38,57 milhões) publicado de uma vez em 30/07/2026 — indício frente ao prazo do art. 94 da Lei 14.133/2021.
3. **Emendas Pix vencidas sem relatório final:** 6 planos de transferência especial, **R$ 2,42 milhões**, com prazo de execução vencido e último relatório parcial (30/06/2026) registrando **R$ 0 executado** — dado CGU/Transferegov via agregador, a confirmar no Transferegov oficial. Pergunta aberta: não executado ou executado sem registro?

**Nenhum alerta vermelho.** Seis alertas amarelos (seção 9). Estoque (dívida/caixa) saudável; fluxo de pessoal, concentração de obras e prestação de contas de emendas são os pontos de atenção.

---

## 1. Fontes consultadas

| Fonte | Endereço / forma de acesso | O que foi obtido | Cobertura |
|---|---|---|---|
| SICONFI / Tesouro Nacional (API pública) | https://apidatalake.tesouro.gov.br/ords/siconfi/tt/ (entes, rreo, rgf; id_ente 4122503) | RREO Anexos 01, 03, 07 (2024 normal; 2025–2026 **Simplificado**); RGF Anexos 01, 02, 04, 06 (2024 quadrimestral; 2025–2026 **Simplificado semestral**) | RREO até 5º bimestre/2026 (out/2026); RGF até 1º semestre/2026 (jun/2026). Anexo 03/07 de 2026 vazios na API |
| PNCP (API de consulta) | https://pncp.gov.br/api/consulta/v1/contratos (cnpjOrgao 75371401000157) | 145 contratos publicados em 2025 (76) e 2026 (69) | Publicação até 21/12/2026; modalidade/fundamento não vêm neste endpoint |
| Site oficial da Prefeitura | https://www.roncador.pr.gov.br/ | Notícias, anúncios de obras, links oficiais | Cópia indexada de 30/03/2026 na leitura textual |
| Portal da Transparência (documentos) | Inga Digital, id_cliente=11991 (Prefeitura) e 12201 (PREVISRON) | Licitações/dispensas, diárias, legislação, LOA, Diário Oficial | Licitações com objetos de 2026, crawl recente em dez/2026 |
| Portal da Transparência (financeiro/folha) | Elotech/eloweb — https://roncador.eloweb.net/portaltransparencia/ (entidade 1 Prefeitura, entidade 3 Câmara) | Despesas, liquidações, fornecedores, diárias, servidores/folha, e-SIC; tabelas exportáveis | Câmara: despesas pagas até 30/11/2026, folha jan–nov/2026. Folha nominal da Prefeitura não extraída nesta coleta (lacuna) |
| Diário Oficial Eletrônico | Próprio do município, Lei Municipal nº 1.385/2022 (módulo Inga) — **não** é o Diário dos Municípios do Paraná (AMP) | Edições diárias em cadernos; amostra de atos 2026 | Edição nº 11.572 em 25/03/2026 na cópia indexada |
| PREVISRON (RPPS) | Relatório de Governança Corporativa 2025 | Quadro agregado de servidores e folha dez/2025 | Data-base dez/2025 |
| TCE-PR | Consulta de processos, ViaJuris, Portal Informação para Todos (PIT/SIM-AM) | Pareceres prévios, contas da Câmara, processos 2026, último envio SIM-AM | SIM-AM até 10/2026 (envio 26/11/2026); download em massa do PIT não feito |
| Câmara Municipal | https://roncador.pr.leg.br/ + SAPL https://sapl.roncador.pr.leg.br/ | Vereadores, Mesa, pautas, aprovação de contas | Sessões até dez/2026 |
| Emendas federais | CGU/Transferegov via agregador secundário declarado | Pagamentos 2025–2026 e planos Pix vencidos | Pagamentos até out/2026 — confirmar no oficial antes de uso externo |
| Imprensa regional (contexto, não prova) | Alô Região, Jornal Ponta Grossa/AEN, redes locais | Obras anunciadas, alerta de pessoal, processo de saúde, decoro | Sempre identificado como fonte jornalística |

Resumo agregado da linha de base em `../dados/linha-de-base.csv`, com fonte e cobertura por linha.

**Definições:** contratado ≠ empenhado ≠ liquidado ≠ pago, separados em todas as tabelas. Valor de contrato no PNCP e teto de credenciamento/ata **não são gasto**. Município abaixo de 50 mil habitantes entrega demonstrativo **simplificado** e RGF semestral — é o regime normal, não lacuna.

---

## 2. Linha de base financeira (SICONFI)

### Receita e RCL

| | 2024 | 2025 | 2026 até out (5º bim.) |
|---|---:|---:|---:|
| Receita total realizada (com intra) | R$ 91.866.372,40 | R$ 109.731.294,81 | R$ 105.673.535,24 |
| Receita exceto intra realizada | R$ 87.080.521,89 | R$ 104.669.320,64 | R$ 102.401.908,84 |
| Receitas correntes realizadas (exceto intra) | R$ 78.195.571,76 | R$ 93.975.727,85 | R$ 76.082.554,81 |
| Receitas de capital realizadas | R$ 8.884.950,13 | R$ 10.693.592,79 | R$ 25.319.354,03 |
| — Transferências de capital do Estado | R$ 5.867.537,09 | R$ 6.420.660,81 | R$ 19.865.004,00 |
| RCL (12 meses) | R$ 70.463.476,04 | R$ 83.205.270,73 | R$ 85.554.027,84 (até jun/2026, via RGF) |
| RCL ajustada (pessoal) | R$ 69.813.476,04 | R$ 80.146.542,73 | R$ 80.706.549,84 |
| LOA — receita prevista inicial (com intra) | R$ 69.587.153,00 | R$ 78.243.922,00 | R$ 94.047.857,00 |

Leituras: a LOA praticamente não prevê receita de capital (ausente em 2024; R$ 2.140 em 2025; R$ 2.354 em 2026) — toda ela entra durante o exercício via convênio, e o realizado supera a previsão inicial em 32,0% (2024) e 40,2% (2025). Em 2026, transferência de capital do Estado até outubro já é 3,09× todo 2025: é o dinheiro da pavimentação anunciada pelo Governo do Paraná (~R$ 49,9 milhões liberados em fev/2026 — anúncio, não execução; a execução aparece nos contratos da seção 5). Dependência de transferências correntes: 76,83% / 71,96% / 74,67% da receita corrente. A melhora de receita própria em 2025 veio de ITBI (+375,92%, de R$ 961.658,29 para R$ 4.576.722,92) e rendimentos financeiros (R$ 8.588.963,91) — salto de ITBI registrado como interno, a entender (operação imobiliária grande ou reavaliação de base; sem documento, não se conclui).

### Despesa e resultado

| | 2024 | 2025 | 2026 até out |
|---|---:|---:|---:|
| Despesa total empenhada (com intra) | R$ 92.112.835,39 | R$ 101.463.281,29 | R$ 94.885.922,60 |
| Despesa total liquidada | R$ 91.164.404,72 | R$ 101.137.306,27 | R$ 88.467.303,07 |
| Despesa total paga | R$ 91.127.318,53 | R$ 99.763.470,91 | R$ 86.591.236,53 |
| Pessoal e encargos empenhados | R$ 40.405.800,39 | R$ 45.431.109,70 | R$ 38.332.405,09 |
| Outras despesas correntes empenhadas | R$ 32.223.936,72 | R$ 37.030.917,61 | R$ 29.529.737,34 |
| Investimentos empenhados | R$ 13.625.976,11 | R$ 11.969.607,14 | R$ 21.441.801,61 |
| Investimentos liquidados | R$ 12.718.169,11 (93%) | R$ 11.922.065,54 (100%) | R$ 17.986.403,55 (84%) |
| Resultado orçamentário (base empenho) | −R$ 246.462,99 | +R$ 8.268.013,52 | +R$ 10.787.612,64 (parcial) |

Investimento liquidado até outubro/2026 já supera 2025 inteiro em 50,9% — execução de obra andando, diferente do padrão de obra parada de outras cidades. Despesa corrente liquidada sobre receita corrente realizada (base Anexo 01): 93,52% / 88,35% / 86,26%, acima do gatilho de 85% do art. 167-A da Constituição nos três anos; na base bruta do Anexo 03 fica abaixo (82,56% / 79,32%) — base oficial a confirmar, registrado sem arbitrar (amarelo).

### Dívida, pessoal e limites (RGF, Poder Executivo)

| | 31/12/2024 | 31/12/2025 | 30/06/2026 |
|---|---:|---:|---:|
| Dívida consolidada (DC) | R$ 11.134.913,28 | R$ 13.114.970,24 | R$ 12.664.504,36 |
| DC / RCL ajustada | ~16% | ~16% | ~16% (limite 120%) |
| Dívida consolidada líquida (DCL) | −R$ 3.408.277,67 | −R$ 2.403.617,21 | −R$ 9.373.034,78 |
| Despesa total com pessoal (12 meses) | 47,37% da RCL ajustada | 46,47% | **48,96%** (alerta 48,6%; prudencial 51,3%; máximo 54%) |
| Operações de crédito / RCL ajustada | 2,05% | 3,38% | 0,54% (limite 16%) |

**Estoque saudável, fluxo de pessoal apertado.** DCL negativa nos três períodos. O ponto é pessoal: em junho/2026 passou do limite de alerta por R$ 289.018,44, com a RCL ajustada quase parada (+0,70% em seis meses, comprimida pelas emendas deduzidas: R$ 500 mil em 2024 → R$ 3,06 milhões em 2025 → R$ 4,25 milhões + bancada de R$ 600 mil em jun/2026). Fora da DC: passivo atuarial do RPPS de R$ 123.968.184,57 (149,0% da RCL de 2025) e precatórios pós-2000 congelados em R$ 1.913.412,57 de 2023 a jun/2026 — registrados como amarelo/interno, sem conclusão.

Divergência registrada: Anexo 06 do RGF traz "disponibilidade de caixa líquida" de R$ 60,3 mi / R$ 68,7 mi / R$ 73,3 mi contra caixa bruta do Anexo 02 de R$ 14,6 mi / R$ 17,1 mi / R$ 24,3 mi — demonstrativo não confiável para o art. 42 da LRF; falta o Anexo 05 (caixa por fonte). Não arbitrado.

---

## 3. Contas e controle externo (TCE-PR)

- **Executivo 2020 (Marilia):** parecer prévio pela **regularidade** (Acórdão de Parecer Prévio 12/2023).
- **Executivo 2021 (Vivaldo):** parecer prévio 298/2022 existe; sentido não exposto na ficha pública acessível — não afirmado sem a íntegra.
- **2022–2023:** desfecho não localizado nesta coleta (busca por entidade não estruturada; conferir no painel de contas). Lacuna, não prova de pendência.
- **2024 (Vivaldo):** Câmara aprovou as contas em 28/04/2026 após leitura da deliberação do TCE-PR; sentido do parecer não consta do trecho público.
- **2025 (Marilia):** em tramitação; despacho de 10/12/2026 intima o município a se manifestar em 15 dias sobre achados ProGov (fonte: reprodução em rede social local — conferir na consulta de processos). Contraditório é etapa normal, não condenação.
- **Câmara:** contas **regulares** em 2022, 2023 e 2024; 2025 com parecer do MPC pela regularidade, afastamento de multa e recomendação.
- **Histórico antigo:** contas de 2011 com parecer pela irregularidade (falta de aporte ao RPPS) e convênio de 2008 julgado irregular com devolução de ~R$ 130 mil — gestões anteriores, contexto.
- **Processos 2026:** imprensa regional noticiou multas e ressarcimento de ~R$ 261 mil em processo de saúde envolvendo a prefeita e ex-secretária (dez/2026) — acórdão oficial não localizado, interno até o documento. Representações contra o Pregão Eletrônico 041/2026 (pneus, R$ 4,30 milhões estimados, homologado R$ 3,35 milhões em ata — ata não é gasto) e o PE 026/2026 (TI/fibra), sem desfecho localizado.
- **MP-PR:** nenhuma recomendação/inquérito sobre a Prefeitura em fonte oficial indexada. **CGU:** só o sorteio de 2011.
- **CAUC (retrato 18/12/2026, via agregador):** Siope e Siops sem comprovação — pode travar convênio novo; confirmar no CAUC oficial.

---

## 4. Folha de pagamento e quadro de pessoal

O que foi obtido com documento (PREVISRON, data-base dez/2025 — dezembro não é mês normal, pode conter 13º/férias):

- Executivo: **376 servidores ativos** vinculados ao RPPS (dez/2024: 397), folha mensal R$ 2.004.668,45, média R$ 5.331,56. Comissionados/temporários no RGPS podem não entrar — folha real pode ser maior; o relatório não separa efetivo/comissionado/temporário.
- Câmara: 4 servidores, folha R$ 43.306,30. Aposentados 167 (média R$ 3.774,81), pensionistas 36 (média R$ 2.281,05).
- Vereadora Adriana de Freitas: subsídio/base de R$ 8.283,06 de jan a nov/2026 (Elotech, folha normal). RGF da Câmara 1º sem/2026: pessoal de R$ 2.090.146,20/12 meses = 2,59% da RCL, longe do limite de 6%.
- Atos de pessoal 2026 localizados: reajuste de 4% aos servidores (PL 22/2026), PLC 48/2026 de contratação temporária aprovado em 21/12/2026, PL 39/2026 destinando receita de alienação de bens ao PREVISRON. Nomeações/exonerações em massa e decreto de contenção não localizados na amostra — não é prova de ausência.

**Lacuna principal (amarelo de coleta):** a folha nominal completa da Prefeitura (nome, cargo, vínculo, remuneração bruta, mês mais recente) existe em tese no módulo Servidores do Elotech (entidade 1, tabelas exportáveis), mas não foi extraída nesta coleta sem navegador ao vivo. Sem ranking de maiores remunerações nem subsídios de prefeita/vice/secretários (leis de subsídio 2025–2028 aprovadas em 19/12/2023, valores a pegar no SAPL/Diário). Próximo passo na seção 11.

---

## 5. Contratos e fornecedores (PNCP 2025–2026)

145 contratos, **R$ 59.091.837,73** de valor global contratado (não é gasto). Por ano de assinatura: 2025 = 83 contratos, R$ 12.256.509,66; 2026 = 62 contratos, R$ 46.835.328,07 (≈R$ 4.137/habitante contratado, vigências plurianuais). O salto de 2026 é pavimentação com dinheiro estadual/federal: 21 contratos citam convênio/repasse/PAC no objeto = R$ 35,76 milhões (60,5%).

| Categoria (objeto) | Contratos | Valor global | % |
|---|---:|---:|---:|
| Pavimentação/obras | 16 | R$ 41,34 mi | 70,0% |
| Frota/maquinário | — | R$ 5,08 mi | 8,6% |
| Mão de obra terceirizada/estágios | — | R$ 4,63 mi | 7,8% |
| Credenciamentos (teto, não gasto) | 6 | R$ 3,42 mi | 5,8% |
| Saúde (fora construção) | — | R$ 483 mil | — |
| Educação (fora construção) | — | R$ 662 mil | — |
| Publicidade/comunicação | 0 | R$ 0 | 0% |
| Consultoria / locação imóvel ou equipamento | 0 | R$ 0 | 0% |

Maiores fornecedores (soma 2025–2026): **MONSTER LTDA, 4 contratos, R$ 21,54 milhões (36,4%)** — pavimentação asfáltica de R$ 8,43 mi, R$ 6,57 mi, R$ 3,80 mi e R$ 2,73 mi, todos assinados em 2026; ITAIPU Indústria e Comércio de Britas e Asfalto, R$ 6,87 milhões; EDERALDO DE ANDRADE, R$ 3,11 milhões (inclui UBS Porte I de R$ 1,82 mi); ANTUNES Administração de Obras, R$ 2,41 milhões; COTA CERTA Engenharia, R$ 2,39 milhões. Top 5 = 61,5% do contratado; top 10 = 75,5%. MONSTER LTDA e MONSTER & SILVA LTDA têm **CNPJs diferentes** (05.973.066/0001-81 × 50.550.926/0001-29) — não é a mesma pessoa jurídica; somadas seriam R$ 22,79 milhões (38,6%). Conferir quadro societário/vínculo antes de tratar como grupo.

Outros contratos relevantes: INSECT Comércio Dedetização e Serviços, R$ 1,87 milhão (serviços contínuos, out/2026 — sucessão da GLOBAL TEK, mão de obra de R$ 1,55 milhão em 2025); PROATIVA Construções, R$ 1,83 milhão (centro — conferir objeto completo); PARANÁ Equipamentos, R$ 1,75 milhão (equipamentos rodoviários novos); MANUPA, R$ 1,33 milhão (ônibus zero km); LP Serviços de Integração de Estágios, R$ 873.120/ano.

**Dispensas/inexigibilidades:** o endpoint de contratos do PNCP não traz modalidade nem fundamento. Só 3 contratos citam "dispensa" no objeto (R$ 47.469,00 somados, estrutura do evento "Lançamento do Prato Típico", 2025) e nenhum cita inexigibilidade — limitação do dado, não prova de que só houve essas. Separar pregão/dispensa/inexigibilidade exige coletar o endpoint de compras do PNCP e/ou o SIM-AM do TCE-PR.

**Aditivos:** nenhum no recorte (valor inicial = valor global em todos) — não prova inexistência.

**Credenciamentos:** 6 contratos, teto somado de R$ 3.420.425,00 — serralheria/metalúrgica 3 × R$ 824.000,00 (processo 79/2025), ar-condicionado 2 × R$ 445.966,00, neurologia pediátrica R$ 56.493,00. Teto por credenciado, explicitamente não-gasto.

**Publicação tardia (amarelo documental):** mediana de 41 dias corridos entre assinatura e publicação no PNCP; 111 de 145 contratos acima de 20 dias, 46 acima de 60, máximo de 174 dias. Em 30/07/2026 saiu de uma vez um lote de 30 contratos (R$ 38,57 milhões), incluindo o maior (MONSTER, R$ 8,43 milhões, assinado em 27/02/2026). Indício frente ao prazo do art. 94 da Lei 14.133/2021 (20 dias úteis, 10 em dispensa/inexigibilidade); conferir dias úteis caso a caso antes de qualquer afirmação.

---

## 6. Publicidade, shows e eventos

- **Publicidade/comunicação: zero contrato localizado** no PNCP em 2025–2026. Ausência estrutural a cruzar com atas de registro de preços e empenhos do SIM-AM — pode ser contratação por ata/empenho fora do recorte ou publicação incompleta. Não prova que não houve gasto de publicidade.
- **Shows/eventos:** 16 contratos, R$ 482.847,88, todos de 2025, sem cachê de artista localizado (maior: iluminação decorativa, R$ 170 mil). Aniversário de 64 anos (nov/2025) com shows de Fiduma & Jeca e Paulinho Mocelin no site oficial, sem valores. Festa dos 65 anos (2026) **suspensa** por nota oficial de 04/11/2026 (alertas de tempestade e não liberação de recursos da Secretaria de Estado do Turismo).
- Sem padrão de show caro documentado nos dados abertos até aqui.

---

## 7. Frota, combustível e diárias

- **Combustível: zero contrato localizado** no PNCP (só ARLA, R$ 21.360). Locação de veículos e de imóveis: zero. Frota é aquisição com convênio (ônibus, equipamentos rodoviários, caminhão, vans).
- O cruzamento diária × abastecimento **não pode ser feito** com o que foi coletado: sem contrato de combustível publicado, sem abastecimento individual (placa/litros/posto) em fonte consultada e sem empenhos por fornecedor extraídos ainda. A rota estruturada existe: download de despesas/empenhos do SIM-AM no PIT do TCE-PR (dados até 10/2026) e módulo de diárias do Inga/Elotech (diárias da Câmara até out/2026; da Prefeitura, anos 2024–2025 no Inga).
- Representação de 2026 contra o pregão de pneus (PE 041/2026, ata homologada de R$ 3,35 milhões) indica frota relevante; ata não é gasto.

Classificação: **amarelo de ausência estrutural** (combustível, merenda, publicidade, consultoria e locações zerados em dois anos no PNCP), sem indício de gasto desproporcional.

---

## 8. Emendas parlamentares e obras anunciadas

- **Emendas federais pagas** (CGU/Transferegov via agregador, pagamentos até out/2026 — confirmar no oficial): 2025 = R$ 3.833.228; 2026 até outubro = R$ 3.098.750. Maiores autores históricos: Ricardo Barros (~R$ 3,4 mi), Bancada do Paraná (~R$ 1,7 mi), Beto Richa (~R$ 1,4 mi).
- **Emendas Pix vencidas (amarelo):** 6 planos de transferência especial com prazo vencido e R$ 0 executado no relatório parcial de 30/06/2026, total **R$ 2.420.000** (maior: Ricardo Barros 2022, R$ 1,25 milhão, vencido em 01/05/2023). Sem relatório de gestão final. Pergunta: não executado, executado sem registro, ou objeto alterado? Próximo documento: extrato oficial dos planos no Transferegov.
- **Pavimentação ~R$ 49,9 milhões:** anúncio/liberação estadual de fev/2026 (Estrada Alto São João ~R$ 28 mi, Barro Preto ~R$ 6,9 mi, 60 trechos urbanos ~R$ 15 mi, mais maquinário). Anúncio não é execução — a execução parcial aparece nas transferências de capital de 2026 (R$ 25,36 milhões) e nos contratos de pavimentação do PNCP.
- **Escola da APAE (~R$ 2 milhões):** sede em construção, entrega prevista para 2027; valor divergente de R$ 2,42 milhões em página de deputado — conferir contrato/convênio.
- **Centro do idoso de R$ 2 milhões:** não localizado em fonte pública nesta coleta. Não tratar como fato sem a fonte do anúncio.

---

## 9. Alertas classificados

### Vermelho
Nenhum. Nenhum limite máximo descumprido nos demonstrativos e nenhum indício com duas fontes oficiais fechando irregularidade atual.

### Amarelo (merece acompanhamento)
1. **Pessoal acima do limite de alerta da LRF** — 48,96% da RCL ajustada em 30/06/2026 (alerta 48,6%), RGF/SICONFI + alerta do TCE-PR noticiado. Margem curta; acompanhar RGF 2º sem/2026 e contratações.
2. **Emendas Pix vencidas sem relatório final** — 6 planos, R$ 2,42 milhões, R$ 0 executado no parcial de 30/06/2026 (CGU/Transferegov via agregador; confirmar no oficial).
3. **Publicação tardia de contratos no PNCP** — mediana de 41 dias assinatura→publicação, lote de 30 contratos/R$ 38,57 milhões em 30/07/2026; indício frente ao art. 94 da Lei 14.133/2021, conferir dias úteis.
4. **Concentração em pavimentação e em um fornecedor** — obras 70,0% do contratado; MONSTER LTDA 36,4% (R$ 21,54 mi), mitigada pela origem em convênios. Pedir QSA das duas MONSTER, R$/m², medições e concorrência efetiva dos certames.
5. **Ausências estruturais no PNCP** — combustível, merenda escolar, publicidade, consultoria e locações zerados em 2025–2026; separar ata/empenho fora do recorte de publicação incompleta via atas PNCP + empenhos SIM-AM.
6. **Transparência/qualidade da fonte** — busca do portal Inga mistura documentos de outros municípios sob o cabeçalho de Roncador (conferir CNPJ/objeto antes de citar qualquer PDF) e folha nominal completa da Prefeitura ainda não extraída; Anexo 06 do RGF incompatível com o Anexo 02 (caixa), sem Anexo 05 para o art. 42.

### Interno (contexto, sem alerta)
- Processo de saúde com multas/ressarcimento de ~R$ 261 mil noticiado em dez/2026 — localizar acórdão oficial antes de graduar.
- Representações de licitação 2026 (pneus PE 041/2026; TI/fibra PE 026/2026), sem desfecho localizado.
- Despesa corrente/receita corrente acima de 85% na base do Anexo 01 (abaixo na base do Anexo 03) — base oficial a confirmar.
- Salto do ITBI em 2025 (+375,92%); LOA sem receita de capital e previsão sistematicamente baixa; alienação de bens acima da previsão atualizada nos três anos (verificar destinação/art. 44 da LRF, com PL 39/2026 destinando ao RPPS).
- Passivo atuarial de R$ 123,97 milhões (149% da RCL 2025); precatórios congelados em R$ 1,91 milhão; queda de ativos do Executivo 397 → 376 com folha média subindo.
- Sucessão GLOBAL TEK → INSECT em mão de obra terceirizada; estágios de R$ 873.120/ano; duas vans citando o mesmo Convênio SECID 23/2025; CAUC com Siope/Siops sem comprovação (confirmar no oficial).
- Comissão de decoro contra o vereador Jenauro Hruba aprovada em 07/12/2026 (imprensa regional; alegações sem condenação).

---

## 10. Limitações

- SICONFI: Anexo 03 e 07 de 2026 vazios na API (RCL 2026 só via RGF de jun/2026; sem movimentação de restos a pagar de 2026); sem Anexo 05 do RGF (caixa por fonte), sem resultado primário/nominal (Anexo 06 do RREO), extrato de entregas vazio (tempestividade/retificações não conferidas).
- PNCP: endpoint de contratos não traz modalidade/fundamento; só mostra o que foi publicado, e a publicação atrasa (seção 5). Contrato ausente não prova inexistência.
- Folha nominal da Prefeitura, ranking de remunerações e subsídios de prefeita/vice/secretários não extraídos (exige navegador ao vivo no Elotech entidade 1).
- TCE-PR: íntegra de acórdãos, busca estruturada por entidade e download em massa do PIT/SIM-AM não feitos; sentido dos pareceres de 2021–2024 não confirmado.
- Emendas e CAUC via agregador secundário declarado — confirmar no Transferegov/CAUC oficial antes de uso externo.
- Diário Oficial: amostra de atos via pautas/busca; edições recentes de dez/2026 não varridas por inteiro. Busca do Inga contaminada por outros municípios.
- Empenhos/despesas por fornecedor (SIM-AM) ainda não baixados — sem isso não há cruzamento diária × combustível, nem decomposição de publicidade/merenda/combustível por empenho.

## 11. Próximos passos sugeridos (aguardando autorização para qualquer pedido formal)

1. Baixar despesas/empenhos, licitações e contratos do SIM-AM no PIT do TCE-PR (dados até 10/2026) e cruzar: combustível, merenda, publicidade, diárias × abastecimento, maiores fornecedores por pago (não só contratado).
2. Coletar o endpoint de compras do PNCP (modalidade/fundamento) e as atas de registro de preços, para separar pregão/dispensa/inexigibilidade e fechar as ausências estruturais.
3. Exportar a folha nominal da Prefeitura no Elotech (mês mais recente completo), salvar planilha/PDF bruto, montar vínculos (efetivo/comissionado/temporário), maiores remunerações brutas com cargo e subsídios dos agentes políticos.
4. Confirmar no Transferegov oficial os 6 planos Pix vencidos (plano de trabalho, relatórios, saldo) e no CAUC oficial os itens Siope/Siops.
5. Localizar o acórdão do processo de saúde (~R$ 261 mil) e os desfechos das representações de pneus e TI no TCE-PR; confirmar sentido dos pareceres de contas 2021–2024.
6. Conferir QSA/vínculo entre MONSTER LTDA e MONSTER & SILVA LTDA, R$/m² e medições dos contratos de pavimentação, e dias úteis de publicação no PNCP caso a caso.
7. Acompanhar RGF 2º sem/2026 (pessoal), contas de 2025 no TCE-PR (contraditório ProGov) e presidente da Câmara após a eleição da Mesa de 21/12/2026.

Ninguém contatado, nada protocolado ou denunciado. Qualquer pedido formal (LAI, representação ao TCE-PR/MP-PR) só com autorização expressa do mantenedor.
