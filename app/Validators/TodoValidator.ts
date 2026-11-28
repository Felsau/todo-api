import { schema, rules, validator } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

const PRIORITIES = ['low', 'normal', 'high'] as const

const createSchema = schema.create({
  title: schema.string({ trim: true }, [rules.minLength(1), rules.maxLength(200)]),
  is_completed: schema.boolean.optional(),
  priority: schema.enum.optional(PRIORITIES),
  due_date: schema.date.nullableAndOptional({ format: 'yyyy-MM-dd' }),
  notes: schema.string.nullableAndOptional({}, [rules.maxLength(2000)]),
  // Only for restoring a deleted task exactly (undo). Not more than a minute in the future.
  created_at: schema.date.optional({ format: 'iso' }, [rules.beforeOrEqual(1, 'minute')]),
  completed_at: schema.date.optional({ format: 'iso' }, [rules.beforeOrEqual(1, 'minute')]),
})

const updateSchema = schema.create({
  title: schema.string.optional({ trim: true }, [rules.minLength(1), rules.maxLength(200)]),
  is_completed: schema.boolean.optional(),
  priority: schema.enum.optional(PRIORITIES),
  due_date: schema.date.nullableAndOptional({ format: 'yyyy-MM-dd' }),
  notes: schema.string.nullableAndOptional({}, [rules.maxLength(2000)]),
})

/** Spaces plus invisible format characters: zero width space, joiners, word joiner, BOM. */
const INVISIBLE = /[\s\u200B-\u200D\u2060\uFEFF]/g

/**
 * The validator treats a whitespace-only title as "present" and trims it to nothing afterwards,
 * so trim up front: "   " then becomes "" which fails as a missing/empty title.
 * A title made only of invisible characters (for example a zero width space) counts as empty too.
 */
const trimTitle = (ctx: HttpContextContract) => {
  const body = ctx.request.body()
  if (typeof body.title === 'string') {
    const title = body.title.trim()
    ctx.request.updateBody({ ...body, title: title.replace(INVISIBLE, '') === '' ? '' : title })
  }
}

/** The "api" reporter makes failures JSON: {"errors":[{"rule","field","message"}]} (HTTP 422) */
export const validateCreate = (ctx: HttpContextContract) => {
  trimTitle(ctx)
  return ctx.request.validate({ schema: createSchema, reporter: validator.reporters.api })
}

export const validateUpdate = async (ctx: HttpContextContract) => {
  trimTitle(ctx)
  const body = ctx.request.body()
  if ('title' in body && (body.title === null || body.title === '')) {
    // An optional field that is sent but empty/null must fail, not be silently skipped:
    // validate against an empty payload so the standard "required" error is produced.
    await validator.validate({
      schema: schema.create({ title: schema.string() }),
      data: {},
      reporter: validator.reporters.api,
    })
  }
  return ctx.request.validate({ schema: updateSchema, reporter: validator.reporters.api })
}
