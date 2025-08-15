import { Appsignal, AppsignalPinoTransport } from '@appsignal/nodejs'

export default () => {
  return AppsignalPinoTransport({ client: Appsignal.client })
}
