import Sidebar from '@/components/Sidebar'

export default function AppLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-zinc-100">
      {/* Sidebar (fixed left) */}
      <Sidebar />

      {/* Main Content (pushed right) */}
      <div className="flex-1 ml-64 flex flex-col">
        {children}
      </div>
    </div>
  )
}
