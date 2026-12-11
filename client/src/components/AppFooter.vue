<script setup>
import AppIcon from './AppIcon.vue';
import AppLogo from './AppLogo.vue';

const year = new Date().getFullYear();
</script>

<template>
  <footer id="contact" class="footer">
    <div class="footer__brand">
      <AppLogo />
      <p class="footer__copyright">© {{ year }} Tartu Hotels</p>
    </div>

    <ul class="footer__contact" aria-label="Contact">
      <li>
        <AppIcon name="mail" />
        <a href="mailto:info@tartuhotels.example">info@tartuhotels.example</a>
      </li>
      <li>
        <AppIcon name="phone" />
        <a href="tel:+3720000000">+372 000 0000</a>
      </li>
      <li>
        <AppIcon name="map-pin" />
        <span>Tartu, Estonia</span>
      </li>
    </ul>

    <nav aria-label="Footer">
      <ul class="footer__links">
        <li><a href="#hotels">Hotels</a></li>
        <li><a href="#about">About</a></li>
        <li><a href="#contact">Contact</a></li>
        <li><a href="/terms">Terms</a></li>
        <li><a href="/privacy">Privacy</a></li>
      </ul>
    </nav>
  </footer>
</template>

<style scoped>
.footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28px var(--page-gutter);
  border-top: 1px solid var(--color-border-subtle);
  background: var(--color-bg-forest-deep);
}

.footer__brand {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-8);
}

.footer__copyright {
  font-size: 12px;
  line-height: 16px;
  white-space: nowrap;
  color: var(--color-text-muted);
}

.footer__contact {
  display: flex;
  align-items: center;
  gap: var(--space-32);
}

.footer__contact li {
  display: flex;
  align-items: center;
  gap: var(--space-8);
}

.footer__contact,
.footer__links {
  font-size: 14px;
  line-height: 20px;
  white-space: nowrap;
  color: var(--color-text-secondary);
}

.footer__links {
  display: flex;
  align-items: center;
  gap: var(--space-24);
}
</style>
