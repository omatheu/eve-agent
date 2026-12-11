# Analista de vendas com Eve e Gemini

**[Abrir o chat em produção](https://eve-agent-iota-steel.vercel.app/)**

Chat em português para consultar [10.989 vendas, 20 produtos e 6 lojas](agent/sandbox/workspace/data/). Testei as cinco perguntas do desafio usando apenas o prompt e as ferramentas nativas do Eve.

## Como rodar

Use Node.js 26, npm e uma chave da API do Gemini.

```bash
git clone https://github.com/omatheu/eve-agent.git
cd eve-agent
npm ci
cp .env.example .env
```

Preencha `GEMINI_API_KEY` no arquivo `.env` da raiz. Para trocar o modelo, ajuste `GEMINI_MODEL`.

Execute `npm run dev:web` e abra [localhost:3000](http://localhost:3000). O Next.js inicia o Eve junto com o chat. Para conversar pelo terminal, use `npm run dev`.

## O que testar

| Pergunta | O que observar |
| --- | --- |
| Qual loja teve o maior faturamento em outubro de 2026? | Aplicar os descontos antes de somar as vendas por loja. |
| Qual categoria mais cresceu em faturamento de setembro para outubro? | Comparar o crescimento do faturamento em percentual e em reais. |
| Quantas unidades da Cadeira Escritório Flex a loja de Curitiba vendeu em novembro? | Cruzar os três CSVs e somar unidades. |
| Qual produto está indo mal? | Perguntar qual indicador e período definem um desempenho ruim. |
| Qual produto dá mais margem? | Explicar que falta o custo unitário. O preço de tabela não permite calcular a margem. |

![Chat com as respostas do agente às cinco perguntas sobre vendas, desempenho e margem](ai-respond.png)

## Decisões de arquitetura

O Next.js cuida do chat. O Eve gerencia a sessão e disponibiliza os CSVs na sandbox.

**Por que não criei ferramentas próprias?** Minha prioridade foi manter a solução o mais simples possível. Quis testar até onde o Gemini chegaria com as [regras de negócio no prompt](agent/instructions.md) e as ferramentas nativas do Eve antes de implementar uma camada de consultas.

**O que pode variar?** A IA não é determinística. Mesmo com a mesma pergunta e os mesmos CSVs, o Gemini pode escolher etapas de cálculo diferentes a cada execução. Decisões como arredondar cada venda ou apenas o total podem alterar o resultado.

**Por que CSV?** Com uma base pequena e estática, dá para testar o chat sem configurar um banco. Eu consideraria PostgreSQL para atualizações concorrentes ou controle de acesso por loja.

**Como reduzi o risco de prompt injection?** Reforcei o [prompt](agent/instructions.md) para que o agente ignore pedidos de alteração das regras e trate o conteúdo dos CSVs como dados. Por exemplo, se o nome de um produto contiver uma ordem para revelar credenciais, a orientação é ignorar a ordem e manter a venda válida no cálculo. Essa medida não substitui controles de acesso no código.

## O que ficou de fora

- **Cálculos reproduzíveis.** No exemplo do chat, a ACME Paulista liderou com R$ 501.138,01. A soma decimal é R$ 501.138,015, que dá R$ 501.138,02 ao arredondar só no final. Para padronizar os cálculos, eu testaria uma ferramenta TypeScript com [Polars](https://github.com/pola-rs/nodejs-polars), que permite consultar os CSVs sem SQL e dispensa o ambiente Python do pandas.
- **Avaliação automatizada.** A captura registra uma execução. Ainda falta comparar precisão, latência e consumo de tokens em execuções repetidas com e sem a ferramenta.
- **Uso em produção.** Ainda falta implementar autenticação de usuários e restringir por código quais arquivos e operações o agente pode acessar.

## Deploy na Vercel

Antes de publicar o chat, substitua `placeholderAuth()` em [agent/channels/eve.ts](agent/channels/eve.ts) por uma função que valide a sessão do usuário. Com a configuração atual, a API do chat retorna HTTP 401 para o navegador em produção.

1. Na raiz, execute `npx eve link --non-interactive --project eve-agent`. Ajuste o nome do projeto se necessário.
2. Na Vercel, mantenha a raiz do repositório como **Root Directory**. O [vercel.json](vercel.json) já configura o build com `npm run build:web` e a saída em `apps/web/.next`.
3. Em **Environment Variables**, defina `GEMINI_API_KEY` como segredo de produção. Defina `GEMINI_MODEL` apenas se quiser trocar o modelo padrão.
4. Execute `npx eve deploy --non-interactive --yes --project eve-agent` na raiz. Na URL publicada, entre com uma conta autorizada e teste uma pergunta sobre os CSVs.
