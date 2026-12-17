import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(cleanup)

Object.defineProperty(globalThis.crypto, 'randomUUID', {
  value: () => `test-${Math.random().toString(16).slice(2)}`,
  configurable: true,
})
