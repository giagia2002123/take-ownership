import { describe, it, expect } from 'vitest'
import { formatMoney } from '../src/components/Money'

describe('formatMoney', () => {
  it('formats zero', () => {
    expect(formatMoney(0)).toBe('0 ₫')
  })

  it('formats 190000', () => {
    expect(formatMoney(190000)).toContain('₫')
    expect(formatMoney(190000)).toContain('190')
  })

  it('formats large number', () => {
    expect(formatMoney(14900000)).toContain('₫')
  })
})
