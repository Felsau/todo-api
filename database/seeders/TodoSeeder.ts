import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import { insertDemoTodos } from 'App/Services/DemoData'

// Run on demand only: node ace db:seed
// The demo list itself lives in App/Services/DemoData (also used by the automatic reseed).
export default class extends BaseSeeder {
  public async run() {
    await insertDemoTodos()
  }
}
