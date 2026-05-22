import type { Metadata } from 'next'
import Link from 'next/link'
import { Nunito, Poppins } from 'next/font/google'
import './globals.css'

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-nunito',
})

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
})

export const metadata: Metadata = {
  title: 'Prowider — Lead Distribution',
  description: 'Mini Lead Distribution System',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${nunito.variable} ${poppins.variable}`}>
      <body style={{ fontFamily: 'var(--font-nunito), sans-serif' }}>
        <nav className="bg-white border-b border-slate-200 px-8 py-4 flex gap-8 items-center shadow-sm sticky top-0 z-50">
          <span style={{ fontFamily: 'var(--font-poppins), sans-serif' }} className="font-bold text-xl text-emerald-600 tracking-tight">
            ⬡ Prowider
          </span>
          <div className="flex gap-6 ml-4">
            <Link href="/" className="text-slate-500 hover:text-emerald-600 text-sm font-semibold transition-colors">Home</Link>
            <Link href="/request-service" className="text-slate-500 hover:text-emerald-600 text-sm font-semibold transition-colors">Request Service</Link>
            <Link href="/dashboard" className="text-slate-500 hover:text-emerald-600 text-sm font-semibold transition-colors">Dashboard</Link>
            <Link href="/test-tools" className="text-slate-500 hover:text-emerald-600 text-sm font-semibold transition-colors">Test Tools</Link>
          </div>
        </nav>
        <main className="min-h-screen bg-slate-50">
          {children}
        </main>
      </body>
    </html>
  )
}