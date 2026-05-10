import React from 'react'
import Dashboard from './components/Dashboard'

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-200 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-600 tracking-tight">
            Event-Driven Microservices Dashboard
          </h1>
          <p className="mt-2 text-slate-500 text-lg">
            Real-time monitoring for Orders, Payments, and Notifications with Resilience4j
          </p>
        </header>
        
        <Dashboard />
      </div>
    </div>
  )
}

export default App
