/**
 * useAuth Hook
 * Client-side authentication state management using Convex Auth
 */

'use client'

import { useAuthActions } from "@convex-dev/auth/react"
import { useQuery } from "convex/react"
import { useRouter } from 'next/navigation'
import { useCallback } from 'react'
import { api } from '../../convex/_generated/api'

export type Role = 'ADMIN' | 'TEACHER' | 'PARENT' | 'STUDENT'

export interface AuthUser {
    id: string
    email: string
    name: string | null
    role: Role
}

interface UseAuthReturn {
    user: AuthUser | null
    isLoading: boolean
    isAuthenticated: boolean
    error: string | null
    login: (email: string, password: string) => Promise<void>
    logout: () => Promise<void>
}

export function useAuth(): UseAuthReturn {
    const router = useRouter()
    const { signIn, signOut } = useAuthActions()

    // Get current user from Convex
    const currentUser = useQuery(api.users.getCurrentUser)
    const isLoading = currentUser === undefined

    // Login function
    const login = useCallback(async (email: string, password: string) => {
        try {
            await signIn("password", {
                email: email.toLowerCase(),
                password,
                flow: "signIn"
            })

            // Wait for user data to load
            router.refresh()

            // Redirect based on role after login
            // The redirect will be handled by the login page after checking the user
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Login failed')
        }
    }, [signIn, router])

    // Logout function
    const logout = useCallback(async () => {
        try {
            await signOut()
            router.push('/login')
            router.refresh()
        } catch {
            // Even if logout fails, redirect to login
            router.push('/login')
        }
    }, [signOut, router])

    return {
        user: currentUser ? { ...currentUser, name: currentUser.name ?? null } : null,
        isLoading,
        isAuthenticated: currentUser !== null,
        error: null,
        login,
        logout,
    }
}

// Role-based dashboard paths
export const roleDashboards: Record<Role, string> = {
    ADMIN: '/admin',
    TEACHER: '/teacher',
    PARENT: '/parent',
    STUDENT: '/student',
}

// Get the dashboard path for a user's role
export function getDashboardPath(role: Role): string {
    return roleDashboards[role]
}
