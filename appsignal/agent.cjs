const { Appsignal } = require('@appsignal/nodejs')
require('dotenv').config()

const appsignal = new Appsignal({
  name: 'investigating',
  active: true,
  environment: 'development',
  pushApiKey: process.env.APPSIGNAL_PUSH_API_KEY,
  revision: '0.0.1',
})

console.log(`Appsignal started with revision ${appsignal.config.data.revision}`)
