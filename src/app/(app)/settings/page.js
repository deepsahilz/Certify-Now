'use client'

import { useState, useEffect } from 'react'
import { Loader2, Save } from 'lucide-react'
import api from '@/lib/axios'
import SmtpSettingsForm from '@/components/settings/SmtpSettingsForm'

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
        <div className="px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-zinc-950 tracking-tight">Settings</h1>
            <p className="text-xs text-zinc-500 font-medium mt-0.5 hidden sm:block">
              Manage your account and platform preferences.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {activeTab === 'profile' ? (
              <button
                onClick={handleSaveProfile}
                disabled={saving || loading || !profile.name.trim()}
                className="flex items-center gap-1.5 sm:gap-2 bg-brand-600 text-white rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold hover:bg-brand-700 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed justify-center cursor-pointer shrink-0"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                <span className="hidden sm:inline">{saving ? 'Saving...' : 'Save Profile'}</span>
                <span className="sm:hidden">{saving ? 'Saving...' : 'Save'}</span>
              </button>
            ) : (
              <button
                onClick={handleSave}
                disabled={saving || loading}
                className="flex items-center gap-1.5 sm:gap-2 bg-brand-600 text-white rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold hover:bg-brand-700 transition-all shadow-sm disabled:opacity-50 justify-center cursor-pointer shrink-0"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                <span className="hidden sm:inline">{saving ? 'Verifying...' : 'Verify & Save'}</span>
                <span className="sm:hidden">{saving ? 'Verifying...' : 'Save'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Sub-navigation */}
        <div className="px-4 sm:px-6 flex gap-4 sm:gap-6 text-xs sm:text-sm border-t border-zinc-100 overflow-x-auto whitespace-nowrap scrollbar-none">
          <button
            onClick={() => {
              setActiveTab('profile')
              setError('')
              setSuccess('')
            }}
            className={`pb-3 pt-3 font-semibold border-b-2 transition-all cursor-pointer relative shrink-0 ${activeTab === 'profile'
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
            className={`pb-3 pt-3 font-semibold border-b-2 transition-all cursor-pointer relative shrink-0 ${activeTab === 'email'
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

      <main className="p-4 sm:p-8 w-full max-w-4xl mx-auto space-y-4 sm:space-y-6 pb-20 flex-1">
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
          <div className="bg-white rounded-xl p-4 sm:p-8 shadow-sm border border-zinc-200 animate-pulse space-y-8">
            <div className="flex items-center gap-6 pb-4">
              {/* Avatar circle */}
              <div className="w-16 h-16 rounded-full bg-zinc-200 flex-shrink-0" />
              {/* Avatar description */}
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-zinc-200 rounded-full w-24" />
                <div className="h-3 bg-zinc-200 rounded-full w-3/4" />
              </div>
            </div>

            <div className="space-y-6 max-w-xl">
              {/* Input 1 */}
              <div className="space-y-2">
                <div className="h-4 bg-zinc-200 rounded-full w-40" />
                <div className="h-11 bg-zinc-100 rounded-lg w-full" />
              </div>
              {/* Input 2 */}
              <div className="space-y-2">
                <div className="h-4 bg-zinc-200 rounded-full w-28" />
                <div className="h-11 bg-zinc-100 rounded-lg w-full" />
                <div className="h-3 bg-zinc-200 rounded-full w-2/3" />
              </div>
            </div>
          </div>
        ) : activeTab === 'profile' ? (
          /* Profile Settings */
          <div className="bg-white rounded-xl p-4 sm:p-8 shadow-sm border border-zinc-200 animate-in fade-in duration-200">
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
          <SmtpSettingsForm emailConfig={emailConfig} handleChange={handleChange} />
        )}
      </main>
    </div>
  )
}
