if (process.env.VERCEL === '1' && !process.env.KOPILAJU_DB_PATH) {
  process.env.KOPILAJU_DB_PATH = '/tmp/kopilaju.sqlite'
}

let apiModulePromise

export default async function handler(request, response) {
  apiModulePromise ??= import('../server/index.js')
  const { handleRequest } = await apiModulePromise
  await handleRequest(request, response)
}
