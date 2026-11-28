import { DateTime } from 'luxon'
import Env from '@ioc:Adonis/Core/Env'
import Logger from '@ioc:Adonis/Core/Logger'
import Todo from 'App/Models/Todo'

/** Today's calendar date in Thailand, as a date-only DateTime (no zone shift when stored). */
const bangkokToday = () =>
  DateTime.fromISO(DateTime.now().setZone('Asia/Bangkok').toISODate() as string)

/** The demo list (12 tasks: due yesterday, today, soon, no date, and done). Due dates are relative to today in Asia/Bangkok, never hard-coded. */
export const demoTodos = () => {
  const today = bangkokToday()
  const now = DateTime.now()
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
      completedAt: now,
      dueDate: null,
      notes: null,
    },
    {
      title: 'จ่ายค่าไฟและค่าน้ำ',
      priority: 'high' as const,
      isCompleted: false,
      dueDate: today,
      notes: 'จ่ายผ่านแอปธนาคารก่อนสามทุ่ม',
    },
    {
      title: 'ออกกำลังกาย 20 นาที',
      priority: 'normal' as const,
      isCompleted: true,
      completedAt: now,
      dueDate: today,
      notes: null,
    },
    {
      title: 'คืนหนังสือห้องสมุด',
      priority: 'low' as const,
      isCompleted: false,
      dueDate: today.minus({ days: 1 }),
      notes: null,
    },
    {
      title: 'นัดหมอฟัน',
      priority: 'normal' as const,
      isCompleted: false,
      dueDate: today.plus({ days: 1 }),
      notes: 'คลินิกใกล้บ้าน 10 โมงเช้า',
    },
    {
      title: 'เตรียมสไลด์ประชุมทีม',
      priority: 'high' as const,
      isCompleted: false,
      dueDate: today.plus({ days: 4 }),
      notes: 'สรุปยอดเดือนนี้และแผนเดือนหน้า',
    },
    {
      title: 'ต่ออายุประกันรถ',
      priority: 'normal' as const,
      isCompleted: false,
      dueDate: today.plus({ days: 10 }),
      notes: 'เทียบราคาอย่างน้อยสองเจ้า',
    },
    {
      title: 'จองตั๋วกลับบ้านช่วงปีใหม่',
      priority: 'normal' as const,
      isCompleted: false,
      dueDate: null,
      notes: null,
    },
    {
      title: 'ส่งเอกสารลดหย่อนภาษีให้ฝ่ายบุคคล',
      priority: 'high' as const,
      isCompleted: true,
      completedAt: now.minus({ days: 3 }),
      dueDate: today.minus({ days: 3 }),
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

const bangkokDate = (d: DateTime | null | undefined) => d?.setZone('Asia/Bangkok').toISODate() ?? null

/**
 * Keeps an untouched demo list from drifting into "overdue": when every row is a demo task
 * (nobody added their own), move each demo due date back to its value relative to today.
 * Notes and completion state are left alone. When nobody has ticked or unticked anything either,
 * the done tasks' completion days move too, so "เสร็จ 28 พ.ย." stays in step with the dates.
 */
export const refreshDemoDates = async (): Promise<number> => {
  if (!Env.get('DEMO_RESEED', true)) return 0
  try {
    const fresh = new Map(demoTodos().map((t) => [t.title, t]))
    const rows = await Todo.all()
    if (rows.length === 0 || rows.some((r) => !fresh.has(r.title))) return 0
    const untouched = rows.every((r) => fresh.get(r.title)!.isCompleted === r.isCompleted)
    let changed = 0
    for (const row of rows) {
      const demo = fresh.get(row.title)!
      let dirty = false
      if (demo.dueDate && row.dueDate?.toISODate() !== demo.dueDate.toISODate()) {
        row.dueDate = demo.dueDate
        dirty = true
      }
      const doneAt = 'completedAt' in demo ? demo.completedAt : null
      if (untouched && row.isCompleted && doneAt && bangkokDate(row.completedAt) !== bangkokDate(doneAt)) {
        row.completedAt = doneAt
        dirty = true
      }
      if (dirty) {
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

/** The Bangkok day the demo dates were last brought up to date in this process. */
let refreshedOn = ''

/**
 * refreshDemoDates at most once per Bangkok day. Called at server start and on GET /todos, so a
 * server that stays awake past midnight still shows the demo list relative to the new day.
 */
export const refreshDemoDatesDaily = async (): Promise<number> => {
  const day = bangkokToday().toISODate() as string
  if (refreshedOn === day) return 0
  refreshedOn = day
  return refreshDemoDates()
}
