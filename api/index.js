if (process.env.VERCEL === '1' && !process.env.KOPILAJU_DB_PATH) {
  process.env.KOPILAJU_DB_PATH = '/tmp/kopilaju.sqlite'
}

let apiModulePromise

function restoreApiPath(request) {
  const url = new URL(request.url ?? '/api', 'http://localhost')
  const path = url.searchParams.get('path')
  if (path === null) return

  url.searchParams.delete('path')
  const query = url.searchParams.toString()
  request.url = `/api/${path}${query ? `?${query}` : ''}`
}

export default async function handler(request, response) {
  restoreApiPath(request)
  apiModulePromise ??= import('../server/index.js')
  const { handleRequest } = await apiModulePromise
  await handleRequest(request, response)
}
