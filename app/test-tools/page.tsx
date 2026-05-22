'use client'
import { useState } from 'react'

export default function TestTools() {
  const [log, setLog] = useState<string[]>([])
  const [loading, setLoading] = useState<string | null>(null)

  function addLog(msg: string) {
    setLog(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev])
  }

  async function resetQuota() {
    setLoading('reset')
    const eventId = `quota_reset_${Date.now()}`
    const res = await fetch('/api/webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId, type: 'quota_reset' }),
    })
    const data = await res.json()
    addLog(`Reset quota: ${data.message}`)
    setLoading(null)
  }

  async function testIdempotency() {
    setLoading('idempotency')
    addLog('Calling webhook 5 times with same eventId...')
    const eventId = `idempotency_test_${Date.now()}`
    for (let i = 0; i < 5; i++) {
      const res = await fetch('/api/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId, type: 'quota_reset' }),
      })
      const data = await res.json()
      addLog(`Call ${i + 1}: ${data.message}`)
    }
    setLoading(null)
  }

  async function generateLeads() {
    setLoading('leads')
    addLog('Generating 10 concurrent leads...')
    const res = await fetch('/api/test-leads', { method: 'POST' })
    const data = await res.json()
    addLog(data.message || data.error)
    setLoading(null)
  }

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold text-blue-700 mb-2">Test Tools</h1>
      <p className="text-gray-500 mb-8">Simulate webhook events and concurrency tests.</p>

      <div className="flex flex-col gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <h2 className="font-semibold text-gray-800 mb-1">Reset Provider Quota</h2>
          <p className="text-sm text-gray-500 mb-3">
            Simulates a successful payment webhook. Resets all provider quotas to 10.
          </p>
          <button
            onClick={resetQuota}
            disabled={loading === 'reset'}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm font-medium"
          >
            {loading === 'reset' ? 'Processing...' : 'Reset Quota (Webhook)'}
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <h2 className="font-semibold text-gray-800 mb-1">Test Webhook Idempotency</h2>
          <p className="text-sm text-gray-500 mb-3">
            Calls the webhook 5 times with the same eventId. Should only process once.
          </p>
          <button
            onClick={testIdempotency}
            disabled={loading === 'idempotency'}
            className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 disabled:opacity-50 text-sm font-medium"
          >
            {loading === 'idempotency' ? 'Testing...' : 'Test Idempotency (5x Same Event)'}
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <h2 className="font-semibold text-gray-800 mb-1">Generate 10 Concurrent Leads</h2>
          <p className="text-sm text-gray-500 mb-3">
            Creates 10 leads simultaneously to test concurrency and fair allocation.
          </p>
          <button
            onClick={generateLeads}
            disabled={loading === 'leads'}
            className="bg-blue-700 text-white px-4 py-2 rounded-lg hover:bg-blue-800 disabled:opacity-50 text-sm font-medium"
          >
            {loading === 'leads' ? 'Generating...' : 'Generate 10 Leads'}
          </button>
        </div>
      </div>

      <div className="bg-gray-900 rounded-lg p-4 min-h-50">
        <div className="text-green-400 text-xs font-mono mb-2">{/* Activity Log */}</div>
        {log.length === 0 ? (
          <div className="text-gray-500 text-sm font-mono">No activity yet...</div>
        ) : (
          log.map((entry, i) => (
            <div key={i} className="text-green-300 text-sm font-mono mb-1">{entry}</div>
          ))
        )}
      </div>
    </div>
  )
}