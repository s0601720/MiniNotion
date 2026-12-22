<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface Todo {
  id?: number
  title: string
  weekday: string
  done: boolean
}

const days = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag']
const API = `${import.meta.env.VITE_BACKEND_BASE_URL ?? ''}/api/todos`

const todos = ref<Todo[]>([])
const title = ref('')
const weekday = ref('Montag')
const error = ref('')
const hearts = ref(false)

// Anfrage ans Backend schicken und danach die Liste neu laden
async function send(url: string, method: string, body?: Todo) {
  try {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!response.ok) throw new Error()
    error.value = ''
    await load()
  } catch {
    error.value = 'Das hat nicht geklappt. Bitte versuch es noch einmal.'
  }
}

async function load() {
  try {
    const response = await fetch(API)
    if (!response.ok) throw new Error()
    todos.value = await response.json()
  } catch {
    error.value = 'To-dos konnten nicht geladen werden.'
  }
}

async function add() {
  if (!title.value.trim()) return
  await send(API, 'POST', { title: title.value, weekday: weekday.value, done: false })
  if (!error.value) title.value = ''
}

async function toggle(todo: Todo) {
  const nowDone = !todo.done
  await send(`${API}/${todo.id}`, 'PUT', { ...todo, done: nowDone })
  // Herzchen-Regen, wenn etwas abgehakt wurde
  if (nowDone && !error.value) {
    hearts.value = true
    setTimeout(() => (hearts.value = false), 2200)
  }
}

const remove = (todo: Todo) => send(`${API}/${todo.id}`, 'DELETE')

onMounted(load)
</script>

<template>
  <section class="card">
    <h2>🎀 Diese Woche</h2>

    <form @submit.prevent="add">
      <input v-model="title" placeholder="Was steht an?" />
      <select v-model="weekday">
        <option v-for="day in days" :key="day">{{ day }}</option>
      </select>
      <button type="submit">Hinzufügen</button>
    </form>

    <p v-if="error">{{ error }}</p>
    <p v-if="todos.length && todos.every((t) => t.done)">🎉 Alles geschafft, super!</p>

    <div v-if="hearts" class="rain" aria-hidden="true">
      <span v-for="n in 20" :key="n" :style="{ left: `${n * 5 - 3}%`, animationDelay: `${(n % 5) * 0.12}s` }">💖</span>
    </div>

    <div v-for="day in days" :key="day">
      <template v-if="todos.some((t) => t.weekday === day)">
        <h3>{{ day }}</h3>
        <ul>
          <li v-for="todo in todos.filter((t) => t.weekday === day)" :key="todo.id">
            <label :class="{ done: todo.done }">
              <input type="checkbox" :checked="todo.done" @change="toggle(todo)" />
              {{ todo.title }}
            </label>
            <button type="button" title="Löschen" @click="remove(todo)">✕</button>
          </li>
        </ul>
      </template>
    </div>
  </section>
</template>

<style scoped>
.card {
  width: 100%;
  margin-top: 1.5rem;
  padding: 1.25rem;
  border-radius: 24px;
  border: 3px solid #f7a8c8;
  background: #fff0f6;
  color: #6b3a5b;
}
h2, h3 { color: #c2498a; }
h3 { margin-top: 0.75rem; }
form { display: flex; flex-wrap: wrap; gap: 0.5rem; }
input, select {
  padding: 0.5rem 0.75rem;
  border-radius: 999px;
  border: 2px solid #f7a8c8;
  background: white;
  color: #6b3a5b;
}
button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 999px;
  background: #e86aa6;
  color: white;
  cursor: pointer;
}
ul { list-style: none; padding: 0; }
li { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem; }
input[type='checkbox'] { accent-color: #e86aa6; margin-right: 0.5rem; }
.done { text-decoration: line-through; opacity: 0.6; }
.rain { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 10; }
.rain span { position: absolute; top: -2rem; font-size: 1.6rem; animation: fall 1.6s ease-in forwards; }
@keyframes fall { to { transform: translateY(110vh) rotate(30deg); } }
</style>
