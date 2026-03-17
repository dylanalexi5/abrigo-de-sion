import { ReactNode } from 'react'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-[#FAF7F2] min-h-screen flex items-center justify-center p-4">
      {children}
    </div>
  )
}
