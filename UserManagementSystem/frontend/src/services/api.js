const API_BASE = import.meta.env.VITE_API_URL || '/api'

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`)
  }

  return data
}

export const checkHealth = () => request('/health')

export const getUsers = (page = 1, perPage = 10, sortBy = 'created_at', sortOrder = 'desc', search = '') => {
  const params = new URLSearchParams({
    page,
    per_page: perPage,
    sort_by: sortBy,
    sort_order: sortOrder,
  })
  if (search) params.append('search', search)
  return request(`/users?${params.toString()}`)
}

export const getUser = (id) => request(`/users/${id}`)

export const createUser = (user) =>
  request('/users', {
    method: 'POST',
    body: JSON.stringify(user),
  })

export const updateUser = (id, user) =>
  request(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(user),
  })

export const deleteUser = (id) =>
  request(`/users/${id}`, {
    method: 'DELETE',
  })

export const deleteMultipleUsers = (userIds) =>
  Promise.all(userIds.map(id => deleteUser(id)))

// Export data as CSV
export const exportUsersAsCSV = (users) => {
  const headers = ['ID', 'Name', 'Email', 'Phone', 'Role', 'Created At', 'Updated At']
  const rows = users.map(user => [
    user.id,
    user.name,
    user.email,
    user.phone,
    user.role,
    user.created_at,
    user.updated_at,
  ])

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv' })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `users_${new Date().toISOString().split('T')[0]}.csv`
  link.click()
  window.URL.revokeObjectURL(url)
}
