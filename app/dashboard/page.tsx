'use client'
import { useState, useEffect } from 'react'

interface Lead {
  id: number
  name: string
  phone: string
  city: string
  service: { name: string }
}

interface Assignment {
  id: number
  createdAt: string
  lead: Lead
}

interface Provider {
  id: number
  name: string
  monthlyQuota: number
  leadsReceived: number
  assignments: Assignment[]
}

export default function Dashboard() {
  const [providers, setProviders] = useState<Provider[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false

    const loadProviders = async () => {
      try {
        const res = await fetch('/api/providers')
        const data: Provider[] = await res.json()
        if (!cancelled) {
          setProviders(data)
          setLoading(false)
        }
      } catch (err) {
        console.error('Failed to fetch providers', err)
      }
    }

    loadProviders()
    const interval = setInterval(loadProviders, 3000)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [])

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-[60vh]">
      <div className="text-slate-400 text-lg">Loading dashboard...</div>
    </div>
  )

  const selectedProvider = providers.find((p) => p.id === selected)

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Provider Dashboard</h1>
          <p className="text-slate-500 mt-1">Monitor lead assignments and provider quotas</p>
        </div>
        <span className="flex items-center gap-2 text-sm text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full border border-emerald-200">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse inline-block"></span>
          Live — updates every 3s
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {providers.map((p) => {
          const remaining = p.monthlyQuota - p.leadsReceived
          const pct = Math.min((p.leadsReceived / p.monthlyQuota) * 100, 100)
          return (
            <button
              key={p.id}
              onClick={() => setSelected(selected === p.id ? null : p.id)}
              className={`rounded-2xl p-5 border-2 text-left transition-all shadow-sm hover:shadow-md ${
                selected === p.id
                  ? 'border-emerald-500 bg-emerald-50'
                  : 'border-slate-100 bg-white hover:border-emerald-300'
              }`}
            >
              <div className="font-bold text-slate-800 text-base">{p.name}</div>
              <div className="text-slate-400 text-xs mt-1">{p.leadsReceived} leads received</div>
              <div className={`text-sm font-semibold mt-2 ${remaining <= 0 ? 'text-red-500' : remaining <= 3 ? 'text-amber-500' : 'text-emerald-600'}`}>
                {remaining <= 0 ? 'Quota full' : `${remaining} remaining`}
              </div>
              <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-1.5 rounded-full transition-all ${remaining <= 0 ? 'bg-red-400' : remaining <= 3 ? 'bg-amber-400' : 'bg-emerald-500'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          )
        })}
      </div>

      {selectedProvider && (
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-3 h-3 bg-emerald-500 rounded-full inline-block"></span>
            {selectedProvider.name} — Assigned Leads
          </h2>
          {selectedProvider.assignments.length === 0 ? (
            <p className="text-slate-400 py-4 text-center">No leads assigned yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-slate-400 text-xs uppercase tracking-wider">
                    <th className="pb-3 pr-4">ID</th>
                    <th className="pb-3 pr-4">Name</th>
                    <th className="pb-3 pr-4">Phone</th>
                    <th className="pb-3 pr-4">City</th>
                    <th className="pb-3 pr-4">Service</th>
                    <th className="pb-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedProvider.assignments.map((a) => (
                    <tr key={a.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                      <td className="py-3 pr-4 text-slate-300 font-mono text-xs">#{a.lead.id}</td>
                      <td className="py-3 pr-4 font-semibold text-slate-700">{a.lead.name}</td>
                      <td className="py-3 pr-4 text-slate-500">{a.lead.phone}</td>
                      <td className="py-3 pr-4 text-slate-500">{a.lead.city}</td>
                      <td className="py-3 pr-4">
                        <span className="bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                          {a.lead.service.name}
                        </span>
                      </td>
                      <td className="py-3 text-slate-400 text-xs">{new Date(a.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}