import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'prize_history'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.integer('round_id').unsigned().notNullable().references('id').inTable('bingo_rounds')
      table.integer('winner_id').unsigned().notNullable().references('id').inTable('users')
      table.string('winner_name').notNullable()
      table.decimal('prize_amount', 10, 2).notNullable()
      table.integer('balls_drawn').notNullable()
      table.boolean('is_fake_winner').notNullable().defaultTo(false)
      table.timestamp('won_at').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
