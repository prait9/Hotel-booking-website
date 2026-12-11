<script setup>
// Primary button from the design: Large (48 px) or Small (36 px).
// Renders a link when `href` is given, otherwise a <button>.
defineProps({
  size: {
    type: String,
    default: 'large',
    validator: (size) => ['large', 'small'].includes(size),
  },
  href: {
    type: String,
    default: null,
  },
  type: {
    type: String,
    default: 'button',
  },
});
</script>

<template>
  <a v-if="href" :href="href" :class="['btn', `btn--${size}`]">
    <slot name="icon" />
    <span class="btn__label"><slot /></span>
  </a>
  <button v-else :type="type" :class="['btn', `btn--${size}`]">
    <slot name="icon" />
    <span class="btn__label"><slot /></span>
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: var(--space-8);
  border: 0;
  border-radius: var(--radius-md);
  background: var(--color-accent-default);
  color: var(--color-text-on-accent);
  font-family: var(--font-body);
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    filter 0.15s ease;
}

.btn--large {
  height: 48px;
  padding: 0 var(--space-24);
  font-size: 15px;
  line-height: 20px;
}

.btn--small {
  height: 36px;
  padding: 0 var(--space-16);
  font-size: 13px;
  line-height: 16px;
}

.btn:hover,
.btn:focus-visible {
  background: var(--color-accent-hover);
  filter: var(--glow-gold);
}
</style>
