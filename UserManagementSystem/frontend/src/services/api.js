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

export const getUsers = () => request('/users')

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
