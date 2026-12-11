<script setup>
import { computed } from 'vue';
import AppButton from './AppButton.vue';
import AppIcon from './AppIcon.vue';
import RatingStars from './RatingStars.vue';

const props = defineProps({
  // One item from GET /api/hotels
  hotel: {
    type: Object,
    required: true,
  },
});

// Amenities (Teenus_või_mugavus.Nimetus) that have an icon on the card.
const AMENITY_ICONS = {
  'Wi-Fi': 'wifi',
  Parking: 'parking',
  Restaurant: 'restaurant',
  Spa: 'spa',
  'Conference rooms': 'conference',
};

const euro = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const address = computed(() => `${props.hotel.address}, ${props.hotel.city}`);

const rooms = computed(() => {
  const n = props.hotel.roomCount;
  return `${n} ${n === 1 ? 'room' : 'rooms'}`;
});

const amenities = computed(() =>
  props.hotel.amenities
    .filter((name) => name in AMENITY_ICONS)
    .map((name) => ({ name, icon: AMENITY_ICONS[name] })),
);

const price = computed(() => euro.format(props.hotel.priceFrom));
</script>

<template>
  <article class="hotel-card">
    <div class="hotel-card__photo">
      <img v-if="hotel.imageUrl" :src="hotel.imageUrl" :alt="hotel.imageCaption ?? ''" />
      <div class="hotel-card__dim" />
    </div>

    <div class="hotel-card__content">
      <div class="hotel-card__info">
        <h3 class="hotel-card__name">{{ hotel.name }}</h3>
        <RatingStars v-if="hotel.stars > 0" :count="hotel.stars" />
        <p class="hotel-card__meta">
          <AppIcon name="map-pin-small" />
          <span class="hotel-card__meta-text">{{ address }}</span>
        </p>
        <p class="hotel-card__meta">
          <AppIcon name="bed-small" />
          <span class="hotel-card__meta-text">{{ rooms }}</span>
        </p>
        <ul v-if="amenities.length" class="hotel-card__amenities" aria-label="Amenities">
          <li v-for="amenity in amenities" :key="amenity.name" :title="amenity.name">
            <AppIcon :name="amenity.icon" />
            <span class="visually-hidden">{{ amenity.name }}</span>
          </li>
        </ul>
      </div>

      <div class="hotel-card__footer">
        <p class="hotel-card__price">
          <span class="hotel-card__from">from</span>
          <span class="hotel-card__amount-row">
            <span class="hotel-card__amount">{{ price }}</span>
            <span class="hotel-card__per-night">/ night</span>
          </span>
        </p>
        <AppButton
          size="small"
          class="hotel-card__button"
          :href="`/hotels/${hotel.id}`"
          :aria-label="`View and book ${hotel.name}`"
        >
          View &amp; book
        </AppButton>
      </div>
    </div>
  </article>
</template>

<style scoped>
.hotel-card {
  display: flex;
  height: 240px;
  overflow: hidden;
  border: 1px solid var(--color-border-subtle);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-soft);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.hotel-card__photo {
  position: relative;
  flex-shrink: 0;
  width: 136px;
  overflow: hidden;
  background: var(--color-bg-sky);
}

.hotel-card__photo img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hotel-card__dim {
  position: absolute;
  inset: 0;
  background: var(--color-bg-scrim);
  opacity: 0.55;
  transition: opacity 0.2s ease;
}

.hotel-card__content {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--space-12);
  min-width: 0;
  padding: var(--space-16);
}

.hotel-card__info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.hotel-card__name {
  align-self: stretch;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 20px;
  line-height: 26px;
  color: var(--color-text-primary);
}

.hotel-card__meta {
  display: flex;
  align-self: stretch;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-text-secondary);
}

.hotel-card__meta-text {
  flex: 1 1 0;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hotel-card__amenities {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: var(--space-4);
}

.hotel-card__amenities li {
  display: flex;
}

.hotel-card__footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.hotel-card__price {
  display: flex;
  flex-direction: column;
  white-space: nowrap;
}

.hotel-card__from,
.hotel-card__per-night {
  font-size: 12px;
  line-height: 16px;
  color: var(--color-text-muted);
}

.hotel-card__amount-row {
  display: flex;
  align-items: baseline;
  gap: var(--space-4);
}

.hotel-card__amount {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 22px;
  line-height: 26px;
  color: var(--color-text-accent);
}

/* Hover state from the design: gold border and glow, brighter photo,
   and the button switches to its hover look. */
.hotel-card:hover,
.hotel-card:focus-within {
  border-color: var(--color-border-accent);
  box-shadow: var(--glow-gold-soft);
}

.hotel-card:hover .hotel-card__dim,
.hotel-card:focus-within .hotel-card__dim {
  opacity: 0;
}

.hotel-card:hover .hotel-card__button {
  background: var(--color-accent-hover);
  filter: var(--glow-gold);
}
</style>
