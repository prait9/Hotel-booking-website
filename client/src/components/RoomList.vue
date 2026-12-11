<script setup>
import { ref, onMounted } from 'vue';

const rooms = ref([]);
const loading = ref(true);
const error = ref('');

onMounted(async () => {
  try {
    const res = await fetch('/api/rooms');
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    rooms.value = await res.json();
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <p v-if="loading">Loading rooms…</p>
  <p v-else-if="error" class="error">Could not load rooms: {{ error }}</p>

  <ul v-else class="room-list">
    <li v-for="room in rooms" :key="room.id" class="room-card">
      <h3>{{ room.name }}</h3>
      <p>{{ room.beds }} bed(s) · €{{ room.pricePerNight }} / night</p>
      <span :class="room.available ? 'tag available' : 'tag booked'">
        {{ room.available ? 'Available' : 'Fully booked' }}
      </span>
    </li>
  </ul>
</template>
