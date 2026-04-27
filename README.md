## AI Expense Tracker with Smart Alerts

A full-stack expense tracker where users can:

- Track daily expenses (CRUD + filtering + pagination)
- Manage budgets (overall + per-category)
- Receive smart alerts (near limit, exceeded, unusual spending)
- Use an AI assistant (LangChain + LangGraph) to add expenses using natural language

## Tech stack

- **Frontend**: React + TypeScript + Tailwind CSS + Zustand + React Hook Form + Zod + Axios + React Hot Toast + Recharts
- **Backend**: Node.js + Express + TypeScript + Prisma
- **Database**: PostgreSQL
- **Auth**: JWT access token (client) + refresh token (HttpOnly cookie)
- **AI**: LangChain + LangGraph (OpenAI-compatible)

## Prerequisites

- Node.js **18+**
- PostgreSQL **14+**
- npm **9+**

## Setup (Windows 11 / PowerShell)

### 1) Install dependencies

```bash
cd path\to\this\repo

cd server
npm i

cd ..\client
npm i
```

### 2) Configure environment variables

- Copy `.env.example` from the repository root as a starting point.
- Put **server** variables in `server/.env` (recommended), or in a `.env` file at the **repository root** (the server also loads `../.env` when started from `server/`).
- Put **client** variables in `client/.env` (Vite reads env files from the `client/` folder when you run `npm run dev` there).
- Update `DATABASE_URL`, JWT secrets, `CORS_ORIGIN`, and `VITE_API_BASE_URL` (must match your server `PORT` + `/api`).

See `.env.example` for the full template.

### 3) Run database migrations and seed defaults

```bash
cd server
npx prisma migrate dev --name init
npm run prisma:seed
```

This seeds **default categories** (Food, Rent, Transport, etc.).

### 4) Run the app (dev)

In two terminals:

```bash
cd server
npm run dev
```

```bash
cd client
npm run dev
```

Open the app in Chrome at `http://localhost:5173`.

## API documentation

All endpoints are prefixed with `/api`.

- **Auth**
  - `POST /auth/register` (public): register
  - `POST /auth/login` (public): login
  - `POST /auth/refresh-token` (public, cookie): refresh access token
  - `POST /auth/logout` (public, cookie): logout (revokes refresh token)
  - `GET /auth/me` (auth): current user

- **Dashboard**
  - `GET /dashboard` (auth): dashboard summary (stats, donut data, recent expenses)

- **Expenses**
  - `GET /expenses` (auth): list (filters: `month`, `year`, `categoryId`, pagination + sorting)
  - `POST /expenses` (auth): create (triggers alert engine)
  - `PUT /expenses/:id` (auth): update
  - `DELETE /expenses/:id` (auth): delete

- **Categories**
  - `GET /categories` (auth): list (defaults + user categories)
  - `POST /categories` (auth): create custom
  - `DELETE /categories/:id` (auth): delete custom (only if unused)

- **Budgets**
  - `GET /budgets` (auth): list
  - `POST /budgets` (auth): upsert (overall: `categoryId=null`, category budget: `categoryId=<uuid>`)
  - `PUT /budgets/:id` (auth): update by id

- **Alerts**
  - `GET /alerts` (auth): list
  - `PATCH /alerts/:id/read` (auth): mark read
  - `DELETE /alerts/:id` (auth): delete

- **AI**
  - `POST /ai/parse-expense` (auth): parse + tool-call create expense

## AI Assistant configuration

1. Open **AI Assistant**
2. Make sure the server has `AI_API_KEY` set in `server/.env`
   - For **OpenAI**: `AI_PROVIDER=openai` (default), optional `AI_BASE_URL=https://api.openai.com/v1`
   - For **Groq**: `AI_PROVIDER=groq`, optional `AI_BASE_URL=https://api.groq.com/openai/v1`
3. Chat: `I spent 500 on food today`

The assistant calls an internal tool `create_expense` which uses the same backend service as manual expense creation, so it also triggers the **alert engine**.

## Production build

### Client

```bash
cd client
npm run build
```

### Server

```bash
cd server
npm run build
set NODE_ENV=production
npm run start
```

## Folder structure (high level)

- `client/`: React frontend (features + UI primitives)
- `server/`: Express backend (feature modules, middleware, Prisma)

