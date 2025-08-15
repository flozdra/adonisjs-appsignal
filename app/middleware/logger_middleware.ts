import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class LoggerMiddleware {
  handle(ctx: HttpContext, next: NextFn) {
    ctx.logger = ctx.logger.child({ origin_ip: ctx.request.ip() })

    const method = ctx.request.method()
    const url = ctx.request.url()
    ctx.logger.info(method + ' ' + url)

    return next()
  }
}
