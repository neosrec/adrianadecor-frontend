import { Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ProductImage } from '../components/ProductCard'
import { useCart } from '../context/CartContext'
import { quoteCart, type Quote } from '../services/catalogApi'
import { formatMoney } from '../services/format'

export function CartPage() {
  const { items, setQuantity, remove } = useCart()
  const navigate = useNavigate()
  const [quote, setQuote] = useState<Quote | null>(null)
  const [error, setError] = useState('')

  const signature = JSON.stringify(items)

  useEffect(() => {
    if (items.length === 0) return
    let cancelled = false
    quoteCart(items)
      .then((data) => !cancelled && (setQuote(data), setError('')))
      .catch(() => !cancelled && setError('No hemos podido actualizar el carrito.'))
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature])

  if (items.length === 0) {
    return (
      <div className="empty">
        <h1>Tu carrito está vacío</h1>
        <Link to="/productos" className="btn btn-primary">Ir a la tienda</Link>
      </div>
    )
  }

  const lines = quote?.lines ?? []
  const unavailable = lines.some((line) => line.quantity < line.requestedQuantity || line.quantity === 0)
  const canCheckout = quote && lines.length > 0 && !unavailable

  return (
    <>
      <h1>Carrito</h1>
      {error && <p className="alert alert-error">{error}</p>}
      <div className="cart">
        <div className="cart-lines">
          {lines.map((line) => (
            <div key={line.variantId} className="cart-line">
              <div className="cart-thumb">
                <ProductImage
                  product={{
                    imageUrl: line.imageUrl,
                    name: line.productName,
                    variants: [{ id: line.variantId, colorHex: line.colorHex } as never],
                  }}
                />
              </div>
              <div className="grow">
                <Link to={`/productos/${line.productSlug}`} className="product-title">{line.productName}</Link>
                <div className="small muted">{line.variantName}</div>
                {line.quantity < line.requestedQuantity && (
                  <div className="small warn">
                    {line.stock > 0 ? `Solo quedan ${line.stock} unidades.` : 'Producto agotado.'}
                  </div>
                )}
                <div className="qty qty-sm">
                  <button onClick={() => setQuantity(line.variantId, line.requestedQuantity - 1)} aria-label="Menos">−</button>
                  <span>{line.requestedQuantity}</span>
                  <button onClick={() => setQuantity(line.variantId, line.requestedQuantity + 1)} aria-label="Más">+</button>
                </div>
              </div>
              <div className="cart-right">
                <strong>{formatMoney(line.unitPriceCents * line.quantity)}</strong>
                <button className="icon-btn" onClick={() => remove(line.variantId)} aria-label="Quitar">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h2>Resumen</h2>
          {quote && (
            <>
              <div className="sum-row"><span>Subtotal</span><span>{formatMoney(quote.subtotalCents)}</span></div>
              <div className="sum-row">
                <span>Envío</span>
                <span>{quote.shippingCents === 0 ? 'Gratis' : formatMoney(quote.shippingCents)}</span>
              </div>
              <div className="sum-row sum-total"><span>Total</span><span>{formatMoney(quote.totalCents)}</span></div>
            </>
          )}
          <button className="btn btn-primary block" disabled={!canCheckout} onClick={() => navigate('/checkout')}>
            Finalizar compra
          </button>
          {unavailable && <p className="small warn">Ajusta las cantidades para continuar.</p>}
        </aside>
      </div>
    </>
  )
}
