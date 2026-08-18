import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import { DateTime } from 'luxon'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import BingoRound from '#models/bingo_round'

export default class PrizeHistory extends BaseModel {
  static table = 'prize_history'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare roundId: number

  @column()
  declare winnerId: number

  @column()
  declare winnerName: string

  @column()
  declare prizeAmount: number

  @column()
  declare ballsDrawn: number

  @column()
  declare isFakeWinner: boolean

  @column.dateTime()
  declare wonAt: DateTime

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User, { foreignKey: 'winnerId' })
  declare winner: BelongsTo<typeof User>

  @belongsTo(() => BingoRound)
  declare round: BelongsTo<typeof BingoRound>
}
