import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'transactions'

  async up() {
    this.defer(async (db) => {
      await db.rawQuery(`
        ALTER TABLE ${this.tableName}
        MODIFY COLUMN type ENUM('deposit', 'withdrawal', 'card_purchase', 'prize', 'affiliate_commission_l1', 'affiliate_commission_l2')
        NOT NULL
      `)
    })
  }

  async down() {
    this.defer(async (db) => {
      await db.rawQuery(`
        ALTER TABLE ${this.tableName}
        MODIFY COLUMN type ENUM('deposit', 'withdrawal', 'card_purchase', 'prize')
        NOT NULL
      `)
    })
  }
}
