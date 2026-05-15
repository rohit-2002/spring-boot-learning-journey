import LogEntry from '../components/LogEntry'

function LogsTab({ requestHistory, selectedLog, onSelectLog, onClearLogs }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-white/10 bg-black/30 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Request Logs</h2>
          <button
            onClick={onClearLogs}
            className="rounded-lg bg-white/5 px-3 py-1.5 text-sm text-slate-300 hover:bg-white/10"
          >
            Clear Logs
          </button>
        </div>
        <div className="space-y-2">
          {requestHistory.length > 0 ? (
            requestHistory.map((entry) => (
              <LogEntry
                key={entry.id}
                entry={entry}
                isSelected={selectedLog === entry.id}
                onClick={() => onSelectLog(selectedLog === entry.id ? null : entry.id)}
              />
            ))
          ) : (
            <div className="rounded-lg bg-white/5 p-8 text-center text-slate-400">
              No logs yet. Click buttons to make API calls.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default LogsTab
