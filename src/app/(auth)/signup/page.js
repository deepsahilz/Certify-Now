'use client'

import { signup } from '@/app/(auth)/actions'
import Link from 'next/link'
import { useActionState, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function SignupPage() {
  const [state, formAction, isPending] = useActionState(signup, null)
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="flex min-h-screen bg-zinc-50 font-sans selection:bg-brand-100 selection:text-brand-900">
      {/* Left Pane - Feature Banner (Desktop only) */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 xl:w-[55%] bg-zinc-950 text-white p-16 relative overflow-hidden select-none">
        {/* Background Glows */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,_var(--color-brand-900),_transparent_65%)] opacity-20"></div>
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-600 rounded-full blur-3xl opacity-20"></div>
        <div className="absolute -bottom-40 -right-10 w-80 h-80 bg-indigo-600 rounded-full blur-3xl opacity-10"></div>
        
        {/* Decorative Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>

        <div className="relative z-10 flex items-center gap-2">
          <img src="/images/certifynow.png" alt="CertifyNow Logo" className="w-6 h-6 object-contain" />
          <span className="text-sm font-bold tracking-tight text-white font-display">CertifyNow</span>
        </div>

        {/* Levitating Feature Image Container */}
        <div className="relative z-10 my-auto flex flex-col items-center text-center">
          <div className="w-64 h-64 xl:w-80 xl:h-80 animate-levitate-2 pointer-events-none">
            <img src="/images/deliver_guy.png" alt="CertifyNow Deliver Guy Graphic" className="w-full h-full object-contain" />
          </div>
          <h2 className="text-2xl xl:text-3xl font-bold tracking-tight font-display mt-8 max-w-md leading-tight">
            Deliver Credentials in Bulk
          </h2>
          <p className="text-sm text-zinc-400 mt-3 max-w-sm leading-relaxed font-medium">
            Seamlessly generate PDF documents and coordinate email dispatch to thousands of candidates with zero fallback-text rendering glitches.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-zinc-500 font-semibold">
          <span>© 2026 CertifyNow</span>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-zinc-300 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-zinc-300 transition-colors">Terms</Link>
          </div>
        </div>
      </div>

      {/* Right Pane - Form Container */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 lg:w-1/2 xl:w-[45%] bg-white border-l border-zinc-200/50">
        <div className="w-full max-w-sm space-y-8">
          
          {/* Logo & Brand */}
          <div className="flex justify-start">
            <Link href="/" className="inline-flex items-center gap-2">
              <img src="/images/certifynow.png" alt="CertifyNow Logo" className="w-8 h-8 object-contain" />
              <span className="text-xl font-bold tracking-tight text-zinc-950 font-display">CertifyNow</span>
            </Link>
          </div>

          <div>
            <h1 className="text-3xl font-display font-bold text-zinc-900">Sign Up</h1>
            <p className="text-sm text-zinc-500 mt-2">Create your account to start issuing documents</p>
          </div>

          {state?.error && (
            <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm text-center font-medium">
              {state.error}
            </div>
          )}

          <form action={formAction} className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-2 uppercase tracking-wider font-semibold" htmlFor="name">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                disabled={isPending}
                defaultValue={state?.name || ''}
                className="w-full border border-zinc-200 rounded-lg px-4 h-11 text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-colors disabled:opacity-50"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-2 uppercase tracking-wider font-semibold" htmlFor="email">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                disabled={isPending}
                defaultValue={state?.email || ''}
                className="w-full border border-zinc-200 rounded-lg px-4 h-11 text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-colors disabled:opacity-50"
                placeholder="name@company.com"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-2 uppercase tracking-wider font-semibold" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  disabled={isPending}
                  className="w-full border border-zinc-200 rounded-lg pl-4 pr-10 h-11 text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-colors disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 focus:outline-none cursor-pointer flex items-center justify-center"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-full text-sm font-semibold transition-all shadow-md shadow-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              {isPending ? 'Creating...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-zinc-500 font-medium">
            Already have an account?   {' '}
            <Link href="/login" className="text-zinc-900 font-semibold hover:underline">
              Sign in
            </Link>
          </p>

        </div>
      </div>
    </div>
  )
}
