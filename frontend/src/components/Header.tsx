import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../CartContext'

export function Header() {
  const { totalCount } = useCart()
  const loc = useLocation()
  const isAdmin = loc.pathname.startsWith('/admin')

  return (
    <header style={{
      background: 'var(--c-midnight)',
      color: 'var(--c-sea-mist)',
      padding: '0 28px',
      height: 58,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 2px 12px rgba(7,59,76,.18)',
    }}>
      {/* Logo */}
      <Link to="/" style={{
        fontFamily: 'var(--font-body)',
        fontWeight: 700,
        fontSize: '1.08rem',
        color: 'var(--c-primary)',
        letterSpacing: '-0.3px',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}>
        {/* Small icon square */}
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 28, height: 28, borderRadius: 7,
          background: 'var(--c-primary)', color: '#03563f',
          fontWeight: 800, fontSize: '0.9rem', letterSpacing: 0,
        }}>T</span>
        Take Ownership
      </Link>

      <nav style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        {isAdmin ? (
          <>
            <NavItem to="/admin" label="Overview" current={loc.pathname === '/admin'} />
            <NavItem to="/admin/products" label="Products" current={loc.pathname === '/admin/products'} />
            <NavItem to="/admin/orders" label="Orders" current={loc.pathname === '/admin/orders'} />
            <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,.12)', margin: '0 6px' }} />
            <Link to="/" style={{ fontSize: '0.82rem', color: 'var(--c-primary)', fontWeight: 600, padding: '5px 10px' }}>
              ← Store
            </Link>
          </>
        ) : (
          <>
            <NavItem to="/" label="Shop" current={loc.pathname === '/'} />
            <CartLink count={totalCount} />
            <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,.12)', margin: '0 6px' }} />
            <Link to="/admin" style={{ fontSize: '0.8rem', color: 'rgba(205,216,219,.5)', padding: '5px 10px' }}>Admin</Link>
          </>
        )}
      </nav>
    </header>
  )
}

function NavItem({ to, label, current }: { to: string; label: string; current: boolean }) {
  return (
    <Link to={to} style={{
      fontSize: '0.88rem',
      color: current ? '#fff' : 'rgba(205,216,219,.75)',
      fontWeight: current ? 600 : 400,
      padding: '5px 12px',
      borderRadius: 7,
      background: current ? 'rgba(255,255,255,.1)' : 'transparent',
      transition: 'background .15s, color .15s',
    }}>
      {label}
    </Link>
  )
}

function CartLink({ count }: { count: number }) {
  return (
    <Link to="/cart" style={{
      fontSize: '0.88rem',
      color: 'rgba(205,216,219,.75)',
      fontWeight: 400,
      padding: '5px 12px',
      borderRadius: 7,
      display: 'flex', alignItems: 'center', gap: 7,
      transition: 'background .15s',
    }}>
      Cart
      {count > 0 && (
        <span style={{
          background: 'var(--c-alert)',
          color: '#fff',
          borderRadius: 20,
          minWidth: 20, height: 20,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.7rem',
          fontWeight: 700,
          padding: '0 5px',
          lineHeight: 1,
        }}>
          {count}
        </span>
      )}
    </Link>
  )
}
