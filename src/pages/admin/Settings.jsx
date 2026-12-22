import { useEffect, useState } from 'react'
import { useToast } from '../../components/ui/Toast'
import { getAdminSettings, saveAdminSettings } from '../../services/admin'

const FIELDS = [
  { key: 'brand_name',  label: 'Brand Name',     type: 'text', placeholder: 'Fresh and Pure' },
  { key: 'tagline',     label: 'Tagline',         type: 'text', placeholder: 'Cold-Pressed Goodness, Every Drop' },
  { key: 'whatsapp',    label: 'WhatsApp Number', type: 'text', placeholder: '919876543210 (country code + number, no + sign)' },
  { key: 'email',       label: 'Email',           type: 'email', placeholder: 'hello@freshandpure.in' },
  { key: 'address',     label: 'Address',         type: 'textarea', placeholder: '123, Oil Mill Road, Rajkot' },
  { key: 'instagram',   label: 'Instagram URL',   type: 'url', placeholder: 'https://instagram.com/…' },
  { key: 'facebook',    label: 'Facebook URL',    type: 'url', placeholder: 'https://facebook.com/…' },
  { key: 'youtube',     label: 'YouTube URL',     type: 'url', placeholder: 'https://youtube.com/…' },
]

export default function AdminSettings() {
  const toast = useToast()
  const [settings, setSettings] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getAdminSettings()
      .then(setSettings)
      .catch(err => toast.error('Failed to load settings'))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await saveAdminSettings(settings)
      toast.success('Settings saved! Changes will reflect on the site immediately.')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="space-y-4">
      <div className="skeleton h-8 w-48 rounded-xl" />
      {[1,2,3,4,5].map(i => <div key={i} className="skeleton h-16 rounded-xl" />)}
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-gray-900">Site Settings</h1>
        <p className="text-gray-500 text-sm">Changes take effect immediately on the public site.</p>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {FIELDS.map(f => (
            <div key={f.key}>
              <label className="input-label">{f.label}</label>
              {f.type === 'textarea' ? (
                <textarea rows={3} placeholder={f.placeholder} value={settings[f.key] || ''}
                  onChange={e => setSettings(p => ({ ...p, [f.key]: e.target.value }))}
                  className="input resize-none" />
              ) : (
                <input type={f.type} placeholder={f.placeholder} value={settings[f.key] || ''}
                  onChange={e => setSettings(p => ({ ...p, [f.key]: e.target.value }))}
                  className="input" />
              )}
              {f.key === 'whatsapp' && (
                <p className="input-error text-amber-600">
                  ⚠️ Include country code without +. Example: 919876543210 for India.
                </p>
              )}
            </div>
          ))}

          <div className="pt-2">
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? 'Saving…' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
