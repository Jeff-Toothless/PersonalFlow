import { useMemo, useRef, useState } from 'react'

function cloneDraft<T>(value: T): T {
  return structuredClone(value)
}

export function meaningfulSnapshot(value: unknown): string {
  return JSON.stringify(value)
}

export function useFormDraft<T, TMeaningful>(initialValue: T, normalize: (value: T) => TMeaningful) {
  const originalDraftRef = useRef<T | null>(null)
  if (originalDraftRef.current === null) originalDraftRef.current = cloneDraft(initialValue)

  const originalSnapshotRef = useRef<string | null>(null)
  if (originalSnapshotRef.current === null) {
    originalSnapshotRef.current = meaningfulSnapshot(normalize(cloneDraft(originalDraftRef.current)))
  }

  const [draft, setDraft] = useState<T>(() => cloneDraft(originalDraftRef.current!))
  const currentSnapshot = useMemo(() => meaningfulSnapshot(normalize(draft)), [draft, normalize])
  const isDirty = currentSnapshot !== originalSnapshotRef.current

  return { draft, setDraft, isDirty }
}
