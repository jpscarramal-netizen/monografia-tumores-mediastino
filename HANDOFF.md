# Handoff: Monografia tumores mediastinais

> Última sessão: 02/12/2026

## Paramos em

Versão 2 completa em `saida/monografia_tumores_mediastino.docx` (e `.pdf`, 34 páginas): pré-texto da norma (capa, rosto, aprovação, resumo e abstract estruturados, listas, sumário) + corpo no formato do paper-modelo (1 Introdução, 2 Métodos, 3 Resultados com Figura 1 PRISMA, Quadro 1 e Tabela 1, 4 Discussão com Limitações, 5 Conclusão) e 49 referências ABNT.

## Atualização de 02/12/2026

- O JP edita a monografia direto no Word (`saida/monografia_tumores_mediastino.docx`); nunca regerar por cima dela. Cópias minhas vão com sufixo (`_v3`, `_v4_extracao_sintese`).
- Pasta `saida/estudos_incluidos/`: `pdfs/` (40 de 40 PDFs, DOI conferido em cada um, fora do git), `extracao_dados.xlsx` (Quadro 1, Tabela 1, fichas de extração, excluídos, PRISMA, PDFs), `log_pdfs.csv`.
- Os 9 PDFs que faltavam foram baixados em 02/12 na rede da UFOP pelo navegador (um download por aba; arquivos caem em D:\).

## Apresentação oral (02/12/2026)

- Duas versões em `saida/apresentacao/`, feitas em sessões paralelas a partir da v3: `apresentacao_congresso_mediastino.pptx` (15 slides, notas do apresentador ~12 a 14 min, gerador `trabalho/scripts/gera_apresentacao.js`) e `apresentacao_congresso_tumores_mediastino.pptx` (16 slides, gerador `trabalho/apresentacao/gera_apresentacao.js`). O JP escolhe uma; a outra pode ser apagada.
- Versão no MODELO DO JP (mini oral CNS 2026, IVT x MT, `cns2026-posters/d_dmvo_v4.py`): `apresentacao_congresso_mediastino_modelo_CNS.pptx` (16 slides, sem logo do CNS, faixa com o nome da UFOP), gerada por `python -I trabalho/scripts/gera_apresentacao_cns.py`, que importa os helpers de `../cns2026-posters/cns_deck.py` e as notas de `trabalho/apresentacao/notas.json`. É a que o JP pediu ("aquele modelo meu").
- Para regerar a de 15 slides: em `trabalho/apresentacao`, `NODE_PATH=node_modules node ../scripts/gera_apresentacao.js`.
- Erro de digitação no Métodos da v3: "independents" (deveria ser "independentes").

## Já validado, não mexer

- PRISMA: `trabalho/prisma_numeros.md` (1.467 identificados, 755 duplicatas, 712 triados, 50 texto completo, 40 incluídos).
- Cada número das seções foi conferido contra `trabalho/extracao/*.md` e `trabalho/extracao_notas.md`.
- Citações x referências conferidas; sem travessões.

## Próximo passo

Nomes do Grupo 6 em `AUTORES` (`trabalho/scripts/gera_docx_v2.py`), rodar `python -I trabalho/scripts/gera_docx_v2.py` e atualizar o sumário no Word.

## Armadilhas desta sessão

- O primeiro CSV do PubMed tinha DOIs de referências (bug do parser); corrigido em `pubmed_search.py` e busca refeita.
- Scopus: exportação exige login; resumos vieram pela API interna da página (`/api/documents/search`, `showAbstract: true`).
- WoS: exportar com "Full Record" para vir o resumo.
- Agentes de navegador travam em SAGE e às vezes em OUP; limitar tentativas.

## Perguntas abertas para o JP

1. Nomes dos integrantes e segundo avaliador da banca.

## Caminhos que importam

```
saida/monografia_tumores_mediastino.docx
trabalho/secoes/
trabalho/extracao/
trabalho/busca/
trabalho/scripts/gera_docx_v2.py
```
