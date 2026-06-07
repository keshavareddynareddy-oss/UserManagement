import { useCallback, useEffect, useState } from 'react'
import ConfirmDialog from './components/ConfirmDialog'
import Navbar from './components/Navbar'
import Pagination from './components/Pagination'
import SearchBar from './components/SearchBar'
import SortControls from './components/SortControls'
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
  const [pagination, setPagination] = useState({ page: 1, per_page: 10, total: 0, total_pages: 1 })
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('created_at')
  const [sortOrder, setSortOrder] = useState('desc')
  const [editingUser, setEditingUser] = useState(null)
  const [viewingUserId, setViewingUserId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [selectedUsers, setSelectedUsers] = useState(new Set())
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bannerError, setBannerError] = useState('')
  const [apiStatus, setApiStatus] = useState('checking')
  const [toast, setToast] = useState(null)
  const [isDarkMode, setIsDarkMode] = useState(false)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), TOAST_DURATION)
    return () => clearTimeout(timer)
  }, [toast])

  // Apply dark mode
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark-mode')
    } else {
      document.documentElement.classList.remove('dark-mode')
    }
  }, [isDarkMode])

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
      setPagination({ page: 1, per_page: 10, total: 0, total_pages: 1 })
      setIsLoading(false)
      return
    }
    try {
      const data = await api.getUsers(pagination.page, pagination.per_page, sortBy, sortOrder, search)
      setUsers(data.data || [])
      setPagination(data.pagination || { page: 1, per_page: 10, total: 0, total_pages: 1 })
    } catch (err) {
      setBannerError(err.message)
      setUsers([])
      setPagination({ page: 1, per_page: 10, total: 0, total_pages: 1 })
    } finally {
      setIsLoading(false)
    }
  }, [checkApi, pagination.page, pagination.per_page, sortBy, sortOrder, search])

  useEffect(() => {
    const timer = setTimeout(() => loadUsers(), 300) // Debounce search
    return () => clearTimeout(timer)
  }, [loadUsers])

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
      setPagination({ ...pagination, page: 1 })
      await loadUsers()
    } catch (err) {
      setBannerError(err.message)
      showToast(err.message, 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setIsSubmitting(true)
    setBannerError('')
    try {
      if (deleteTarget.isMultiple) {
        await api.deleteMultipleUsers(Array.from(selectedUsers))
        showToast(`${selectedUsers.size} users were removed from the directory.`)
        setSelectedUsers(new Set())
      } else {
        await api.deleteUser(deleteTarget.id)
        showToast(`${deleteTarget.name} was removed from the directory.`)
      }
      if (editingUser?.id === deleteTarget.id) setEditingUser(null)
      if (viewingUserId === deleteTarget.id) setViewingUserId(null)
      setDeleteTarget(null)
      setPagination({ ...pagination, page: 1 })
      await loadUsers()
    } catch (err) {
      setBannerError(err.message)
      showToast(err.message, 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handlePageChange = (newPage) => {
    setPagination({ ...pagination, page: newPage })
  }

  const handleSortChange = (newSortBy, newSortOrder) => {
    setSortBy(newSortBy)
    setSortOrder(newSortOrder)
    setPagination({ ...pagination, page: 1 })
  }

  const handleToggleUserSelection = (userId) => {
    const newSelected = new Set(selectedUsers)
    if (newSelected.has(userId)) {
      newSelected.delete(userId)
    } else {
      newSelected.add(userId)
    }
    setSelectedUsers(newSelected)
  }

  const handleSelectAll = () => {
    if (selectedUsers.size === users.length) {
      setSelectedUsers(new Set())
    } else {
      setSelectedUsers(new Set(users.map(u => u.id)))
    }
  }

  return (
    <div className={`app ${isDarkMode ? 'dark-mode' : ''}`}>
      <Navbar
        apiStatus={apiStatus}
        userCount={pagination.total}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
      />

      <main className="main">
        <div className="main__inner">
          <header className="page-header">
            <div>
              <h2 className="page-header__title">Dashboard</h2>
              <p className="page-header__subtitle">
                Manage user profiles synced with your Flask API and SQLite database.
              </p>
            </div>
            <div className="header-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => api.exportUsersAsCSV(users)}
                disabled={users.length === 0}
                title="Export all users as CSV"
              >
                ↓ Export CSV
              </button>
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
            </div>
          </header>

          <StatsBar users={users} total={pagination.total} isLoading={isLoading} />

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
                resultCount={users.length}
                totalCount={pagination.total}
              />

              <SortControls sortBy={sortBy} sortOrder={sortOrder} onSortChange={handleSortChange} />

              {users.length === 0 && !isLoading && (
                <div className="empty-state">
                  <p className="empty-state__title">No users found</p>
                  <p className="empty-state__message">
                    {search ? 'Try adjusting your search criteria' : 'Create your first user to get started'}
                  </p>
                </div>
              )}

              {isLoading && (
                <div className="loading-state">
                  <div className="spinner"></div>
                  <p>Loading users...</p>
                </div>
              )}

              {users.length > 0 && (
                <>
                  <UserList
                    users={users}
                    selectedUsers={selectedUsers}
                    onToggleSelection={handleToggleUserSelection}
                    onSelectAll={handleSelectAll}
                    onView={setViewingUserId}
                    onEdit={(user) => {
                      setViewingUserId(null)
                      setEditingUser(user)
                      scrollToForm()
                    }}
                    onDelete={(user) => {
                      setDeleteTarget({ ...user, isMultiple: false })
                    }}
                    isLoading={isLoading}
                  />

                  {selectedUsers.size > 0 && (
                    <div className="bulk-actions">
                      <p>{selectedUsers.size} user(s) selected</p>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => setDeleteTarget({ isMultiple: true })}
                      >
                        🗑️ Delete Selected
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setSelectedUsers(new Set())}
                      >
                        Clear Selection
                      </button>
                    </div>
                  )}

                  <Pagination
                    current={pagination.page}
                    total={pagination.total_pages}
                    onPageChange={handlePageChange}
                  />
                </>
              )}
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
        title={deleteTarget?.isMultiple ? 'Delete selected users?' : 'Delete user profile?'}
        message={
          deleteTarget
            ? deleteTarget.isMultiple
              ? `This will permanently remove ${selectedUsers.size} users from the database. This action cannot be undone.`
              : `This will permanently remove ${deleteTarget.name} from the database. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => !isSubmitting && setDeleteTarget(null)}
        isLoading={isSubmitting}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}
