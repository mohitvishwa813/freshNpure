// src/pages/Account.jsx – Customer "My Account" page
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/ui/Toast'

export default function Account() {
  const { user, updateProfile, logout } = useAuth()
  const toast = useToast()
  const [tab, setTab] = useState('profile')
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' })
  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' })
  const [saving, setSaving] = useState(false)

  const handleProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateProfile({ name: form.name, phone: form.phone })
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handlePassword = async (e) => {
    e.preventDefault()
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    setSaving(true)
    try {
      await updateProfile({ oldPassword: pwForm.oldPassword, newPassword: pwForm.newPassword })
      toast.success('Password changed!')
      setPwForm({ oldPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-brand-cream pt-24 pb-16">
      <div className="container-main max-w-2xl">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-brand-green-700 text-white flex items-center justify-center
                          font-heading font-bold text-2xl">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold text-deep-green">My Account</h1>
            <p className="text-gray-500 text-sm">{user?.email}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 bg-white rounded-2xl p-1.5 shadow-card mb-6">
          {[['profile', 'Profile'], ['password', 'Change Password']].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                tab === key ? 'bg-brand-green-700 text-white shadow' : 'text-gray-500 hover:text-gray-700'
              }`}>
              {label}
            </button>
          ))}
        </div>

        <div className="card p-6">
          {tab === 'profile' && (
            <form onSubmit={handleProfile} className="space-y-4">
              <h2 className="font-heading font-semibold text-lg text-deep-green mb-4">Profile Details</h2>
              <div>
                <label htmlFor="acc-name" className="input-label">Full Name</label>
                <input id="acc-name" type="text" value={form.name} required
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="input" />
              </div>
              <div>
                <label htmlFor="acc-email" className="input-label">Email</label>
                <input id="acc-email" type="email" value={user?.email || ''} disabled
                  className="input bg-gray-50 text-gray-400 cursor-not-allowed" />
              </div>
              <div>
                <label htmlFor="acc-phone" className="input-label">Phone</label>
                <input id="acc-phone" type="tel" value={form.phone}
                  onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className="input" />
              </div>
              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </form>
          )}

          {tab === 'password' && (
            <form onSubmit={handlePassword} className="space-y-4">
              <h2 className="font-heading font-semibold text-lg text-deep-green mb-4">Change Password</h2>
              <div>
                <label htmlFor="old-pw" className="input-label">Current Password</label>
                <input id="old-pw" type="password" required value={pwForm.oldPassword}
                  onChange={e => setPwForm(p => ({ ...p, oldPassword: e.target.value }))} className="input" />
              </div>
              <div>
                <label htmlFor="new-pw" className="input-label">New Password</label>
                <input id="new-pw" type="password" required minLength={8} value={pwForm.newPassword}
                  onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))} className="input" />
              </div>
              <div>
                <label htmlFor="conf-pw" className="input-label">Confirm New Password</label>
                <input id="conf-pw" type="password" required value={pwForm.confirmPassword}
                  onChange={e => setPwForm(p => ({ ...p, confirmPassword: e.target.value }))} className="input" />
              </div>
              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving ? 'Saving…' : 'Change Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  )
}
