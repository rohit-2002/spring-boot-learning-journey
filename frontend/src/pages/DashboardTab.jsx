import MetricCard from '../components/MetricCard'

function DashboardTab({
  correlationId,
  form,
  healthStatus,
  isHealthy,
  loading,
  metrics,
  result,
  errorResult,
  requestHistory,
  avgResponseTime,
  successRate,
  onFormChange,
  onProcess,
  onTriggerError,
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Correlation ID"
          value={`${correlationId.slice(0, 8)}...`}
          subtext="Trace ID for current request"
          color="blue"
        />
        <div className={`rounded-xl bg-linear-to-br ${
          isHealthy ? 'from-emerald-500 to-emerald-600' : 'from-slate-600 to-slate-700'
        } p-5 text-white shadow-lg`}>
          <p className="text-xs uppercase tracking-wider opacity-90">Health Status</p>
          <h3 className="mt-2 text-3xl font-bold">{loading ? 'Loading...' : healthStatus || 'Offline'}</h3>
          <p className="mt-1 text-xs opacity-80">{isHealthy ? 'Backend is healthy' : 'Backend is not responding'}</p>
        </div>
        <MetricCard
          label="Total Requests"
          value={requestHistory.length}
          subtext={`${requestHistory.filter((request) => request.success).length} successful`}
          color="purple"
        />
        <MetricCard
          label="Avg Response"
          value={`${avgResponseTime}ms`}
          subtext={`${successRate}% success rate`}
          color="orange"
        />
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-black/30 p-4">
        <h3 className="text-sm font-medium text-slate-300">Full Correlation ID</h3>
        <div className="mt-2 font-mono text-lg text-cyan-400">{correlationId}</div>
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-black/30 p-6">
        <h2 className="text-lg font-semibold text-white">Send Test Request</h2>
        <form onSubmit={onProcess} className="mt-4 grid gap-4 sm:grid-cols-3">
          <input
            placeholder="Task name"
            value={form.taskName}
            onChange={(event) => onFormChange({ ...form, taskName: event.target.value })}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
          <input
            placeholder="Owner"
            value={form.owner}
            onChange={(event) => onFormChange({ ...form, owner: event.target.value })}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
          <input
            type="number"
            placeholder="Priority"
            min="1"
            value={form.priority}
            onChange={(event) => onFormChange({ ...form, priority: event.target.value })}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
          <div className="flex gap-2 sm:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-lg bg-blue-500 px-4 py-2 font-medium text-white hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Send Request'}
            </button>
            <button
              type="button"
              onClick={onTriggerError}
              disabled={loading}
              className="rounded-lg border border-rose-500/50 bg-rose-500/20 px-4 py-2 font-medium text-rose-300 hover:bg-rose-500/30 disabled:opacity-50"
            >
              Trigger Error
            </button>
          </div>
        </form>
      </div>

      {(result || errorResult) && (
        <div className="mt-6 rounded-xl border border-white/10 bg-black/30 p-6">
          <h2 className="text-lg font-semibold text-white">Response</h2>
          <pre className="mt-4 overflow-auto rounded-lg bg-black/50 p-4 text-sm text-slate-300">
            {JSON.stringify(result || errorResult, null, 2)}
          </pre>
        </div>
      )}

      {metrics && (
        <div className="mt-6 rounded-xl border border-white/10 bg-black/30 p-6">
          <h2 className="text-lg font-semibold text-white">Actuator Metrics</h2>
          <pre className="mt-4 overflow-auto rounded-lg bg-black/50 p-4 text-sm text-slate-300">
            {JSON.stringify(metrics, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}

export default DashboardTab
