<script setup lang="ts">
defineProps<{ pages: { id?: number; title: string; content: string }[] }>()
</script>

<template>
  <ul>
    <li v-for="page in pages" :key="page.id">
      <strong>{{ page.title }}</strong>: {{ page.content }}
    </li>
  </ul>
</template>
