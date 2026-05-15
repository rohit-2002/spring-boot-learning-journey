const JSON_HEADERS = {
  'Content-Type': 'application/json',
}

let requestHistory = []
let historyListeners = []

export function getRequestHistory() {
  return [...requestHistory]
}

export function clearRequestHistory() {
  requestHistory = []
  notifyHistoryListeners()
}

export function subscribeToHistory(callback) {
  historyListeners.push(callback)
  return () => {
    historyListeners = historyListeners.filter(l => l !== callback)
  }
}

function notifyHistoryListeners() {
  historyListeners.forEach(cb => cb(getRequestHistory()))
}

async function request(path, options = {}) {
  const startTime = performance.now()
  const timestamp = new Date().toISOString()
  const method = options.method || 'GET'

  try {
    const response = await fetch(path, {
      ...options,
      headers: {
        ...JSON_HEADERS,
        ...(options.headers || {}),
      },
    })

    const duration = Math.round(performance.now() - startTime)
    const contentType = response.headers.get('content-type') || ''
    const data = contentType.includes('application/json') ? await response.json() : await response.text()
    const correlationId = response.headers.get('X-Correlation-Id')

    const entry = {
      id: `${timestamp}-${Math.random()}`,
      timestamp,
      method,
      path,
      status: response.status,
      duration,
      correlationId,
      success: response.ok,
      dataSize: JSON.stringify(data).length,
    }

    requestHistory.unshift(entry)
    if (requestHistory.length > 50) requestHistory.pop()
    notifyHistoryListeners()

    if (!response.ok) {
      const error = new Error(data?.message || 'Request failed')
      error.status = response.status
      error.data = data
      error.correlationId = correlationId
      error.duration = duration
      throw error
    }

    return { data, correlationId, duration }
  } catch (err) {
    const duration = Math.round(performance.now() - startTime)
    const entry = {
      id: `${timestamp}-${Math.random()}`,
      timestamp,
      method,
      path,
      status: err.status || 0,
      duration,
      correlationId: err.correlationId || 'unknown',
      success: false,
      error: err.message,
    }
    requestHistory.unshift(entry)
    if (requestHistory.length > 50) requestHistory.pop()
    notifyHistoryListeners()
    throw err
  }
}

export function getOverview() {
  return request('/api/demo/overview')
}

export function processTask(payload) {
  return request('/api/demo/process', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function getHealth() {
  return request('/actuator/health')
}

export function getMetrics() {
  return request('/actuator/metrics/http.server.requests')
}

export function triggerError() {
  return request('/api/demo/error')
}
