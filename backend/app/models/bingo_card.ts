import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import { DateTime } from 'luxon'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import BingoRound from '#models/bingo_round'

/**
 * MySQL retorna colunas json já parseadas (objeto/array JS).
 * Colunas text retornam string. Esta função trata ambos os casos.
 */
function safeJson<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined || value === '') return fallback
  if (typeof value === 'string') return JSON.parse(value) as T
  return value as T // já veio parseado pelo driver MySQL
}

export default class BingoCard extends BaseModel {
  static table = 'bingo_cards'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare roundId: number

  @column({
    prepare: (value: (number | null)[][]) => JSON.stringify(value),
    consume: (value: unknown) => safeJson<(number | null)[][]>(value, []),
  })
  declare numbers: (number | null)[][]

  @column({
    prepare: (value: number[]) => JSON.stringify(value),
    consume: (value: unknown) => safeJson<number[]>(value, []),
  })
  declare markedNumbers: number[]

  @column()
  declare isWinner: boolean

  @column()
  declare isFake: boolean

  @column({ consume: (v: unknown) => parseFloat(String(v ?? '0')) })
  declare pricePaid: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => BingoRound)
  declare round: BelongsTo<typeof BingoRound>
}
