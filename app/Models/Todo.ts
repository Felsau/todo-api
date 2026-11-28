import { DateTime } from 'luxon'
import { BaseModel, column } from '@ioc:Adonis/Lucid/Orm'

export default class Todo extends BaseModel {
  @column({ isPrimary: true })
  public id: number

  @column()
  public title: string

  @column()
  public isCompleted: boolean

  @column()
  public priority: 'low' | 'normal' | 'high'

  @column.date({
    serialize: (value?: DateTime | null) => (value ? value.toISODate() : null),
  })
  public dueDate: DateTime | null

  /** "HH:mm" in Thai time, or null for any time that day. PostgreSQL returns "HH:mm:ss". */
  @column({ serialize: (value?: string | null) => (value ? value.slice(0, 5) : null) })
  public dueTime: string | null

  @column()
  public notes: string | null

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime()
  public completedAt: DateTime | null

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
