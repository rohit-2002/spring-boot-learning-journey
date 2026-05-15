function LogEntry({ entry, isSelected, onClick }) {
  const timeStr = new Date(entry.timestamp).toLocaleTimeString()
  const dateStr = new Date(entry.timestamp).toLocaleDateString()

  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-lg border p-4 transition-all hover:border-white/20 ${
        isSelected ? 'border-white/30 bg-white/10' : 'border-white/5 bg-black/30'
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className={`rounded px-2 py-0.5 font-mono text-xs font-bold ${
            entry.success ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
          }`}>
            {entry.method}
          </span>
          <span className="font-mono text-sm text-slate-300">{entry.path}</span>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className={`font-mono font-bold ${entry.success ? 'text-emerald-400' : 'text-rose-400'}`}>
            {entry.status || 'ERR'}
          </span>
          <span className="font-mono text-slate-400">{entry.duration}ms</span>
          <span className="text-slate-500">{timeStr}</span>
        </div>
      </div>
      {isSelected && (
        <div className="mt-4 space-y-2 rounded-lg bg-black/50 p-4">
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-500">Correlation ID:</span>
              <div className="mt-1 break-all font-mono text-cyan-400">{entry.correlationId}</div>
            </div>
            <div>
              <span className="text-slate-500">Timestamp:</span>
              <div className="mt-1 font-mono text-slate-300">{dateStr} {timeStr}</div>
            </div>
            <div>
              <span className="text-slate-500">Status:</span>
              <div className={`mt-1 font-mono ${entry.success ? 'text-emerald-400' : 'text-rose-400'}`}>
                {entry.success ? 'Success' : entry.error || 'Failed'}
              </div>
            </div>
            <div>
              <span className="text-slate-500">Response Time:</span>
              <div className="mt-1 font-mono text-slate-300">{entry.duration}ms</div>
            </div>
          </div>
          {entry.dataSize && (
            <div className="text-xs">
              <span className="text-slate-500">Response Size:</span>
              <span className="ml-2 font-mono text-slate-300">{entry.dataSize} bytes</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default LogEntry
