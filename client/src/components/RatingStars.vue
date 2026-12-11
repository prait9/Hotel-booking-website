<script setup>
import AppIcon from './AppIcon.vue';

defineProps({
  count: {
    type: Number,
    required: true,
  },
});
</script>

<template>
  <span class="stars" role="img" :aria-label="`${count}-star hotel`">
    <AppIcon v-for="n in count" :key="n" name="star" />
  </span>
</template>

<style scoped>
.stars {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}
</style>
