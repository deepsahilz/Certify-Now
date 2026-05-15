export default function SettingsPage() {
  return (
    <main className="p-10 w-full max-w-7xl mx-auto">
      <header className="mb-12">
        <h2 className="text-4xl font-bold text-zinc-900">Settings</h2>
        <p className="text-sm text-zinc-700 mt-2 font-medium">Manage your account and platform preferences.</p>
      </header>

      <div className="bg-white rounded-2xl p-8 shadow-sm border border-zinc-200">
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
              className="w-full border border-zinc-200 rounded-lg px-4 h-11 text-sm bg-zinc-50 text-zinc-600 font-medium"
            />
          </div>
          <button className="bg-zinc-900 text-white rounded-full px-6 py-2 text-sm font-medium hover:bg-zinc-800 transition-all shadow-sm">
            Save Changes
          </button>
        </div>
      </div>
    </main>
  )
}
