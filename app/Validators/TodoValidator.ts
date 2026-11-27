import { schema, rules, validator } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

const PRIORITIES = ['low', 'normal', 'high'] as const

const createSchema = schema.create({
  title: schema.string({ trim: true }, [rules.minLength(1), rules.maxLength(200)]),
  is_completed: schema.boolean.optional(),
  priority: schema.enum.optional(PRIORITIES),
  due_date: schema.date.nullableAndOptional({ format: 'yyyy-MM-dd' }),
  notes: schema.string.nullableAndOptional({}, [rules.maxLength(2000)]),
})

const updateSchema = schema.create({
  title: schema.string.optional({ trim: true }, [rules.minLength(1), rules.maxLength(200)]),
  is_completed: schema.boolean.optional(),
  priority: schema.enum.optional(PRIORITIES),
  due_date: schema.date.nullableAndOptional({ format: 'yyyy-MM-dd' }),
  notes: schema.string.nullableAndOptional({}, [rules.maxLength(2000)]),
})

/** The "api" reporter makes failures JSON: {"errors":[{"rule","field","message"}]} (HTTP 422) */
export const validateCreate = (ctx: HttpContextContract) =>
  ctx.request.validate({ schema: createSchema, reporter: validator.reporters.api })

export const validateUpdate = (ctx: HttpContextContract) =>
  ctx.request.validate({ schema: updateSchema, reporter: validator.reporters.api })
