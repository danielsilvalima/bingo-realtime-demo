# Bingo Realtime Demo — API

Backend AdonisJS 7. Instruções completas na [raiz do repositório](../README.md).

## Comandos

```bash
cp .env.example .env
node ace generate:key
npm install
node ace migration:run
node ace db:seed --files=database/seeders/demo_user_seeder.ts
node ace db:seed --files=database/seeders/fake_users_seeder.ts
npm run dev
```

Porta padrão: **3334**
