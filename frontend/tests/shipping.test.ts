import { describe, it, expect } from 'vitest'

const SHIPPING_THRESHOLD = 500_000
const SHIPPING_FEE = 30_000

function calcShipping(subtotal: number, hasItems: boolean): number {
  if (!hasItems) return 0
  return subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
}

describe('cart shipping', () => {
  it('free when subtotal >= 500000', () => {
    expect(calcShipping(500_000, true)).toBe(0)
    expect(calcShipping(600_000, true)).toBe(0)
  })

  it('30000 when subtotal < 500000', () => {
    expect(calcShipping(400_000, true)).toBe(30_000)
    expect(calcShipping(0, true)).toBe(30_000)
  })

  it('no shipping when cart is empty', () => {
    expect(calcShipping(0, false)).toBe(0)
  })
})
