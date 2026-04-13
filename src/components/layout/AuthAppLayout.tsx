'use client'

import { usePathname } from 'next/navigation'
import AppLayout from './AppLayout'

export default function AuthAppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  // Login page doesn't need AppLayout
  if (pathname === '/login') {
    return <>{children}</>
  }

  return <AppLayout>{children}</AppLayout>
}
