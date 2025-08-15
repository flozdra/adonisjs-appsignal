/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/
import { trace } from '@opentelemetry/api'
import router from '@adonisjs/core/services/router'
import vine from '@vinejs/vine'
import { setBody, setCategory, setName } from '@appsignal/nodejs'

router.get('/', async () => {
  return { hello: 'world' }
})

router.get('/logs', async () => {
  const logs = await withTracer('logs.fetch', 'Fetch logs', async () => {
    const query = `WITH source AS (
                  SELECT *
                    FROM flux_raw
                    WHERE sensor_id = {sensorId:UInt32}
                      AND start >= {from:UInt32}
                      AND start <= {to:UInt32}
                    ORDER BY start desc
                )
                SELECT *,
                      (SELECT count(*) FROM source) AS total
                FROM source
                LIMIT {limit:UInt32} OFFSET {offset:UInt32};`
    setBody(query)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return []
  })

  return logs
})

router.post('/logs', async (ctx) => {
  // Validate payload
  const payload = await withTracer('vine.validate', 'Validate logs/2', () => {
    setBody('{ type: string }')
    return ctx.request.validateUsing(
      vine.compile(
        vine.object({
          type: vine.string(),
        })
      )
    )
  })

  ctx.logger.info('Received logs: ' + payload.type)

  if (payload.type === 'ERROR') {
    throw new Error('Simulated error for logs/2 endpoint')
  }

  // Simulate 2 long queries
  const response = await withTracer('dummyjson.fetch', 'Fetch 2 dummyjson products', async () => {
    const r1 = await fetch('https://dummyjson.com/products/?delay=500')
    const r2 = await fetch('https://dummyjson.com/products/?delay=250')
    if (!r1.ok || !r2.ok) {
      throw new Error('Failed to fetch data from dummyjson.com')
    }
    const data1 = await r1.json()
    const data2 = await r2.json()
    return { data1, data2 }
  })

  return response
})

/**
 * Wrap a function with OpenTelemetry tracing.
 */
function withTracer(category: string, name: string, fn: (span: any) => Promise<any>) {
  return trace.getTracer('app').startActiveSpan(name, async (span) => {
    try {
      setCategory(category)
      setName(name)
      const res = await fn(span)
      return res
    } catch (error) {
      span.recordException(error)
      span.setStatus({ code: 2, message: error.message }) // 2 = ERROR
      throw error
    } finally {
      span.end()
    }
  })
}
