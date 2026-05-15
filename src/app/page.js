import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 sm:p-24 bg-zinc-100 text-zinc-900">
      <div className="z-10 max-w-5xl w-full flex flex-col items-center justify-center text-center">
        <div className="inline-block bg-white border border-zinc-200 rounded-full px-4 py-1.5 text-xs font-bold text-zinc-600 mb-8 shadow-sm">
          Introducing V2
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-6">
          CertifyNow
        </h1>
        <p className="text-lg text-zinc-700 max-w-2xl mb-10 font-medium">
          The cleanest, most minimal way to manage and issue beautiful certificates. Built for modern teams.
        </p>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <Link 
          href="/signup" 
          className="bg-brand-600 text-white rounded-full px-8 py-3 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20"
        >
          Get Started
        </Link>
        <Link 
          href="/login" 
          className="bg-white border border-zinc-200 text-zinc-900 rounded-full px-8 py-3 text-sm font-medium hover:bg-zinc-50 transition-all shadow-sm"
        >
          Sign In
        </Link>
      </div>
    </main>
  )
}
