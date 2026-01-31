<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useProgressStore } from './stores/progress'

const progressStore = useProgressStore()

onMounted(() => {
  // Initialize progress store
  progressStore.loadProgress()
})
</script>

<style>
/* Global styles */
</style>
