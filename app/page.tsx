import Link from 'next/link'

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[88vh] gap-8 p-8">
      <div className="flex flex-col items-center gap-4 text-center max-w-xl">
        <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest">
          Lead Distribution Platform
        </span>
        <h1 className="text-5xl font-bold text-slate-800 leading-tight">
          Welcome to <span className="text-emerald-600">Prowider</span>
        </h1>
        <p className="text-slate-500 text-lg">
          Connecting customers with the right service providers — fairly, instantly, and reliably.
        </p>
      </div>

      <div className="flex gap-4 mt-2">
        <Link href="/request-service" className="bg-emerald-600 text-white px-8 py-3 rounded-xl hover:bg-emerald-700 font-semibold shadow-md hover:shadow-lg transition-all">
          Request a Service
        </Link>
        <Link href="/dashboard" className="bg-white border-2 border-emerald-600 text-emerald-600 px-8 py-3 rounded-xl hover:bg-emerald-50 font-semibold transition-all">
          Provider Dashboard
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-6 mt-8 max-w-2xl w-full">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 text-center">
          <div className="text-3xl font-bold text-emerald-600">8</div>
          <div className="text-slate-500 text-sm mt-1">Active Providers</div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 text-center">
          <div className="text-3xl font-bold text-emerald-600">3</div>
          <div className="text-slate-500 text-sm mt-1">Services Available</div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 text-center">
          <div className="text-3xl font-bold text-emerald-600">fair</div>
          <div className="text-slate-500 text-sm mt-1">Lead Allocation</div>
        </div>
      </div>
    </div>
  )
}