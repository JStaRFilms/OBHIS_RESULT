'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { roleDashboards } from '@/hooks/useAuth'

export default function Home() {
  const router = useRouter()
  const currentUser = useQuery(api.users.getCurrentUser)

  useEffect(() => {
    if (currentUser === undefined) return // Still loading

    if (currentUser) {
      // User is logged in - redirect to their dashboard
      const dashboard = roleDashboards[currentUser.role as keyof typeof roleDashboards] || '/login'
      router.push(dashboard)
    } else {
      // User is not logged in - redirect to login
      router.push('/login')
    }
  }, [currentUser, router])

  // Show loading state while checking auth
  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col items-center justify-center p-4">
      <div className="flex flex-col items-center gap-4">
        {/* Logo */}
        <div className="w-16 h-16 bg-primary-600 rounded-xl flex items-center justify-center text-white font-serif font-bold text-2xl shadow-sm animate-pulse">
          OB
        </div>

        {/* School Name */}
        <div className="text-center">
          <h1 className="text-2xl font-serif font-bold text-primary-900">Olive Blessed Crest</h1>
          <p className="text-sm font-semibold text-primary-600 uppercase tracking-widest mt-1">Academy</p>
        </div>

        {/* Loading indicator */}
        <div className="flex items-center gap-2 text-neutral-500">
          <svg className="animate-spin h-5 w-5 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-sm">Redirecting...</span>
        </div>
      </div>
    </div>
  )
}
