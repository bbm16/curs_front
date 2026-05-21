<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { api, type Resource, type User } from '@/lib/api'
import { assignedUserName, resourceStatusLabels, resourceTypeLabels } from '@/lib/format'

const resources = ref<Resource[]>([])
const users = ref<User[]>([])
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const success = ref('')
const command = ref('')
const assignment = reactive({
  resourceId: '',
  userId: '',
})

const availableResources = computed(() =>
  resources.value.filter((resource) => resource.status === 'available'),
)
const assignedResources = computed(() =>
  resources.value.filter((resource) => resource.status === 'assigned'),
)
const activeUsers = computed(() => users.value.filter((user) => user.active))

async function loadData() {
  loading.value = true
  error.value = ''

  try {
    const [resourceRows, userRows] = await Promise.all([
      api.listResources(),
      api.listUsers({ active: 'true' }),
    ])
    resources.value = resourceRows
    users.value = userRows
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'No s’han pogut carregar les dades'
  } finally {
    loading.value = false
  }
}

async function assignSelected() {
  if (!assignment.resourceId || !assignment.userId) {
    error.value = 'Selecciona un recurs i un usuari'
    return
  }

  saving.value = true
  error.value = ''
  success.value = ''

  try {
    await api.assignResource(Number(assignment.resourceId), Number(assignment.userId))
    success.value = 'Recurs assignat correctament'
    assignment.resourceId = ''
    assignment.userId = ''
    await loadData()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'No s’ha pogut assignar el recurs'
  } finally {
    saving.value = false
  }
}

async function assignFromCommand() {
  if (!command.value.trim()) {
    error.value = 'Escriu una comanda'
    return
  }

  saving.value = true
  error.value = ''
  success.value = ''

  try {
    await api.parseResourceAssignment(command.value)
    success.value = 'Comanda processada i recurs assignat'
    command.value = ''
    await loadData()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'No s’ha pogut processar la comanda'
  } finally {
    saving.value = false
  }
}

async function release(resource: Resource) {
  saving.value = true
  error.value = ''
  success.value = ''

  try {
    await api.releaseResource(resource.id)
    success.value = 'Recurs alliberat'
    await loadData()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'No s’ha pogut alliberar el recurs'
  } finally {
    saving.value = false
  }
}

onMounted(loadData)
</script>

<template>
  <section class="space-y-6">
    <div>
      <p class="text-sm font-semibold uppercase tracking-normal text-teal-700">Assignacions</p>
      <h1 class="mt-1 text-3xl font-bold tracking-normal text-slate-950">Recursos i equip</h1>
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

    <div class="grid gap-6 lg:grid-cols-2">
      <form class="panel space-y-4 p-5" @submit.prevent="assignSelected">
        <h2 class="text-lg font-bold text-slate-950">Assignacio manual</h2>

        <label class="block text-sm font-semibold text-slate-700">
          Recurs disponible
          <select v-model="assignment.resourceId" class="field mt-1" required>
            <option value="">Selecciona un recurs</option>
            <option v-for="resource in availableResources" :key="resource.id" :value="resource.id">
              #{{ resource.id }} · {{ resource.name }} · {{ resourceTypeLabels[resource.type] }}
            </option>
          </select>
        </label>

        <label class="block text-sm font-semibold text-slate-700">
          Usuari actiu
          <select v-model="assignment.userId" class="field mt-1" required>
            <option value="">Selecciona un usuari</option>
            <option v-for="user in activeUsers" :key="user.id" :value="user.id">
              #{{ user.id }} · {{ user.name }}
            </option>
          </select>
        </label>

        <button class="btn-primary w-full" :disabled="saving || loading">
          {{ saving ? 'Assignant...' : 'Assignar recurs' }}
        </button>
      </form>

      <form class="panel space-y-4 p-5" @submit.prevent="assignFromCommand">
        <h2 class="text-lg font-bold text-slate-950">Comanda natural</h2>

        <label class="block text-sm font-semibold text-slate-700">
          Text
          <textarea
            v-model="command"
            class="textarea-field mt-1"
            placeholder="Assigna el recurs 3 a l'usuari 2"
            required
          />
        </label>

        <button class="btn-secondary w-full" :disabled="saving || loading">
          {{ saving ? 'Processant...' : 'Processar comanda' }}
        </button>
      </form>
    </div>

    <section class="panel overflow-hidden">
      <div class="border-b border-slate-200 px-5 py-4">
        <h2 class="text-lg font-bold text-slate-950">Recursos assignats</h2>
      </div>
      <div v-if="loading" class="p-5 text-sm text-slate-500">Carregant...</div>
      <div v-else-if="assignedResources.length === 0" class="p-5 text-sm text-slate-500">
        No hi ha recursos assignats.
      </div>
      <div v-else class="divide-y divide-slate-100">
        <article
          v-for="resource in assignedResources"
          :key="resource.id"
          class="grid gap-4 px-5 py-4 lg:grid-cols-[1fr_auto]"
        >
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="font-bold text-slate-950">{{ resource.name }}</h3>
              <span class="badge bg-indigo-50 text-indigo-800">{{
                resourceStatusLabels[resource.status]
              }}</span>
            </div>
            <p class="mt-1 text-sm text-slate-600">
              {{ resourceTypeLabels[resource.type] }} · {{ resource.location }} ·
              {{ assignedUserName(resource, users) }}
            </p>
          </div>
          <button class="btn-secondary" type="button" :disabled="saving" @click="release(resource)">
            Alliberar
          </button>
        </article>
      </div>
    </section>
  </section>
</template>
