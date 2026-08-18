# Bingo Realtime Demo

Demo de portfólio: bingo multijogador em **tempo real** com saldo virtual (sem PIX, saque ou afiliados).

Stack idêntica ao produto completo: **React 19 + Vite + Tailwind + Framer Motion + Socket.io** no front e **AdonisJS 7 + MySQL + Socket.io** na API.

## O que esta demo faz

- Cadastro e login com **saldo inicial demo** (configurável)
- Rodadas automáticas: espera → venda de cartelas → sorteio ao vivo
- Cartelas 5×5 (B-I-N-G-O) com marcação em tempo real via WebSocket
- Animações das bolas (Framer Motion)
- Compra de cartelas debitando saldo virtual
- Modal de vitória / derrota e histórico de prêmios
- Botão **Recarregar saldo demo** no perfil (sem gateway de pagamento)

## O que foi removido (vs. produto completo)

- PIX / PixUp / webhooks
- Saque e chave PIX
- Programa de afiliados
- Integrações financeiras reais

## Pré-requisitos

- **Node.js** 20+ (recomendado 22+)
- **MySQL** 8 (local ou Docker)
- npm

## Estrutura

```
bingo-realtime-demo/
├── backend/          # AdonisJS 7 API + Socket.io + motor de rodadas
├── frontend/         # React 19 SPA
├── docker-compose.yml
└── README.md
```

## Setup rápido (Docker + local)

### 1. MySQL

```bash
docker compose up -d
```

O MySQL sobe na porta **3307** (host) com banco `bingo_realtime_demo`, usuário `root`, senha `root`.

### 2. Backend

```bash
cd backend
cp .env.example .env
```

Edite `backend/.env`:

- Gere a chave: `node ace generate:key` e cole em `APP_KEY`
- Se usar Docker MySQL: `DB_PORT=3307`, `DB_PASSWORD=root`

```bash
npm install
node ace migration:run
node ace db:seed --files=database/seeders/demo_user_seeder.ts
node ace db:seed --files=database/seeders/fake_users_seeder.ts
npm run dev
```

API: http://localhost:3334  
Health: http://localhost:3334/health

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App: http://localhost:5173

## Conta demo pré-seedada

| Campo | Valor |
|-------|-------|
| Email | `demo@demo.local` |
| Senha | `Demo@123456` |
| Saldo inicial | R$ 100,00 |

Novos cadastros recebem `DEMO_STARTING_BALANCE` (padrão R$ 50,00).

## Variáveis de ambiente importantes

### Backend (`backend/.env`)

| Variável | Descrição | Demo |
|----------|-----------|------|
| `DEMO_STARTING_BALANCE` | Saldo ao registrar | `50` |
| `BINGO_CARD_PRICE` | Preço da cartela | `0.50` |
| `BINGO_ROUND_INTERVAL_SECONDS` | Segundos até abrir vendas | `45` |
| `BINGO_DRAW_INTERVAL_MS` | Intervalo entre bolas | `2000` |
| `BINGO_MIN_FAKE_PLAYERS` / `MAX` | Jogadores simulados | `10` / `20` |

### Frontend (`frontend/.env`)

| Variável | Valor |
|----------|-------|
| `VITE_API_URL` | `http://localhost:3334/api/v1` |
| `VITE_SOCKET_URL` | `http://localhost:3334` |

## Fluxo para testar

1. Acesse http://localhost:5173
2. Faça login com a conta demo ou crie uma nova
3. Aguarde a fase **venda** (countdown na home)
4. Compre 1–4 cartelas
5. Assista o sorteio ao vivo (bolas + cartelas marcando)
6. Se ganhar, aparece modal de vitória; saldo é creditado automaticamente
7. Em **Perfil → Carteira**, use **Recarregar saldo demo** se precisar de mais crédito

## Scripts úteis

| Onde | Comando | Ação |
|------|---------|------|
| backend | `npm run dev` | API + HMR |
| backend | `npm run build` | Build produção |
| backend | `npm run typecheck` | TypeScript |
| frontend | `npm run dev` | Vite dev server |
| frontend | `npm run build` | Build produção |

## Arquitetura (resumo)

```mermaid
flowchart LR
  A[React SPA] -->|REST Bearer| B[Adonis API]
  A -->|Socket.io| B
  B --> C[(MySQL)]
  B --> D[BingoManager]
  D -->|timers + sorteio| B
```

- **BingoManager** (`backend/app/services/bingo_game.ts`): ciclo de rodadas, timers, eventos socket
- **Draw engine** (`backend/app/services/draw_engine.ts`): sequência de bolas e cartelas
- **Socket.io** (`backend/providers/socket_provider.ts`): salas por usuário e broadcast da rodada

## Publicar no GitHub

Este repositório é uma **versão lite para portfólio**. O produto comercial completo (PIX, saques, afiliados) permanece privado.

Sugestão de descrição do repo:

> Real-time multiplayer bingo demo — React, AdonisJS, MySQL, Socket.io. Virtual balance, live draw animations.

## Licença

MIT — uso livre para portfólio e estudo.
