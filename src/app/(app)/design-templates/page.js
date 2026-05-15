export default function DesignTemplatesPage() {
  return (
    <main className="p-10 w-full max-w-7xl mx-auto">
      <header className="mb-12 flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-bold text-zinc-900">Design Templates</h2>
          <p className="text-sm text-zinc-700 mt-2 font-medium">Manage your certificate designs and visual layouts.</p>
        </div>
        <button className="bg-brand-600 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20">
          New Design
        </button>
      </header>

      <div className="bg-white rounded-2xl p-20 text-center border border-zinc-200 shadow-sm">
        <h4 className="text-base font-semibold text-zinc-900 mb-2">No designs found</h4>
        <p className="text-sm text-zinc-700 mb-8 font-medium">You haven't created any visual templates yet.</p>
      </div>
    </main>
  )
}
