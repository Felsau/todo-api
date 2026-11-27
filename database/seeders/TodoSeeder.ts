import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import { DateTime } from 'luxon'
import Todo from 'App/Models/Todo'

// Run on demand only: node ace db:seed
export default class extends BaseSeeder {
  public async run() {
    await Todo.createMany([
      {
        title: 'ซื้อของเข้าบ้าน',
        priority: 'normal',
        isCompleted: false,
        dueDate: DateTime.fromISO('2026-11-28'),
        notes: 'นม ไข่ ขนมปัง ผักสด',
      },
      {
        title: 'ส่งรายงานประจำสัปดาห์',
        priority: 'high',
        isCompleted: false,
        dueDate: DateTime.fromISO('2026-11-30'),
        notes: null,
      },
      { title: 'โทรหาคุณแม่', priority: 'low', isCompleted: true, dueDate: null, notes: null },
      {
        title: 'อ่านหนังสือ 30 นาที',
        priority: 'normal',
        isCompleted: false,
        dueDate: null,
        notes: 'เล่มที่ค้างไว้บนโต๊ะ',
      },
    ])
  }
}
