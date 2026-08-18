import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'bingo_rounds'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table
        .enum('status', ['waiting', 'selling', 'drawing', 'finished'])
        .notNullable()
        .defaultTo('waiting')
      table.integer('winner_id').unsigned().nullable().references('id').inTable('users')
      table.decimal('prize_amount', 10, 2).nullable()
      table.decimal('total_pot', 10, 2).notNullable().defaultTo(0)
      table.text('drawn_numbers').nullable() // array of numbers drawn so far
      table.integer('current_ball').nullable()
      table.timestamp('next_round_at').nullable()
      table.timestamp('selling_starts_at').nullable()
      table.timestamp('drawing_starts_at').nullable()
      table.timestamp('finished_at').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
