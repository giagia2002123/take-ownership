import { useState, useEffect } from 'react'
import { getOrders, updateOrderStatus, Order } from '../api'
import { Money } from '../components/Money'

const STATUSES = ['New', 'Shipping', 'Completed', 'Cancelled'] as const
type Status = typeof STATUSES[number]

const STATUS_STYLE: Record<Status, { bg: string; text: string }> = {
  New:       { bg: '#118AB2', text: '#fff' },
  Shipping:  { bg: '#FFC145', text: '#7a4f00' },
  Completed: { bg: '#06D6A0', text: '#03563f' },
  Cancelled: { bg: '#EF476F', text: '#fff' },
}

function StatusBadge({ status }: { status: string }) {
  const s = STATUS_STYLE[status as Status] ?? { bg: '#ccc', text: '#333' }
  return (
    <span style={{
      background: s.bg, color: s.text,
      borderRadius: 6, padding: '3px 10px',
      fontSize: '0.78rem', fontWeight: 600,
    }}>{status}</span>
  )
}

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { load() }, [])
  const load = () => {
    setLoading(true)
    getOrders().then(setOrders).finally(() => setLoading(false))
  }

  const handleStatus = async (order: Order, status: string) => {
    await updateOrderStatus(order.id, status)
    load()
  }

  if (loading) return <div style={{ padding: 32, color: '#6b8c97' }}>Loading…</div>

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 16px' }}>
      <h1 style={{ fontSize: '1.4rem', marginBottom: 24 }}>Orders</h1>

      {orders.length === 0 && (
        <p style={{ color: '#6b8c97' }}>No orders yet.</p>
      )}

      <div style={{ background: '#fff', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: 'var(--shadow-card)' }}>
        {orders.map(order => (
          <div key={order.id} style={{ borderTop: '1px solid var(--c-bg)' }}>
            {/* Row */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setExpanded(expanded === order.id ? null : order.id)}
              onKeyDown={e => e.key === 'Enter' && setExpanded(expanded === order.id ? null : order.id)}
              style={{ display: 'flex', alignItems: 'center', padding: '14px 20px', cursor: 'pointer', gap: 16 }}
            >
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, minWidth: 130, fontSize: '0.88rem', color: 'var(--c-midnight)' }}>
                {order.code}
              </div>
              <div style={{ flex: 1, fontSize: '0.88rem' }}>
                <div style={{ fontWeight: 600 }}>{order.customer_name}</div>
                <div style={{ color: '#6b8c97', fontSize: '0.78rem' }}>{order.customer_phone} · {order.customer_email}</div>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.88rem', minWidth: 110 }}>
                <Money amount={order.total} />
              </div>
              <StatusBadge status={order.status} />
              <div style={{ color: '#6b8c97', fontSize: '0.78rem', minWidth: 90, textAlign: 'right' }}>
                {new Date(order.created_at).toLocaleDateString('vi-VN')}
              </div>
              <div style={{ color: '#aaa', fontSize: '0.75rem', width: 16, textAlign: 'center' }}>
                {expanded === order.id ? '▲' : '▼'}
              </div>
            </div>

            {/* Detail panel */}
            {expanded === order.id && (
              <div style={{ padding: '0 20px 18px', background: 'var(--c-bg)' }}>
                <div style={{ marginBottom: 10 }}>
                  {order.items.map(item => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', padding: '5px 0', borderBottom: '1px solid #dde5e7' }}>
                      <span>{item.product_name} × {item.quantity}</span>
                      <Money amount={item.unit_price * item.quantity} />
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', padding: '6px 0', color: '#6b8c97' }}>
                    <span>Shipping</span>
                    <span>{order.shipping_fee === 0 ? 'Free' : <Money amount={order.shipping_fee} />}</span>
                  </div>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#6b8c97', marginBottom: 12 }}>
                  {order.customer_address}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {STATUSES.filter(s => s !== order.status).map(s => (
                    <button key={s} onClick={() => handleStatus(order, s)} style={{
                      background: STATUS_STYLE[s].bg, color: STATUS_STYLE[s].text,
                      border: 'none', borderRadius: 6, padding: '5px 14px',
                      fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
                    }}>
                      → {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
