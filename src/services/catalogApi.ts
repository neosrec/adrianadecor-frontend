import { api } from './api'

export type Variant = {
  id: string
  sku: string
  name: string
  colorName: string | null
  colorHex: string | null
  priceCents: number
  compareAtCents: number | null
  stock: number
}

export type Product = {
  id: string
  name: string
  slug: string
  kind: 'PAINT' | 'ACCESSORY' | 'EQUIPMENT'
  summary: string | null
  description: string | null
  imageUrl: string | null
  specs: Record<string, string>
  featured: boolean
  category: { id: string; name: string; slug: string }
  brand: { id: string; name: string; slug: string } | null
  minPriceCents: number | null
  inStock: boolean
  variants: Variant[]
}

export type ProductDetail = Product & { related: Product[] }

export type Category = { id: string; name: string; slug: string; description: string | null; parentId: string | null }
export type Brand = { id: string; name: string; slug: string }

export type ProductPage = { total: number; page: number; pageSize: number; items: Product[] }

export type ProductFilters = {
  search?: string
  category?: string
  brand?: string
  kind?: string
  sort?: string
  featured?: boolean
  page?: number
  pageSize?: number
}

export const listProducts = (filters: ProductFilters) => {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== '' && value !== false) params.set(key, String(value))
  })
  return api<ProductPage>(`/catalog/products?${params.toString()}`)
}

export const getProduct = (slug: string) => api<ProductDetail>(`/catalog/products/${slug}`)
export const listCategories = () => api<Category[]>('/catalog/categories')
export const listBrands = () => api<Brand[]>('/catalog/brands')

export type QuoteLine = {
  variantId: string
  sku: string
  productName: string
  productSlug: string
  imageUrl: string | null
  variantName: string
  colorHex: string | null
  unitPriceCents: number
  stock: number
  requestedQuantity: number
  quantity: number
}

export type Quote = { lines: QuoteLine[]; subtotalCents: number; shippingCents: number; totalCents: number }

export const quoteCart = (items: { variantId: string; quantity: number }[]) =>
  api<Quote>('/catalog/quote', { body: { items } })
