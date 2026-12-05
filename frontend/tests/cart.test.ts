import { describe, it, expect } from 'vitest'

// --- Types mirroring CartContext ---
interface CartItem { id: string; price: number; stock: number; quantity: number }

// --- Pure cart logic helpers (same as CartContext, extracted for testing) ---
function totalCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.quantity, 0)
}

function subtotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.price * i.quantity, 0)
}

const THRESHOLD = 500_000
const FEE = 30_000

function shipping(items: CartItem[]): number {
  if (items.length === 0) return 0
  return subtotal(items) >= THRESHOLD ? 0 : FEE
}

function total(items: CartItem[]): number {
  return subtotal(items) + shipping(items)
}

// --- Fixtures ---
const laptop: CartItem = { id: 'a', price: 10_000_000, stock: 5, quantity: 1 }
const charger: CartItem = { id: 'b', price: 190_000, stock: 10, quantity: 2 }

describe('cart count', () => {
  it('is zero for empty cart', () => {
    expect(totalCount([])).toBe(0)
  })

  it('sums all quantities', () => {
    expect(totalCount([laptop, charger])).toBe(3)
  })

  it('counts units, not lines', () => {
    const items: CartItem[] = [
      { id: 'x', price: 100, stock: 5, quantity: 4 },
      { id: 'y', price: 200, stock: 5, quantity: 3 },
    ]
    expect(totalCount(items)).toBe(7)
  })
})

describe('cart subtotal', () => {
  it('is zero for empty cart', () => {
    expect(subtotal([])).toBe(0)
  })

  it('price × quantity per line, summed', () => {
    // 10_000_000 × 1  +  190_000 × 2  =  10_380_000
    expect(subtotal([laptop, charger])).toBe(10_380_000)
  })
})

describe('cart shipping', () => {
  it('is 0 for empty cart', () => {
    expect(shipping([])).toBe(0)
  })

  it('is 30 000 when subtotal < 500 000', () => {
    const items: CartItem[] = [{ id: 'x', price: 100_000, stock: 10, quantity: 1 }]
    expect(shipping(items)).toBe(30_000)
  })

  it('is free at exactly 500 000', () => {
    const items: CartItem[] = [{ id: 'x', price: 500_000, stock: 5, quantity: 1 }]
    expect(shipping(items)).toBe(0)
  })

  it('is free above 500 000', () => {
    expect(shipping([laptop])).toBe(0)
  })
})

describe('cart total', () => {
  it('total = subtotal + shipping', () => {
    const items: CartItem[] = [{ id: 'x', price: 200_000, stock: 5, quantity: 1 }]
    expect(total(items)).toBe(200_000 + 30_000)
  })

  it('total = subtotal when shipping is free', () => {
    expect(total([laptop])).toBe(10_000_000)
  })
})
