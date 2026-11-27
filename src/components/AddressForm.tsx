import { useState, type FormEvent } from 'react'
import type { AddressInput } from '../services/orderApi'

const empty: AddressInput = {
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  province: '',
  postalCode: '',
  isDefault: false,
}

export function AddressForm({ onSubmit }: { onSubmit: (input: AddressInput) => Promise<void> }) {
  const [form, setForm] = useState<AddressInput>(empty)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const set = (key: keyof AddressInput, value: string) => setForm((current) => ({ ...current, [key]: value }))

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    event.stopPropagation()
    setBusy(true)
    setError('')
    try {
      await onSubmit({ ...form, line2: form.line2?.trim() || undefined })
      setForm(empty)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la dirección.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="address-form">
      {error && <p className="alert alert-error">{error}</p>}
      <div className="form-grid">
        <label className="field"><span>Nombre completo</span><input value={form.fullName} onChange={(e) => set('fullName', e.target.value)} /></label>
        <label className="field"><span>Teléfono</span><input value={form.phone} onChange={(e) => set('phone', e.target.value)} /></label>
        <label className="field span-2"><span>Dirección</span><input value={form.line1} onChange={(e) => set('line1', e.target.value)} /></label>
        <label className="field span-2"><span>Piso, puerta… (opcional)</span><input value={form.line2 ?? ''} onChange={(e) => set('line2', e.target.value)} /></label>
        <label className="field"><span>Código postal</span><input value={form.postalCode} onChange={(e) => set('postalCode', e.target.value)} /></label>
        <label className="field"><span>Ciudad</span><input value={form.city} onChange={(e) => set('city', e.target.value)} /></label>
        <label className="field"><span>Provincia</span><input value={form.province} onChange={(e) => set('province', e.target.value)} /></label>
      </div>
      <button type="button" className="btn btn-soft" disabled={busy} onClick={submit}>
        {busy ? 'Guardando…' : 'Guardar dirección'}
      </button>
    </div>
  )
}
