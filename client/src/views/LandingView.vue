<script setup>
import { computed, onMounted, ref, useTemplateRef } from 'vue';
import heroDepth from '../assets/hero-depth.png';
import heroImage from '../assets/hero.jpg';
import { fetchHotels } from '../api.js';
import { useCinematicHero } from '../cinematic/useCinematicHero.js';
import AppFooter from '../components/AppFooter.vue';
import AppNavbar from '../components/AppNavbar.vue';
import HotelCard from '../components/HotelCard.vue';
import SearchBar from '../components/SearchBar.vue';
import { addDays, today } from '../utils/dates.js';

// Default stay: three nights, starting a week from today.
const defaultCheckIn = addDays(today(), 7);

const search = ref({
  hotelId: '',
  checkIn: defaultCheckIn,
  checkOut: addDays(defaultCheckIn, 3),
  guests: 2,
});

const hotels = ref([]); // result of the last search
const applied = ref({ ...search.value }); // the search those results are for
const hotelOptions = ref([]); // every hotel, for the search bar's hotel list
const status = ref('loading'); // 'loading' | 'ready' | 'error'
const errorMessage = ref('');
const hotelsSection = useTemplateRef('hotelsSection');
let latestRequest = 0;

// Scrolling flies the camera into the hero picture, between the hotels,
// and the hotel list rises as it arrives. See src/cinematic/.
const { cinematic } = useCinematicHero({
  root: useTemplateRef('landing'),
  hero: useTemplateRef('hero'),
  canvas: useTemplateRef('heroCanvas'),
  imageUrl: heroImage,
  depthUrl: heroDepth,
  // Add ?keep3d to the address to keep the 3D picture on a slow device.
  keepSlowScene: new URLSearchParams(window.location.search).has('keep3d'),
});

const visibleHotels = computed(() =>
  hotels.value.filter(
    (hotel) =>
      hotel.priceFrom !== null &&
      (!applied.value.hotelId || String(hotel.id) === applied.value.hotelId),
  ),
);

const summary = computed(() => {
  const n = visibleHotels.value.length;
  const guests = applied.value.guests;
  return `${n} ${n === 1 ? 'hotel' : 'hotels'} · prices per night for ${guests} ${guests === 1 ? 'guest' : 'guests'}`;
});

async function loadHotels(params) {
  const request = ++latestRequest;
  status.value = 'loading';
  try {
    const result = await fetchHotels(params);
    if (request !== latestRequest) return;
    hotels.value = result;
    applied.value = params;
    if (!hotelOptions.value.length) {
      hotelOptions.value = result.map(({ id, name }) => ({ id, name }));
    }
    status.value = 'ready';
  } catch (err) {
    if (request !== latestRequest) return;
    errorMessage.value = err.message;
    status.value = 'error';
  }
}

async function onSearch() {
  await loadHotels({ ...search.value });
  hotelsSection.value?.scrollIntoView();
}

onMounted(() => loadHotels({ ...search.value }));
</script>

<template>
  <AppNavbar />

  <!-- id="search": the navbar's "Book now" link scrolls here, the top of the page. -->
  <main id="search" ref="landing" class="landing" :class="{ 'landing--cinematic': cinematic }">
    <section ref="hero" class="hero" aria-labelledby="hero-title">
      <div class="hero__scene" aria-hidden="true">
        <img class="hero__image" :src="heroImage" alt="" />
        <canvas ref="heroCanvas" class="hero__canvas" />
      </div>
      <div class="hero__overlay hero__overlay--text-side" />
      <div class="hero__overlay hero__overlay--sky" />
      <div class="hero__overlay hero__overlay--forest" />
      <div class="hero__overlay hero__overlay--fog" />

      <div class="hero__heading">
        <h1 id="hero-title" class="hero__title">Hotels in Tartu</h1>
        <p class="hero__lead">Compare and book the biggest hotels in Tartu in one place.</p>
      </div>

      <SearchBar v-model="search" class="hero__search" :hotels="hotelOptions" @submit="onSearch" />
    </section>

    <div class="content">
      <section id="hotels" ref="hotelsSection" class="hotels" aria-labelledby="hotels-title">
        <div class="section-header">
          <h2 id="hotels-title" class="section-header__title">Hotels</h2>
          <p class="section-header__summary" aria-live="polite">
            {{ hotels.length ? summary : '' }}
          </p>
        </div>

        <p v-if="status === 'error'" class="hotels__message" role="alert">
          Could not load hotels: {{ errorMessage }}
        </p>
        <p v-else-if="status === 'loading' && !hotels.length" class="hotels__message">
          Loading hotels…
        </p>
        <p v-else-if="status === 'ready' && !visibleHotels.length" class="hotels__message">
          No hotels have a free room for these dates and guests. Try other dates.
        </p>
        <ul v-else class="hotel-grid" :aria-busy="status === 'loading'">
          <li v-for="hotel in visibleHotels" :key="hotel.id">
            <HotelCard :hotel="hotel" />
          </li>
        </ul>
      </section>

      <section id="about" class="about" aria-labelledby="about-title">
        <h2 id="about-title" class="about__title">About</h2>
        <p class="about__text">
          Tartu Hotels puts the six biggest hotels in Tartu on one page. Compare rooms, amenities
          and prices, pick your dates and book in three steps.
        </p>
      </section>
    </div>
  </main>

  <AppFooter />
</template>

<style scoped>
/* ---------- Hero ---------- */

.hero {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100vh;
  min-height: 560px;
  padding: 152px var(--page-gutter) var(--space-56);
  overflow: hidden;
  background: var(--color-bg-sky);
}

.hero__scene,
.hero__overlay {
  position: absolute;
  inset: 0;
}

.hero__image,
.hero__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.hero__image {
  object-fit: cover;
}

/* The 3D picture lines up with the flat one, so it can simply fade in on top. */
.hero__canvas {
  opacity: 0;
  transition: opacity 0.4s ease;
}

.hero--webgl .hero__canvas {
  opacity: 1;
}

.hero__overlay--text-side {
  background: linear-gradient(to right, #0b1426b8 0%, #0b142600 42%);
}

.hero__overlay--sky {
  background: linear-gradient(to bottom, #0b1426cc 0%, #0b142626 22%, #0b142600 40%);
}

.hero__overlay--forest {
  background: linear-gradient(to bottom, #0f2a1d00 70%, #0f2a1de6 92%, var(--color-bg-forest) 100%);
}

.hero__overlay--fog {
  display: none;
  background: var(--color-bg-forest);
}

.hero__heading {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-20);
  width: 640px;
}

.hero__title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 88px;
  line-height: 92px;
  letter-spacing: -1.32px;
  white-space: nowrap;
  color: var(--color-text-primary);
}

.hero__lead {
  width: 560px;
  font-size: 18px;
  line-height: 28px;
  color: var(--color-text-secondary);
}

/* ---------- Cinematic scroll ----------
   The hero stays pinned while the page scrolls. useCinematicHero turns the
   scroll position into --copy-out, --fog and --zoom, and flies the camera
   through the 3D picture. The content below slides up over the pinned hero.
   Without .landing--cinematic (reduced motion) this is a plain static page. */

.landing--cinematic .hero {
  position: sticky;
  top: 0;
  min-height: 0;
}

.landing--cinematic .hero__overlay--fog {
  display: block;
  opacity: var(--fog, 0);
}

.landing--cinematic .hero__overlay--text-side {
  opacity: calc(1 - var(--copy-out, 0));
}

.landing--cinematic .hero__heading {
  opacity: calc(1 - var(--copy-out, 0));
  transform: translate3d(0, calc(var(--copy-out, 0) * -56px), 0);
}

.landing--cinematic .hero__search {
  opacity: calc(1 - var(--copy-out, 0));
  transform: translate3d(0, calc(var(--copy-out, 0) * 40px), 0);
}

/* Fully faded out: take them out of the tab order and out of the way. */
.landing--cinematic .hero--away .hero__heading,
.landing--cinematic .hero--away .hero__search {
  visibility: hidden;
}

/* No WebGL: zoom the flat picture towards the same spot instead. */
.landing--cinematic .hero__image {
  transform: scale(var(--zoom, 1));
  transform-origin: 54% 56%;
}

.landing--cinematic .hero--webgl .hero__image {
  visibility: hidden;
}

/* ---------- Content ---------- */

/* In the design the hotels, about and footer fill one 900 px screen
   and the footer is 113 px tall. */
.content {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-24);
  min-height: 787px;
  padding: 44px var(--page-gutter) 0;
  background: var(--color-bg-forest);
}

.landing--cinematic .content {
  z-index: 1;
  /* Scroll distance before the content starts to rise over the hero. */
  margin-top: var(--pin-gap, 80vh);
  /* The content stops under the fixed navbar, so clear it. */
  padding-top: calc(72px + 44px);
}

/* Mist on the leading edge of the rising content. */
.landing--cinematic .content::before {
  content: '';
  position: absolute;
  right: 0;
  bottom: 100%;
  left: 0;
  height: 200px;
  background: linear-gradient(to bottom, #0f2a1d00, var(--color-bg-forest));
  pointer-events: none;
}

.hotels {
  display: flex;
  flex-direction: column;
  gap: var(--space-24);
  scroll-margin-top: var(--space-24);
}

.section-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  white-space: nowrap;
}

.section-header__title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 36px;
  line-height: 44px;
  letter-spacing: -0.18px;
  color: var(--color-text-primary);
}

.section-header__summary,
.hotels__message {
  font-size: 14px;
  line-height: 20px;
  color: var(--color-text-muted);
}

.hotel-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-20) var(--space-24);
}

.about {
  display: flex;
  gap: var(--space-48);
  padding-top: var(--space-12);
}

.about__title {
  flex-shrink: 0;
  width: 200px;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 24px;
  line-height: 32px;
  color: var(--color-text-primary);
}

.about__text {
  max-width: 720px;
  font-size: 16px;
  line-height: 24px;
  color: var(--color-text-secondary);
}
</style>
