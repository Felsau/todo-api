import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'todos'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('title', 200).notNullable()
      table.boolean('is_completed').notNullable().defaultTo(false)
      table
        .enum('priority', ['low', 'normal', 'high'], {
          useNative: true,
          enumName: 'todo_priority',
          existingType: false,
        })
        .notNullable()
        .defaultTo('normal')
      table.date('due_date').nullable()
      table.text('notes').nullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
    this.schema.raw('DROP TYPE IF EXISTS "todo_priority"')
  }
}
