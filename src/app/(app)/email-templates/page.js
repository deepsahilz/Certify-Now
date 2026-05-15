export default function EmailTemplatesPage() {
  return (
    <main className="p-10 w-full max-w-7xl mx-auto">
      <header className="mb-12 flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-bold text-zinc-900">Email Templates</h2>
          <p className="text-sm text-zinc-700 mt-2 font-medium">Customize the emails sent to your recipients.</p>
        </div>
        <button className="bg-zinc-900 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-zinc-800 transition-all shadow-sm">
          New Email
        </button>
      </header>

      <div className="bg-white rounded-2xl p-20 text-center border border-zinc-200 shadow-sm">
        <h4 className="text-base font-semibold text-zinc-900 mb-2">No emails configured</h4>
        <p className="text-sm text-zinc-700 mb-8 font-medium">You are currently using the default system email template.</p>
      </div>
    </main>
  )
}
