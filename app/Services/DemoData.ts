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
      dueTime: '17:00',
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
      dueTime: '10:00',
      notes: 'คลินิกใกล้บ้าน',
    },
    {
      title: 'เตรียมสไลด์ประชุมทีม',
      priority: 'high' as const,
      isCompleted: false,
      dueDate: today.plus({ days: 4 }),
      dueTime: '09:30',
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
      title: 'จองตั๋วรถกลับบ้าน',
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
/** Whole days from b to a (a minus b), both as ISO dates. */
const daysBetween = (a: string, b: string) => Math.round(DateTime.fromISO(a).diff(DateTime.fromISO(b), 'days').days)

/** Demo titles renamed since they were first put on the live list: old title to new title. */
const RENAMED: Record<string, string> = { 'จองตั๋วกลับบ้านช่วงปีใหม่': 'จองตั๋วรถกลับบ้าน' }
/** Demo notes changed since then (the time moved out of the note into due_time): old to new. */
const RENOTED: Record<string, string> = { 'คลินิกใกล้บ้าน 10 โมงเช้า': 'คลินิกใกล้บ้าน' }
const demoTime = (demo: ReturnType<typeof demoTodos>[number]): string | null => ('dueTime' in demo ? demo.dueTime ?? null : null)
/** "HH:mm" of a stored time ("HH:mm:ss" from PostgreSQL). */
const hm = (t: string | null | undefined) => (t ? t.slice(0, 5) : null)

/**
 * Keeps an untouched demo list from drifting into "overdue". It acts only when the list is still
 * exactly the demo moved in time: every row a demo task, same done state as the demo, and every
 * due date and completion day off by the same number of days. Then all of them move back to their
 * place relative to today. Anything a person did (added, ticked, moved a date) stops it for good,
 * so nothing is moved under them (round 7, F2 and F3).
 */
export const refreshDemoDates = async (): Promise<number> => {
  if (!Env.get('DEMO_RESEED', true)) return 0
  try {
    const fresh = new Map(demoTodos().map((t) => [t.title, t]))
    const rows = await Todo.all()
    if (rows.length === 0) return 0
    for (const row of rows) {
      const renamed = RENAMED[row.title]
      if (renamed && fresh.has(renamed)) {
        row.title = renamed
        await row.save()
      }
    }
    if (rows.some((r) => !fresh.has(r.title))) return 0

    const shifts = new Set<number>()
    for (const row of rows) {
      const demo = fresh.get(row.title)!
      if (demo.isCompleted !== row.isCompleted) return 0
      // A time someone set or changed counts as touched; a missing time on an older demo row does not.
      if (hm(row.dueTime) && hm(row.dueTime) !== demoTime(demo)) return 0
      if (!!demo.dueDate !== !!row.dueDate) return 0
      if (demo.dueDate && row.dueDate) shifts.add(daysBetween(demo.dueDate.toISODate()!, row.dueDate.toISODate()!))
      const doneAt = 'completedAt' in demo ? demo.completedAt : null
      const was = bangkokDate(row.completedAt)
      const now = bangkokDate(doneAt)
      if (was && now) shifts.add(daysBetween(now, was))
    }
    if (shifts.size > 1) return 0
    const move = shifts.size === 1 && !shifts.has(0)

    let changed = 0
    for (const row of rows) {
      const demo = fresh.get(row.title)!
      let dirty = false
      // Bring older demo rows up to the current demo (time out of the note into due_time).
      if (!hm(row.dueTime) && demoTime(demo)) {
        row.dueTime = demoTime(demo)
        dirty = true
      }
      if (row.notes && RENOTED[row.notes] && demo.notes === RENOTED[row.notes]) {
        row.notes = RENOTED[row.notes]
        dirty = true
      }
      if (move) {
        row.dueDate = demo.dueDate
        if (row.isCompleted && 'completedAt' in demo && demo.completedAt) row.completedAt = demo.completedAt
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
