import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('full_name').notNullable()
      table.string('email', 254).notNullable().unique()
      table.string('password').notNullable()
      table.string('cpf', 14).nullable().unique()
      table.string('pix_key').nullable()
      table.enum('pix_key_type', ['cpf', 'cnpj', 'email', 'phone', 'random']).nullable()
      table.decimal('balance', 10, 2).notNullable().defaultTo(0)
      table.boolean('is_fake').notNullable().defaultTo(false)
      table.boolean('is_active').notNullable().defaultTo(true)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
