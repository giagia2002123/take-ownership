import { useState, useEffect } from 'react'
import { getProducts, createProduct, updateProduct, deleteProduct, Product } from '../api'
import { GradeBadge } from '../components/GradeBadge'
import { Money } from '../components/Money'

const GRADES = ['A', 'B', 'C', 'Parts']
const CATEGORIES = [
  { slug: 'laptop', name: 'Laptop' },
  { slug: 'dien-thoai', name: 'Điện thoại' },
  { slug: 'may-tinh-bang', name: 'Máy tính bảng' },
  { slug: 'phu-kien', name: 'Phụ kiện' },
]

const IMAGES_AVAILABLE = [
  'images/macbook-air-m1.jpg', 'images/thinkpad-t14.jpg', 'images/dell-xps-13.jpg',
  'images/iphone-13-pro.jpg', 'images/pixel-6.jpg', 'images/fairphone-4.jpg',
  'images/ipad-9th-generation.jpg', 'images/galaxy-tab-s8-ultra.jpg',
  'images/usb-c-charger-20w.jpg', 'images/airpods-pro.jpg',
]

function emptyForm() {
  return { name: '', category: 'laptop', grade: 'A', battery: '', price: '', stock: '', description: '', image: '' }
}

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [editing, setEditing] = useState<Product | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<Record<string, string>>(emptyForm())
  const [error, setError] = useState('')

  useEffect(() => { load() }, [])

  const load = () => getProducts().then(setProducts)

  const openNew = () => { setEditing(null); setForm(emptyForm()); setShowForm(true); setError('') }
  const openEdit = (p: Product) => {
    setEditing(p)
    setForm({
      name: p.name, category: p.category, grade: p.grade,
      battery: p.battery !== null ? String(p.battery) : '',
      price: String(p.price), stock: String(p.stock),
      description: p.description ?? '',
      image: p.image ?? '',
    })
    setShowForm(true)
    setError('')
  }

  const handleSave = async () => {
    if (!form.name.trim()) { setError('Name is required'); return }
    if (!form.price) { setError('Price is required'); return }
    const needsBattery = ['laptop', 'dien-thoai', 'may-tinh-bang'].includes(form.category)
    if (needsBattery && !form.battery) { setError('Battery is required for this category'); return }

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

    try {
      if (editing) {
        await updateProduct(editing.id, data)
      } else {
        await createProduct(data)
      }
      setShowForm(false)
      load()
    } catch (e: any) {
      setError(e.response?.data?.detail ?? 'Error saving product')
    }
  }

  const handleDelete = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return
    await deleteProduct(p.id)
    load()
  }

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Products</h1>
        <button onClick={openNew} style={primaryBtn}>+ Add product</button>
      </div>

      {showForm && (
        <div style={{ background: 'var(--color-panel)', borderRadius: 'var(--radius)', padding: '24px', marginBottom: 24 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16 }}>{editing ? 'Edit product' : 'New product'}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <FormField label="Name" value={form.name} onChange={set('name')} />
            <FormSelect label="Category" value={form.category} onChange={set('category')} options={CATEGORIES.map(c => ({ value: c.slug, label: c.name }))} />
            <FormSelect label="Grade" value={form.grade} onChange={set('grade')} options={GRADES.map(g => ({ value: g, label: g }))} />
            <FormField label="Battery (%)" value={form.battery} onChange={set('battery')} type="number" />
            <FormField label="Price (VND)" value={form.price} onChange={set('price')} type="number" />
            <FormField label="Stock" value={form.stock} onChange={set('stock')} type="number" />
          </div>
          <div style={{ marginTop: 16 }}>
            <label style={labelStyle}>Description</label>
            <textarea value={form.description} onChange={set('description')} style={{ ...inputStyle, minHeight: 70, resize: 'vertical' }} />
          </div>
          <div style={{ marginTop: 12 }}>
            <label style={labelStyle}>Photo</label>
            <select value={form.image} onChange={set('image')} style={inputStyle}>
              <option value="">No photo</option>
              {IMAGES_AVAILABLE.map(img => (
                <option key={img} value={img}>{img.replace('images/', '')}</option>
              ))}
            </select>
          </div>
          {error && <div style={{ color: '#EF476F', fontSize: '0.85rem', marginTop: 8 }}>{error}</div>}
          <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
            <button onClick={handleSave} style={primaryBtn}>Save</button>
            <button onClick={() => setShowForm(false)} style={ghostBtn}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ background: 'var(--color-panel)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: '#f0f4f5' }}>
              {['Photo', 'Name', 'Category', 'Grade', 'Battery', 'Price', 'Stock', ''].map(h => (
                <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, fontSize: '0.8rem', color: '#5a7a85' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={p.id} style={{ borderTop: i > 0 ? '1px solid #f0f4f5' : 'none' }}>
                <td style={{ padding: '10px 14px' }}>
                  {p.image ? (
                    <img src={`/images/${p.image.replace('images/', '')}`} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6 }} />
                  ) : <div style={{ width: 40, height: 40, background: '#e8eff1', borderRadius: 6 }} />}
                </td>
                <td style={{ padding: '10px 14px', fontWeight: 600 }}>{p.name}</td>
                <td style={{ padding: '10px 14px', color: '#5a7a85' }}>{CATEGORIES.find(c => c.slug === p.category)?.name ?? p.category}</td>
                <td style={{ padding: '10px 14px' }}><GradeBadge grade={p.grade} /></td>
                <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)' }}>{p.battery !== null ? `${p.battery}%` : '—'}</td>
                <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)' }}><Money amount={p.price} /></td>
                <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)' }}>{p.stock}</td>
                <td style={{ padding: '10px 14px' }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => openEdit(p)} style={ghostBtn}>Edit</button>
                    <button onClick={() => handleDelete(p)} style={{ ...ghostBtn, color: '#EF476F', borderColor: '#EF476F' }}>Delete</button>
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

function FormField({ label, value, onChange, type = 'text' }: {
  label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; type?: string
}) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <input type={type} value={value} onChange={onChange} style={inputStyle} />
    </div>
  )
}

function FormSelect({ label, value, onChange, options }: {
  label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: { value: string; label: string }[]
}) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <select value={value} onChange={onChange} style={inputStyle}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

const labelStyle: React.CSSProperties = { display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }
const inputStyle: React.CSSProperties = {
  display: 'block', width: '100%', padding: '8px 10px', border: '1px solid #cdd8db',
  borderRadius: 8, fontSize: '0.9rem', background: 'var(--color-bg)', color: 'var(--color-midnight)',
}
const primaryBtn: React.CSSProperties = {
  background: 'var(--color-primary)', color: 'var(--color-midnight)', border: 'none',
  borderRadius: 8, padding: '8px 20px', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer',
}
const ghostBtn: React.CSSProperties = {
  background: 'none', color: 'var(--color-midnight)', border: '1px solid #cdd8db',
  borderRadius: 8, padding: '7px 16px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
}
