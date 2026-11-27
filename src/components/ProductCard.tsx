import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatMoney } from '../services/format'
import type { Product } from '../services/catalogApi'

export function ProductImage({ product }: { product: Pick<Product, 'imageUrl' | 'name' | 'variants'> }) {
  if (product.imageUrl) return <img src={product.imageUrl} alt={product.name} loading="lazy" />
  const swatches = product.variants.filter((variant) => variant.colorHex).slice(0, 4)
  return (
    <div className="product-placeholder" aria-hidden="true">
      {swatches.length > 0 ? (
        swatches.map((variant) => <span key={variant.id} style={{ background: variant.colorHex ?? undefined }} />)
      ) : (
        <span className="placeholder-default" />
      )}
    </div>
  )
}

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart()
  const single = product.variants.length === 1 ? product.variants[0] : null

  return (
    <article className="product-card">
      <Link to={`/productos/${product.slug}`} className="product-media">
        <ProductImage product={product} />
        {!product.inStock && <span className="badge badge-muted">Agotado</span>}
      </Link>
      <div className="product-body">
        {product.brand && <span className="eyebrow">{product.brand.name}</span>}
        <Link to={`/productos/${product.slug}`} className="product-title">
          {product.name}
        </Link>
        <p className="muted small">{product.summary}</p>
        <div className="product-foot">
          <strong className="price">
            {product.variants.length > 1 ? 'Desde ' : ''}
            {product.minPriceCents !== null ? formatMoney(product.minPriceCents) : '—'}
          </strong>
          {single ? (
            <button
              className="btn btn-primary btn-sm"
              disabled={single.stock <= 0}
              onClick={() => add(single.id)}
            >
              Añadir
            </button>
          ) : (
            <Link className="btn btn-soft btn-sm" to={`/productos/${product.slug}`}>
              Elegir
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}
