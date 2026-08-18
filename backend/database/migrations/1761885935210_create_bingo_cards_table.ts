import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'bingo_cards'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.integer('user_id').unsigned().notNullable().references('id').inTable('users')
      table.integer('round_id').unsigned().notNullable().references('id').inTable('bingo_rounds')
      table.json('numbers').notNullable() // 5x5 grid = 25 numbers (null for free space)
      table.text('marked_numbers').notNullable().defaultTo('[]') // numbers already marked
      table.boolean('is_winner').notNullable().defaultTo(false)
      table.boolean('is_fake').notNullable().defaultTo(false)
      table.decimal('price_paid', 10, 2).notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
