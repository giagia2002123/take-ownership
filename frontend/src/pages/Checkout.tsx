import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { createOrder } from '../api'
import { Money } from '../components/Money'

const THRESHOLD = 500_000
const FEE = 30_000

function validPhone(v: string) { return /^0\d{9}$/.test(v) }
function validEmail(v: string) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) }

export function Checkout() {
  const { items, clearCart } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const shipping = items.length > 0 ? (subtotal >= THRESHOLD ? 0 : FEE) : 0
  const total = subtotal + shipping

  if (items.length === 0) { navigate('/'); return null }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim())    e.name    = 'Name is required'
    if (!form.phone.trim())   e.phone   = 'Phone is required'
    else if (!validPhone(form.phone.trim()))  e.phone  = 'Must be 10 digits starting with 0'
    if (!form.email.trim())   e.email   = 'Email is required'
    else if (!validEmail(form.email.trim())) e.email  = 'Invalid email address'
    if (!form.address.trim()) e.address = 'Address is required'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setSubmitting(true)
    setServerError('')
    try {
      const result = await createOrder({
        customer_name:    form.name.trim(),
        customer_phone:   form.phone.trim(),
        customer_email:   form.email.trim(),
        customer_address: form.address.trim(),
        items: items.map(i => ({ product_id: i.id, quantity: i.quantity })),
      })
      clearCart()
      navigate('/confirmation', { state: { code: result.code, total: result.total } })
    } catch (err: any) {
      setServerError(err.response?.data?.detail ?? 'Something went wrong. Please try again.')
      setSubmitting(false)
    }
  }

  const set = (f: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [f]: e.target.value }))
    setErrors(prev => { const n = { ...prev }; delete n[f]; return n })
  }

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '32px 20px' }}>
      <h1 style={{ fontSize: '1.4rem', marginBottom: 24 }}>Checkout</h1>

      {/* Summary */}
      <div style={{ background: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-card)', padding: '20px 24px', marginBottom: 20 }}>
        <h2 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 12 }}>Order summary</h2>
        {items.map(i => (
          <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.88rem' }}>
            <span>{i.name} × {i.quantity}</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}><Money amount={i.price * i.quantity} /></span>
          </div>
        ))}
        <div style={{ borderTop: '1px solid var(--c-bg)', marginTop: 10, paddingTop: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 4, color: '#5a7a85' }}>
            <span>Shipping</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{shipping === 0 ? 'Free' : <Money amount={shipping} />}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1rem' }}>
            <span>Total</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}><Money amount={total} /></span>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate>
        <div style={{ background: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-card)', padding: '20px 24px' }}>
          <h2 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 18 }}>Your details</h2>

          <Field label="Full name"     id="checkout-name"    value={form.name}    onChange={set('name')}    error={errors.name} />
          <Field label="Phone number"  id="checkout-phone"   value={form.phone}   onChange={set('phone')}   error={errors.phone}   placeholder="0901234567" />
          <Field label="Email"         id="checkout-email"   value={form.email}   onChange={set('email')}   error={errors.email}   type="email" />

          <div style={{ marginBottom: 16 }}>
            <label htmlFor="checkout-address" style={lbl}>Address</label>
            <textarea id="checkout-address" value={form.address} onChange={set('address')}
              style={{ minHeight: 80, resize: 'vertical', borderColor: errors.address ? 'var(--c-alert)' : '' }} />
            {errors.address && <Err msg={errors.address} />}
          </div>

          {serverError && (
            <div style={{
              background: '#fff0f3', border: '1.5px solid var(--c-alert)',
              borderRadius: 8, padding: '10px 14px', color: 'var(--c-alert)',
              marginBottom: 16, fontSize: '0.88rem',
            }}>
              {serverError}
            </div>
          )}

          <button type="submit" disabled={submitting} style={{
            width: '100%', background: 'var(--c-primary)', color: '#03563f',
            border: 'none', borderRadius: 8, padding: 12,
            fontWeight: 700, fontSize: '1rem',
            opacity: submitting ? 0.7 : 1, cursor: submitting ? 'default' : 'pointer',
          }}>
            {submitting ? 'Placing order…' : 'Place order'}
          </button>
        </div>
      </form>
    </div>
  )
}

const lbl: React.CSSProperties = { display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }

function Err({ msg }: { msg: string }) {
  return <p style={{ color: 'var(--c-alert)', fontSize: '0.78rem', marginTop: 4 }}>{msg}</p>
}

function Field({ label, value, onChange, error, type = 'text', placeholder, id }: {
  label: string; value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  error?: string; type?: string; placeholder?: string; id: string
}) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label htmlFor={id} style={lbl}>{label}</label>
      <input id={id} type={type} value={value} onChange={onChange} placeholder={placeholder}
        style={{ borderColor: error ? 'var(--c-alert)' : '' }} />
      {error && <Err msg={error} />}
    </div>
  )
}
