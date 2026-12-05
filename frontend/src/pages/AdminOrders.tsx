import { useState, useEffect } from 'react'
import { getOrders, updateOrderStatus, Order } from '../api'
import { Money } from '../components/Money'

const STATUSES = ['New', 'Shipping', 'Completed', 'Cancelled']

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  New: { bg: '#118AB2', text: '#fff' },
  Shipping: { bg: '#FFC145', text: '#073B4C' },
  Completed: { bg: '#06D6A0', text: '#073B4C' },
  Cancelled: { bg: '#EF476F', text: '#fff' },
}

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => { load() }, [])
  const load = () => getOrders().then(setOrders)

  const handleStatus = async (order: Order, status: string) => {
    await updateOrderStatus(order.id, status)
    load()
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 16px' }}>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 24 }}>Orders</h1>

      {orders.length === 0 && <p style={{ color: '#5a7a85' }}>No orders yet.</p>}

      <div style={{ background: 'var(--color-panel)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
        {orders.map((order, i) => (
          <div key={order.id} style={{ borderTop: i > 0 ? '1px solid #f0f4f5' : 'none' }}>
            <div
              onClick={() => setExpanded(expanded === order.id ? null : order.id)}
              style={{ display: 'flex', alignItems: 'center', padding: '14px 20px', cursor: 'pointer', gap: 16 }}
            >
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, minWidth: 120, fontSize: '0.9rem' }}>{order.code}</div>
              <div style={{ flex: 1, fontSize: '0.9rem' }}>
                <div style={{ fontWeight: 600 }}>{order.customer_name}</div>
                <div style={{ color: '#5a7a85', fontSize: '0.8rem' }}>{order.customer_phone} · {order.customer_email}</div>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.95rem', minWidth: 110 }}>
                <Money amount={order.total} />
              </div>
              <div>
                <span style={{
                  background: STATUS_COLORS[order.status]?.bg ?? '#ccc',
                  color: STATUS_COLORS[order.status]?.text ?? '#000',
                  borderRadius: 6, padding: '3px 10px', fontSize: '0.8rem', fontWeight: 600,
                }}>{order.status}</span>
              </div>
              <div style={{ color: '#5a7a85', fontSize: '0.8rem', minWidth: 100, textAlign: 'right' }}>
                {new Date(order.created_at).toLocaleDateString('vi-VN')}
              </div>
              <div style={{ color: '#aaa', fontSize: '0.8rem' }}>{expanded === order.id ? '▲' : '▼'}</div>
            </div>

            {expanded === order.id && (
              <div style={{ padding: '0 20px 16px 20px', background: '#f8fafb' }}>
                <div style={{ marginBottom: 12 }}>
                  {order.items.map(item => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', padding: '4px 0', borderBottom: '1px solid #e8eff1' }}>
                      <span>{item.product_name} × {item.quantity}</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}><Money amount={item.unit_price * item.quantity} /></span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', padding: '6px 0', color: '#5a7a85' }}>
                    <span>Shipping</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{order.shipping_fee === 0 ? 'Free' : <Money amount={order.shipping_fee} />}</span>
                  </div>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#5a7a85', marginBottom: 10 }}>
                  {order.customer_address}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {STATUSES.filter(s => s !== order.status).map(s => (
                    <button key={s} onClick={() => handleStatus(order, s)} style={{
                      background: STATUS_COLORS[s]?.bg ?? '#ccc',
                      color: STATUS_COLORS[s]?.text ?? '#000',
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
