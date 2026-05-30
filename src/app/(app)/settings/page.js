'use client'

import { useState, useEffect } from 'react'
import { Server, Lock, Mail, Loader2, Save, Info, User } from 'lucide-react'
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
  const [activeTab, setActiveTab] = useState('profile') // 'profile' | 'email'
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [profile, setProfile] = useState({
    name: '',
    email: ''
  })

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
        const [emailRes, profileRes] = await Promise.all([
          api.get('/api/settings/email').catch(err => {
            console.error('Failed to load email settings', err)
            return { data: {} }
          }),
          api.get('/api/settings/profile').catch(err => {
            console.error('Failed to load profile', err)
            return { data: {} }
          })
        ])

        if (emailRes.data && Object.keys(emailRes.data).length > 0) {
          setEmailConfig({
            host: emailRes.data.host || '',
            port: emailRes.data.port || 465,
            secure: emailRes.data.secure ?? true,
            username: emailRes.data.user || '',
            password: emailRes.data.password || '',
            fromName: emailRes.data.fromName || '',
            fromEmail: emailRes.data.fromEmail || ''
          })
        }

        if (profileRes.data) {
          setProfile({
            name: profileRes.data.name || '',
            email: profileRes.data.email || ''
          })
        }
      } catch (err) {
        console.error('Failed to load settings', err)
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

  const handleSaveProfile = async () => {
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const res = await api.put('/api/settings/profile', { name: profile.name })
      setProfile(prev => ({ ...prev, name: res.data.name }))
      setSuccess('Profile settings saved successfully.')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save profile settings.')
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
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-100">
      {/* Top Bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-zinc-200">
        <div className="px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-zinc-950 tracking-tight">Settings</h1>
            <p className="text-xs text-zinc-500 font-medium mt-0.5">
              Manage your account and platform preferences.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {activeTab === 'profile' ? (
              <button
                onClick={handleSaveProfile}
                disabled={saving || loading || !profile.name.trim()}
                className="flex items-center gap-2 bg-brand-600 text-white rounded-full px-5 py-2 text-sm font-semibold hover:bg-brand-700 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed justify-center cursor-pointer"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            ) : (
              <button
                onClick={handleSave}
                disabled={saving || loading}
                className="flex items-center gap-2 bg-brand-600 text-white rounded-full px-5 py-2 text-sm font-semibold hover:bg-brand-700 transition-all shadow-sm disabled:opacity-50 justify-center cursor-pointer"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                {saving ? 'Verifying...' : 'Verify & Save'}
              </button>
            )}
          </div>
        </div>

        {/* Tab Sub-navigation */}
        <div className="px-6 flex gap-6 text-sm border-t border-zinc-100">
          <button
            onClick={() => {
              setActiveTab('profile')
              setError('')
              setSuccess('')
            }}
            className={`pb-3 pt-3 font-semibold border-b-2 transition-all cursor-pointer relative ${activeTab === 'profile'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
          >

            Profile Settings
            {activeTab === 'profile' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-600 rounded-full" />
            )}
          </button>
          <button
            onClick={() => {
              setActiveTab('email')
              setError('')
              setSuccess('')
            }}
            className={`pb-3 pt-3 font-semibold border-b-2 transition-all cursor-pointer relative ${activeTab === 'email'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
          >
            Email Server (SMTP)
            {activeTab === 'email' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-600 rounded-full" />
            )}
          </button>
        </div>
      </div>

      <main className="p-8 w-full max-w-4xl mx-auto space-y-6 pb-20 flex-1">
        {/* Status messages */}
        {(error || success) && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-200">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium flex items-start gap-2 animate-pulse-once">
                <span className="flex-shrink-0 mt-0.5">⚠️</span>
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm font-medium flex items-start gap-2">
                <span className="flex-shrink-0 mt-0.5">✅</span>
                <span>{success}</span>
              </div>
            )}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl shadow-sm border border-zinc-200 p-8 flex justify-center py-20">
            <Loader2 className="animate-spin text-brand-600" size={32} />
          </div>
        ) : activeTab === 'profile' ? (
          /* Profile Settings */
          <div className="bg-white rounded-xl p-8 shadow-sm border border-zinc-200 animate-in fade-in duration-200">
            {/* <div className="flex items-center gap-3 mb-6 pb-4 border-b border-zinc-100">
              <div className="p-2 bg-brand-100 rounded-lg">
                <User className="text-brand-600" size={20} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-zinc-900">Profile Settings</h3>
                <p className="text-sm text-zinc-500 mt-0.5">Manage your personal or organization profile details.</p>
              </div>
            </div> */}

            <div className="space-y-6 max-w-xl">
              <div className="flex items-center gap-6 pb-4">
                <div className="w-16 h-16 rounded-full bg-brand-600 text-white flex items-center justify-center text-xl font-bold uppercase shadow-sm flex-shrink-0">
                  {profile.name ? profile.name.slice(0, 2) : 'CN'}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-zinc-900">Profile Avatar</h4>
                  <p className="text-xs text-zinc-500 mt-0.5">Avatar is generated automatically from your organization name initials.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-zinc-700 mb-1.5">
                    Organization / Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter organization or name"
                    className="w-full border border-zinc-300 rounded-lg px-4 h-11 text-sm font-medium text-zinc-950 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors placeholder:text-zinc-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-zinc-700 mb-1.5">
                    Account Email
                  </label>
                  <input
                    type="email"
                    disabled
                    value={profile.email}
                    className="w-full border border-zinc-200 rounded-lg px-4 h-11 text-sm bg-zinc-50 text-zinc-500 font-medium cursor-not-allowed border-dashed"
                    title="Account email address cannot be changed."
                  />
                  <p className="text-xs text-zinc-400 mt-1.5 font-medium">
                    Email address is managed by your identity provider and cannot be changed here.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Email Server Settings */
          <div className="bg-white rounded-xl shadow-sm border border-zinc-200 overflow-hidden animate-in fade-in duration-200">
            {/* <div className="border-b border-zinc-100 bg-zinc-50/50 p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-brand-100 rounded-lg">
                  <Server className="text-brand-600" size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-zinc-900">Email Server (SMTP)</h3>
                  <p className="text-sm text-zinc-500 mt-0.5">Configure your custom SMTP server to send certificates from your own email domain.</p>
                </div>
              </div>
            </div> */}

            <div className="p-6 sm:p-8">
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
          </div>
        )}
      </main>
    </div>
  )
}
