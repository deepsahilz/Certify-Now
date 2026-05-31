import Link from 'next/link'
import { ArrowLeft, Award } from 'lucide-react'

export default function TermsPage() {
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
            Terms of Service
          </h1>
          <p className="text-xs text-zinc-500 font-semibold">
            Last Updated: May 31, 2026
          </p>
        </div>

        <div className="space-y-6 text-sm text-zinc-600 leading-relaxed font-medium">
          <p>
            Welcome to CertifyNow ("we," "our," or "us"). By accessing or using our platform, website, and services, you agree to comply with and be bound by the following Terms of Service. Please read them carefully.
          </p>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-zinc-900 font-display">1. Acceptance of Terms</h2>
            <p>
              By creating an account, subscribing, or using the CertifyNow platform, you signify your agreement to these Terms. If you do not agree to these terms, you are not authorized to use our platform or services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-zinc-900 font-display">2. Account Registration & Security</h2>
            <p>
              You must provide accurate, current, and complete information during registration. You are solely responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. Promptly notify us of any unauthorized use.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-zinc-900 font-display">3. Service Description & Use</h2>
            <p>
              CertifyNow is a format-agnostic document mapping and distribution engine. While primary use cases focus on certificates, you may use it to design and issue badges, ID cards, vouchers, and other custom PDF documents. You agree not to upload any illegal, fraudulent, or infringing layout assets or recipient data.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-zinc-900 font-display">4. SMTP & Email Dispatch Boundaries</h2>
            <p>
              Email delivery is executed using custom SMTP dispatch settings connected by you. CertifyNow does not provide internal email relays. You are responsible for ensuring your SMTP server configuration, daily limits, and delivery policies (such as SPF, DKIM, and DMARC) are valid. We are not liable for undelivered attachments, server rate limits, or spam categorization.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-zinc-900 font-display">5. Fees & Payments</h2>
            <p>
              Subscriptions, limits, or optional paid tiers are billed in advance. All payments are non-refundable. We reserve the right to modify subscription fees or add usage limitations with prior notice.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-zinc-900 font-display">6. Limitation of Liability</h2>
            <p>
              Under no circumstances shall CertifyNow, its founders, or affiliates be liable for any direct, indirect, incidental, or consequential damages resulting from the use or inability to use the platform, including lost data, email transmission errors, or rendering failures.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-zinc-900 font-display">7. Termination</h2>
            <p>
              We reserve the right to suspend or terminate your account at our sole discretion, without notice, if we believe your account violates these Terms or engages in suspicious or spam-like certificate generation patterns.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-zinc-900 font-display">8. Contact Information</h2>
            <p>
              If you have any questions regarding these Terms of Service, please contact us at <a href="mailto:support@certifynow.com" className="text-brand-600 hover:text-brand-700 underline font-semibold transition-colors">support@certifynow.com</a>.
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
