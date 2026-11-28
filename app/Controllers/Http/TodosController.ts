import { DateTime } from 'luxon'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Todo from 'App/Models/Todo'
import { refreshDemoDatesDaily, reseedIfEmpty } from 'App/Services/DemoData'
import { validateCreate, validateUpdate } from 'App/Validators/TodoValidator'

const notFound = (response: HttpContextContract['response']) =>
  response.status(404).send({ message: 'Todo not found' })

const MAX_TODOS = 200

const findTodo = (id: string) => (/^\d+$/.test(id) ? Todo.find(Number(id)) : Promise.resolve(null))

export default class TodosController {
  public async index() {
    await refreshDemoDatesDaily()
    return Todo.query().orderBy('created_at', 'asc').orderBy('id', 'asc')
  }

  public async show({ params, response }: HttpContextContract) {
    const todo = await findTodo(params.id)
    return todo ?? notFound(response)
  }

  public async store(ctx: HttpContextContract) {
    const total = Number((await Todo.query().count('* as total').first())?.$extras.total ?? 0)
    if (total >= MAX_TODOS) {
      return ctx.response.status(422).send({
        errors: [
          { rule: 'maxTodos', field: 'todos', message: 'รายการเต็มแล้ว ลองลบงานที่เสร็จแล้วก่อน' },
        ],
      })
    }
    const { title, is_completed, priority, due_date, notes, created_at, completed_at } = await validateCreate(ctx)
    const todo = await Todo.create({
      title,
      isCompleted: is_completed,
      priority,
      dueDate: due_date,
      notes,
      ...(created_at ? { createdAt: created_at } : {}),
      completedAt: is_completed ? completed_at ?? DateTime.now() : null,
    })
    await todo.refresh() // pick up DB defaults
    return ctx.response.status(201).send(todo)
  }

  public async update(ctx: HttpContextContract) {
    const todo = await findTodo(ctx.params.id)
    if (!todo) return notFound(ctx.response)
    const data = await validateUpdate(ctx)
    const patch: Partial<Todo> = {}
    if (data.title !== undefined) patch.title = data.title
    if (data.is_completed !== undefined) {
      patch.isCompleted = data.is_completed
      if (data.is_completed && !todo.isCompleted) patch.completedAt = DateTime.now()
      else if (!data.is_completed && todo.isCompleted) patch.completedAt = null
    }
    if (data.priority !== undefined) patch.priority = data.priority
    if (data.due_date !== undefined) patch.dueDate = data.due_date
    if (data.notes !== undefined) patch.notes = data.notes
    todo.merge(patch)
    await todo.save()
    await todo.refresh()
    return todo
  }

  public async destroy({ params, response }: HttpContextContract) {
    const todo = await findTodo(params.id)
    if (!todo) return notFound(response)
    await todo.delete()
    await reseedIfEmpty()
    return response.status(204).send('')
  }

  public async destroyCompleted({ response }: HttpContextContract) {
    await Todo.query().where('is_completed', true).delete()
    await reseedIfEmpty()
    return response.status(204).send('')
  }
}
