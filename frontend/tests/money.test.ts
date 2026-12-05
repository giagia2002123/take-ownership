import { describe, it, expect } from 'vitest'
import { formatMoney } from '../src/components/Money'

describe('formatMoney', () => {
  it('formats 0', () => {
    expect(formatMoney(0)).toBe('0\u00a0₫')
  })

  it('formats 190000 as 190.000 ₫', () => {
    expect(formatMoney(190_000)).toBe('190.000\u00a0₫')
  })

  it('formats 1500000 as 1.500.000 ₫', () => {
    expect(formatMoney(1_500_000)).toBe('1.500.000\u00a0₫')
  })

  it('formats 30000 as 30.000 ₫', () => {
    expect(formatMoney(30_000)).toBe('30.000\u00a0₫')
  })

  it('always ends with ₫', () => {
    expect(formatMoney(14_900_000).endsWith('₫')).toBe(true)
  })
})
