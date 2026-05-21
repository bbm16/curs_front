<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { api, type Resource, type User } from '@/lib/api'
import { assignedUserName, resourceStatusLabels, resourceTypeLabels } from '@/lib/format'

const resources = ref<Resource[]>([])
const users = ref<User[]>([])
const loading = ref(true)
const error = ref('')

const availableCount = computed(
  () => resources.value.filter((resource) => resource.status === 'available').length,
)
const assignedCount = computed(
  () => resources.value.filter((resource) => resource.status === 'assigned').length,
)
const activeUsers = computed(() => users.value.filter((user) => user.active).length)
const recentResources = computed(() => [...resources.value].sort((a, b) => b.id - a.id).slice(0, 5))

async function loadDashboard() {
  loading.value = true
  error.value = ''

  try {
    const [resourceRows, userRows] = await Promise.all([api.listResources(), api.listUsers()])
    resources.value = resourceRows
    users.value = userRows
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'No s’han pogut carregar les dades'
  } finally {
    loading.value = false
  }
}

onMounted(loadDashboard)
</script>

<template>
  <section class="space-y-6">
    <div class="flex flex-col gap-2">
      <p class="text-sm font-semibold uppercase tracking-normal text-teal-700">API de recursos</p>
      <h1 class="text-3xl font-bold tracking-normal text-slate-950">Panell de control</h1>
    </div>

    <div
      v-if="error"
      class="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
    >
      {{ error }}
    </div>

    <div class="grid gap-4 md:grid-cols-4">
      <div class="panel p-5">
        <p class="text-sm font-medium text-slate-500">Recursos</p>
        <p class="mt-2 text-3xl font-bold text-slate-950">{{ resources.length }}</p>
      </div>
      <div class="panel p-5">
        <p class="text-sm font-medium text-slate-500">Disponibles</p>
        <p class="mt-2 text-3xl font-bold text-teal-700">{{ availableCount }}</p>
      </div>
      <div class="panel p-5">
        <p class="text-sm font-medium text-slate-500">Assignats</p>
        <p class="mt-2 text-3xl font-bold text-indigo-700">{{ assignedCount }}</p>
      </div>
      <div class="panel p-5">
        <p class="text-sm font-medium text-slate-500">Usuaris actius</p>
        <p class="mt-2 text-3xl font-bold text-slate-950">{{ activeUsers }}</p>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <section class="panel overflow-hidden">
        <div class="border-b border-slate-200 px-5 py-4">
          <h2 class="text-lg font-bold text-slate-950">Ultims recursos</h2>
        </div>
        <div v-if="loading" class="p-5 text-sm text-slate-500">Carregant...</div>
        <div v-else-if="recentResources.length === 0" class="p-5 text-sm text-slate-500">
          Encara no hi ha recursos.
        </div>
        <div v-else class="divide-y divide-slate-100">
          <article
            v-for="resource in recentResources"
            :key="resource.id"
            class="grid gap-3 px-5 py-4 sm:grid-cols-4"
          >
            <div class="sm:col-span-2">
              <p class="font-semibold text-slate-950">{{ resource.name }}</p>
              <p class="text-sm text-slate-500">
                {{ resourceTypeLabels[resource.type] }} · {{ resource.location }}
              </p>
            </div>
            <div>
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
            <p class="text-sm text-slate-600">{{ assignedUserName(resource, users) }}</p>
          </article>
        </div>
      </section>

      <section class="panel p-5">
        <h2 class="text-lg font-bold text-slate-950">Accions rapides</h2>
        <div class="mt-4 grid gap-3">
          <RouterLink to="/resources" class="btn-primary">Gestionar recursos</RouterLink>
          <RouterLink to="/users" class="btn-secondary">Gestionar usuaris</RouterLink>
          <RouterLink to="/assignments" class="btn-secondary">Assignar recursos</RouterLink>
        </div>
      </section>
    </div>
  </section>
</template>
