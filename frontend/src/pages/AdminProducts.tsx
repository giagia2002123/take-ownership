import { useState, useEffect } from 'react'
import { getProducts, createProduct, updateProduct, deleteProduct, Product } from '../api'
import { GradeBadge } from '../components/GradeBadge'
import { Money } from '../components/Money'

const GRADES = ['A', 'B', 'C', 'Parts']
const CATEGORIES = [
  { slug: 'laptop',        name: 'Laptop' },
  { slug: 'dien-thoai',   name: 'Điện thoại' },
  { slug: 'may-tinh-bang', name: 'Máy tính bảng' },
  { slug: 'phu-kien',     name: 'Phụ kiện' },
]
const IMAGES_AVAILABLE = [
  'images/macbook-air-m1.jpg',   'images/thinkpad-t14.jpg',
  'images/dell-xps-13.jpg',      'images/iphone-13-pro.jpg',
  'images/pixel-6.jpg',          'images/fairphone-4.jpg',
  'images/ipad-9th-generation.jpg', 'images/galaxy-tab-s8-ultra.jpg',
  'images/usb-c-charger-20w.jpg','images/airpods-pro.jpg',
]
const NEEDS_BATTERY = ['laptop', 'dien-thoai', 'may-tinh-bang']

function emptyForm() {
  return { name: '', category: 'laptop', grade: 'A', battery: '', price: '', stock: '0', description: '', image: '' }
}

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [editing, setEditing] = useState<Product | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<Record<string, string>>(emptyForm())
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => { load() }, [])
  const load = () => getProducts().then(setProducts).catch(() => {})

  const openNew = () => { setEditing(null); setForm(emptyForm()); setError(''); setShowForm(true) }
  const openEdit = (p: Product) => {
    setEditing(p)
    setForm({
      name: p.name, category: p.category, grade: p.grade,
      battery: p.battery !== null ? String(p.battery) : '',
      price: String(p.price), stock: String(p.stock),
      description: p.description ?? '',
      image: p.image ?? '',
    })
    setError('')
    setShowForm(true)
  }

  const set = (k: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSave = async () => {
    if (!form.name.trim()) { setError('Name is required'); return }
    if (!form.price) { setError('Price is required'); return }
    if (NEEDS_BATTERY.includes(form.category) && !form.battery) {
      setError('Battery is required for this category'); return
    }
    const data: Omit<Product, 'id'> = {
      name: form.name.trim(),
      category: form.category,
      grade: form.grade,
      battery: form.battery ? parseInt(form.battery) : null,
      price: parseInt(form.price),
      stock: parseInt(form.stock) || 0,
      description: form.description.trim() || null,
      image: form.image.trim() || null,
    }
    setSaving(true)
    try {
      if (editing) await updateProduct(editing.id, data)
      else await createProduct(data)
      setShowForm(false)
      load()
    } catch (e: any) {
      setError(e.response?.data?.detail ?? 'Error saving product')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return
    await deleteProduct(p.id)
    load()
  }

  const catName = (slug: string) => CATEGORIES.find(c => c.slug === slug)?.name ?? slug

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.4rem' }}>Products</h1>
        <button onClick={openNew} style={btnPrimary}>+ Add product</button>
      </div>

      {showForm && (
        <div style={{ background: '#fff', borderRadius: 'var(--radius)', padding: 24, marginBottom: 24, boxShadow: 'var(--shadow-card)' }}>
          <h2 style={{ fontSize: '1rem', marginBottom: 16 }}>{editing ? 'Edit product' : 'New product'}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <FF label="Name" value={form.name} onChange={set('name')} />
            <FS label="Category" value={form.category} onChange={set('category')} options={CATEGORIES.map(c => ({ value: c.slug, label: c.name }))} />
            <FS label="Grade" value={form.grade} onChange={set('grade')} options={GRADES.map(g => ({ value: g, label: g }))} />
            <FF label="Battery (%)" value={form.battery} onChange={set('battery')} type="number" />
            <FF label="Price (VND)" value={form.price} onChange={set('price')} type="number" />
            <FF label="Stock" value={form.stock} onChange={set('stock')} type="number" />
          </div>
          <div style={{ marginTop: 14 }}>
            <label style={lbl}>Description</label>
            <textarea value={form.description} onChange={set('description')}
              style={{ minHeight: 70, resize: 'vertical' }} />
          </div>
          <div style={{ marginTop: 14 }}>
            <label style={lbl}>Photo</label>
            <select value={form.image} onChange={set('image')}>
              <option value="">No photo</option>
              {IMAGES_AVAILABLE.map(img => (
                <option key={img} value={img}>{img.replace('images/', '')}</option>
              ))}
            </select>
          </div>
          {error && <p style={{ color: 'var(--c-alert)', fontSize: '0.85rem', marginTop: 8 }}>{error}</p>}
          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <button onClick={handleSave} disabled={saving} style={btnPrimary}>{saving ? 'Saving…' : 'Save'}</button>
            <button onClick={() => setShowForm(false)} style={btnGhost}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ background: '#fff', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: 'var(--shadow-card)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
          <thead>
            <tr style={{ background: 'var(--c-bg)' }}>
              {['Photo', 'Name', 'Category', 'Grade', 'Battery', 'Price', 'Stock', ''].map((h, idx) => (
                <th key={idx} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, fontSize: '0.78rem', color: '#6b8c97' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} style={{ borderTop: '1px solid var(--c-bg)' }}>
                <td style={{ padding: '10px 14px' }}>
                  {p.image
                    ? <img src={`/images/${p.image.replace('images/', '')}`} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6 }} />
                    : <div style={{ width: 40, height: 40, background: 'var(--c-bg)', borderRadius: 6 }} />}
                </td>
                <td style={{ padding: '10px 14px', fontWeight: 600 }}>{p.name}</td>
                <td style={{ padding: '10px 14px', color: '#6b8c97' }}>{catName(p.category)}</td>
                <td style={{ padding: '10px 14px' }}><GradeBadge grade={p.grade} /></td>
                <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
                  {p.battery !== null ? `${p.battery}%` : '—'}
                </td>
                <td style={{ padding: '10px 14px' }}><Money amount={p.price} /></td>
                <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>{p.stock}</td>
                <td style={{ padding: '10px 14px' }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => openEdit(p)} style={btnGhost}>Edit</button>
                    <button onClick={() => handleDelete(p)} style={{ ...btnGhost, color: 'var(--c-alert)', borderColor: 'var(--c-alert)' }}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const lbl: React.CSSProperties = { display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4, color: 'var(--c-midnight)' }

function FF({ label, value, onChange, type = 'text' }: {
  label: string; value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; type?: string
}) {
  return (
    <div>
      <label style={lbl}>{label}</label>
      <input type={type} value={value} onChange={onChange} />
    </div>
  )
}

function FS({ label, value, onChange, options }: {
  label: string; value: string
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  options: { value: string; label: string }[]
}) {
  return (
    <div>
      <label style={lbl}>{label}</label>
      <select value={value} onChange={onChange}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

const btnPrimary: React.CSSProperties = {
  background: 'var(--c-primary)', color: '#03563f',
  border: 'none', borderRadius: 8, padding: '8px 20px',
  fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer',
}
const btnGhost: React.CSSProperties = {
  background: 'none', color: 'var(--c-midnight)',
  border: '1.5px solid var(--c-sea-mist)', borderRadius: 8,
  padding: '7px 14px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
}
