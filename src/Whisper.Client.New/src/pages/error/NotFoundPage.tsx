import { Link } from 'react-router-dom'
import { FileQuestion } from 'lucide-react'
import { buttonVariants } from '../../shared/components/button-variants'
import { cn } from '../../shared/utils/utils'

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
            className={cn(
              buttonVariants({ variant: 'default' }),
              'w-full bg-[#348F96] hover:bg-[#2a757a] text-white font-bold py-6 rounded-2xl transition-all shadow-lg shadow-[#348F96]/20',
            )}
          >
            Back to home
          </Link>
        </div>

        <div className="flex items-center justify-center gap-2 pt-2">
          <div className="h-[1px] w-8 bg-gray-300 opacity-20" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">
            Whisper Protocol
          </span>
          <div className="h-[1px] w-8 bg-gray-300 opacity-20" />
        </div>
      </div>
    </main>
  )
}

export default NotFoundPage
