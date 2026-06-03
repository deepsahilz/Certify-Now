export default function DashboardLoading() {
  return (
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-100/50">
      {/* Top Bar */}
      <div className="relative md:sticky md:top-0 z-20 bg-white border-b border-zinc-200 px-4 sm:px-6 py-3.5 flex items-center justify-between">
        <div className="space-y-1.5 w-full">
          <div className="h-5 bg-zinc-200 rounded-full w-28 animate-pulse" />
          <div className="h-3 bg-zinc-200 rounded-full w-64 animate-pulse hidden sm:block" />
        </div>
      </div>

      <main className="p-4 sm:p-8 w-full max-w-7xl mx-auto flex-1 space-y-6 sm:space-y-8 animate-pulse">
        {/* Stats Grid Placeholder */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-zinc-200 flex items-center justify-between gap-4">
              <div className="space-y-3 flex-1">
                <div className="h-3 bg-zinc-200 rounded-full w-20" />
                <div className="h-7 bg-zinc-200 rounded-full w-12" />
                <div className="h-2.5 bg-zinc-100 rounded-full w-24" />
              </div>
              <div className="w-12 h-12 bg-zinc-100 rounded-xl shrink-0" />
            </div>
          ))}
        </div>

        {/* Widgets Grid Placeholder */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Main activity list placeholder */}
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 lg:col-span-2 space-y-6">
            <div className="flex justify-between items-center border-b border-zinc-100 pb-3">
              <div className="space-y-2">
                <div className="h-4 bg-zinc-200 rounded-full w-48" />
                <div className="h-3 bg-zinc-200 rounded-full w-60" />
              </div>
              <div className="h-3 bg-zinc-200 rounded-full w-16" />
            </div>
            
            <div className="space-y-5">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex justify-between items-center gap-4 py-1.5 border-b border-zinc-50 last:border-0 pb-3">
                  <div className="space-y-2 flex-1 col-span-2">
                    <div className="h-3.5 bg-zinc-200 rounded-full w-1/3" />
                    <div className="h-2.5 bg-zinc-200 rounded-full w-1/4" />
                  </div>
                  <div className="h-3 bg-zinc-200 rounded-full w-20" />
                  <div className="h-5 bg-zinc-200 rounded-full w-12" />
                  <div className="h-3 bg-zinc-200 rounded-full w-10 text-right" />
                </div>
              ))}
            </div>
          </div>

          {/* Right sidebar widgets placeholders */}
          <div className="space-y-6">
            {/* Health widget placeholder */}
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 space-y-4">
              <div className="space-y-2">
                <div className="h-4 bg-zinc-200 rounded-full w-32" />
                <div className="h-3 bg-zinc-200 rounded-full w-44" />
              </div>
              <div className="bg-zinc-50 rounded-xl p-4 flex items-center justify-between border border-zinc-100 gap-4">
                <div className="space-y-2">
                  <div className="h-7 bg-zinc-200 rounded-full w-12" />
                  <div className="h-2.5 bg-zinc-200 rounded-full w-20" />
                </div>
                <div className="w-10 h-10 bg-zinc-200 rounded-lg shrink-0" />
              </div>
              <div className="space-y-3 pt-2">
                <div className="flex justify-between">
                  <div className="h-3 bg-zinc-200 rounded-full w-28" />
                  <div className="h-3 bg-zinc-200 rounded-full w-6" />
                </div>
                <div className="flex justify-between">
                  <div className="h-3 bg-zinc-200 rounded-full w-32" />
                  <div className="h-3 bg-zinc-200 rounded-full w-4" />
                </div>
              </div>
            </div>

            {/* Top Events widget placeholder */}
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 space-y-5">
              <div className="space-y-2">
                <div className="h-4 bg-zinc-200 rounded-full w-36" />
                <div className="h-3 bg-zinc-200 rounded-full w-48" />
              </div>
              <div className="space-y-4">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between">
                      <div className="h-3 bg-zinc-200 rounded-full w-32" />
                      <div className="h-3 bg-zinc-200 rounded-full w-20" />
                    </div>
                    <div className="w-full bg-zinc-100 h-1.5 rounded-full" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
