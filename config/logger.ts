import app from '@adonisjs/core/services/app'
import { defineConfig, targets } from '@adonisjs/core/logger'
import { Appsignal } from '@appsignal/nodejs'

const isAppsignalEnabled = !!Appsignal.client

const loggerConfig = defineConfig({
  default: 'app',

  /**
   * The loggers object can be used to define multiple loggers.
   * By default, we configure only one logger (named "app").
   */
  loggers: {
    app: {
      enabled: true,
      name: 'investigating',
      level: 'info',
      transport: {
        targets: targets()
          .push(targets.pretty())
          .pushIf(isAppsignalEnabled, { target: app.makePath('appsignal/transport.mjs') })
          .toArray(),
      },
    },
  },
})

export default loggerConfig

/**
 * Inferring types for the list of loggers you have configured
 * in your application.
 */
declare module '@adonisjs/core/types' {
  export interface LoggersList extends InferLoggers<typeof loggerConfig> {}
}
