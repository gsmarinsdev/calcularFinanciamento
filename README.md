# Parcela
Conversão da versão 5 para React com JavaScript e Vite.

Abra a pasta que contém package.json no VS Code. Use Node.js 22.12+ ou 24.
No terminal, rode `npm ci` e depois `npm run dev`. Abra o endereço local exibido.
Para executar os testes, use `npm test`. Para gerar a versão de produção, use `npm run build`.

- src/App.jsx contém os campos, valores iniciais e resultados.
- src/finance.js contém a Tabela Price, a estimativa de IOF e a busca pela taxa mensal.
- src/style.css controla o visual e a adaptação para celular.

O cálculo mantém as premissas do simulador original, com vencimentos a cada 30 dias. A taxa implícita considera apenas os valores modelados. A estimativa de IOF não foi revisada quanto à legislação vigente.

## Tabela Price
Abra a tabela abaixo da simulação e escolha Baixar PDF ou Baixar XLSX.
Os arquivos são gerados no navegador. O Excel registra valores numéricos fixos.
A tabela aceita até 1.200 parcelas. A distribuição dos centavos nos acumulados pode gerar variação de R$ 0,01 nas prestações exibidas.
