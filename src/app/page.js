import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-surface-50 text-surface-900">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex">
        <h1 className="text-4xl font-bold gradient-text">CertifyNow V2</h1>
      </div>
      
      <div className="mt-12 flex gap-4">
        <Link 
          href="/login" 
          className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          Get Started
        </Link>
        <Link 
          href="/dashboard" 
          className="px-6 py-3 border border-surface-200 rounded-lg hover:bg-surface-100 transition-colors"
        >
          Dashboard
        </Link>
      </div>
    </main>
  )
}
