import { useEffect, useState, type FormEvent } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AddressForm } from '../components/AddressForm'
import { useAuth } from '../context/AuthContext'
import { api, type AuthUser } from '../services/api'
import { formatDate, formatMoney } from '../services/format'
import {
  createAddress,
  deleteAddress,
  listAddresses,
  listOrders,
  paymentLabels,
  statusLabels,
  type Address,
  type Order,
} from '../services/orderApi'

function Profile() {
  const { user, updateUser, logout } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    phone: user?.phone ?? '',
  })
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      updateUser(await api<AuthUser>('/auth/me', { auth: true, method: 'PATCH', body: form }))
      setMessage('Datos actualizados')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error')
    }
  }

  const savePassword = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      const response = await api<{ message: string }>('/auth/change-password', { auth: true, body: passwords })
      setMessage(response.message)
      setPasswords({ currentPassword: '', newPassword: '' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error')
    }
  }

  return (
    <div className="stack">
      {message && <p className="alert alert-ok">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}
      <form className="card stack-sm" onSubmit={saveProfile}>
        <h2>Mis datos</h2>
        <p className="muted small">{user?.email}</p>
        <div className="form-grid">
          <label className="field"><span>Nombre</span><input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></label>
          <label className="field"><span>Apellidos</span><input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></label>
          <label className="field"><span>Teléfono</span><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
        </div>
        <button className="btn btn-primary">Guardar</button>
      </form>
      <form className="card stack-sm" onSubmit={savePassword}>
        <h2>Cambiar contraseña</h2>
        <div className="form-grid">
          <label className="field"><span>Contraseña actual</span><input type="password" required value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} /></label>
          <label className="field"><span>Nueva contraseña</span><input type="password" required minLength={8} value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} /></label>
        </div>
        <button className="btn btn-soft">Actualizar contraseña</button>
      </form>
      <button className="btn btn-soft" onClick={() => void logout().then(() => navigate('/'))}>Cerrar sesión</button>
    </div>
  )
}

function Orders() {
  const location = useLocation()
  const created = (location.state as { created?: number } | null)?.created
  const [orders, setOrders] = useState<Order[] | null>(null)

  useEffect(() => {
    listOrders().then(setOrders).catch(() => setOrders([]))
  }, [])

  return (
    <div className="stack">
      {created && <p className="alert alert-ok">¡Gracias! Hemos recibido tu pedido #{created}.</p>}
      {orders?.length === 0 && <p className="empty">Todavía no tienes pedidos. <Link to="/productos">Ir a la tienda</Link></p>}
      {orders?.map((order) => (
        <article key={order.id} className="card">
          <div className="section-head">
            <strong>Pedido #{order.number}</strong>
            <span className={`badge status-${order.status.toLowerCase()}`}>{statusLabels[order.status]}</span>
          </div>
          <p className="small muted">{formatDate(order.createdAt)} · {paymentLabels[order.paymentMethod]}</p>
          <ul className="plain">
            {order.items.map((item) => (
              <li key={item.id} className="sum-row small">
                <span>{item.quantity} × {item.productName} ({item.variantName})</span>
                <span>{formatMoney(item.unitPriceCents * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="sum-row sum-total"><span>Total</span><span>{formatMoney(order.totalCents)}</span></div>
        </article>
      ))}
    </div>
  )
}

function Addresses() {
  const [addresses, setAddresses] = useState<Address[]>([])

  useEffect(() => {
    listAddresses().then(setAddresses).catch(() => undefined)
  }, [])

  return (
    <div className="stack">
      {addresses.map((address) => (
        <div key={address.id} className="card row-between">
          <span>
            <strong>{address.fullName}</strong>{address.isDefault && <span className="badge"> Principal</span>}<br />
            {address.line1}{address.line2 ? `, ${address.line2}` : ''}, {address.postalCode} {address.city} ({address.province})
          </span>
          <button
            className="btn btn-soft btn-sm"
            onClick={() => void deleteAddress(address.id).then(() => setAddresses((list) => list.filter((a) => a.id !== address.id)))}
          >
            Eliminar
          </button>
        </div>
      ))}
      <section className="card">
        <h2>Nueva dirección</h2>
        <AddressForm onSubmit={async (input) => {
          const created = await createAddress(input)
          setAddresses((list) => [...list, created])
        }} />
      </section>
    </div>
  )
}

export function AccountPage() {
  return (
    <>
      <h1>Mi cuenta</h1>
      <div className="tabs">
        <NavLink to="/cuenta" end>Datos</NavLink>
        <NavLink to="/cuenta/pedidos">Pedidos</NavLink>
        <NavLink to="/cuenta/direcciones">Direcciones</NavLink>
      </div>
      <Routes>
        <Route index element={<Profile />} />
        <Route path="pedidos" element={<Orders />} />
        <Route path="direcciones" element={<Addresses />} />
      </Routes>
    </>
  )
}
