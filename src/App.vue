<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useUsersStore } from './stores/users'

const usersStore = useUsersStore()
const { items, loading, error, apiUrl, actionError, actionMessage, saving, deletingId } = storeToRefs(usersStore)
const searchInput = ref(usersStore.search)
const editingId = ref(null)
const createForm = reactive({
  name: '',
  email: '',
  age: '',
})
const editForm = reactive({
  name: '',
  email: '',
  age: '',
})

const users = computed(() => items.value)

function formatDate(value) {
  if (!value) {
    return '-'
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function submitSearch() {
  editingId.value = null
  usersStore.fetchUsers(searchInput.value)
}

function resetCreateForm() {
  createForm.name = ''
  createForm.email = ''
  createForm.age = ''
}

async function submitCreate() {
  await usersStore.createUser({
    name: createForm.name.trim(),
    email: createForm.email.trim(),
    age: Number(createForm.age),
  })

  resetCreateForm()
}

function startEdit(user) {
  editingId.value = user.id
  editForm.name = user.name
  editForm.email = user.email
  editForm.age = String(user.age)
}

function cancelEdit() {
  editingId.value = null
  editForm.name = ''
  editForm.email = ''
  editForm.age = ''
}

async function submitEdit(userId) {
  await usersStore.updateUser(userId, {
    name: editForm.name.trim(),
    email: editForm.email.trim(),
    age: Number(editForm.age),
  })

  cancelEdit()
}

async function removeUser(user) {
  const confirmed = window.confirm(`Delete user "${user.name}"?`)

  if (!confirmed) {
    return
  }

  if (editingId.value === user.id) {
    cancelEdit()
  }

  await usersStore.deleteUser(user.id)
}

onMounted(() => {
  usersStore.fetchUsers()
})
</script>

<template>
  <main class="bg-body-tertiary min-vh-100 py-4">
    <div class="container">
      <div class="card shadow-sm border-0">
        <div class="card-body p-4 p-lg-5">
          <div class="d-flex flex-column flex-lg-row justify-content-between gap-3 mb-4">
            <div>
              <p class="text-primary text-uppercase small mb-2">User Management</p>
              <h1 class="h2 mb-2">Users</h1>
              <p class="text-body-secondary mb-0">
                Showing data from <code>{{ apiUrl }}</code>
              </p>
            </div>

            <div class="d-flex align-items-start">
              <button class="btn btn-dark" type="button" @click="usersStore.fetchUsers()" :disabled="loading">
                {{ loading ? 'Loading...' : 'Refresh' }}
              </button>
            </div>
          </div>

          <div class="card border mb-4">
            <div class="card-body">
              <h2 class="h5 mb-3">Add User</h2>
              <form class="row g-3" @submit.prevent="submitCreate">
                <div class="col-12 col-lg-4">
                  <label class="form-label">Name</label>
                  <input v-model="createForm.name" class="form-control" type="text" required />
                </div>
                <div class="col-12 col-lg-4">
                  <label class="form-label">Email</label>
                  <input v-model="createForm.email" class="form-control" type="email" required />
                </div>
                <div class="col-12 col-lg-2">
                  <label class="form-label">Age</label>
                  <input v-model="createForm.age" class="form-control" type="number" min="0" required />
                </div>
                <div class="col-12 col-lg-2 d-flex align-items-end">
                  <button class="btn btn-success w-100" type="submit" :disabled="saving">
                    {{ saving ? 'Saving...' : 'Add User' }}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <form class="row g-2 mb-4" @submit.prevent="submitSearch">
            <div class="col-12 col-lg">
              <input
                v-model="searchInput"
                class="form-control"
                type="text"
                placeholder="Search by name or email"
              />
            </div>
            <div class="col-12 col-lg-auto">
              <button class="btn btn-primary w-100" type="submit" :disabled="loading">Search</button>
            </div>
          </form>

          <div v-if="actionMessage" class="alert alert-success">{{ actionMessage }}</div>
          <div v-if="actionError" class="alert alert-danger">{{ actionError }}</div>
          <div v-if="error" class="alert alert-danger mb-0">{{ error }}</div>
          <div v-else-if="loading" class="alert alert-secondary mb-0">Loading users...</div>
          <div v-else-if="users.length === 0" class="alert alert-secondary mb-0">
            No users returned by the API.
          </div>

          <div v-else class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Age</th>
                  <th scope="col">Created At</th>
                  <th scope="col">Updated At</th>
                  <th scope="col" class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                <template v-for="user in users" :key="user.id">
                  <tr>
                    <td>{{ user.id }}</td>
                    <td>{{ user.name }}</td>
                    <td>{{ user.email }}</td>
                    <td>{{ user.age }}</td>
                    <td>{{ formatDate(user.created_at) }}</td>
                    <td>{{ formatDate(user.updated_at) }}</td>
                    <td>
                      <div class="d-flex justify-content-end gap-2">
                        <button class="btn btn-sm btn-outline-primary" type="button" @click="startEdit(user)">
                          Edit
                        </button>
                        <button
                          class="btn btn-sm btn-outline-danger"
                          type="button"
                          @click="removeUser(user)"
                          :disabled="deletingId === user.id"
                        >
                          {{ deletingId === user.id ? 'Deleting...' : 'Delete' }}
                        </button>
                      </div>
                    </td>
                  </tr>

                  <tr v-if="editingId === user.id">
                    <td colspan="7" class="bg-body-secondary-subtle">
                      <form class="row g-3" @submit.prevent="submitEdit(user.id)">
                        <div class="col-12 col-lg-4">
                          <label class="form-label">Name</label>
                          <input v-model="editForm.name" class="form-control" type="text" required />
                        </div>
                        <div class="col-12 col-lg-4">
                          <label class="form-label">Email</label>
                          <input v-model="editForm.email" class="form-control" type="email" required />
                        </div>
                        <div class="col-12 col-lg-2">
                          <label class="form-label">Age</label>
                          <input v-model="editForm.age" class="form-control" type="number" min="0" required />
                        </div>
                        <div class="col-12 col-lg-2 d-flex align-items-end gap-2">
                          <button class="btn btn-primary flex-fill" type="submit" :disabled="saving">
                            {{ saving ? 'Saving...' : 'Save' }}
                          </button>
                          <button class="btn btn-outline-secondary" type="button" @click="cancelEdit" :disabled="saving">
                            Cancel
                          </button>
                        </div>
                      </form>
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
