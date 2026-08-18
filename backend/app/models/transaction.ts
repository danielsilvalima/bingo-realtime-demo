import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import { DateTime } from 'luxon'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import BingoCard from '#models/bingo_card'
import BingoRound from '#models/bingo_round'

function safeJson<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined || value === '') return fallback
  if (typeof value === 'string') return JSON.parse(value) as T
  return value as T
}

export default class Transaction extends BaseModel {
  static table = 'transactions'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare type:
    | 'deposit'
    | 'withdrawal'
    | 'card_purchase'
    | 'prize'
    | 'affiliate_commission_l1'
    | 'affiliate_commission_l2'

  @column({ consume: (v: unknown) => parseFloat(String(v ?? '0')) })
  declare amount: number

  @column()
  declare status: 'pending' | 'confirmed' | 'failed' | 'cancelled'

  @column()
  declare pixId: string | null

  @column()
  declare pixQrCode: string | null

  @column({ columnName: 'pix_qr_code_base64' })
  declare pixQrCodeBase64: string | null

  @column()
  declare description: string | null

  @column()
  declare bingoCardId: number | null

  @column()
  declare roundId: number | null

  @column({
    prepare: (value: object) => JSON.stringify(value),
    consume: (value: unknown) => safeJson<object | null>(value, null),
  })
  declare gatewayResponse: object | null

  @column.dateTime()
  declare expiresAt: DateTime | null

  @column.dateTime()
  declare paidAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => BingoCard)
  declare bingoCard: BelongsTo<typeof BingoCard>

  @belongsTo(() => BingoRound)
  declare round: BelongsTo<typeof BingoRound>
}
