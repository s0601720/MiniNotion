<script setup lang="ts">
defineProps<{ pages: { id?: number; title: string; content: string }[] }>()
const emit = defineEmits<{ deleted: [] }>()

const API = `${import.meta.env.VITE_BACKEND_BASE_URL ?? ''}/api/notes`

async function remove(id?: number) {
  const response = await fetch(`${API}/${id}`, { method: 'DELETE' })
  if (response.ok) emit('deleted')
}
</script>

<template>
  <ul>
    <li v-for="page in pages" :key="page.id">
      <span><strong>{{ page.title }}</strong>: {{ page.content }}</span>
      <button type="button" title="Löschen" @click="remove(page.id)">✕</button>
    </li>
  </ul>
</template>

<style scoped>
ul { list-style: none; padding: 0; }
li { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-top: 0.5rem; }
button {
  padding: 0.3rem 0.75rem;
  border: none;
  border-radius: 999px;
  background: #d9962f;
  color: white;
  cursor: pointer;
}
</style>
