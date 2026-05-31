'use client'

import { useState } from 'react'
import { Server, Lock, Mail, Info } from 'lucide-react'
import Modal from '@/components/Modal'

function LabelWithTooltip({ label, tooltip }) {
  return (
    <div className="flex items-center gap-1.5 mb-1.5">
      <label className="block text-sm font-semibold text-zinc-700">{label}</label>
      <div className="relative flex items-center group cursor-help">
        <Info size={14} className="text-zinc-400 hover:text-zinc-600 transition-colors" />
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-zinc-900 text-white text-xs p-2.5 rounded-lg shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-10 text-center leading-relaxed font-medium">
          {tooltip}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] border-4 border-transparent border-t-zinc-900"></div>
        </div>
      </div>
    </div>
  )
}

export default function SmtpSettingsForm({ emailConfig, handleChange }) {
  const [showHelpModal, setShowHelpModal] = useState(false)

  return (
    <div className="bg-white rounded-xl shadow-sm border border-zinc-200 overflow-hidden animate-in fade-in duration-200">
      <div className="border-b border-zinc-100 bg-zinc-50/50 px-4 sm:px-6 py-2.5 flex items-center justify-end">
        {/* <div className="flex items-center gap-3">
          <div className="p-2 bg-brand-100 rounded-lg shrink-0">
            <Server className="text-brand-600" size={18} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-950 font-display">Email Server (SMTP)</h3>
            <p className="text-xs text-zinc-500 mt-0.5">Configure your custom SMTP settings to send emails from your own domain.</p>
          </div>
        </div> */}
        <button
          type="button"
          onClick={() => setShowHelpModal(true)}
          className="flex items-center gap-1.5 text-xs text-brand-600 hover:text-brand-700 font-semibold border border-brand-200 hover:border-brand-300 bg-brand-50/30 px-3.5 py-1.5 rounded-full transition-colors cursor-pointer shrink-0"
        >
          <Info size={14} />
          SMTP Help
        </button>
      </div>

      <div className="p-4 sm:p-8">
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <LabelWithTooltip label="SMTP Host" tooltip="The address of your provider's SMTP server (e.g., smtp.gmail.com, smtp.sendgrid.net)." />
              <input
                type="text"
                name="host"
                value={emailConfig.host}
                onChange={handleChange}
                placeholder="smtp.example.com"
                className="w-full border border-zinc-300 rounded-lg px-4 h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors placeholder:text-zinc-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <LabelWithTooltip label="Port" tooltip="Typically 465 (SSL) or 587 (TLS)." />
                <input
                  type="number"
                  name="port"
                  value={emailConfig.port}
                  onChange={handleChange}
                  placeholder="465 or 587"
                  className="w-full border border-zinc-300 rounded-lg px-4 h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors placeholder:text-zinc-400"
                />
              </div>
              <div>
                <LabelWithTooltip label="Security" tooltip="Enable secure connection. Required by most modern providers." />
                <div className="flex items-center h-11">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      name="secure"
                      checked={emailConfig.secure}
                      onChange={handleChange}
                      className="rounded border-zinc-300 text-brand-600 focus:ring-brand-600 cursor-pointer"
                    />
                    <span className="text-sm text-zinc-700 group-hover:text-zinc-900 transition-colors">Use SSL/TLS</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full h-px bg-zinc-100" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <LabelWithTooltip label="SMTP Username" tooltip="Your email address, or API username (like 'apikey' for SendGrid)." />
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                <input
                  type="text"
                  name="username"
                  value={emailConfig.username}
                  onChange={handleChange}
                  placeholder="you@company.com or apikey"
                  className="w-full border border-zinc-300 rounded-lg pl-10 pr-4 h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors placeholder:text-zinc-400"
                />
              </div>
            </div>
            <div>
              <LabelWithTooltip label="SMTP Password" tooltip="Your email password, or a dedicated App Password / API Key." />
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                <input
                  type="password"
                  name="password"
                  value={emailConfig.password}
                  onChange={handleChange}
                  placeholder="••••••••••••••••"
                  className="w-full border border-zinc-300 rounded-lg pl-10 pr-4 h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors placeholder:text-zinc-400"
                />
              </div>
            </div>
          </div>

          <div className="w-full h-px bg-zinc-100" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <LabelWithTooltip label="Default 'From' Name" tooltip="The display name recipients will see in their inbox." />
              <input
                type="text"
                name="fromName"
                value={emailConfig.fromName}
                onChange={handleChange}
                placeholder="CertifyNow Issuing"
                className="w-full border border-zinc-300 rounded-lg px-4 h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors placeholder:text-zinc-400"
              />
            </div>
            <div>
              <LabelWithTooltip label="Default 'From' Email" tooltip="The sender address. Must be authorized by your SMTP provider." />
              <input
                type="email"
                name="fromEmail"
                value={emailConfig.fromEmail}
                onChange={handleChange}
                placeholder="certificates@company.com"
                className="w-full border border-zinc-300 rounded-lg px-4 h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors placeholder:text-zinc-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SMTP Help Modal */}
      <Modal
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
        title="Common SMTP Configurations"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-6 text-sm text-zinc-600">
          <p className="leading-relaxed font-medium">
            Here are the standard settings for popular email providers. Please ensure your provider allows external SMTP connections.
          </p>

          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            {/* Gmail */}
            <div className="border border-zinc-200 rounded-xl p-4 bg-zinc-50/50 space-y-2">
              <h4 className="font-bold text-zinc-900 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                Gmail / Google Workspace
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-semibold text-zinc-600">
                <div><span className="text-zinc-400">SMTP Host:</span> smtp.gmail.com</div>
                <div><span className="text-zinc-400">SMTP Port:</span> 465 (SSL) or 587 (TLS)</div>
                <div className="col-span-1 sm:col-span-2">
                  <span className="text-zinc-400">Password:</span> Requires a 16-character <strong className="text-brand-700">App Password</strong>. You cannot use your normal account password if 2-Step Verification is active.
                </div>
              </div>
            </div>

            {/* Outlook */}
            <div className="border border-zinc-200 rounded-xl p-4 bg-zinc-50/50 space-y-2">
              <h4 className="font-bold text-zinc-900 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                Outlook / Office 365
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-semibold text-zinc-600">
                <div><span className="text-zinc-400">SMTP Host:</span> smtp.office365.com</div>
                <div><span className="text-zinc-400">SMTP Port:</span> 587 (STARTTLS / SSL unchecked)</div>
                <div className="col-span-1 sm:col-span-2">
                  <span className="text-zinc-400">Password:</span> Requires a Microsoft <strong className="text-brand-700">App Password</strong> if Multi-Factor Authentication (MFA) is active.
                </div>
              </div>
            </div>

            {/* SendGrid */}
            <div className="border border-zinc-200 rounded-xl p-4 bg-zinc-50/50 space-y-2">
              <h4 className="font-bold text-zinc-900 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                SendGrid
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-semibold text-zinc-600">
                <div><span className="text-zinc-400">SMTP Host:</span> smtp.sendgrid.net</div>
                <div><span className="text-zinc-400">SMTP Port:</span> 465 (SSL) or 587 (TLS)</div>
                <div><span className="text-zinc-400">Username:</span> apikey</div>
                <div><span className="text-zinc-400">Password:</span> Your SendGrid API Key (starts with SG.)</div>
              </div>
            </div>

            {/* Zoho */}
            <div className="border border-zinc-200 rounded-xl p-4 bg-zinc-50/50 space-y-2">
              <h4 className="font-bold text-zinc-900 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
                Zoho Mail
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-semibold text-zinc-600">
                <div><span className="text-zinc-400">SMTP Host:</span> smtp.zoho.com</div>
                <div><span className="text-zinc-400">SMTP Port:</span> 465 (SSL) or 587 (TLS)</div>
                <div className="col-span-1 sm:col-span-2">
                  <span className="text-zinc-400">Password:</span> Requires a Zoho <strong className="text-brand-700">App-Specific Password</strong>.
                </div>
              </div>
            </div>

            {/* Mailgun */}
            <div className="border border-zinc-200 rounded-xl p-4 bg-zinc-50/50 space-y-2">
              <h4 className="font-bold text-zinc-900 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                Mailgun
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-semibold text-zinc-600">
                <div><span className="text-zinc-400">SMTP Host:</span> smtp.mailgun.org (US) or smtp.eu.mailgun.org (EU)</div>
                <div><span className="text-zinc-400">SMTP Port:</span> 465 (SSL) or 587 (TLS)</div>
                <div><span className="text-zinc-400">Username:</span> Your Mailgun SMTP credentials username</div>
                <div><span className="text-zinc-400">Password:</span> Your SMTP password key</div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-zinc-150">
            <button
              onClick={() => setShowHelpModal(false)}
              className="bg-zinc-950 hover:bg-zinc-800 text-white rounded-full px-5 py-2 text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              Close Help
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
