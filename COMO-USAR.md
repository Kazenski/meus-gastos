# Meus Gastos — registro rápido no iPhone

Página pronta para GitHub Pages, no formato que o Eduardo usa: `index.html`, `styles.css` e `app.js` separados.

## O que ela faz
- Formulário rápido: descrição, valor, data (já vem hoje), categoria e forma de pagamento (Pix, crédito, débito, dinheiro, boleto).
- Total do mês, quantidade de registros e total por categoria.
- Lista dos últimos registros, com exclusão.
- Botão **Exportar CSV** — gera um arquivo com as colunas `data;descricao;categoria;valor;forma_pagamento`, igual ao `modelo-planilha.csv` desta pasta. Dá para abrir no Excel / Google Planilhas.
- Os dados ficam salvos só no navegador do aparelho (localStorage). Nada vai para servidor nenhum.

## Como usar no iPhone (o "atalho")
Não dá para instalar um atalho nativo do app Atalhos daqui, então o caminho é a página na tela inicial — abre com um toque, igual a um app:
1. Publique esta pasta no GitHub Pages (ou abra o `index.html` no navegador do iPhone).
2. No Safari, toque em **Compartilhar → Adicionar à Tela de Início**.
3. Pronto: o ícone "Meus Gastos" abre direto no formulário. Registrar leva menos de 10 segundos.

## Onde os dados ficam (planilha no projeto)

- `gastos.csv` — **a planilha oficial, dentro do repositório.** O site lê esse arquivo ao abrir e soma com os registros do aparelho, sem duplicar. É ela que não pode se perder.
- Registrar aqui no chat com o Caju grava direto no `gastos.csv` do repositório.
- Registrar no site salva no navegador do aparelho (localStorage). Para esses gastos entrarem na planilha oficial, use o botão **Exportar CSV** (ele baixa o arquivo completo, planilha + aparelho) e suba o conteúdo no `gastos.csv`.
- Gastos que vieram da planilha aparecem com a marca "planilha" na lista e não têm botão de excluir no site — para excluir um deles, apague a linha no `gastos.csv`.

## Planilha
- `modelo-planilha.csv` — modelo com as mesmas colunas do export. Importe no Google Planilhas / Excel e use como base; os CSVs exportados pela página encaixam direto nele.
- Sugestão de abas na planilha (se quiser montar no Sheets): `Registros` (os dados) + `Resumo` (totais por categoria e por mês com SOMASE).

## Limite honesto
Os registros feitos no site ficam no navegador de cada aparelho — se limpar os dados do Safari, somem dali, mas os que já estão no `gastos.csv` continuam. Por isso o botão Exportar CSV existe: exporte de vez em quando e guarde na planilha oficial.
