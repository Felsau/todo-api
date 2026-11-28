import { schema, rules, validator } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

const PRIORITIES = ['low', 'normal', 'high'] as const
/** 24 hour "HH:mm", 00:00 to 23:59. */
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

const createSchema = schema.create({
  title: schema.string({ trim: true }, [rules.minLength(1), rules.maxLength(200)]),
  is_completed: schema.boolean.optional(),
  priority: schema.enum.optional(PRIORITIES),
  due_date: schema.date.nullableAndOptional({ format: 'yyyy-MM-dd' }),
  due_time: schema.string.nullableAndOptional({ trim: true }, [rules.regex(TIME)]),
  notes: schema.string.nullableAndOptional({}, [rules.maxLength(2000)]),
  // Only for restoring a deleted task exactly (undo). Checked against the clock in validateCreate:
  // `rules.beforeOrEqual(1, 'minute')` meant "at least a minute ago" and rejected fresh undos.
  created_at: schema.date.optional({ format: 'iso' }),
  completed_at: schema.date.optional({ format: 'iso' }),
})

const updateSchema = schema.create({
  title: schema.string.optional({ trim: true }, [rules.minLength(1), rules.maxLength(200)]),
  is_completed: schema.boolean.optional(),
  priority: schema.enum.optional(PRIORITIES),
  due_date: schema.date.nullableAndOptional({ format: 'yyyy-MM-dd' }),
  due_time: schema.string.nullableAndOptional({ trim: true }, [rules.regex(TIME)]),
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
export const validateCreate = async (ctx: HttpContextContract) => {
  trimTitle(ctx)
  const payload = await ctx.request.validate({ schema: createSchema, reporter: validator.reporters.api })
  // Restore times may be any past moment, but not more than a minute ahead of the server clock.
  const latest = Date.now() + 60_000
  const future = (['created_at', 'completed_at'] as const).filter(
    (f) => payload[f] && payload[f]!.toMillis() > latest
  )
  if (future.length) {
    const data = Object.fromEntries(future.map((f) => [f, 'future']))
    await validator.validate({
      schema: schema.create(
        Object.fromEntries(future.map((f) => [f, schema.string({}, [rules.equalTo('past')])]))
      ),
      data,
      messages: Object.fromEntries(future.map((f) => [`${f}.equalTo`, 'เวลาต้องไม่อยู่ในอนาคต'])),
      reporter: validator.reporters.api,
    })
  }
  return payload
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
