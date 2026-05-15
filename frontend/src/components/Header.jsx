function Header({ autoRefresh, loading, onAutoRefreshChange, onRefresh }) {
  return (
    <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Logging Dashboard</h1>
            <p className="text-sm text-slate-400">Spring Boot + React Logging Demo</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-sm text-white">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(event) => onAutoRefreshChange(event.target.checked)}
                className="h-4 w-4 accent-blue-500"
              />
              <span>Auto-refresh</span>
              {autoRefresh && <span className="ml-1 animate-pulse text-green-400">●</span>}
            </label>
            <button
              onClick={onRefresh}
              disabled={loading}
              className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
