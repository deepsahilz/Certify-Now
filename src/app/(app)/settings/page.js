'use client'

import { useState, useEffect } from 'react'
import { Server, Lock, Mail, Loader2, Save, Info } from 'lucide-react'
import api from '@/lib/axios'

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

export default function SettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [emailConfig, setEmailConfig] = useState({
    host: '',
    port: 465,
    secure: true,
    username: '',
    password: '',
    fromName: '',
    fromEmail: ''
  })

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await api.get('/api/settings/email')
        if (res.data && Object.keys(res.data).length > 0) {
          setEmailConfig({
            host: res.data.host || '',
            port: res.data.port || 465,
            secure: res.data.secure ?? true,
            username: res.data.user || '',
            password: res.data.password || '',
            fromName: res.data.fromName || '',
            fromEmail: res.data.fromEmail || ''
          })
        }
      } catch (err) {
        console.error('Failed to load email settings', err)
      } finally {
        setLoading(false)
      }
    }
    fetchSettings()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      await api.put('/api/settings/email', emailConfig)
      setSuccess('Email settings saved successfully.')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save settings.')
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setEmailConfig(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  return (
    <main className="p-10 w-full max-w-4xl mx-auto space-y-8 pb-20">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-zinc-900">Settings</h2>
        <p className="text-sm text-zinc-600 mt-2">Manage your account and platform preferences.</p>
      </header>

      {/* Profile Settings */}
      <div className="bg-white rounded-xl p-8 shadow-sm border border-zinc-200">
        <h3 className="text-lg font-semibold text-zinc-900 mb-6">Profile Settings</h3>
        <div className="space-y-4 max-w-md">
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
              Organization Name
            </label>
            <input
              type="text"
              disabled
              value="My Organization"
              className="w-full border border-zinc-200 rounded-lg px-4 h-11 text-sm bg-zinc-50 text-zinc-500 font-medium cursor-not-allowed"
            />
          </div>
          <button disabled className="bg-zinc-800 text-white rounded-full px-6 py-2 text-sm font-medium opacity-50 cursor-not-allowed">
            Save Changes
          </button>
        </div>
      </div>

      {/* Email Server Settings */}
      <div className="bg-white rounded-xl shadow-sm border border-zinc-200 overflow-hidden">
        <div className="border-b border-zinc-100 bg-zinc-50/50 p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-100 rounded-lg">
              <Server className="text-brand-600" size={20} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-zinc-900">Email Server (SMTP)</h3>
              <p className="text-sm text-zinc-500 mt-0.5">Configure your custom SMTP server to send certificates from your own email domain.</p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 relative">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-brand-600" size={32} />
            </div>
          ) : (
            <div className="space-y-8">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <LabelWithTooltip label="SMTP Host" tooltip="The address of your provider's SMTP server (e.g., smtp.gmail.com, smtp.sendgrid.net)." />
                  <input
                    type="text"
                    name="host"
                    value={emailConfig.host}
                    onChange={handleChange}
                    placeholder="smtp.example.com"
                    className="w-full border border-zinc-300 rounded-lg px-4 h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors placeholder:text-zinc-400 font-normal"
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
                      className="w-full border border-zinc-300 rounded-lg px-4 h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors placeholder:text-zinc-400 font-normal"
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
                      className="w-full border border-zinc-300 rounded-lg pl-10 pr-4 h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors placeholder:text-zinc-400 font-normal"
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
                      className="w-full border border-zinc-300 rounded-lg pl-10 pr-4 h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors placeholder:text-zinc-400 font-normal"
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
                    className="w-full border border-zinc-300 rounded-lg px-4 h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors placeholder:text-zinc-400 font-normal"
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
                    className="w-full border border-zinc-300 rounded-lg px-4 h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors placeholder:text-zinc-400 font-normal"
                  />
                </div>
              </div>

              {/* Status messages and Save button */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-100">
                <div className="text-sm font-medium min-h-[20px]">
                  {error && <span className="text-red-600">{error}</span>}
                  {success && <span className="text-green-600">{success}</span>}
                </div>
                
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 bg-brand-600 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 disabled:opacity-50 w-full sm:w-auto justify-center"
                >
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  {saving ? 'Verifying & Saving...' : 'Verify & Save Configuration'}
                </button>
              </div>

            </div>
          )}
        </div>
      </div>
    </main>
  )
}
