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

1. Clone o repositório: `git clone https://github.com/srafael-sys/project-manager.git` e entre na pasta `cd project-manager`
2. Instale as dependências: `npm install`
3. No SQL Editor do Supabase, rode `supabase/schema.sql` (troque `SEU-UUID` pelo ID do seu usuário) e desative o cadastro de novos usuários. Depois copie `.env.example` para `.env` e preencha os dois valores.
4. Inicie o servidor: `npm run dev`
