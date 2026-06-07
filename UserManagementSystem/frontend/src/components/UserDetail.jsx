import { useEffect, useState } from 'react'
import * as api from '../services/api'

function formatDate(iso) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  } catch {
    return iso
  }
}

function getInitials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export default function UserDetail({ userId, onClose, onEdit }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!userId) return

    let cancelled = false
    setIsLoading(true)
    setError('')
    setUser(null)

    api
      .getUser(userId)
      .then((data) => {
        if (!cancelled) setUser(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    if (userId) {
      document.addEventListener('keydown', onKey)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [userId, onClose])

  if (!userId) return null

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <div
        className="user-detail card card--elevated"
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="user-detail__header">
          {user && !isLoading && (
            <span className="avatar avatar--lg" aria-hidden="true">
              {getInitials(user.name)}
            </span>
          )}
          <div className="user-detail__titles">
            <span className="card__eyebrow">Profile detail</span>
            <h2 id="user-detail-title">{user?.name ?? 'User profile'}</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {isLoading && (
          <div className="user-detail__loading">
            <span className="btn__spinner btn__spinner--lg" aria-hidden="true" />
            <p>Loading from server…</p>
          </div>
        )}

        {error && !isLoading && (
          <div className="user-detail__error">
            <p>{error}</p>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        )}

        {user && !isLoading && (
          <>
            <dl className="user-detail__grid">
              <div>
                <dt>User ID</dt>
                <dd>#{user.id}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${user.email}`} className="table-link">
                    {user.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{user.phone || '—'}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>
                  <span className={`role-badge role-${user.role.toLowerCase()}`}>{user.role}</span>
                </dd>
              </div>
              <div>
                <dt>Created</dt>
                <dd>{formatDate(user.created_at)}</dd>
              </div>
              <div>
                <dt>Last updated</dt>
                <dd>{formatDate(user.updated_at)}</dd>
              </div>
            </dl>
            <div className="user-detail__actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onEdit(user)
                  onClose()
                }}
              >
                Edit profile
              </button>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Close
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
