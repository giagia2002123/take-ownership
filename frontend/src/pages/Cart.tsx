import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { Money } from '../components/Money'

const SHIPPING_THRESHOLD = 500_000
const SHIPPING_FEE = 30_000

export function Cart() {
  const { items, updateQty, removeItem } = useCart()
  const navigate = useNavigate()

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const shipping = subtotal >= SHIPPING_THRESHOLD ? 0 : items.length > 0 ? SHIPPING_FEE : 0
  const total = subtotal + shipping

  if (items.length === 0) {
    return (
      <div style={{ maxWidth: 600, margin: '64px auto', padding: '0 16px', textAlign: 'center' }}>
        <p style={{ fontSize: '1.1rem', marginBottom: 16, color: '#5a7a85' }}>Your cart is empty.</p>
        <Link to="/" style={{ color: 'var(--color-info)', textDecoration: 'underline' }}>Browse products</Link>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '32px 16px' }}>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 24 }}>Cart</h1>

      <div style={{ background: 'var(--color-panel)', borderRadius: 'var(--radius)', overflow: 'hidden', marginBottom: 20 }}>
        {items.map((item, i) => (
          <div key={item.id} style={{
            display: 'flex', gap: 16, alignItems: 'center',
            padding: '16px 20px',
            borderTop: i > 0 ? '1px solid #e8eff1' : 'none',
          }}>
            <div style={{ width: 60, height: 60, borderRadius: 8, overflow: 'hidden', background: '#e8eff1', flexShrink: 0 }}>
              {item.image ? (
                <img src={`/images/${item.image.replace('images/', '')}`} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : null}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, marginBottom: 2 }}>{item.name}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', color: '#5a7a85' }}>
                <Money amount={item.price} />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #cdd8db', borderRadius: 8, overflow: 'hidden' }}>
              <button onClick={() => updateQty(item.id, item.quantity - 1)} style={qtyBtn}>−</button>
              <span style={{ padding: '6px 12px', fontFamily: 'var(--font-mono)', minWidth: 36, textAlign: 'center' }}>{item.quantity}</span>
              <button onClick={() => updateQty(item.id, Math.min(item.stock, item.quantity + 1))} style={qtyBtn}>+</button>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, minWidth: 100, textAlign: 'right' }}>
              <Money amount={item.price * item.quantity} />
            </div>
            <button onClick={() => removeItem(item.id)} style={{ background: 'none', border: 'none', color: '#EF476F', cursor: 'pointer', fontSize: '1.1rem', padding: 4 }}>✕</button>
          </div>
        ))}
      </div>

      <div style={{ background: 'var(--color-panel)', borderRadius: 'var(--radius)', padding: '20px 24px' }}>
        <div style={rowStyle}>
          <span>Subtotal</span>
          <span style={{ fontFamily: 'var(--font-mono)' }}><Money amount={subtotal} /></span>
        </div>
        <div style={rowStyle}>
          <span>Shipping</span>
          <span style={{ fontFamily: 'var(--font-mono)' }}>
            {shipping === 0 ? 'Free' : <Money amount={shipping} />}
          </span>
        </div>
        <div style={{ ...rowStyle, fontWeight: 700, fontSize: '1.1rem', borderTop: '1px solid #e8eff1', paddingTop: 12, marginTop: 8 }}>
          <span>Total</span>
          <span style={{ fontFamily: 'var(--font-mono)' }}><Money amount={total} /></span>
        </div>
        <button onClick={() => navigate('/checkout')} style={{
          marginTop: 20, width: '100%', background: 'var(--color-primary)',
          color: 'var(--color-midnight)', border: 'none', borderRadius: 8,
          padding: '12px', fontWeight: 700, fontSize: '1rem', cursor: 'pointer',
        }}>
          Checkout
        </button>
      </div>
    </div>
  )
}

const rowStyle: React.CSSProperties = {
  display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.95rem',
}

const qtyBtn: React.CSSProperties = {
  background: 'none', border: 'none', padding: '6px 10px', fontSize: '1rem', cursor: 'pointer',
}
