import Link from 'next/link'
import { Home, ArrowLeft, HelpCircle } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-6 relative overflow-hidden select-none">

      {/* Decorative blurred background shapes for a premium glassmorphic effect */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-200/40 rounded-full blur-3xl -z-10 animate-pulse duration-[6s]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl -z-10 animate-pulse duration-[8s]" />

      {/* Main Container */}
      <div className="max-w-md w-full bg-white rounded-3xl border border-zinc-200/80 shadow p-10 text-center relative z-10 backdrop-blur-md bg-white/90 animate-in fade-in zoom-in-95 duration-300">

        {/* Large 404 Visual Icon */}
        <div className="relative w-28 h-28 mx-auto mb-8 flex items-center justify-center bg-brand-50 rounded-full border border-brand-100/50">
          <span className="font-display font-black text-5xl text-brand-600 tracking-tight">404</span>
          {/* Subtle icon floats */}
          <div className="absolute -top-1 -right-1 bg-white p-2 rounded-full shadow-md border border-zinc-100 text-zinc-400">
            <HelpCircle size={18} />
          </div>
        </div>

        {/* Text Copy */}
        <h1 className="font-display text-2xl font-black text-zinc-950 tracking-tight mb-3">
          Page Not Found
        </h1>
        <p className="text-sm text-zinc-500 font-medium leading-relaxed mb-10">
          We couldn’t find the page you were looking for. It might have been moved, deleted, or the URL might be incorrect.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white rounded-full px-6 py-3 text-sm font-semibold transition-all shadow-md shadow-brand-500/20 cursor-pointer"
          >
            <Home size={15} />
            Go Home
          </Link>
          <Link
            href="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-zinc-50 text-zinc-700 border border-zinc-200 rounded-full px-6 py-3 text-sm font-semibold transition-all cursor-pointer"
          >
            <ArrowLeft size={15} />
            To Dashboard
          </Link>
        </div>
      </div>

      {/* Footer Branding */}
      <p className="text-[11px] text-zinc-400 font-medium tracking-wide uppercase mt-8 relative z-10">
        CertifyNow · Premium Certificate Suite
      </p>
    </div>
  )
}
