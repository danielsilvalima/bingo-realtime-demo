import { BaseModel, column, hasMany, belongsTo } from '@adonisjs/lucid/orm'
import { DateTime } from 'luxon'
import type { HasMany, BelongsTo } from '@adonisjs/lucid/types/relations'
import BingoCard from '#models/bingo_card'
import User from '#models/user'

function safeJson<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined || value === '') return fallback
  if (typeof value === 'string') return JSON.parse(value) as T
  return value as T
}

export default class BingoRound extends BaseModel {
  static table = 'bingo_rounds'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare status: 'waiting' | 'selling' | 'drawing' | 'finished'

  @column()
  declare winnerId: number | null

  @column({ consume: (v: unknown) => (v == null ? null : parseFloat(String(v))) })
  declare prizeAmount: number | null

  @column({ consume: (v: unknown) => parseFloat(String(v ?? '0')) })
  declare totalPot: number

  @column({
    prepare: (value: number[]) => JSON.stringify(value),
    consume: (value: unknown) => safeJson<number[]>(value, []),
  })
  declare drawnNumbers: number[]

  /** Permutação 1–75 persistida para retomada sem duplicar / trocar ordem. */
  @column({
    prepare: (value: number[] | null) => (value == null ? null : JSON.stringify(value)),
    consume: (value: unknown) => {
      if (value == null || value === '') return null
      const parsed = safeJson<number[]>(value, [])
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : null
    },
  })
  declare drawSequence: number[] | null

  @column()
  declare presetWinnerCardId: number | null

  @column()
  declare currentBall: number | null

  @column.dateTime()
  declare nextRoundAt: DateTime | null

  @column.dateTime()
  declare sellingStartsAt: DateTime | null

  @column.dateTime()
  declare drawingStartsAt: DateTime | null

  @column.dateTime()
  declare finishedAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @hasMany(() => BingoCard)
  declare cards: HasMany<typeof BingoCard>

  @belongsTo(() => User, { foreignKey: 'winnerId' })
  declare winner: BelongsTo<typeof User>
}
