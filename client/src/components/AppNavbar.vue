<script setup>
import AppButton from './AppButton.vue';
import AppLogo from './AppLogo.vue';
</script>

<template>
  <header class="navbar">
    <div class="navbar__left">
      <AppLogo />
      <nav aria-label="Main">
        <ul class="navbar__links">
          <li><a href="#hotels">Hotels</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
      </nav>
    </div>
    <div class="navbar__actions">
      <a class="navbar__login" href="/login">Log in</a>
      <AppButton size="small" href="#search">Book now</AppButton>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 72px;
  padding: 0 var(--page-gutter);
  border-bottom: 1px solid var(--color-border-subtle);
  background: var(--color-bg-nav);
  -webkit-backdrop-filter: var(--blur-glass);
  backdrop-filter: var(--blur-glass);
}

.navbar__left {
  display: flex;
  align-items: center;
  gap: var(--space-56);
}

.navbar__links {
  display: flex;
  align-items: center;
  gap: var(--space-32);
}

.navbar__links,
.navbar__login {
  font-weight: 500;
  font-size: 15px;
  line-height: 20px;
  white-space: nowrap;
  color: var(--color-text-primary);
}

.navbar__actions {
  display: flex;
  align-items: center;
  gap: var(--space-24);
}
</style>
