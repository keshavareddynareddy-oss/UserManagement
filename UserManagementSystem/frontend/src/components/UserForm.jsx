import { useEffect, useState } from 'react'

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  role: 'User',
}

export default function UserForm({ user, onSubmit, onCancel, isSubmitting }) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const isEditing = Boolean(user)

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        role: user.role || 'User',
      })
    } else {
      setForm(emptyForm)
    }
    setError('')
  }, [user])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await onSubmit(form)
      if (!isEditing) {
        setForm(emptyForm)
      }
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="user-form card card--elevated" id="user-form-panel">
      <div className="card__header">
        <div>
          <span className="card__eyebrow">{isEditing ? 'Update record' : 'New record'}</span>
          <h2>{isEditing ? 'Edit user profile' : 'Create user profile'}</h2>
        </div>
        {isEditing && (
          <button type="button" className="btn btn-ghost btn-small" onClick={onCancel} disabled={isSubmitting}>
            Clear
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="user-form__body">
        <div className="form-grid">
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="Jane Doe"
              autoComplete="name"
            />
          </div>
          <div className="field">
            <label htmlFor="email">Work email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="jane@company.com"
              autoComplete="email"
            />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="+1 (555) 000-0000"
              autoComplete="tel"
            />
          </div>
          <div className="field">
            <label htmlFor="role">Access role</label>
            <select id="role" name="role" value={form.role} onChange={handleChange}>
              <option value="User">User</option>
              <option value="Manager">Manager</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <span className="btn__spinner" aria-hidden="true" />
                Saving…
              </>
            ) : isEditing ? (
              'Save changes'
            ) : (
              'Create user'
            )}
          </button>
          {isEditing && (
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
