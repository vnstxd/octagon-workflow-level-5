<script setup lang="ts">
import type { RequestPage } from '#shared/types/api'

useHead({ title: 'Обзор' })
const { data, error, status, refresh } = await useFetch<RequestPage>('/api/requests', { key: 'workflow-dashboard' })
const recent = computed(() => data.value?.items.slice(0,4).map(normalizeRequest) ?? [])
</script>

<template>
  <header class="page-head"><div><h1>Обзор</h1><p>Рабочее пространство команды</p></div><NuxtLink class="button" to="/requests">Все заявки</NuxtLink></header>
  <p v-if="status === 'pending'" role="status">Загружаем заявки…</p>
  <div v-else-if="error" role="alert">Не удалось загрузить заявки. <button @click="refresh()">Повторить</button></div>
  <template v-else>
    <p>Доступно заявок: {{ data?.total ?? 0 }}</p>
    <h2>Последние заявки</h2>
    <RequestList v-if="recent.length" :items="recent" />
    <p v-else>Заявок пока нет.</p>
  </template>
</template>
