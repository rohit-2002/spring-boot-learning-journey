const endpoints = [
  {
    method: 'GET',
    path: '/api/demo/overview',
    description: 'Get system overview with correlation ID',
  },
  {
    method: 'POST',
    path: '/api/demo/process',
    description: 'Process a business task with validation',
  },
  {
    method: 'GET',
    path: '/api/demo/error',
    description: 'Trigger an intentional error for testing',
  },
  {
    method: 'GET',
    path: '/actuator/health',
    description: 'Spring Boot health check endpoint',
  },
  {
    method: 'GET',
    path: '/actuator/metrics',
    description: 'Application metrics from Actuator',
  },
]

function ApiTab() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-white/10 bg-black/30 p-6">
        <h2 className="text-lg font-semibold text-white">API Endpoints</h2>
        <div className="mt-4 space-y-3">
          {endpoints.map((endpoint) => (
            <div key={`${endpoint.method}-${endpoint.path}`} className="rounded-lg bg-white/5 p-4">
              <code className="text-sm text-cyan-400">{endpoint.method} {endpoint.path}</code>
              <p className="mt-1 text-sm text-slate-400">{endpoint.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ApiTab
