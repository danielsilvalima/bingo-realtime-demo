import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('referral_code', 40).nullable().unique()
      table.integer('referred_by_user_id').unsigned().nullable().references('id').inTable('users')
      table.index(['referred_by_user_id'])
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropIndex(['referred_by_user_id'])
      table.dropForeign(['referred_by_user_id'])
      table.dropColumn('referred_by_user_id')
      table.dropColumn('referral_code')
    })
  }
}
