import { Outlet } from 'react-router-dom'

const AuthLayout = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f9fafb] p-6 selection:bg-[#348F96]/20">
      <div className="relative w-full">
        <Outlet />
      </div>
    </main>
  )
}

export default AuthLayout
