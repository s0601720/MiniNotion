<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface Deadline {
  id?: number
  title: string
  dueDate: string
}

const API = `${import.meta.env.VITE_BACKEND_BASE_URL ?? ''}/api/deadlines`

const deadlines = ref<Deadline[]>([])
const title = ref('')
const dueDate = ref('')
const error = ref('')

async function load() {
  try {
    const response = await fetch(API)
    if (!response.ok) throw new Error()
    deadlines.value = await response.json()
  } catch {
    error.value = 'Abgaben konnten nicht geladen werden.'
  }
}

async function add() {
  if (!title.value.trim() || !dueDate.value) return
  try {
    const response = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: title.value, dueDate: dueDate.value }),
    })
    if (!response.ok) throw new Error()
    title.value = ''
    dueDate.value = ''
    error.value = ''
    await load()
  } catch {
    error.value = 'Speichern hat nicht geklappt.'
  }
}

async function remove(deadline: Deadline) {
  try {
    const response = await fetch(`${API}/${deadline.id}`, { method: 'DELETE' })
    if (!response.ok) throw new Error()
    await load()
  } catch {
    error.value = 'Löschen hat nicht geklappt.'
  }
}

// Tage von heute bis zur Abgabe
function daysLeft(date: string) {
  const today = new Date()
  const start = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((Date.parse(date) - start) / 86_400_000)
}

function countdown(date: string) {
  const days = daysLeft(date)
  if (days < 0) return 'vorbei'
  if (days === 0) return 'heute!'
  if (days === 1) return 'morgen!'
  return `noch ${days} Tage`
}

const formatDate = (date: string) => date.split('-').reverse().join('.')

onMounted(load)
</script>

<template>
  <section class="card">
    <h2>⏰ Wichtige Abgaben</h2>

    <form @submit.prevent="add">
      <input v-model="title" placeholder="Was gibst du ab?" />
      <input v-model="dueDate" type="date" />
      <button type="submit">Hinzufügen</button>
    </form>

    <p v-if="error">{{ error }}</p>

    <ul>
      <li
        v-for="deadline in deadlines"
        :key="deadline.id"
        :class="{ urgent: daysLeft(deadline.dueDate) >= 0 && daysLeft(deadline.dueDate) <= 7 }"
      >
        <span><strong>{{ deadline.title }}</strong> · {{ formatDate(deadline.dueDate) }}</span>
        <span class="badge">{{ countdown(deadline.dueDate) }}</span>
        <button type="button" title="Löschen" @click="remove(deadline)">✕</button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.card {
  width: 100%;
  margin-top: 1.5rem;
  padding: 1.25rem;
  border-radius: 24px;
  border: 3px solid #c9a9e8;
  background: #f6efff;
  color: #4f3a6b;
}
h2 { color: #7b4bb0; }
form { display: flex; flex-wrap: wrap; gap: 0.5rem; }
input {
  padding: 0.5rem 0.75rem;
  border-radius: 999px;
  border: 2px solid #c9a9e8;
  background: white;
  color: #4f3a6b;
}
button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 999px;
  background: #9d6fd0;
  color: white;
  cursor: pointer;
}
ul { list-style: none; padding: 0; }
li {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-radius: 16px;
  background: white;
}
.badge { margin-left: auto; font-weight: bold; white-space: nowrap; }
.urgent { background: #ffe0e6; color: #b0003a; }
</style>
