<script setup>
import logoMark from '../assets/logo-mark.svg';
</script>

<template>
  <a class="logo" href="/">
    <span class="logo__mark" aria-hidden="true">
      <!-- The exported mark includes its glow, so it is larger than the box. -->
      <span class="logo__bleed"><img :src="logoMark" alt="" /></span>
    </span>
    <span class="logo__name">Tartu Hotels</span>
  </a>
</template>

<style scoped>
.logo {
  display: inline-flex;
  align-items: center;
  gap: var(--space-12);
}

.logo__mark {
  position: relative;
  flex-shrink: 0;
  width: 28px;
  height: 32px;
}

.logo__bleed {
  position: absolute;
  inset: -121.88% -135.71%;
}

.logo__bleed img {
  display: block;
  max-width: none;
}

.logo__name {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 20px;
  line-height: 26px;
  white-space: nowrap;
  color: var(--color-text-primary);
}
</style>
