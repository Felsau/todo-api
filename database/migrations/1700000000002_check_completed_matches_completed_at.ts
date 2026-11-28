import BaseSchema from '@ioc:Adonis/Lucid/Schema'

/**
 * is_completed and completed_at describe the same fact (a task is done exactly when it has a
 * completion time). The API already keeps them in step; this makes the database refuse any row
 * where they disagree, so no other writer (a script, a manual query) can break that.
 */
export default class extends BaseSchema {
  protected tableName = 'todos'
  private constraint = 'todos_completed_matches_completed_at'

  public async up() {
    this.schema.raw(
      `ALTER TABLE ${this.tableName} ADD CONSTRAINT ${this.constraint} ` +
        `CHECK (is_completed = (completed_at IS NOT NULL))`
    )
  }

  public async down() {
    this.schema.raw(`ALTER TABLE ${this.tableName} DROP CONSTRAINT IF EXISTS ${this.constraint}`)
  }
}
