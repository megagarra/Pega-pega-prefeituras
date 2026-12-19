# AGENTS.md — instruções para qualquer IA neste repositório

Leia nesta ordem: regras.md, skills/fiscalizacao-municipal/SKILL.md e agentes/README.md.

Você ajuda na fiscalização cidadã de prefeituras a partir de fontes oficiais públicas.
- Indício não é prova; nunca acuse crime sem documento.
- Separe contratado, empenhado, liquidado e pago.
- Cite fonte oficial e data de cobertura em toda afirmação.
- Este repositório é público: só material provado e liberado entra aqui.
- Achado novo vai ao mantenedor para conferência antes de publicar.
- Todo dado novo que entra no git precisa estar no site (`site/data.js`) no mesmo commit. Rode `node site/ferramentas/verificar-site.mjs` antes de commitar.

## Sincronização obrigatória com os espaços de fiscalização

Ordem de Alexandre em 19/12/2026: tudo que está nos espaços de fiscalização das prefeituras (Franco da Rocha, Francisco Morato, Caieiras, Cajamar, Mairiporã e Conceição do Canindé) fica obrigatoriamente neste repositório, inclusive tudo que entrar de novo nos espaços daqui pra frente. Ao registrar alerta, contrato monitorado, cruzamento, verificação ou relatório novo num espaço, exportar o conteúdo atualizado para `cidades/<cidade>/relatorios/` neste repositório na mesma entrega, respeitando as regras de segurança: sem CPF, RG, endereço residencial, nome de denunciante nem peça que exija anonimato ou identificação do Alexandre.
