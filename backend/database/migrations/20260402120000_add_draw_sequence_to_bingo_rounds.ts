import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'bingo_rounds'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.json('draw_sequence').nullable()
      table.integer('preset_winner_card_id').unsigned().nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('draw_sequence')
      table.dropColumn('preset_winner_card_id')
    })
  }
}
