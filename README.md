# Project Manager — Gestão de Mensalidades para Academia

Aplicação web desenvolvida para resolver o controle manual de mensalidades e inadimplência de academias de luta (**Muay Thai** e **Boxe**), substituindo cadernos e planilhas por um painel web responsivo com cobrança humanizada via WhatsApp.

> Projeto desenvolvido como portfólio prático durante o curso de **Análise e Desenvolvimento de Sistemas (ADS)**.

## Funcionalidades

- **Autenticação segura:** Acesso restrito via Supabase Auth (sem cadastro público).
- **Gestão de Alunos (CRUD):** Cadastro, edição, ativação/inativação e separação por modalidade (*Muay Thai*, *Boxe* ou *Muay Thai + Boxe*).
- **Dashboard Financeiro Mensal:** Filtro por mês de referência e por modalidade, com cálculo em tempo real de valores **Recebidos**, **Pendentes** e **Previstos**.
- **Controle de Pagamentos:** Registro de pagamento em um clique e opção de desfazer.
- **Cobrança via WhatsApp (`wa.me`):** Geração automática de links diretos com mensagem personalizada puxando nome, valor, vencimento e dados Pix salvos no banco.
- **Configurações Dinâmicas:** Edição dos dados de Pix e do template de mensagem diretamente pela interface.

## Tecnologias Utilizadas

- **Frontend:** React + Vite
- **Estilização:** Tailwind CSS v4 + Lucide Icons
- **Backend / Banco de Dados:** Supabase (PostgreSQL + Auth + Row Level Security)

## Como rodar localmente

1. Clone o repositório: `git clone [https://github.com/srafael-sys/project-manager.git](https://github.com/srafael-sys/project-manager.git)` e entre na pasta `cd project-manager`
2. Instale as dependências: `npm install`
3. Crie um arquivo `.env` na raiz com as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` do seu projeto no Supabase.
4. Inicie o servidor: `npm run dev`
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
