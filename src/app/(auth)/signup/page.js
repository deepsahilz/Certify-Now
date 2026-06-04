'use client'

import { signup } from '@/app/(auth)/actions'
import Link from 'next/link'
import { useActionState, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

export default function SignupPage() {
  const [state, formAction, isPending] = useActionState(signup, null)
  const [showPassword, setShowPassword] = useState(false)

  const handleGoogleLogin = async () => {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/callback`,
      },
    })
  }

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-50 font-sans selection:bg-brand-100 selection:text-brand-900">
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
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-8 lg:w-1/2 xl:w-[45%] bg-white border-l border-zinc-200/50 overflow-y-auto">
        <div className="w-full max-w-sm space-y-6 my-auto">
          
          {/* Logo & Brand */}
          <div className="flex justify-start">
            <Link href="/" className="inline-flex items-center gap-2">
              <img src="/images/certifynow.png" alt="CertifyNow Logo" className="w-8 h-8 object-contain" />
              <span className="text-xl font-bold tracking-tight text-zinc-950 font-display">CertifyNow</span>
            </Link>
          </div>

          <div>
            <h1 className="text-2xl font-display font-bold text-zinc-900">Sign Up</h1>
            <p className="text-sm text-zinc-500 mt-1">Create your account to start issuing documents</p>
          </div>

          {state?.error && (
            <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm text-center font-medium">
              {state.error}
            </div>
          )}

          {state?.message && (
            <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-600 text-sm text-center font-medium">
              {state.message}
            </div>
          )}

          <form action={formAction} className="space-y-4">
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

          <div className="relative flex items-center justify-center my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-200"></div>
            </div>
            <div className="relative px-3 bg-white text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Or continue with
            </div>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isPending}
            className="w-full py-3 border border-zinc-200 hover:bg-zinc-50 text-zinc-700 rounded-full text-sm font-semibold transition-all flex items-center justify-center gap-2.5 hover:scale-[1.01] active:scale-[0.99] cursor-pointer disabled:opacity-50 shadow-sm"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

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

