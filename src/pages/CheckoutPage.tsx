import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { quoteCart, type Quote } from '../services/catalogApi'
import { formatMoney } from '../services/format'
import {
  createAddress,
  createOrder,
  listAddresses,
  paymentLabels,
  type Address,
  type PaymentMethod,
} from '../services/orderApi'
import { AddressForm } from '../components/AddressForm'

export function CheckoutPage() {
  const { items, clear } = useCart()
  const navigate = useNavigate()
  const [addresses, setAddresses] = useState<Address[]>([])
  const [addressId, setAddressId] = useState('')
  const [payment, setPayment] = useState<PaymentMethod>('CARD')
  const [notes, setNotes] = useState('')
  const [quote, setQuote] = useState<Quote | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    listAddresses()
      .then((data) => {
        setAddresses(data)
        setAddressId(data.find((address) => address.isDefault)?.id ?? data[0]?.id ?? '')
      })
      .catch(() => setError('No hemos podido cargar tus direcciones.'))
      .finally(() => setLoaded(true))
  }, [])

  useEffect(() => {
    if (items.length === 0) return
    quoteCart(items).then(setQuote).catch(() => undefined)
  }, [items])

  if (items.length === 0) {
    return <p className="empty">No hay productos en el carrito. <Link to="/productos">Ir a la tienda</Link></p>
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const order = await createOrder({ items, addressId, paymentMethod: payment, notes: notes.trim() || undefined })
      clear()
      navigate('/cuenta/pedidos', { state: { created: order.number } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear el pedido.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h1>Finalizar compra</h1>
      {error && <p className="alert alert-error">{error}</p>}
      <form className="cart" onSubmit={submit}>
        <div className="stack">
          <section className="card">
            <h2>Dirección de envío</h2>
            {loaded && addresses.length > 0 && (
              <div className="stack-sm">
                {addresses.map((address) => (
                  <label key={address.id} className={`option ${address.id === addressId ? 'option-active' : ''}`}>
                    <input type="radio" name="address" checked={address.id === addressId} onChange={() => setAddressId(address.id)} />
                    <span>
                      <strong>{address.fullName}</strong><br />
                      {address.line1}{address.line2 ? `, ${address.line2}` : ''}<br />
                      {address.postalCode} {address.city} ({address.province})
                    </span>
                  </label>
                ))}
              </div>
            )}
            {loaded && (
              <details open={addresses.length === 0}>
                <summary className="link">Añadir nueva dirección</summary>
                <AddressForm
                  onSubmit={async (input) => {
                    const created = await createAddress(input)
                    setAddresses((current) => [created, ...current])
                    setAddressId(created.id)
                  }}
                />
              </details>
            )}
          </section>

          <section className="card">
            <h2>Método de pago</h2>
            <div className="stack-sm">
              {(Object.keys(paymentLabels) as PaymentMethod[]).map((method) => (
                <label key={method} className={`option ${method === payment ? 'option-active' : ''}`}>
                  <input type="radio" name="payment" checked={method === payment} onChange={() => setPayment(method)} />
                  <span>{paymentLabels[method]}</span>
                </label>
              ))}
            </div>
            <p className="small muted">El pago con tarjeta online se activará próximamente; te contactaremos para completarlo.</p>
            <label className="field">
              <span>Notas del pedido (opcional)</span>
              <textarea value={notes} maxLength={500} onChange={(event) => setNotes(event.target.value)} />
            </label>
          </section>
        </div>

        <aside className="summary">
          <h2>Tu pedido</h2>
          {quote?.lines.map((line) => (
            <div key={line.variantId} className="sum-row small">
              <span>{line.quantity} × {line.productName} <span className="muted">({line.variantName})</span></span>
              <span>{formatMoney(line.unitPriceCents * line.quantity)}</span>
            </div>
          ))}
          {quote && (
            <>
              <div className="sum-row"><span>Envío</span><span>{quote.shippingCents === 0 ? 'Gratis' : formatMoney(quote.shippingCents)}</span></div>
              <div className="sum-row sum-total"><span>Total</span><span>{formatMoney(quote.totalCents)}</span></div>
            </>
          )}
          <button className="btn btn-primary block" disabled={busy || !addressId}>
            {busy ? 'Procesando…' : 'Confirmar pedido'}
          </button>
        </aside>
      </form>
    </>
  )
}
