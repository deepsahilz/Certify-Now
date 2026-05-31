import Link from 'next/link'
import { ArrowLeft, Award } from 'lucide-react'

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans selection:bg-brand-100 selection:text-brand-900">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-200/80 px-6 py-4 flex items-center justify-between">
        <div className="max-w-4xl w-full mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <Award size={16} className="text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-zinc-950 font-display">CertifyNow</span>
          </Link>
          <Link href="/" className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-950 transition-colors">
            <ArrowLeft size={14} /> Back to Home
          </Link>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-12 space-y-8 animate-in fade-in duration-300">
        <div className="space-y-2 border-b border-zinc-200 pb-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950 font-display">
            Privacy Policy
          </h1>
          <p className="text-xs text-zinc-500 font-semibold">
            Last Updated: May 31, 2026
          </p>
        </div>

        <div className="space-y-6 text-sm text-zinc-600 leading-relaxed font-medium">
          <p>
            At CertifyNow, we value the trust you place in us. This Privacy Policy details how we collect, store, secure, and share personal information when you use our website and web application.
          </p>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-zinc-900 font-display">1. Information We Collect</h2>
            <p className="font-semibold text-zinc-855 text-zinc-800">Account Credentials:</p>
            <p>
              When you register, we collect authentication data, name, and email address using safe OAuth providers (Supabase / Google / email credentials).
            </p>
            <p className="font-semibold text-zinc-855 text-zinc-800">Recipients and Certificate Data:</p>
            <p>
              To compile certificates, badges, or ID cards, you provide recipient lists (names, email addresses, and custom fields). This information is stored in our database solely to render, track, and send certificates as instructed by you.
            </p>
            <p className="font-semibold text-zinc-855 text-zinc-800">SMTP Server Credentials:</p>
            <p>
              When configuring custom SMTP dispatching, we collect your server host, port, username, and encrypted password. These details are solely used to authenticate your email server on demand when sending out certificates.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-zinc-900 font-display">2. How We Use Information</h2>
            <p>
              We process data strictly to provide and secure our services, including:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Authenticating your platform session.</li>
              <li>Generating PDF documents dynamically from your template layouts.</li>
              <li>Mailing attachments using your connected SMTP configurations.</li>
              <li>Providing support and troubleshooting system issues.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-zinc-900 font-display">3. Data Security & Storage</h2>
            <p>
              We prioritize data safety and employ industry-standard safeguards:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>All database connections are encrypted over SSL.</li>
              <li>Uploaded background PDF assets and thumbnails are stored securely in isolated Supabase Storage buckets.</li>
              <li>Passwords and connected SMTP parameters are handled with cryptographic hashing and encryption standards.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-zinc-900 font-display">4. Sharing and Disclosure</h2>
            <p>
              We do not sell, rent, or trade recipient information or SMTP server credentials to third parties. We only share information with trusted third-party cloud infrastructure subprocessors (e.g. Supabase, PostgreSQL database hosts) to operate the application.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-zinc-900 font-display">5. User Rights and Controls</h2>
            <p>
              You own your data. You can delete issued certificates, event templates, and design assets from your account dashboard at any time. If you choose to delete your account, all associated database records (including user settings, templates, and recipient metrics) will be permanently purged.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-zinc-900 font-display">6. Policy Revisions</h2>
            <p>
              We may update this policy periodically to reflect changes in our legal requirements or software updates. The latest update date will always be visible at the top.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-zinc-900 font-display">7. Inquiry Details</h2>
            <p>
              For privacy requests or inquiries regarding data protection standards, contact our privacy desk at <a href="mailto:privacy@certifynow.com" className="text-brand-600 hover:text-brand-700 underline font-semibold transition-colors">privacy@certifynow.com</a>.
            </p>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200/80 bg-white px-6 py-6 text-center text-[11px] text-zinc-500 font-medium mt-12">
        <p className="inline-flex items-center gap-1.5 flex-wrap justify-center">
          <span>© 2026 CertifyNow. Developed & maintained by</span>
          <a href="https://github.com/deepsahilz" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-zinc-855 hover:text-brand-600 font-semibold transition-colors underline decoration-zinc-300 hover:decoration-brand-500 underline-offset-2">
            <img src="/images/deepcodes4.png" alt="deepcodes logo" className="w-4.5 h-4.5 rounded-md object-contain shrink-0" />
            <span>deepsahilz</span>
          </a>
        </p>
      </footer>
    </div>
  )
}
