import { Link } from 'react-router-dom'
import { FileQuestion } from 'lucide-react'

const NotFoundPage = () => {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f9fafb] p-6 selection:bg-[#348F96]/20">
      <div className="mx-auto w-full max-w-md space-y-8 rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-xl shadow-gray-200/50 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-center">
          <div className="rounded-2xl bg-gray-50 p-4">
            <FileQuestion className="h-12 w-12 text-gray-400" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tighter text-[#111]">
            404
          </h1>
          <h2 className="text-xl font-bold text-gray-900">Page not found</h2>
          <p className="text-sm font-medium text-gray-500">
            Sorry, we couldn't find the page you're looking for. It might have
            been removed or moved.
          </p>
        </div>

        <div className="pt-4">
          <Link
            to="/"
            className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-linear-[135deg] from-[#64B59D] via-[#348F96] to-[#2D6BA3] py-4 font-black uppercase tracking-widest text-white shadow-lg shadow-blue-200/20 transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6BA3] focus-visible:ring-offset-2"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  )
}

export default NotFoundPage
