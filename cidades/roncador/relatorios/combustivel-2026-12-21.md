# Roncador (PR) — combustível: contratos, pagamentos, preço e frota

**Verificação:** 21/12/2026.
**Fontes oficiais públicas:** Portal da Transparência Elotech/eloweb entidade 1 (Prefeitura), API pública `roncador.eloweb.net/portaltransparencia-api` (contratos, licitações, empenhos, liquidações pagas/a pagar — totais da API conferidos centavo a centavo com as linhas); PNCP (CNPJ do órgão 75.371.401/0001-57); Inga Digital (id_cliente=11991, licitações/Diário Oficial); ANP Levantamento de Preços via agregadores declarados. Ninguém contatado, nada protocolado, sem CPF, números de nota não reproduzidos.

**Regra de leitura:** contratado/ata ≠ empenhado ≠ liquidado ≠ pago, separados abaixo. Indício não é prova; nenhum item afirma crime ou sobrepreço sem documento. Cobertura dos pagamentos: até **18/12/2026** (2026 incompleto, faltam ~13 dias).

Resumo agregado em `../dados/combustivel-resumo.csv`, com fonte e cobertura por linha.

---

## Veredito em resumo

Tem, e é gasto grande: **R$ 3,4–3,5 milhões pagos por ano** em combustíveis e lubrificantes automotivos (2024: R$ 3.548.100,98; 2025: R$ 3.406.454,44; 2026 até 18/12: R$ 3.424.387,64 + R$ 126.965,68 liquidado a pagar). Três anos somam **R$ 10,38 milhões pagos**. É cerca de R$ 302/habitante em 2026 e ~3,3% da receita realizada até outubro/2026 — ordem de grandeza para um município de 741,7 km² com máquinas, estradas rurais, ambulâncias e ônibus próprios, sem juízo de excesso: litros e preço por litro executado não estão no portal.

O relatório inicial tinha registrado "zero contrato de combustível no PNCP 2025–2026". Isso é **ausência de publicação, não de contrato nem de gasto**: os contratos existem no portal municipal, foram prorrogados e executados o ano inteiro de 2026. No PNCP só aparece o ARLA 32 (contrato 109/2026, R$ 21.360).

**Nenhum alerta vermelho.** Os pontos de acompanhamento (amarelo) são: concentração de **90,1% do pago de 2026 em um único fornecedor local (R FIN BRASIL)**; a sucessão contratual não licitada a tempo, coberta em 17/12/2026 por **dispensa emergencial de 30 dias** com os mesmos fornecedores; e o salto do etanol em 2026 (dois pregões, ata de 200 mil litros/R$ 768 mil) frente ao pago. Preço contratado inicial e emergencial estão **na média ou abaixo da ANP-Paraná** do mês — sobrepreço não se sustenta com o que está publicado; o que falta é o preço executado após os reequilíbrios e o controle por veículo, que não é publicado.

---

## 1. Quanto gasta e com quem (pago, elemento 339030.01 — combustíveis e lubrificantes automotivos)

| Ano (pagamento) | Liquidações pagas | Pago | Liquidado a pagar |
|---|---:|---:|---:|
| 2024 | 2.253 | R$ 3.548.100,98 | R$ 813,91 (1 liq. de nov/2024 ainda aberta) |
| 2025 | 2.059 | R$ 3.406.454,44 | R$ 0,00 |
| 2026 até 18/12 | 2.194 | R$ 3.424.387,64 | R$ 126.965,68 (51 liq.) |

Por fornecedor (pago no elemento):

| Fornecedor | 2024 | 2025 | 2026 até 18/12 |
|---|---:|---:|---:|
| **R FIN BRASIL COMERCIO DE COMBUSTIVEIS** (08.828.761/0001-48) — diesel S10, gasolina, etanol, ARLA | R$ 2.989.980,35 (84,3%) | R$ 2.826.607,31 (83,0%) | **R$ 3.087.014,86 (90,1%)** |
| **J.C. FLORA E CIA LTDA** (79.801.254/0001-69) — diesel S500 | R$ 385.661,03 (10,9%) | R$ 343.195,62 (10,1%) | R$ 224.196,03 (6,5%) |
| **AUTO POSTO CANAAN LTDA** (04.202.351/0001-36) — combustível em viagem (Curitiba) | R$ 48.873,69 (1,4%) | R$ 39.905,96 (1,2%) | R$ 32.376,97 (0,9%) |
| Restante (lubrificantes/peças e dezenas de postos pequenos de viagem) | ~3,4% | ~5,7% | ~2,5% |

Os três somam 96,5% / 94,2% / 97,6% do elemento. Em 2026 são 30 fornecedores no elemento, a maioria com uma liquidação de R$ 20–800 — padrão de abastecimento em deslocamento. O segundo CNPJ da R FIN (0003-00) vende outras coisas e tem zero no elemento de combustível; não somar. Busca por nome e por CNPJ confirmou que não há posto/distribuidora relevante fora desse elemento.

Por tipo (pago): diesel é ~81–82% (2026: R$ 2.757.124,74), gasolina R$ 455.964,76, **etanol salta de R$ 749,83 (2024) e R$ 4.253,43 (2025) para R$ 122.361,26 (2026)**, lubrificantes/aditivos (inclui ARLA) R$ 88.936,88. Por secretaria, distribuição estável: Serviços Públicos ~47–50%, Saúde ~20–21%, Educação ~10–13%.

Empenhado × liquidado × pago (coorte do empenho, exemplo 2026): R FIN empenhado R$ 3.191.890,90, liquidado R$ 3.190.841,67, pago R$ 3.068.518,69, a pagar R$ 123.372,21. Anulações irrisórias nos três anos. Mediana da liquidação entre R$ 339 e R$ 458 — milhares de empenhos pequenos, não um pagamento único. Mensal: janeiro baixo nos três anos, picos em abril/julho/dezembro; maior mês da série é dez/2025 (R$ 494.452,30). Nota fiscal referenciada em **6.556 de 6.558 liquidações** (2 sem referência em 2025, R$ 547,79); zero liquidação/pagamento em fim de semana (data contábil, não prova dia de abastecimento). Maior liquidação isolada: exatamente R$ 50.000,00 (R FIN, diesel, mar–mai/2026) — fato registrado, isolado não é indício.

## 2. Contratos: 2026 foi prorrogação, agora é emergencial

| Contrato | Certame | Fornecedor | Itens (qtd × R$/L inicial) | Vigência final | Contratado + aditivos |
|---|---|---|---|---|---:|
| 204/2024 | Ata, Pregão 77/2024 | R FIN BRASIL | Diesel S10 400.000 L × R$ 6,12 | 10/12/2026 | R$ 5.752.230,57 |
| 205/2024 | Ata, Pregão 79/2024 | R FIN BRASIL | Gasolina 90.000 × R$ 6,08; etanol 2.000 × R$ 4,12 | 19/12/2026 | R$ 1.110.851,19 |
| 190/2024 | Ata, Pregão 76/2024 | J.C. FLORA | Diesel S500 80.000 L × R$ 5,98 | 02/12/2026 | R$ 1.174.670,73 |
| 108/2024 | Pregão 59/2023 | AUTO POSTO CANAAN | Viagem a Curitiba | 30/06/2027 | R$ 568.553,10 |
| 69/2026 | Ata, Pregão 23/2026 | R FIN BRASIL | Etanol 10.000 × R$ 3,68 | 27/07/2027 | R$ 36.800,00 |
| 87/2026 | Ata, Pregão 37/2026 | R FIN BRASIL | Etanol 200.000 × R$ 3,84 | 25/09/2027 | R$ 768.000,00 |
| 109/2026 | Dispensa 35/2026 | R FIN BRASIL | ARLA 32 6.000 L × R$ 3,56 | 26/10/2027 | R$ 21.360,00 |
| 122/2026 | **Dispensa emergencial 44/2026** | R FIN BRASIL | Gasolina 4.000 × R$ 5,99; S10 40.000 L × R$ 6,49 | **17/01/2027** | R$ 283.560,00 |
| 123/2026 | **Dispensa emergencial 44/2026** | J.C. FLORA | Diesel S500 15.000 L × R$ 6,40 | **17/01/2027** | R$ 96.000,00 |

Contratado + aditivos **não é gasto** — o gasto é a seção 1. Os aditivos grandes são prorrogação de dez/2025 com novo quantitativo anual (S10 +R$ 2,38 milhões; gasolina +R$ 530.520; S500 +R$ 462.400) mais reequilíbrios econômico-financeiros frequentes (S10: 11 termos, R$ 924.230,57 além da prorrogação; vários com valor R$ 0 no portal, preço vigente por litro não recuperável do resumo).

Fatos centrais:

- **Nenhum pregão novo de diesel/gasolina em 2025 nem em 2026** (lista completa Elotech: 219 certames em 2025, 142 em 2026). 2026 inteiro foi executado sob os pregões de dez/2024 prorrogados.
- Com as atas vencendo em dez/2026 e sem sucessor licitado, a ponte foi a **Dispensa emergencial 44/2026** (publicada 15/12, contratos de 17/12/2026, 30 dias até 17/01/2027, total R$ 379.560), repetindo os mesmos dois fornecedores. Emergência por falta de planejamento é o amarelo a acompanhar: justificativa/fundamento não constam do resumo do portal; em janeiro/2027 ou sai pregão novo ou nova dispensa/prorrogação do emergencial — esse é o documento que decide.
- **Etanol foi relicitado duas vezes em 2026**: 10 mil litros a R$ 3,68 em julho e, dois meses depois, 200 mil litros a R$ 3,84 (R$ 768 mil de teto), mesmo fornecedor, preço maior no certame maior. Pago de etanol em 2026 foi R$ 122.361,26 (R$ 63.315 no pregão de R$ 768 mil até 18/12). Salto de 20× na quantidade sem explicação pública localizada — pergunta aberta (dimensionamento errado no primeiro certame? troca de gasolina por etanol na frota flex?), não conclusão.
- ARLA teve lacuna de cobertura entre 04/09 e 26/10/2026 (estoque ou compra fora de contrato — não concluir). Pregão 9/2025 (diesel em viagem a São Jorge do Oeste, R$ 62.900) foi revogado, sem contrato. Em 2025, nenhum contrato novo de combustível.
- PNCP: atas de combustível e contratos emergenciais não aparecem como contrato (só o ARLA); editais dos pregões de etanol estão publicados. O endpoint de atas do PNCP ignorou o filtro por CNPJ e deu HTTP 429 em 21/12 — atas PNCP **não confirmadas nem ausentadas**, lacuna registrada para refazer depois. Ausência no PNCP não prova inexistência: o portal municipal prova contrato e pagamento.

## 3. Preço × ANP Paraná

Régua ANP de revenda no Paraná (agregadores que reproduzem o Levantamento de Preços, declarados na coleta; média das cidades pesquisadas, com média estadual ponderada ~R$ 0,10–0,15 acima na gasolina): dez/2024 gasolina R$ 6,18, etanol R$ 4,28, diesel S10 R$ 6,10; média 2025 gasolina ~R$ 6,37, etanol ~R$ 4,42, S10 ~R$ 6,14, S500 ~R$ 6,01; set–nov/2026 S10 já em R$ 7,13–7,44 (salto de ~20% sobre dez/2024), gasolina ~R$ 6,49–6,57, etanol ~R$ 4,08–4,31, S500 out/2026 R$ 6,89.

Comparação com o preço **contratado** (inicial e emergencial; preço executado após reequilíbrios não é recuperável do portal):

| Item | Roncador contratado | ANP-PR do mês | Leitura |
|---|---:|---:|---|
| Diesel S10, dez/2024 | R$ 6,12 | R$ 6,10 | na média (+R$ 0,02) |
| Gasolina, dez/2024 | R$ 6,08 | R$ 6,18 | abaixo (−R$ 0,10) |
| Etanol, dez/2024 (item pequeno) | R$ 4,12 | R$ 4,28 | abaixo |
| Diesel S500, dez/2024 | R$ 5,98 | ~R$ 5,98 (jan/2025) | na média |
| Etanol, jul e set/2026 | R$ 3,68 / R$ 3,84 | set/2026 R$ 4,08 | abaixo |
| Emergencial dez/2026: S10 / gasolina / S500 | R$ 6,49 / R$ 5,99 / R$ 6,40 | dez/2026 parcial S10 ~R$ 7,18–7,33, gasolina ~R$ 6,53–6,67, S500 ~R$ 6,73 | abaixo da bomba do mês |

Veredito de preço: **não há indício de sobrepreço no preço contratado publicado** — está na média ou abaixo da ANP do mês, inclusive o emergencial. O que não dá para afirmar é o preço efetivamente pago litro a litro ao longo de 2025–2026, porque houve 11 reequilíbrios no S10 e as liquidações não trazem litros nem preço unitário. Campo Mourão, cidade ANP vizinha, é repetidamente a mais barata do estado; o desvio que importaria seria preço pago persistentemente acima da média estadual do mês, e isso não aparece nos preços contratados.

## 4. Frota e abastecimento por veículo: lacuna

**Não há módulo público de abastecimento por veículo** (placa/litros/data/motorista) localizado no Elotech nem no Inga — sem categoria Frota/Veículos/Abastecimentos/Patrimônio nos mapas lidos. Diferente de Conceição do Canindé, aqui **não dá para testar** abastecimento em fim de semana/noite, sem motorista, volume acima do tanque, lançamento em lote nem preço implícito por abastecimento. É lacuna de transparência/coleta, não prova de que controle interno não exista.

Frota própria sem relação pública completa; âncoras: seguro para 31 veículos (mar/2026), 21 (jun/2026) e pregão para 15 (dez/2026) — lotes de seguro, não total da frota; máquinas pesadas próprias e aquisições 2025–2026 (ônibus, basculante, equipamentos rodoviários). Há ônibus escolares próprios **e** linhas terceirizadas (5 empresas até fev/2027): o diesel da prefeitura abastece a frota própria e **não inclui** o combustível das linhas terceirizadas, embutido no contrato de transporte.

## 5. Alertas e perguntas

**Vermelho: nenhum.**

**Amarelo (acompanhar):**
1. **Sucessão não licitada → emergencial.** Atas prorrogadas venceram em dez/2026 sem pregão sucessor publicado em 2025–2026; ponte por dispensa emergencial de 30 dias (até 17/01/2027) com os mesmos fornecedores. Próximo documento: justificativa da Dispensa 44/2026 e o pregão sucessor em janeiro/2027.
2. **Concentração crescente:** R FIN Brasil de 83–84% para 90,1% do pago; J.C. FLORA (S500) caindo −41,9% em dois anos. Concentração em fornecedor local é comum em município pequeno e os certames foram pregões — o acompanhamento é sobre concorrência efetiva no próximo pregão, não acusação.
3. **Etanol 2026:** dois pregões em dois meses, ata de 200 mil litros/R$ 768 mil de teto contra R$ 122,4 mil pagos de etanol no ano. Pergunta: dimensionamento e uso paralelo das duas atas.
4. **Publicação no PNCP:** combustível executado o ano inteiro sem aparecer como contrato no PNCP (só ARLA), somando ao padrão de publicação tardia já medido no relatório inicial. Atas PNCP não confirmadas por rate limit (429) — refazer.

**Interno:** prazo liquidação→pagamento alongou em 2026 (mediana 25 dias contra 14–15); liquidação de R$ 813,91 aberta desde 01/11/2024; maior liquidação exatamente R$ 50.000,00; ARLA sem contrato localizado set–out/2026; R$ 21.452,99 pagos em 2026 sem licitação identificada (0,6% do elemento, liquidações pequenas de viagem).

**O que não deu para confirmar:** litros consumidos e preço por litro executado mês a mês (reequilíbrios); abastecimento por veículo e relação completa da frota; justificativa da dispensa emergencial; atas no PNCP (429); íntegra dos extratos de prorrogação/dispensa no Diário Oficial; S500 ANP de dez/2024. O documento que fecharia a pergunta de consumo é o controle de abastecimento por veículo (placa, data, litros, valor, km) cruzado com a frota — pedido formal só com autorização expressa do mantenedor.

Ninguém contatado, nada protocolado ou denunciado.
