import { useEffect, useMemo, useRef, useState } from 'react'
import Header from './components/Header'
import Tabs from './components/Tabs'
import Toast from './components/Toast'
import ApiTab from './pages/ApiTab'
import DashboardTab from './pages/DashboardTab'
import LogsTab from './pages/LogsTab'
import {
  getHealth,
  getMetrics,
  getOverview,
  processTask,
  triggerError,
  clearRequestHistory,
  subscribeToHistory,
} from './lib/api'

const defaultForm = {
  taskName: 'Generate audit report',
  owner: 'Rohit',
  priority: 2,
}

function App() {
  const [overview, setOverview] = useState(null)
  const [health, setHealth] = useState(null)
  const [metrics, setMetrics] = useState(null)
  const [result, setResult] = useState(null)
  const [errorResult, setErrorResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState(defaultForm)
  const [toasts, setToasts] = useState([])
  const [requestHistory, setRequestHistory] = useState([])
  const [autoRefresh, setAutoRefresh] = useState(false)
  const [selectedLog, setSelectedLog] = useState(null)
  const [activeTab, setActiveTab] = useState('dashboard')
  const autoRefreshRef = useRef(null)

  const correlationId = useMemo(() => {
    return overview?.correlationId || result?.correlationId || errorResult?.correlationId || 'not loaded yet'
  }, [overview, result, errorResult])

  const healthStatus = health?.status || overview?.health || null
  const isHealthy = healthStatus === 'UP'

  const avgResponseTime = requestHistory.length > 0
    ? Math.round(requestHistory.reduce((sum, request) => sum + request.duration, 0) / requestHistory.length)
    : 0

  const successRate = requestHistory.length > 0
    ? Math.round((requestHistory.filter((request) => request.success).length / requestHistory.length) * 100)
    : 0

  const addToast = (message, type = 'info') => {
    const id = Math.random().toString(36).slice(2)
    setToasts((prev) => [...prev, { id, message, type }])
  }

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }

  useEffect(() => {
    void loadAll()
    return subscribeToHistory(setRequestHistory)
  }, [])

  useEffect(() => {
    if (autoRefresh) {
      autoRefreshRef.current = setInterval(() => void refreshHealthAndMetrics(), 3000)
    } else if (autoRefreshRef.current) {
      clearInterval(autoRefreshRef.current)
      autoRefreshRef.current = null
    }

    return () => {
      if (autoRefreshRef.current) {
        clearInterval(autoRefreshRef.current)
      }
    }
  }, [autoRefresh])

  async function refreshHealthAndMetrics() {
    try {
      const [healthRes, metricsRes] = await Promise.all([
        getHealth(),
        getMetrics(),
      ])
      setHealth(healthRes.data)
      setMetrics(metricsRes.data)
    } catch (err) {
      console.error('Auto-refresh failed:', err)
    }
  }

  async function loadAll() {
    setLoading(true)
    addToast('Loading dashboard...', 'info')
    try {
      const [overviewRes, healthRes, metricsRes] = await Promise.all([
        getOverview().catch((err) => { console.error('Overview failed:', err); return null }),
        getHealth().catch((err) => { console.error('Health failed:', err); return null }),
        getMetrics().catch((err) => { console.error('Metrics failed:', err); return null }),
      ])

      if (overviewRes) setOverview(overviewRes.data)
      if (healthRes) setHealth(healthRes.data)
      if (metricsRes) setMetrics(metricsRes.data)

      if (!healthRes) {
        addToast('Backend not responding - check if server is running on port 8080', 'error')
      } else {
        addToast('Dashboard loaded!', 'success')
      }
    } catch (err) {
      addToast(err.message || 'Failed to load', 'error')
      console.error('Load error:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleProcess(event) {
    event.preventDefault()
    setLoading(true)
    addToast('Processing task...', 'info')
    try {
      const { data, duration } = await processTask({
        taskName: form.taskName,
        owner: form.owner,
        priority: Number(form.priority),
      })
      setResult(data)
      addToast(`Completed in ${duration}ms`, 'success')
    } catch (err) {
      addToast(err.message || 'Process failed', 'error')
      setErrorResult(err.data || null)
    } finally {
      setLoading(false)
    }
  }

  async function handleError() {
    setLoading(true)
    addToast('Triggering error...', 'warning')
    try {
      const { data } = await triggerError()
      setErrorResult(data)
      addToast('Unexpected success', 'warning')
    } catch (err) {
      setErrorResult(err.data || { message: err.message })
      addToast('Error logged successfully', 'info')
    } finally {
      setLoading(false)
    }
  }

  function handleClearLogs() {
    clearRequestHistory()
    setSelectedLog(null)
  }

  return (
    <>
      <div className="fixed right-4 top-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:w-full">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>

      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Header
          autoRefresh={autoRefresh}
          loading={loading}
          onAutoRefreshChange={setAutoRefresh}
          onRefresh={loadAll}
        />
        <Tabs activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === 'dashboard' && (
          <DashboardTab
            correlationId={correlationId}
            form={form}
            healthStatus={healthStatus}
            isHealthy={isHealthy}
            loading={loading}
            metrics={metrics}
            result={result}
            errorResult={errorResult}
            requestHistory={requestHistory}
            avgResponseTime={avgResponseTime}
            successRate={successRate}
            onFormChange={setForm}
            onProcess={handleProcess}
            onTriggerError={handleError}
          />
        )}

        {activeTab === 'logs' && (
          <LogsTab
            requestHistory={requestHistory}
            selectedLog={selectedLog}
            onSelectLog={setSelectedLog}
            onClearLogs={handleClearLogs}
          />
        )}

        {activeTab === 'api' && <ApiTab />}
      </div>
    </>
  )
}

export default App
