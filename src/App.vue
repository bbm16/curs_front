<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'

const navigation = [
  { label: 'Dashboard', to: '/' },
  { label: 'Recursos', to: '/resources' },
  { label: 'Usuaris', to: '/users' },
  { label: 'Assignacions', to: '/assignments' },
]
</script>

<template>
  <div class="min-h-screen">
    <header class="border-b border-slate-200 bg-white/90 backdrop-blur">
      <div class="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <RouterLink to="/" class="text-xl font-bold tracking-normal text-slate-950">
            Curs Front
          </RouterLink>

          <nav class="flex flex-wrap gap-2">
            <RouterLink
              v-for="item in navigation"
              :key="item.to"
              :to="item.to"
              class="rounded-md px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
              active-class="bg-teal-50 text-teal-800"
            >
              {{ item.label }}
            </RouterLink>
          </nav>
        </div>
      </div>
    </header>

    <main class="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <RouterView />
    </main>
  </div>
</template>
