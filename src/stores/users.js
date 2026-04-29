import { defineStore } from 'pinia'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '')
const usersEndpoint = import.meta.env.VITE_USERS_ENDPOINT || '/users'

function buildApiUrl(search = '') {
  const url = new URL(`${apiBaseUrl}${usersEndpoint}`)

  if (search.trim()) {
    url.searchParams.set('search', search.trim())
  }

  return url.toString()
}

function normalizeUsers(payload) {
  if (Array.isArray(payload)) {
    return payload
  }

  if (Array.isArray(payload?.data)) {
    return payload.data
  }

  if (Array.isArray(payload?.users)) {
    return payload.users
  }

  return []
}

export const useUsersStore = defineStore('users', {
  state: () => ({
    items: [],
    loading: false,
    error: '',
    actionError: '',
    actionMessage: '',
    saving: false,
    deletingId: null,
    search: '',
    apiUrl: buildApiUrl(),
  }),
  actions: {
    async fetchUsers(search = this.search) {
      this.loading = true
      this.error = ''
      this.search = search
      this.apiUrl = buildApiUrl(this.search)

      try {
        const response = await fetch(this.apiUrl, {
          headers: {
            Accept: 'application/json',
          },
        })

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }

        const payload = await response.json()
        this.items = normalizeUsers(payload)
      } catch (err) {
        this.items = []
        this.error = err instanceof Error ? err.message : 'Failed to load users.'
      } finally {
        this.loading = false
      }
    },
    async createUser(userData) {
      this.saving = true
      this.actionError = ''
      this.actionMessage = ''

      try {
        const response = await fetch(`${apiBaseUrl}${usersEndpoint}`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(userData),
        })

        if (!response.ok) {
          throw new Error(`Create failed with status ${response.status}`)
        }

        this.actionMessage = 'User created successfully.'
        await this.fetchUsers()
      } catch (err) {
        this.actionError = err instanceof Error ? err.message : 'Failed to create user.'
        throw err
      } finally {
        this.saving = false
      }
    },
    async updateUser(userId, userData) {
      this.saving = true
      this.actionError = ''
      this.actionMessage = ''

      try {
        const response = await fetch(`${apiBaseUrl}${usersEndpoint}/${userId}`, {
          method: 'PUT',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(userData),
        })

        if (!response.ok) {
          throw new Error(`Update failed with status ${response.status}`)
        }

        this.actionMessage = 'User updated successfully.'
        await this.fetchUsers()
      } catch (err) {
        this.actionError = err instanceof Error ? err.message : 'Failed to update user.'
        throw err
      } finally {
        this.saving = false
      }
    },
    async deleteUser(userId) {
      this.deletingId = userId
      this.actionError = ''
      this.actionMessage = ''

      try {
        const response = await fetch(`${apiBaseUrl}${usersEndpoint}/${userId}`, {
          method: 'DELETE',
          headers: {
            Accept: 'application/json',
          },
        })

        if (!response.ok) {
          throw new Error(`Delete failed with status ${response.status}`)
        }

        this.actionMessage = 'User deleted successfully.'
        await this.fetchUsers()
      } catch (err) {
        this.actionError = err instanceof Error ? err.message : 'Failed to delete user.'
        throw err
      } finally {
        this.deletingId = null
      }
    },
  },
})
