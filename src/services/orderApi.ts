import { api } from './api'

export type Address = {
  id: string
  label: string | null
  fullName: string
  phone: string
  line1: string
  line2: string | null
  city: string
  province: string
  postalCode: string
  country: string
  isDefault: boolean
}

export type AddressInput = Omit<Address, 'id' | 'country' | 'label' | 'line2'> & { line2?: string }

export type PaymentMethod = 'CARD' | 'TRANSFER' | 'CASH_ON_DELIVERY'
export type OrderStatus = 'PENDING' | 'PAID' | 'PREPARING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'

export type Order = {
  id: string
  number: number
  status: OrderStatus
  paymentMethod: PaymentMethod
  subtotalCents: number
  shippingCents: number
  totalCents: number
  createdAt: string
  items: { id: string; productName: string; variantName: string; unitPriceCents: number; quantity: number }[]
}

export const listAddresses = () => api<Address[]>('/addresses', { auth: true })
export const createAddress = (body: AddressInput) => api<Address>('/addresses', { auth: true, body })
export const deleteAddress = (id: string) => api<{ message: string }>(`/addresses/${id}`, { auth: true, method: 'DELETE' })

export const createOrder = (body: {
  items: { variantId: string; quantity: number }[]
  addressId: string
  paymentMethod: PaymentMethod
  notes?: string
}) => api<Order>('/orders', { auth: true, body })

export const listOrders = () => api<Order[]>('/orders', { auth: true })

export const statusLabels: Record<OrderStatus, string> = {
  PENDING: 'Pendiente',
  PAID: 'Pagado',
  PREPARING: 'En preparación',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
}

export const paymentLabels: Record<PaymentMethod, string> = {
  CARD: 'Tarjeta',
  TRANSFER: 'Transferencia bancaria',
  CASH_ON_DELIVERY: 'Contrarreembolso',
}
