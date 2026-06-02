import { Loader2 } from 'lucide-react'

export default function Loading() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] gap-3">
      <Loader2 size={36} className="animate-spin text-brand-600" />
      <p className="text-sm text-zinc-500 font-medium tracking-tight">Loading...</p>
    </div>
  )
}
