import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'todos'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.timestamp('completed_at', { useTz: true }).nullable()
    })
    // Rows completed before this column existed: best guess is their last update.
    this.defer(async (db) => {
      await db.rawQuery('UPDATE todos SET completed_at = updated_at WHERE is_completed = true')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('completed_at')
    })
  }
}
