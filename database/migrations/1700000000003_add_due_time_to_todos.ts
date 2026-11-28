import BaseSchema from '@ioc:Adonis/Lucid/Schema'

/**
 * An optional time of day for the due date, in Thai time like the dates (the list is shared and
 * its days are Bangkok days). A time needs a date: the database refuses a time on an undated task.
 */
export default class extends BaseSchema {
  protected tableName = 'todos'
  private constraint = 'todos_due_time_needs_due_date'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.time('due_time').nullable()
    })
    this.schema.raw(
      `ALTER TABLE ${this.tableName} ADD CONSTRAINT ${this.constraint} CHECK (due_time IS NULL OR due_date IS NOT NULL)`
    )
  }

  public async down() {
    this.schema.raw(`ALTER TABLE ${this.tableName} DROP CONSTRAINT IF EXISTS ${this.constraint}`)
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('due_time')
    })
  }
}
