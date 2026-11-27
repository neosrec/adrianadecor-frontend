import { api } from './api'
import type { Order, OrderStatus } from './orderApi'
import type { Category, Product } from './catalogApi'

export type AdminStats = {
  orders: number
  pendingOrders: number
  revenueCents: number
  activeProducts: number
  lowStockVariants: number
  customers: number
}

export type AdminOrder = Order & { user: { email: string; firstName: string; lastName: string; phone: string | null } }

export type AdminProduct = Product & { active: boolean; categoryId: string; brandId: string | null }

export type ProductInput = {
  name: string
  kind: Product['kind']
  summary?: string
  description?: string
  imageUrl?: string
  featured: boolean
  active: boolean
  categoryId: string
  brandId?: string
  variants: {
    sku: string
    name: string
    colorName?: string
    colorHex?: string
    priceCents: number
    stock: number
  }[]
}

export const getStats = () => api<AdminStats>('/admin/stats', { auth: true })
export const listAdminOrders = () => api<AdminOrder[]>('/admin/orders', { auth: true })
export const setOrderStatus = (id: string, status: OrderStatus) =>
  api<Order>(`/admin/orders/${id}/status`, { auth: true, method: 'PATCH', body: { status } })
export const listAdminProducts = () => api<AdminProduct[]>('/admin/products', { auth: true })
export const getAdminProduct = (id: string) => api<AdminProduct>(`/admin/products/${id}`, { auth: true })
export const createAdminProduct = (body: ProductInput) => api<AdminProduct>('/admin/products', { auth: true, body })
export const updateAdminProduct = (id: string, body: ProductInput) =>
  api<AdminProduct>(`/admin/products/${id}`, { auth: true, method: 'PUT', body })
export const deactivateAdminProduct = (id: string) =>
  api<{ message: string }>(`/admin/products/${id}`, { auth: true, method: 'DELETE' })
export const listAdminCategories = () => api<Category[]>('/admin/categories', { auth: true })
