import { DateTime } from 'luxon'
import Env from '@ioc:Adonis/Core/Env'
import Logger from '@ioc:Adonis/Core/Logger'
import Todo from 'App/Models/Todo'

/** Today's calendar date in Thailand, as a date-only DateTime (no zone shift when stored). */
const bangkokToday = () =>
  DateTime.fromISO(DateTime.now().setZone('Asia/Bangkok').toISODate() as string)

/** The demo list. Due dates are relative to today in Asia/Bangkok, never hard-coded. */
export const demoTodos = () => {
  const today = bangkokToday()
  return [
    {
      title: 'ซื้อของเข้าบ้าน',
      priority: 'normal' as const,
      isCompleted: false,
      dueDate: today,
      notes: 'นม ไข่ ขนมปัง ผักสด',
    },
    {
      title: 'ส่งรายงานประจำสัปดาห์',
      priority: 'high' as const,
      isCompleted: false,
      dueDate: today.plus({ days: 2 }),
      notes: null,
    },
    {
      title: 'อ่านหนังสือ 30 นาที',
      priority: 'normal' as const,
      isCompleted: false,
      dueDate: null,
      notes: 'เล่มที่ค้างไว้บนโต๊ะ',
    },
    {
      title: 'โทรหาคุณแม่',
      priority: 'low' as const,
      isCompleted: true,
      completedAt: DateTime.now(),
      dueDate: null,
      notes: null,
    },
  ]
}

/** Inserts the demo list unconditionally (used by the seeder). */
export const insertDemoTodos = () => Todo.createMany(demoTodos())

/**
 * Puts the demo list back when the todos table is empty.
 * Does nothing when DEMO_RESEED is false. Never throws: a failed reseed must not break a request.
 */
export const reseedIfEmpty = async (): Promise<boolean> => {
  if (!Env.get('DEMO_RESEED', true)) return false
  try {
    const row = await Todo.query().count('* as total').first()
    if (Number(row?.$extras.total ?? 0) > 0) return false
    await insertDemoTodos()
    return true
  } catch (error) {
    Logger.error({ err: error }, 'demo reseed failed')
    return false
  }
}

/**
 * Keeps an untouched demo list from drifting into "overdue": when every row is a demo task
 * (nobody added their own), move each demo due date back to its value relative to today.
 * Completion state and notes are left alone. Runs at server start (a wake on Render free tier).
 */
export const refreshDemoDates = async (): Promise<number> => {
  if (!Env.get('DEMO_RESEED', true)) return 0
  try {
    const fresh = new Map(demoTodos().map((t) => [t.title, t.dueDate]))
    const rows = await Todo.all()
    if (rows.length === 0 || rows.some((r) => !fresh.has(r.title))) return 0
    let changed = 0
    for (const row of rows) {
      const due = fresh.get(row.title) ?? null
      if (due && row.dueDate?.toISODate() !== due.toISODate()) {
        row.dueDate = due
        await row.save()
        changed++
      }
    }
    return changed
  } catch (error) {
    Logger.error({ err: error }, 'demo date refresh failed')
    return 0
  }
}
