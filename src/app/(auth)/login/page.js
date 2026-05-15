import { login } from '@/app/(auth)/actions'
import Link from 'next/link'

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-100 p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl p-8 shadow-sm border border-zinc-200">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-zinc-900">Welcome</h1>
          <p className="text-sm text-zinc-500 mt-2">Sign in to your account</p>
        </div>

        <form action={login} className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-2 uppercase tracking-wider" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full border border-zinc-200 rounded-lg px-4 h-11 text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-colors"
              placeholder="name@company.com"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-2 uppercase tracking-wider" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full border border-zinc-200 rounded-lg px-4 h-11 text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-brand-600 text-white rounded-full text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20"
          >
            Sign In
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-zinc-600">
          Don't have an account?{' '}
          <Link href="/signup" className="text-zinc-900 font-semibold hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}
