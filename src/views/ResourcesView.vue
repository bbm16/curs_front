<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import {
  api,
  resourceStatuses,
  resourceTypes,
  type CreateResourcePayload,
  type Resource,
  type ResourceStatus,
  type ResourceType,
} from '@/lib/api'
import { formatDate, resourceStatusLabels, resourceTypeLabels } from '@/lib/format'

const resources = ref<Resource[]>([])
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const success = ref('')
const editingId = ref<number | null>(null)
const filters = reactive<{ type: '' | ResourceType; status: '' | ResourceStatus }>({
  type: '',
  status: '',
})
const form = reactive<CreateResourcePayload>({
  name: '',
  type: 'laptop',
  location: '',
})

const formTitle = computed(() => (editingId.value === null ? 'Nou recurs' : 'Editar recurs'))

function resetForm() {
  editingId.value = null
  form.name = ''
  form.type = 'laptop'
  form.location = ''
}

async function loadResources() {
  loading.value = true
  error.value = ''

  try {
    resources.value = await api.listResources(filters)
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'No s’han pogut carregar els recursos'
  } finally {
    loading.value = false
  }
}

async function saveResource() {
  saving.value = true
  error.value = ''
  success.value = ''

  try {
    if (editingId.value === null) {
      await api.createResource({ ...form })
      success.value = 'Recurs creat correctament'
    } else {
      await api.updateResource(editingId.value, { ...form })
      success.value = 'Recurs actualitzat correctament'
    }

    resetForm()
    await loadResources()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'No s’ha pogut desar el recurs'
  } finally {
    saving.value = false
  }
}

function editResource(resource: Resource) {
  editingId.value = resource.id
  form.name = resource.name
  form.type = resource.type
  form.location = resource.location
}

async function removeResource(resource: Resource) {
  if (!confirm(`Vols eliminar "${resource.name}"?`)) {
    return
  }

  error.value = ''
  success.value = ''

  try {
    await api.deleteResource(resource.id)
    success.value = 'Recurs eliminat'
    await loadResources()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'No s’ha pogut eliminar el recurs'
  }
}

onMounted(loadResources)
</script>

<template>
  <section class="grid gap-6 lg:grid-cols-[0.42fr_0.58fr]">
    <div class="space-y-6">
      <div>
        <p class="text-sm font-semibold uppercase tracking-normal text-teal-700">Recursos</p>
        <h1 class="mt-1 text-3xl font-bold tracking-normal text-slate-950">Inventari</h1>
      </div>

      <form class="panel space-y-4 p-5" @submit.prevent="saveResource">
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-lg font-bold text-slate-950">{{ formTitle }}</h2>
          <button v-if="editingId !== null" type="button" class="btn-secondary" @click="resetForm">
            Cancel·lar
          </button>
        </div>

        <label class="block text-sm font-semibold text-slate-700">
          Nom
          <input v-model="form.name" class="field mt-1" required placeholder="MacBook Pro 14" />
        </label>

        <label class="block text-sm font-semibold text-slate-700">
          Tipus
          <select v-model="form.type" class="field mt-1" required>
            <option v-for="type in resourceTypes" :key="type" :value="type">
              {{ resourceTypeLabels[type] }}
            </option>
          </select>
        </label>

        <label class="block text-sm font-semibold text-slate-700">
          Ubicacio
          <input v-model="form.location" class="field mt-1" required placeholder="Barcelona" />
        </label>

        <button class="btn-primary w-full" :disabled="saving">
          {{ saving ? 'Desant...' : editingId === null ? 'Crear recurs' : 'Desar canvis' }}
        </button>
      </form>
    </div>

    <div class="space-y-4">
      <div class="panel p-5">
        <div class="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <select v-model="filters.type" class="field" @change="loadResources">
            <option value="">Tots els tipus</option>
            <option v-for="type in resourceTypes" :key="type" :value="type">
              {{ resourceTypeLabels[type] }}
            </option>
          </select>
          <select v-model="filters.status" class="field" @change="loadResources">
            <option value="">Tots els estats</option>
            <option v-for="status in resourceStatuses" :key="status" :value="status">
              {{ resourceStatusLabels[status] }}
            </option>
          </select>
          <button class="btn-secondary" type="button" @click="loadResources">Actualitzar</button>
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
        <div v-else-if="resources.length === 0" class="p-5 text-sm text-slate-500">
          Cap recurs trobat.
        </div>
        <div v-else class="divide-y divide-slate-100">
          <article
            v-for="resource in resources"
            :key="resource.id"
            class="grid gap-4 px-5 py-4 xl:grid-cols-[1fr_auto]"
          >
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="font-bold text-slate-950">{{ resource.name }}</h3>
                <span
                  class="badge"
                  :class="
                    resource.status === 'available'
                      ? 'bg-teal-50 text-teal-800'
                      : 'bg-indigo-50 text-indigo-800'
                  "
                >
                  {{ resourceStatusLabels[resource.status] }}
                </span>
              </div>
              <p class="mt-1 text-sm text-slate-600">
                {{ resourceTypeLabels[resource.type] }} · {{ resource.location }} · Creat
                {{ formatDate(resource.createdAt) }}
              </p>
              <p class="mt-1 text-sm text-slate-500">
                Assignat a:
                {{
                  resource.assignedToUserId === null
                    ? 'ningu'
                    : `usuari #${resource.assignedToUserId}`
                }}
              </p>
            </div>
            <div class="flex flex-wrap gap-2 xl:justify-end">
              <button class="btn-secondary" type="button" @click="editResource(resource)">
                Editar
              </button>
              <button class="btn-danger" type="button" @click="removeResource(resource)">
                Eliminar
              </button>
            </div>
          </article>
        </div>
      </section>
    </div>
  </section>
</template>
