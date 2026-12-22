<script setup lang="ts">
import { ref, onMounted } from 'vue'
import PageList from './components/PageList.vue'
import WeekTodos from './components/WeekTodos.vue'
import DeadlineList from './components/DeadlineList.vue'

// Interface für eine Notiz (entspricht der Backend-Entity)
interface Page {
  id?: number
  title: string
  content: string
}

// State
const notes = ref<Page[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

// Formular-State für neue Notizen
const newTitle = ref('')
const newContent = ref('')

const API_URL = import.meta.env.VITE_BACKEND_BASE_URL
  ? `${import.meta.env.VITE_BACKEND_BASE_URL}/api/notes`
  : '/api/notes'

// GET: Notizen laden
const fetchNotes = async () => {
  try {
    const response = await fetch(API_URL)
    if (!response.ok) {
      throw new Error('Netzwerkantwort war nicht ok')
    }
    notes.value = await response.json()
  } catch (err: any) {
    error.value = 'Fehler beim Laden: ' + err.message
  } finally {
    loading.value = false
  }
}

// POST: Neue Notiz an das Backend senden
const createNote = async () => {
  if (!newTitle.value.trim() && !newContent.value.trim()) return

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTitle.value, content: newContent.value }),
    })
    if (!response.ok) {
      throw new Error('Fehler beim Speichern der Notiz')
    }
    newTitle.value = ''
    newContent.value = ''
    await fetchNotes()
  } catch (err: any) {
    error.value = 'Fehler beim Erstellen: ' + err.message
  }
}

onMounted(() => {
  fetchNotes()
})
</script>

<template>
  <header class="hero">
    <svg viewBox="0 0 120 120" width="110" height="110" role="img" aria-label="Häschen-Maskottchen">
      <g fill="#e9dcff" stroke="#8a62b8" stroke-width="3">
        <ellipse cx="42" cy="30" rx="11" ry="27" transform="rotate(-14 42 30)" />
        <ellipse cx="78" cy="30" rx="11" ry="27" transform="rotate(14 78 30)" />
        <circle cx="60" cy="76" r="36" />
      </g>
      <path d="M40 72q6-7 12 0M68 72q6-7 12 0M52 86q8 8 16 0" fill="none" stroke="#5b3a7a" stroke-width="3" stroke-linecap="round" />
      <path d="M82 48l-15-8v16zM82 48l15-8v16z" fill="#e86aa6" />
      <circle cx="82" cy="48" r="4" fill="#c2498a" />
    </svg>
    <h1>MiniNotion</h1>
    <p>Plane deine Woche, behalte Abgaben im Blick und sammle Notizen ♡</p>
  </header>

  <main>
    <WeekTodos />
    <DeadlineList />

    <section class="notes">
      <h2>📝 Notizen</h2>
      <form @submit.prevent="createNote">
        <input v-model="newTitle" placeholder="Titel" />
        <textarea v-model="newContent" placeholder="Deine Notiz"></textarea>
        <button type="submit">Speichern</button>
      </form>
      <p v-if="loading">Lade Notizen...</p>
      <p v-if="error">{{ error }}</p>
      <PageList v-if="!loading && !error" :pages="notes" @deleted="fetchNotes" />
    </section>
  </main>
</template>

<style scoped>
.hero { text-align: center; }
h1 { color: #c2498a; font-size: 2.6rem; }
.notes {
  margin-top: 1.5rem;
  padding: 1.25rem;
  border-radius: 24px;
  border: 3px solid #f5c36b;
  background: #fff8e8;
  color: #6b4a1f;
}
h2 { color: #b0761a; }
form { display: grid; gap: 0.5rem; justify-items: start; }
input, textarea {
  width: 100%;
  font: inherit;
  padding: 0.5rem 0.75rem;
  border-radius: 16px;
  border: 2px solid #f5c36b;
  background: white;
  color: inherit;
}
button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 999px;
  background: #d9962f;
  color: white;
  cursor: pointer;
}
</style>
