import { Link } from 'react-router-dom'
import { SignUp } from './components/SingUp'

const SignUpPage = () => {
  return (
    <section
      aria-labelledby="signup-title"
      className="mx-auto w-full max-w-md space-y-8 rounded-3xl border border-gray-100 bg-white p-8 shadow-xl shadow-gray-200/50 animate-in fade-in slide-in-from-bottom-4 duration-500"
    >
      <div className="space-y-2 text-center">
        <h1
          id="signup-title"
          className="text-3xl font-black tracking-tighter text-[#111]"
        >
          New Identity
        </h1>
        <p className="text-sm font-medium text-gray-600">
          Create keys and join the secure network
        </p>
      </div>

      <SignUp />

      <div className="pt-2">
        <p className="text-center text-sm font-medium text-gray-500">
          Already have a session?{' '}
          <Link
            to="/auth/login"
            className="font-bold text-[#2D6BA3] underline underline-offset-4 transition-colors hover:text-[#245782]"
          >
            Decrypt here
          </Link>
        </p>
      </div>

      <div className="flex items-center justify-center gap-2">
        <div className="h-[1px] w-8 bg-gray-300 opacity-20" />
        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">
          Secure
        </span>
        <div className="h-[1px] w-8 bg-gray-300 opacity-20" />
      </div>
    </section>
  )
}

export default SignUpPage
