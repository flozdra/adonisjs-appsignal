import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { setCategory, setName, setParams, setRootName, setTag } from '@appsignal/nodejs'
import { trace } from '@opentelemetry/api'

export default class TracerMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    let spanName = ctx.request.method() + ' ' + ctx.route?.pattern

    return trace.getTracer('app').startActiveSpan(spanName, async (span) => {
      setRootName(spanName)
      setName(spanName)
      setCategory(ctx.request.method())
      setTag('pattern', ctx.route?.pattern ?? 'unknown')
      setTag('full_path', ctx.request.url())
      setTag('request_id', ctx.request.id() ?? 'unknown')
      setTag('origin_ip', ctx.request.ip())
      setParams({ params: ctx.request.params(), query: ctx.request.qs() })

      const output = await next()
      span.end()
      return output
    })
  }
}
