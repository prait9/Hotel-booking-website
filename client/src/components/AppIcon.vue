<script setup>
import { computed } from 'vue';
import { ICONS } from '../icons.js';

const props = defineProps({
  name: {
    type: String,
    required: true,
    validator: (name) => name in ICONS,
  },
});

const icon = computed(() => ICONS[props.name]);
</script>

<template>
  <span
    class="icon"
    :style="{ width: `${icon.size}px`, height: `${icon.size}px` }"
    aria-hidden="true"
  >
    <span class="icon__group" :style="{ inset: icon.inset }">
      <span class="icon__bleed" :style="{ inset: icon.bleed }">
        <img :src="icon.src" alt="" />
      </span>
    </span>
  </span>
</template>

<style scoped>
.icon {
  position: relative;
  display: inline-block;
  flex-shrink: 0;
}

.icon__group,
.icon__bleed {
  position: absolute;
}

.icon__bleed img {
  display: block;
  max-width: none;
}
</style>
