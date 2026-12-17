import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadEmailInboxData, saveEmailInboxData } from '../services/emailStorage'
import type { EmailAnalysis, EmailInboxData } from '../types/email'

interface EmailContextValue extends EmailInboxData {
  importAnalysis: (analysis: EmailAnalysis) => void
  markActionsAccepted: (actionKeys: string[]) => void
}

const EmailContext = createContext<EmailContextValue | null>(null)

export function EmailProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<EmailInboxData>(loadEmailInboxData)

  useEffect(() => {
    saveEmailInboxData(data)
  }, [data])

  const importAnalysis = useCallback((analysis: EmailAnalysis) => {
    setData((current) => {
      const exists = current.analyses.some((item) => item.sourceId === analysis.sourceId)
      return {
        ...current,
        analyses: exists
          ? current.analyses.map((item) => item.sourceId === analysis.sourceId ? analysis : item)
          : [...current.analyses, analysis],
      }
    })
  }, [])

  const markActionsAccepted = useCallback((actionKeys: string[]) => {
    setData((current) => ({ ...current, acceptedActionKeys: [...new Set([...current.acceptedActionKeys, ...actionKeys])] }))
  }, [])

  const value = useMemo(() => ({ ...data, importAnalysis, markActionsAccepted }), [data, importAnalysis, markActionsAccepted])
  return <EmailContext.Provider value={value}>{children}</EmailContext.Provider>
}

export function useEmailInbox(): EmailContextValue {
  const context = useContext(EmailContext)
  if (!context) throw new Error('useEmailInbox must be used within EmailProvider')
  return context
}
