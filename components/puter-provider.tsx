"use client"

import { createContext, useContext, ReactNode } from 'react'
import { usePuter } from '@/hooks/use-puter'

interface PuterContextType {
  puter: any
  authStatus: any
  isLoading: boolean
  error: string | null
  signIn: () => Promise<any>
  signOut: () => Promise<void>
  checkAuthStatus: () => Promise<any>
  useAI: (prompt: string, options?: any) => Promise<string>
  analyzeFile: (file: File, prompt: string) => Promise<string>
  isAuthenticated: boolean
  user: any
}

const PuterContext = createContext<PuterContextType | undefined>(undefined)

interface PuterProviderProps {
  children: ReactNode
}

export function PuterProvider({ children }: PuterProviderProps) {
  const puterData = usePuter()

  return (
    <PuterContext.Provider value={puterData}>
      {children}
    </PuterContext.Provider>
  )
}

export function usePuterContext() {
  const context = useContext(PuterContext)
  if (context === undefined) {
    throw new Error('usePuterContext must be used within a PuterProvider')
  }
  return context
}
