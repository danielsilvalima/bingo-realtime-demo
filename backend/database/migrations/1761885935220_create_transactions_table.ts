import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'transactions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.integer('user_id').unsigned().notNullable().references('id').inTable('users')
      table.enum('type', ['deposit', 'withdrawal', 'card_purchase', 'prize']).notNullable()
      table.decimal('amount', 10, 2).notNullable()
      table
        .enum('status', ['pending', 'confirmed', 'failed', 'cancelled'])
        .notNullable()
        .defaultTo('pending')
      table.string('pix_id').nullable() // ID da transação no gateway
      table.string('pix_qr_code').nullable()
      table.text('pix_qr_code_base64').nullable()
      table.string('description').nullable()
      table.integer('bingo_card_id').unsigned().nullable().references('id').inTable('bingo_cards')
      table.integer('round_id').unsigned().nullable().references('id').inTable('bingo_rounds')
      table.json('gateway_response').nullable()
      table.timestamp('expires_at').nullable()
      table.timestamp('paid_at').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
