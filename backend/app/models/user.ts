import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { type AccessToken, DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'
import { DateTime } from 'luxon'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import BingoCard from '#models/bingo_card'
import Transaction from '#models/transaction'

const AuthFinder = withAuthFinder(() => hash.use('scrypt'), {
  uids: ['email'],
  passwordColumnName: 'password',
})

export default class User extends compose(BaseModel, AuthFinder) {
  static accessTokens = DbAccessTokensProvider.forModel(User, {
    expiresIn: '30 days',
    prefix: 'oat_',
    table: 'auth_access_tokens',
    type: 'auth_token',
  })

  declare currentAccessToken?: AccessToken

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare fullName: string

  @column()
  declare email: string

  @column({ serializeAs: null })
  declare password: string

  @column()
  declare cpf: string | null

  @column()
  declare pixKey: string | null

  @column()
  declare pixKeyType: 'cpf' | 'cnpj' | 'email' | 'phone' | 'random' | null

  @column({
    consume: (v: unknown) => parseFloat(String(v ?? '0')),
    prepare: (v: number) => v,
  })
  declare balance: number

  @column({
    consume: (v: unknown) => parseInt(String(v ?? '0'), 10) || 0,
    prepare: (v: number) => v,
  })
  declare cardBalance: number

  @column()
  declare isFake: boolean

  @column()
  declare isActive: boolean

  @column()
  declare referralCode: string | null

  @column()
  declare referredByUserId: number | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @hasMany(() => BingoCard)
  declare bingoCards: HasMany<typeof BingoCard>

  @hasMany(() => Transaction)
  declare transactions: HasMany<typeof Transaction>

  get initials() {
    const parts = this.fullName ? this.fullName.split(' ') : this.email.split('@')
    const first = parts[0]
    const last = parts[1]
    if (first && last) return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
    return first ? first.slice(0, 2).toUpperCase() : '??'
  }
}
