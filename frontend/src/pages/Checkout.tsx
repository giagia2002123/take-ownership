import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { createOrder } from '../api'
import { Money } from '../components/Money'

const SHIPPING_THRESHOLD = 500_000
const SHIPPING_FEE = 30_000

function validatePhone(v: string) {
  return /^0\d{9}$/.test(v)
}
function validateEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

export function Checkout() {
  const { items, clearCart } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const shipping = subtotal >= SHIPPING_THRESHOLD ? 0 : items.length > 0 ? SHIPPING_FEE : 0
  const total = subtotal + shipping

  if (items.length === 0) {
    navigate('/')
    return null
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.phone.trim()) e.phone = 'Phone is required'
    else if (!validatePhone(form.phone.trim())) e.phone = 'Phone must be 10 digits starting with 0'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!validateEmail(form.email.trim())) e.email = 'Invalid email'
    if (!form.address.trim()) e.address = 'Address is required'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setSubmitting(true)
    setServerError('')
    try {
      const result = await createOrder({
        customer_name: form.name.trim(),
        customer_phone: form.phone.trim(),
        customer_email: form.email.trim(),
        customer_address: form.address.trim(),
        items: items.map(i => ({ product_id: i.id, quantity: i.quantity })),
      })
      clearCart()
      navigate('/confirmation', { state: { code: result.code, total: result.total } })
    } catch (err: any) {
      setServerError(err.response?.data?.detail ?? 'An error occurred. Please try again.')
      setSubmitting(false)
    }
  }

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [field]: e.target.value }))
    setErrors(errs => { const n = { ...errs }; delete n[field]; return n })
  }

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '32px 16px' }}>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 24 }}>Checkout</h1>

      <div style={{ background: 'var(--color-panel)', borderRadius: 'var(--radius)', padding: '20px 24px', marginBottom: 20 }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12 }}>Order summary</h2>
        {items.map(i => (
          <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.9rem' }}>
            <span>{i.name} × {i.quantity}</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}><Money amount={i.price * i.quantity} /></span>
          </div>
        ))}
        <div style={{ borderTop: '1px solid #e8eff1', marginTop: 10, paddingTop: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: 4 }}>
            <span>Shipping</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{shipping === 0 ? 'Free' : <Money amount={shipping} />}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
            <span>Total</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}><Money amount={total} /></span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div style={{ background: 'var(--color-panel)', borderRadius: 'var(--radius)', padding: '20px 24px' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>Your details</h2>
          <Field label="Full name" value={form.name} onChange={set('name')} error={errors.name} />
          <Field label="Phone number" value={form.phone} onChange={set('phone')} error={errors.phone} placeholder="0901234567" />
          <Field label="Email" value={form.email} onChange={set('email')} error={errors.email} type="email" />
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Address</label>
            <textarea
              value={form.address}
              onChange={set('address')}
              style={{ ...inputStyle, minHeight: 80, resize: 'vertical', borderColor: errors.address ? '#EF476F' : '#cdd8db' }}
            />
            {errors.address && <div style={errorStyle}>{errors.address}</div>}
          </div>

          {serverError && (
            <div style={{ background: '#fff0f3', border: '1px solid #EF476F', borderRadius: 8, padding: '10px 14px', color: '#EF476F', marginBottom: 16, fontSize: '0.9rem' }}>
              {serverError}
            </div>
          )}

          <button type="submit" disabled={submitting} style={{
            width: '100%', background: 'var(--color-primary)', color: 'var(--color-midnight)',
            border: 'none', borderRadius: 8, padding: '12px', fontWeight: 700,
            fontSize: '1rem', cursor: submitting ? 'default' : 'pointer',
            opacity: submitting ? 0.7 : 1,
          }}>
            {submitting ? 'Placing order...' : 'Place order'}
          </button>
        </div>
      </form>
    </div>
  )
}

function Field({ label, value, onChange, error, type = 'text', placeholder }: {
  label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string; type?: string; placeholder?: string
}) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={labelStyle}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{ ...inputStyle, borderColor: error ? '#EF476F' : '#cdd8db' }}
      />
      {error && <div style={errorStyle}>{error}</div>}
    </div>
  )
}

const labelStyle: React.CSSProperties = { display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }
const inputStyle: React.CSSProperties = {
  display: 'block', width: '100%', padding: '10px 12px',
  border: '1px solid #cdd8db', borderRadius: 8,
  fontSize: '0.95rem', background: 'var(--color-bg)', color: 'var(--color-midnight)',
  outline: 'none',
}
const errorStyle: React.CSSProperties = { color: '#EF476F', fontSize: '0.8rem', marginTop: 4 }
