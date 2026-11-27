/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type CartItem = { variantId: string; quantity: number }

type CartContextValue = {
  items: CartItem[]
  count: number
  add: (variantId: string, quantity?: number) => void
  setQuantity: (variantId: string, quantity: number) => void
  remove: (variantId: string) => void
  clear: () => void
}

const STORAGE_KEY = 'adrianadecor.cart'
const CartContext = createContext<CartContextValue | null>(null)

function load(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as CartItem[]
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const add = useCallback((variantId: string, quantity = 1) => {
    setItems((current) => {
      const existing = current.find((item) => item.variantId === variantId)
      if (!existing) return [...current, { variantId, quantity }]
      return current.map((item) =>
        item.variantId === variantId ? { ...item, quantity: Math.min(item.quantity + quantity, 99) } : item,
      )
    })
  }, [])

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    setItems((current) =>
      quantity <= 0
        ? current.filter((item) => item.variantId !== variantId)
        : current.map((item) => (item.variantId === variantId ? { ...item, quantity: Math.min(quantity, 99) } : item)),
    )
  }, [])

  const remove = useCallback((variantId: string) => {
    setItems((current) => current.filter((item) => item.variantId !== variantId))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(
    () => ({ items, count: items.reduce((sum, item) => sum + item.quantity, 0), add, setQuantity, remove, clear }),
    [items, add, setQuantity, remove, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart debe usarse dentro de CartProvider')
  return context
}
