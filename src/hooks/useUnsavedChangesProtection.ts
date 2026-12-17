import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export function useUnsavedChangesProtection(isDirty: boolean, onClose: () => void) {
  const navigate = useNavigate()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingPath, setPendingPath] = useState<string | null>(null)

  const requestClose = useCallback(() => {
    if (isDirty) {
      setPendingPath(null)
      setConfirmOpen(true)
    } else {
      onClose()
    }
  }, [isDirty, onClose])

  const keepEditing = useCallback(() => {
    setPendingPath(null)
    setConfirmOpen(false)
  }, [])

  const discardChanges = useCallback(() => {
    const destination = pendingPath
    setPendingPath(null)
    setConfirmOpen(false)
    onClose()
    if (destination) navigate(destination)
  }, [navigate, onClose, pendingPath])

  useEffect(() => {
    if (!isDirty) return
    const protectUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', protectUnload)
    return () => window.removeEventListener('beforeunload', protectUnload)
  }, [isDirty])

  useEffect(() => {
    if (!isDirty) return
    const protectInternalNavigation = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const element = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null
      if (!element || element.target || element.hasAttribute('download')) return
      const destination = new URL(element.href, window.location.href)
      if (destination.origin !== window.location.origin) return
      const nextPath = `${destination.pathname}${destination.search}${destination.hash}`
      const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`
      if (nextPath === currentPath) return
      event.preventDefault()
      event.stopPropagation()
      setPendingPath(nextPath)
      setConfirmOpen(true)
    }
    document.addEventListener('click', protectInternalNavigation, true)
    return () => document.removeEventListener('click', protectInternalNavigation, true)
  }, [isDirty])

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      if (confirmOpen) keepEditing()
      else requestClose()
    }
    document.addEventListener('keydown', handleEscape, true)
    return () => document.removeEventListener('keydown', handleEscape, true)
  }, [confirmOpen, keepEditing, requestClose])

  return { confirmOpen, requestClose, keepEditing, discardChanges }
}
