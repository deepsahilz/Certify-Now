'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Award,
  Users,
  Library,
  Plus,
  Check,
  ChevronDown,
  Mail,
  FileText,
  FileCheck,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Zap,
  Download,
  Sparkles,
  ArrowRight,
  PenTool,
  CheckCircle2
} from 'lucide-react'

function FAQItem({ question, answer }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <div className="border-b border-zinc-200/80 last:border-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-5 flex items-center justify-between text-left font-semibold text-zinc-900 hover:text-brand-600 transition-colors cursor-pointer"
      >
        <span className="text-base sm:text-lg">{question}</span>
        <ChevronDown
          size={18}
          className={`text-zinc-400 transform transition-transform duration-200 ${isOpen ? 'rotate-180 text-brand-600' : ''}`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-48 pb-5 opacity-100' : 'max-h-0 opacity-0'
          }`}
      >
        <p className="text-sm sm:text-base text-zinc-600 leading-relaxed font-medium">
          {answer}
        </p>
      </div>
    </div>
  )
}

export default function Home() {
  const [mockView, setMockView] = useState('dashboard') // 'dashboard' | 'editor'

  const faqs = [
    {
      question: "Do I need my own SMTP server?",
      answer: "Yes, you need to connect your own SMTP credentials (e.g., Gmail, SendGrid, Zoho) if you want to email certificates directly through the app. However, even without it, you can fully generate and download certificates as high-resolution PDFs, and configure email dispatch later when you are ready."
    },
    {
      question: "What formats of recipient data do you support?",
      answer: "You can enter recipient details manually inside our spreadsheet-like editor, or upload Excel/CSV sheets. We automatically detect and map your spreadsheet columns to your template's dynamic field brackets."
    },
    {
      question: "How do dynamic fields work on the canvas?",
      answer: "Any bracketed text in your template—like [name], [course], [issue_date], or [id]—acts as a placeholder. When you issue documents, CertifyNow automatically replaces these placeholders with the specific data of each recipient."
    },
    {
      question: "Are there pre-loaded web fonts available?",
      answer: "Yes! We support modern Google Fonts like Inter, Outfit, Satoshi, Gellix, and Rational. Our rendering engine preloads these fonts dynamically so there are no fallback-text rendering glitches in preview canvas or downloaded PDFs."
    },
    {
      question: "Can I issue items other than certificates (e.g. badges, ID cards)?",
      answer: "Absolutely! While CertifyNow is certificate-focused, our layout designer and database structure are completely format-agnostic. You can upload any PDF design layout—such as ID cards, membership cards, event badges, voucher tickets, or diplomas—and map dynamic fields to issue them in bulk."
    }
  ]

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-brand-100 selection:text-brand-900 overflow-x-hidden">
      {/* Sticky Header / Navbar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-200/80 px-6 py-4 flex items-center justify-between">
        <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center shadow-sm">
              <Award size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-zinc-950 font-display">CertifyNow</span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-semibold text-zinc-500 hover:text-zinc-950 transition-colors">Features</a>
            <a href="#demo" className="text-sm font-semibold text-zinc-500 hover:text-zinc-950 transition-colors">Interactive Demo</a>
            <a href="#workflow" className="text-sm font-semibold text-zinc-500 hover:text-zinc-950 transition-colors">How it Works</a>
            <a href="#faq" className="text-sm font-semibold text-zinc-500 hover:text-zinc-950 transition-colors">FAQs</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-semibold text-zinc-600 hover:text-zinc-950 px-4 py-2 rounded-full hover:bg-zinc-100 transition-colors cursor-pointer"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="bg-brand-600 text-white rounded-full px-5 py-2 text-sm font-semibold hover:bg-brand-700 transition-all shadow-sm shadow-brand-500/10 cursor-pointer"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-6 sm:px-12 max-w-7xl mx-auto text-center overflow-hidden">
        <div className="absolute inset-0 -z-10 flex items-center justify-center">
          <div className="w-[500px] h-[500px] bg-brand-100/50 rounded-full blur-3xl opacity-60"></div>
          <div className="w-[300px] h-[300px] bg-indigo-100/40 rounded-full blur-2xl opacity-40 ml-40"></div>
        </div>

        <div className="inline-flex items-center gap-1.5 bg-brand-50 text-brand-700 border border-brand-100 rounded-full px-3.5 py-1 text-xs font-semibold mb-6 shadow-sm">
          <Sparkles size={12} className="text-brand-500" />
          Introducing CertifyNow V2
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-zinc-950 font-display leading-[1.1] max-w-4xl mx-auto">
          Design, Issue, and Automate <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-600">Beautiful Credentials</span>
        </h1>

        <p className="text-base sm:text-lg text-zinc-600 max-w-2xl mx-auto mt-6 leading-relaxed font-medium">
          The cleanest, most minimal way to manage and deliver certificates, badges, ID cards, and other custom PDF documents. Upload recipient lists, build design blueprints, and automate high-resolution email delivery.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-10">
          <Link
            href="/signup"
            className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-full px-8 py-3.5 text-sm shadow-md shadow-brand-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer w-full sm:w-auto justify-center"
          >
            Create Your Account
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/login"
            className="bg-white border border-zinc-200 text-zinc-800 hover:bg-zinc-50 hover:text-zinc-900 font-semibold rounded-full px-8 py-3.5 text-sm shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer w-full sm:w-auto justify-center"
          >
            View My Dashboard
          </Link>
        </div>
      </section>

      {/* Demo Section (Interactive Mockup) */}
      <section id="demo" className="py-12 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 font-display">Experience the Interface</h2>
          <p className="text-sm sm:text-base text-zinc-500 mt-2 font-medium">Toggle the views below to preview the platform layout.</p>

          <div className="inline-flex bg-zinc-200/60 p-1.5 rounded-full mt-6 border border-zinc-300/40">
            <button
              onClick={() => setMockView('dashboard')}
              className={`flex items-center gap-2 px-5 py-2 text-xs sm:text-sm font-semibold rounded-full transition-all cursor-pointer ${mockView === 'dashboard'
                ? 'bg-white text-zinc-950 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-900'
                }`}
            >
              <LayoutDashboard size={14} />
              Platform Dashboard
            </button>
            <button
              onClick={() => setMockView('editor')}
              className={`flex items-center gap-2 px-5 py-2 text-xs sm:text-sm font-semibold rounded-full transition-all cursor-pointer ${mockView === 'editor'
                ? 'bg-white text-zinc-950 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-900'
                }`}
            >
              <PenTool size={14} />
              Certificate Editor
            </button>
          </div>
        </div>

        {/* Dashboard Mockup Screen */}
        <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xl overflow-hidden min-h-[460px] flex flex-col md:flex-row transition-all duration-300">

          {/* Mock Sidebar */}
          <div className="w-full md:w-56 bg-zinc-50 border-r border-zinc-200/80 p-4 flex flex-col gap-6">
            <div className="flex items-center gap-2 px-2">
              <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
                <Award size={14} className="text-white" />
              </div>
              <span className="text-sm font-bold text-zinc-900">CertifyNow</span>
            </div>

            <div className="space-y-1">
              <div className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg ${mockView === 'dashboard' ? 'bg-brand-50 border border-brand-100 text-brand-700' : 'text-zinc-600'}`}>
                <LayoutDashboard size={14} />
                Dashboard
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-zinc-600">
                <FileCheck size={14} />
                Issued Certificates
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-zinc-600">
                <Library size={14} />
                Event Templates
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-zinc-600">
                <PenTool size={14} />
                Design Templates
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-zinc-600">
                <Mail size={14} />
                Email Templates
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-zinc-600 ${mockView === 'editor' ? 'bg-brand-50 border border-brand-100 text-brand-700' : ''}`}>
                <Settings size={14} />
                Settings
              </div>
            </div>
          </div>

          {/* Mock Content Workspace */}
          <div className="flex-1 bg-zinc-100/50 flex flex-col">
            {mockView === 'dashboard' ? (
              /* DASHBOARD VIEW CONTENT */
              <div className="p-6 space-y-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between border-b border-zinc-200/50 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-zinc-950 leading-none">Dashboard</h3>
                    <p className="text-[11px] text-zinc-400 mt-1 font-medium">Manage and track your issued certificates.</p>
                  </div>
                  <div className="h-8 bg-brand-600 text-white rounded-full px-3.5 flex items-center justify-center text-xs font-semibold shadow-sm">
                    + Issue New
                  </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white border border-zinc-200/60 rounded-xl p-4 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Events</p>
                      <p className="text-xl font-bold text-zinc-950 mt-1">4</p>
                    </div>
                    <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                      <Library size={16} />
                    </div>
                  </div>
                  <div className="bg-white border border-zinc-200/60 rounded-xl p-4 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Issued</p>
                      <p className="text-xl font-bold text-zinc-950 mt-1">1,248</p>
                    </div>
                    <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                      <Award size={16} />
                    </div>
                  </div>
                  <div className="bg-white border border-zinc-200/60 rounded-xl p-4 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Recipients</p>
                      <p className="text-xl font-bold text-zinc-950 mt-1">982</p>
                    </div>
                    <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                      <Users size={16} />
                    </div>
                  </div>
                </div>

                {/* Recent Table list */}
                <div className="bg-white border border-zinc-200/80 rounded-xl p-4 shadow-sm flex-1 flex flex-col">
                  <h4 className="text-xs font-bold text-zinc-900 mb-3">Recent Issued Certificates</h4>
                  <div className="space-y-3 flex-1 flex flex-col justify-center">
                    <div className="flex items-center justify-between text-xs py-1 border-b border-zinc-100 pb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold">JC</div>
                        <div>
                          <p className="font-semibold text-zinc-950">Jane Cooper</p>
                          <p className="text-[10px] text-zinc-400">jane@example.com</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-zinc-500 font-semibold">Certified React Developer</span>
                      <span className="bg-green-100 text-green-700 font-bold text-[9px] px-2 py-0.5 rounded-full">ISSUED</span>
                    </div>
                    <div className="flex items-center justify-between text-xs py-1 border-b border-zinc-100 pb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold">AR</div>
                        <div>
                          <p className="font-semibold text-zinc-950">Alex Rivera</p>
                          <p className="text-[10px] text-zinc-400">alex@example.com</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-zinc-500 font-semibold">UI/UX Design Specialist</span>
                      <span className="bg-green-100 text-green-700 font-bold text-[9px] px-2 py-0.5 rounded-full">ISSUED</span>
                    </div>
                    <div className="flex items-center justify-between text-xs py-1">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold">SC</div>
                        <div>
                          <p className="font-semibold text-zinc-950">Sarah Chen</p>
                          <p className="text-[10px] text-zinc-400">sarah@example.com</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-zinc-500 font-semibold">Python Core Foundations</span>
                      <span className="bg-green-100 text-green-700 font-bold text-[9px] px-2 py-0.5 rounded-full">ISSUED</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* EDITOR VIEW CONTENT */
              <div className="flex-1 flex flex-col md:flex-row h-full">

                {/* Editor Sidebar */}
                <div className="w-full md:w-48 bg-white border-r border-zinc-200/60 p-4 space-y-4 text-xs">
                  <div>
                    <p className="font-bold text-zinc-400 text-[10px] uppercase tracking-wider mb-2">Typography</p>
                    <div className="border border-zinc-200 rounded-lg p-2 bg-zinc-50 font-semibold text-zinc-800">
                      Satoshi Sans
                    </div>
                  </div>
                  <div>
                    <p className="font-bold text-zinc-400 text-[10px] uppercase tracking-wider mb-2">Drag & Drop Fields</p>
                    <div className="space-y-1.5">
                      <div className="border border-dashed border-brand-300 text-brand-700 bg-brand-50/50 rounded-lg p-2 font-semibold text-center hover:scale-[1.02] cursor-move transition-transform">
                        [recipient_name]
                      </div>
                      <div className="border border-dashed border-zinc-300 text-zinc-600 rounded-lg p-2 font-semibold text-center hover:scale-[1.02] cursor-move transition-transform">
                        [recipient_course]
                      </div>
                      <div className="border border-dashed border-zinc-300 text-zinc-600 rounded-lg p-2 font-semibold text-center hover:scale-[1.02] cursor-move transition-transform">
                        [issue_date]
                      </div>
                    </div>
                  </div>
                </div>

                {/* Editor Canvas Area */}
                <div className="flex-1 p-6 flex flex-col justify-center items-center bg-zinc-200/50 relative overflow-hidden">

                  {/* Floating tooltip */}
                  <div className="absolute top-8 left-8 bg-brand-600 text-white rounded-lg px-2.5 py-1 text-[10px] font-bold shadow-md flex items-center gap-1.5 animate-bounce">
                    <Sparkles size={10} />
                    Drag to Position
                  </div>

                  {/* Certificate preview */}
                  <div className="bg-white border-4 border-indigo-900 rounded-xl p-6 w-full max-w-[420px] aspect-[4/3] shadow-lg flex flex-col items-center justify-between text-center relative border-double">
                    <div className="w-full flex items-center justify-between border-b border-zinc-100 pb-2">
                      <span className="text-[7px] text-zinc-400 font-bold uppercase tracking-wider">CERTIFICATE NO. CN-49381</span>
                      <span className="text-[7px] font-bold text-brand-600">CertifyNow</span>
                    </div>

                    <div className="space-y-1.5 my-auto">
                      <p className="text-[9px] font-bold tracking-widest text-zinc-400 uppercase">Certificate of Completion</p>
                      <p className="text-[7px] text-zinc-500 font-semibold italic">This is proudly presented to</p>
                      <h4 className="text-lg font-extrabold text-zinc-950 font-display border-b border-dashed border-brand-400 inline-block px-4 pb-0.5 leading-none">
                        Jane Cooper
                      </h4>
                      <p className="text-[7px] text-zinc-500 font-semibold max-w-[280px] leading-relaxed">
                        for successfully completing the course specifications of <span className="font-bold text-indigo-950">Certified React Developer</span> training requirements.
                      </p>
                    </div>

                    <div className="w-full flex items-end justify-between pt-2 border-t border-zinc-100 text-[6px] font-bold text-zinc-400">
                      <div>
                        <p className="text-zinc-950 leading-none">David Miller</p>
                        <p className="mt-0.5 border-t border-zinc-200 pt-0.5 uppercase tracking-wide">Issuing Authority</p>
                      </div>
                      {/* Ribbon svg seal */}
                      <div className="w-6 h-6 text-amber-500">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                          <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-zinc-950 leading-none">May 30, 2026</p>
                        <p className="mt-0.5 border-t border-zinc-200 pt-0.5 uppercase tracking-wide">Issue Date</p>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 px-6 max-w-7xl mx-auto border-t border-zinc-200/60">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold tracking-tight text-zinc-950 font-display">
            Designed for Modern Issuers
          </h2>
          <p className="text-sm sm:text-base text-zinc-500 mt-3 font-semibold">
            Every feature is engineered to make certificate design and batch-distribution effortless.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 flex flex-col justify-between">
            <div className="p-3 bg-brand-50 rounded-xl text-brand-600 w-11 h-11 flex items-center justify-center shadow-inner">
              <PenTool size={18} />
            </div>
            <div className="mt-6">
              <h3 className="text-lg font-bold text-zinc-950 mb-2">Drag-and-Drop Canvas</h3>
              <p className="text-sm text-zinc-600 leading-relaxed font-medium">
                Position dynamic fields directly on your custom PDF backgrounds. Adjust alignment, scaling, and typography styling instantly.
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 flex flex-col justify-between">
            <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600 w-11 h-11 flex items-center justify-center shadow-inner">
              <Users size={18} />
            </div>
            <div className="mt-6">
              <h3 className="text-lg font-bold text-zinc-950 mb-2">Bulk Spreadsheet Mapping</h3>
              <p className="text-sm text-zinc-600 leading-relaxed font-medium">
                Upload CSV or Excel spreadsheets containing recipient information. Our smart mapping automatically pairs columns with template placeholders.
              </p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 flex flex-col justify-between">
            <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600 w-11 h-11 flex items-center justify-center shadow-inner">
              <Mail size={18} />
            </div>
            <div className="mt-6">
              <h3 className="text-lg font-bold text-zinc-950 mb-2">Custom SMTP Delivery</h3>
              <p className="text-sm text-zinc-600 leading-relaxed font-medium">
                Deliver certificates directly from your own domain email address (e.g., info@school.com) by configuring your SMTP server details.
              </p>
            </div>
          </div>

          {/* Card 4 */}
          <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 flex flex-col justify-between">
            <div className="p-3 bg-amber-50 rounded-xl text-amber-600 w-11 h-11 flex items-center justify-center shadow-inner">
              <Zap size={18} />
            </div>
            <div className="mt-6">
              <h3 className="text-lg font-bold text-zinc-950 mb-2">Zero Fallback Glitches</h3>
              <p className="text-sm text-zinc-600 leading-relaxed font-medium">
                Our rendering engine blocks execution until fonts load completely. Your previews and downloaded PDFs match your exact typography selection.
              </p>
            </div>
          </div>

          {/* Card 5 */}
          <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 flex flex-col justify-between">
            <div className="p-3 bg-rose-50 rounded-xl text-rose-600 w-11 h-11 flex items-center justify-center shadow-inner">
              <Download size={18} />
            </div>
            <div className="mt-6">
              <h3 className="text-lg font-bold text-zinc-950 mb-2">High-Resolution PDF Engine</h3>
              <p className="text-sm text-zinc-600 leading-relaxed font-medium">
                Export certificate PDFs containing vectorized texts and layout matrices. Looks stunning on web viewing, print papers, or mobile attachments.
              </p>
            </div>
          </div>

          {/* Card 6 */}
          <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 flex flex-col justify-between">
            <div className="p-3 bg-teal-50 rounded-xl text-teal-600 w-11 h-11 flex items-center justify-center shadow-inner">
              <ShieldCheck size={18} />
            </div>
            <div className="mt-6">
              <h3 className="text-lg font-bold text-zinc-950 mb-2">Secure Credentialing</h3>
              <p className="text-sm text-zinc-600 leading-relaxed font-medium">
                Manage metadata, issue history logs, and credential delivery statuses under safe and isolated Supabase tenant policies.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="py-20 px-6 max-w-7xl mx-auto border-t border-zinc-200/60">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold tracking-tight text-zinc-950 font-display">
            How CertifyNow Works
          </h2>
          <p className="text-sm sm:text-base text-zinc-500 mt-3 font-semibold">
            Generate and dispatch batches of credentials in three streamlined steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">

          {/* Step 1 */}
          <div className="space-y-4">
            <div className="w-10 h-10 bg-brand-100 text-brand-700 font-extrabold flex items-center justify-center rounded-full text-base">
              1
            </div>
            <h3 className="text-xl font-bold text-zinc-950">Upload & Position</h3>
            <p className="text-sm text-zinc-600 leading-relaxed font-medium">
              Upload any PDF background. Create and drag-and-drop placeholder blocks like <code className="bg-zinc-200/60 px-1 py-0.5 rounded text-xs font-mono">[name]</code> or <code className="bg-zinc-200/60 px-1 py-0.5 rounded text-xs font-mono">[course]</code> to map text positions.
            </p>
          </div>

          {/* Step 2 */}
          <div className="space-y-4">
            <div className="w-10 h-10 bg-brand-100 text-brand-700 font-extrabold flex items-center justify-center rounded-full text-base">
              2
            </div>
            <h3 className="text-xl font-bold text-zinc-950">Import Recipient Data</h3>
            <p className="text-sm text-zinc-600 leading-relaxed font-medium">
              Add recipients manually into our built-in spreadsheet editor, or upload Excel/CSVs. The data automatically maps into your template fields.
            </p>
          </div>

          {/* Step 3 */}
          <div className="space-y-4">
            <div className="w-10 h-10 bg-brand-100 text-brand-700 font-extrabold flex items-center justify-center rounded-full text-base">
              3
            </div>
            <h3 className="text-xl font-bold text-zinc-950">Generate & Email</h3>
            <p className="text-sm text-zinc-600 leading-relaxed font-medium">
              Download all generated certificate PDFs as a single archive, or dispatch them directly as email attachments to your list of recipients.
            </p>
          </div>

        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 px-6 max-w-4xl mx-auto border-t border-zinc-200/60">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-extrabold tracking-tight text-zinc-950 font-display">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-zinc-500 mt-3 font-semibold">
            Got questions? We have answers.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-zinc-200/80 shadow-sm divide-y divide-zinc-100">
          {faqs.map((faq, i) => (
            <FAQItem key={i} question={faq.question} answer={faq.answer} />
          ))}
        </div>
      </section>

      {/* Call to Action (CTA) Section */}
      <section className="py-20 px-6 max-w-5xl mx-auto text-center">
        <div className="bg-zinc-950 text-white rounded-3xl p-10 sm:p-16 relative overflow-hidden shadow-xl">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-900/30 via-transparent to-transparent"></div>

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-display leading-tight">
              Start Issuing Documents in Minutes
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 font-semibold max-w-md mx-auto">
              Unlock a clean, automated issuing pipeline today. No setup fees, no complex onboarding.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/signup"
                className="bg-brand-600 text-white font-semibold rounded-full px-8 py-3.5 text-sm hover:bg-brand-700 transition-all shadow-md shadow-brand-500/10 cursor-pointer w-full sm:w-auto"
              >
                Sign Up for Free
              </Link>
              <Link
                href="/login"
                className="bg-transparent border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 font-semibold rounded-full px-8 py-3.5 text-sm transition-all cursor-pointer w-full sm:w-auto"
              >
                Sign In to Platform
              </Link>
            </div>
            <p className="text-[11px] text-zinc-500 font-medium">
              Free plan includes unlimited downloads and basic templates.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200/80 bg-white px-6 py-12 text-center text-xs text-zinc-500 font-medium">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-brand-600 rounded-lg flex items-center justify-center">
              <Award size={12} className="text-white" />
            </div>
            <span className="text-sm font-bold text-zinc-950 font-display">CertifyNow</span>
          </div>

          <div className="flex flex-col items-center gap-1.5 text-sm  justify-center sm:justify-start">
            <h2>© 2026 CertifyNow</h2>

            <div className='flex items-center  gap-2'>
              Developed & maintained by
              <a href="https://github.com/deepsahilz" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-zinc-855 hover:text-brand-600 font-semibold transition-colors underline decoration-zinc-300 hover:decoration-brand-500 underline-offset-2">
                <img src="/images/deepcodes4.png" alt="deepcodes logo" className="w-4.5 h-4.5  object-contain shrink-0" />
                <span>deepsahilz</span>
              </a>
            </div>
          </div>

          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-zinc-900 transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-zinc-900 transition-colors">Terms of Service</Link>
            <a href="mailto:support@certifynow.com" className="hover:text-zinc-900 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
