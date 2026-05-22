'use client'
import { useState, useEffect } from 'react'

interface Service {
  id: number
  name: string
}

interface FormData {
  name: string
  phone: string
  city: string
  serviceId: string
  description: string
}

function validate(form: FormData) {
  const errors: Record<string, string> = {}
  if (!form.name.trim() || form.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters'
  }
  if (!/^[6-9]\d{9}$/.test(form.phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number'
  }
  if (!form.city.trim() || form.city.trim().length < 2) {
    errors.city = 'City must be at least 2 characters'
  }
  if (!form.serviceId) {
    errors.serviceId = 'Please select a service'
  }
  if (!form.description.trim() || form.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters'
  }
  return errors
}

export default function RequestService() {
  const [services, setServices] = useState<Service[]>([])
  const [form, setForm] = useState({
    name: '', phone: '', city: '', serviceId: '', description: ''
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch('/api/services')
      .then(r => r.json())
      .then(setServices)
  }, [])

  function handleBlur(field: string) {
    setTouched(prev => ({ ...prev, [field]: true }))
    setErrors(validate(form))
  }

  function handleChange(field: string, value: string) {
    const updated = { ...form, [field]: value }
    setForm(updated)
    if (touched[field]) {
      setErrors(validate(updated))
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const allTouched = { name: true, phone: true, city: true, serviceId: true, description: true }
    setTouched(allTouched)
    const validationErrors = validate(form)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setStatus('loading')
    setMessage('')

    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, serviceId: parseInt(form.serviceId) }),
    })

    const data = await res.json()

    if (res.ok) {
      setStatus('success')
      setMessage('Your service request has been submitted successfully!')
      setForm({ name: '', phone: '', city: '', serviceId: '', description: '' })
      setTouched({})
      setErrors({})
    } else {
      setStatus('error')
      setMessage(data.error || 'Something went wrong.')
    }
  }

  return (
    <div className="max-w-lg mx-auto p-8">
      <h1 className="text-2xl font-bold text-blue-700 mb-6">Request a Service</h1>

      {status === 'success' && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {message}
        </div>
      )}
      {status === 'error' && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
          {touched.name && errors.name && <p className="text-red-500 text-xs mb-1">{errors.name}</p>}
          <input
            type="text"
            value={form.name}
            onChange={e => handleChange('name', e.target.value)}
            onBlur={() => handleBlur('name')}
            className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${touched.name && errors.name ? 'border-red-400' : 'border-gray-300'}`}
            placeholder="John Doe"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
          {touched.phone && errors.phone && <p className="text-red-500 text-xs mb-1">{errors.phone}</p>}
          <input
            type="tel"
            value={form.phone}
            onChange={e => handleChange('phone', e.target.value)}
            onBlur={() => handleBlur('phone')}
            maxLength={10}
            className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${touched.phone && errors.phone ? 'border-red-400' : 'border-gray-300'}`}
            placeholder="9999999999"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
          {touched.city && errors.city && <p className="text-red-500 text-xs mb-1">{errors.city}</p>}
          <input
            type="text"
            value={form.city}
            onChange={e => handleChange('city', e.target.value)}
            onBlur={() => handleBlur('city')}
            className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${touched.city && errors.city ? 'border-red-400' : 'border-gray-300'}`}
            placeholder="Mumbai"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Service Type</label>
          {touched.serviceId && errors.serviceId && <p className="text-red-500 text-xs mb-1">{errors.serviceId}</p>}
          <select
            value={form.serviceId}
            onChange={e => handleChange('serviceId', e.target.value)}
            onBlur={() => handleBlur('serviceId')}
            className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${touched.serviceId && errors.serviceId ? 'border-red-400' : 'border-gray-300'}`}
          >
            <option value="">Select a service</option>
            {services.map((s: Service) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          {touched.description && errors.description && <p className="text-red-500 text-xs mb-1">{errors.description}</p>}
          <textarea
            value={form.description}
            onChange={e => handleChange('description', e.target.value)}
            onBlur={() => handleBlur('description')}
            className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${touched.description && errors.description ? 'border-red-400' : 'border-gray-300'}`}
            rows={4}
            placeholder="Describe your service requirement (at least 10 characters)..."
          />
        </div>

        <button
          type="submit"
          disabled={status === 'loading'}
          className="bg-blue-700 text-white py-3 rounded-lg hover:bg-blue-800 font-medium disabled:opacity-50"
        >
          {status === 'loading' ? 'Submitting...' : 'Submit Request'}
        </button>
      </form>
    </div>
  )
}