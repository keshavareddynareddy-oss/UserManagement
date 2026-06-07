import { useCallback, useEffect, useMemo, useState } from 'react'
import ConfirmDialog from './components/ConfirmDialog'
import Navbar from './components/Navbar'
import SearchBar from './components/SearchBar'
import StatsBar from './components/StatsBar'
import Toast from './components/Toast'
import UserDetail from './components/UserDetail'
import UserForm from './components/UserForm'
import UserList from './components/UserList'
import * as api from './services/api'
import './App.css'

const TOAST_DURATION = 4000

export default function App() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [editingUser, setEditingUser] = useState(null)
  const [viewingUserId, setViewingUserId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bannerError, setBannerError] = useState('')
  const [apiStatus, setApiStatus] = useState('checking')
  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), TOAST_DURATION)
    return () => clearTimeout(timer)
  }, [toast])

  const checkApi = useCallback(async () => {
    try {
      await api.checkHealth()
      setApiStatus('online')
      return true
    } catch {
      setApiStatus('offline')
      return false
    }
  }, [])

  const loadUsers = useCallback(async () => {
    setIsLoading(true)
    setBannerError('')
    const online = await checkApi()
    if (!online) {
      setBannerError('Cannot reach the API. Start the Flask backend on port 5000, then retry.')
      setUsers([])
      setIsLoading(false)
      return
    }
    try {
      const data = await api.getUsers()
      setUsers(data)
    } catch (err) {
      setBannerError(err.message)
      setUsers([])
    } finally {
      setIsLoading(false)
    }
  }, [checkApi])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return users
    return users.filter((user) =>
      [user.name, user.email, user.phone, user.role].join(' ').toLowerCase().includes(query),
    )
  }, [users, search])

  const scrollToForm = () => {
    document.getElementById('user-form-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleCreateOrUpdate = async (formData) => {
    setIsSubmitting(true)
    setBannerError('')
    try {
      if (editingUser) {
        await api.updateUser(editingUser.id, formData)
        setEditingUser(null)
        showToast(`Profile updated for ${formData.name}.`)
      } else {
        await api.createUser(formData)
        showToast(`User ${formData.name} created successfully.`)
      }
      await loadUsers()
    } catch (err) {
      throw err
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setIsSubmitting(true)
    setBannerError('')
    try {
      await api.deleteUser(deleteTarget.id)
      if (editingUser?.id === deleteTarget.id) setEditingUser(null)
      if (viewingUserId === deleteTarget.id) setViewingUserId(null)
      showToast(`${deleteTarget.name} was removed from the directory.`)
      setDeleteTarget(null)
      await loadUsers()
    } catch (err) {
      setBannerError(err.message)
      showToast(err.message, 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="app">
      <Navbar apiStatus={apiStatus} userCount={users.length} />

      <main className="main">
        <div className="main__inner">
          <header className="page-header">
            <div>
              <h2 className="page-header__title">Dashboard</h2>
              <p className="page-header__subtitle">
                Manage user profiles synced with your Flask API and SQLite database.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setEditingUser(null)
                scrollToForm()
              }}
            >
              + New user
            </button>
          </header>

          <StatsBar users={users} isLoading={isLoading} />

          {bannerError && (
            <div className="banner banner-error" role="alert">
              <div>
                <strong>Connection issue</strong>
                <p>{bannerError}</p>
              </div>
              <button type="button" className="btn btn-secondary btn-small" onClick={loadUsers}>
                Retry
              </button>
            </div>
          )}

          <div className="layout">
            <UserForm
              user={editingUser}
              onSubmit={handleCreateOrUpdate}
              onCancel={() => setEditingUser(null)}
              isSubmitting={isSubmitting}
            />

            <div className="list-panel">
              <SearchBar
                value={search}
                onChange={setSearch}
                resultCount={filteredUsers.length}
                totalCount={users.length}
              />
              <UserList
                users={filteredUsers}
                onView={setViewingUserId}
                onEdit={(user) => {
                  setViewingUserId(null)
                  setEditingUser(user)
                  scrollToForm()
                }}
                onDelete={setDeleteTarget}
                isLoading={isLoading}
              />
            </div>
          </div>
        </div>
      </main>

      <UserDetail
        userId={viewingUserId}
        onClose={() => setViewingUserId(null)}
        onEdit={setEditingUser}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete user profile?"
        message={
          deleteTarget
            ? `This will permanently remove ${deleteTarget.name} from the database. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete user"
        onConfirm={handleConfirmDelete}
        onCancel={() => !isSubmitting && setDeleteTarget(null)}
        isLoading={isSubmitting}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}
