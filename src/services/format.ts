export function formatMoney(cents: number): string {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(cents / 100)
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' }).format(new Date(iso))
}

export const kindLabels = {
  PAINT: 'Tintas',
  ACCESSORY: 'Accesorios',
  EQUIPMENT: 'Equipamiento',
} as const
