<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { api, userRoles, type CreateUserPayload, type User, type UserRole } from '@/lib/api'
import { formatDate, userRoleLabels } from '@/lib/format'

const users = ref<User[]>([])
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const success = ref('')
const editingId = ref<number | null>(null)
const filters = reactive<{ role: '' | UserRole; active: '' | 'true' | 'false' }>({
  role: '',
  active: '',
})
const form = reactive<CreateUserPayload & { active: boolean }>({
  name: '',
  email: '',
  role: 'member',
  active: true,
})

function resetForm() {
  editingId.value = null
  form.name = ''
  form.email = ''
  form.role = 'member'
  form.active = true
}

async function loadUsers() {
  loading.value = true
  error.value = ''

  try {
    users.value = await api.listUsers(filters)
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'No s’han pogut carregar els usuaris'
  } finally {
    loading.value = false
  }
}

async function saveUser() {
  saving.value = true
  error.value = ''
  success.value = ''

  try {
    if (editingId.value === null) {
      await api.createUser({ name: form.name, email: form.email, role: form.role })
      success.value = 'Usuari creat correctament'
    } else {
      await api.updateUser(editingId.value, { ...form })
      success.value = 'Usuari actualitzat correctament'
    }

    resetForm()
    await loadUsers()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'No s’ha pogut desar l’usuari'
  } finally {
    saving.value = false
  }
}

function editUser(user: User) {
  editingId.value = user.id
  form.name = user.name
  form.email = user.email
  form.role = user.role
  form.active = user.active
}

async function toggleUser(user: User) {
  error.value = ''
  success.value = ''

  try {
    await api.updateUser(user.id, { active: !user.active })
    success.value = user.active ? 'Usuari desactivat' : 'Usuari activat'
    await loadUsers()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'No s’ha pogut actualitzar l’usuari'
  }
}

async function removeUser(user: User) {
  if (!confirm(`Vols eliminar "${user.name}"?`)) {
    return
  }

  error.value = ''
  success.value = ''

  try {
    await api.deleteUser(user.id)
    success.value = 'Usuari eliminat'
    await loadUsers()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'No s’ha pogut eliminar l’usuari'
  }
}

onMounted(loadUsers)
</script>

<template>
  <section class="grid gap-6 lg:grid-cols-[0.42fr_0.58fr]">
    <div class="space-y-6">
      <div>
        <p class="text-sm font-semibold uppercase tracking-normal text-teal-700">Usuaris</p>
        <h1 class="mt-1 text-3xl font-bold tracking-normal text-slate-950">Equip</h1>
      </div>

      <form class="panel space-y-4 p-5" @submit.prevent="saveUser">
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-lg font-bold text-slate-950">
            {{ editingId === null ? 'Nou usuari' : 'Editar usuari' }}
          </h2>
          <button v-if="editingId !== null" type="button" class="btn-secondary" @click="resetForm">
            Cancel·lar
          </button>
        </div>

        <label class="block text-sm font-semibold text-slate-700">
          Nom
          <input v-model="form.name" class="field mt-1" required placeholder="Ada Lovelace" />
        </label>

        <label class="block text-sm font-semibold text-slate-700">
          Email
          <input
            v-model="form.email"
            class="field mt-1"
            required
            type="email"
            placeholder="ada@example.com"
          />
        </label>

        <label class="block text-sm font-semibold text-slate-700">
          Rol
          <select v-model="form.role" class="field mt-1" required>
            <option v-for="role in userRoles" :key="role" :value="role">
              {{ userRoleLabels[role] }}
            </option>
          </select>
        </label>

        <label
          v-if="editingId !== null"
          class="flex items-center gap-3 text-sm font-semibold text-slate-700"
        >
          <input
            v-model="form.active"
            type="checkbox"
            class="size-4 rounded border-slate-300 text-teal-700"
          />
          Actiu
        </label>

        <button class="btn-primary w-full" :disabled="saving">
          {{ saving ? 'Desant...' : editingId === null ? 'Crear usuari' : 'Desar canvis' }}
        </button>
      </form>
    </div>

    <div class="space-y-4">
      <div class="panel p-5">
        <div class="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <select v-model="filters.role" class="field" @change="loadUsers">
            <option value="">Tots els rols</option>
            <option v-for="role in userRoles" :key="role" :value="role">
              {{ userRoleLabels[role] }}
            </option>
          </select>
          <select v-model="filters.active" class="field" @change="loadUsers">
            <option value="">Tots els estats</option>
            <option value="true">Actius</option>
            <option value="false">Inactius</option>
          </select>
          <button class="btn-secondary" type="button" @click="loadUsers">Actualitzar</button>
        </div>
      </div>

      <div
        v-if="error"
        class="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
      >
        {{ error }}
      </div>
      <div
        v-if="success"
        class="rounded-md border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800"
      >
        {{ success }}
      </div>

      <section class="panel overflow-hidden">
        <div class="border-b border-slate-200 px-5 py-4">
          <h2 class="text-lg font-bold text-slate-950">Llistat</h2>
        </div>
        <div v-if="loading" class="p-5 text-sm text-slate-500">Carregant...</div>
        <div v-else-if="users.length === 0" class="p-5 text-sm text-slate-500">
          Cap usuari trobat.
        </div>
        <div v-else class="divide-y divide-slate-100">
          <article
            v-for="user in users"
            :key="user.id"
            class="grid gap-4 px-5 py-4 xl:grid-cols-[1fr_auto]"
          >
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="font-bold text-slate-950">{{ user.name }}</h3>
                <span class="badge bg-slate-100 text-slate-700">{{
                  userRoleLabels[user.role]
                }}</span>
                <span
                  class="badge"
                  :class="user.active ? 'bg-teal-50 text-teal-800' : 'bg-slate-100 text-slate-500'"
                >
                  {{ user.active ? 'Actiu' : 'Inactiu' }}
                </span>
              </div>
              <p class="mt-1 text-sm text-slate-600">
                {{ user.email }} · Creat {{ formatDate(user.createdAt) }}
              </p>
            </div>
            <div class="flex flex-wrap gap-2 xl:justify-end">
              <button class="btn-secondary" type="button" @click="editUser(user)">Editar</button>
              <button class="btn-secondary" type="button" @click="toggleUser(user)">
                {{ user.active ? 'Desactivar' : 'Activar' }}
              </button>
              <button class="btn-danger" type="button" @click="removeUser(user)">Eliminar</button>
            </div>
          </article>
        </div>
      </section>
    </div>
  </section>
</template>
