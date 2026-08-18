/*
|--------------------------------------------------------------------------
| Environment variables service
|--------------------------------------------------------------------------
*/

import { Env } from '@adonisjs/core/env'

export default await Env.create(new URL('../', import.meta.url), {
  // Node
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  PORT: Env.schema.number(),
  HOST: Env.schema.string({ format: 'host' }),
  LOG_LEVEL: Env.schema.string(),

  // App
  APP_KEY: Env.schema.secret(),
  APP_URL: Env.schema.string({ format: 'url', tld: false }),

  // Session
  SESSION_DRIVER: Env.schema.enum(['cookie', 'memory', 'database'] as const),

  // CORS
  CORS_ORIGIN: Env.schema.string.optional(),

  // Database
  DB_HOST: Env.schema.string({ format: 'host' }),
  DB_PORT: Env.schema.number(),
  DB_USER: Env.schema.string(),
  DB_PASSWORD: Env.schema.string.optional(),
  DB_DATABASE: Env.schema.string(),

  // Demo portfolio
  DEMO_STARTING_BALANCE: Env.schema.number.optional(),

  // Bingo Game Config
  BINGO_CARD_PRICE: Env.schema.string(),
  BINGO_WIN_CHANCE_PERCENT: Env.schema.number(),
  BINGO_MIN_REAL_PLAYERS: Env.schema.number(),
  BINGO_MIN_FAKE_PLAYERS: Env.schema.number.optional(),
  BINGO_MAX_FAKE_PLAYERS: Env.schema.number.optional(),
  BINGO_MAX_CARDS_PER_USER: Env.schema.number(),
  BINGO_ROUND_INTERVAL_SECONDS: Env.schema.number(),
  BINGO_DRAW_INTERVAL_MS: Env.schema.number(),
  BINGO_PRIZE_PERCENTAGE: Env.schema.number(),

  // Frontend
  FRONTEND_URL: Env.schema.string({ format: 'url', tld: false }),
})
