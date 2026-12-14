<script setup lang="ts">
import { usePreferences } from '~/stores/preferences'
const preferences = usePreferences()
onMounted(preferences.load)
</script>
<template>
  <a class="skip" href="#main">К содержанию</a>
  <div class="shell" :class="{ compact: preferences.compact }">
    <aside><NuxtLink class="brand" to="/dashboard"><span>W</span> WorkFlow</NuxtLink>
      <nav aria-label="Рабочее пространство">
        <NuxtLink to="/dashboard">Обзор</NuxtLink>
        <NuxtLink to="/requests">Заявки</NuxtLink>
        <NuxtLink to="/profile">Профиль</NuxtLink>
      <button type="button" :aria-pressed="preferences.compact" @click="preferences.toggle()">Компактный вид</button></nav>
    </aside>
    <main id="main"><slot /></main>
  </div>
</template>

