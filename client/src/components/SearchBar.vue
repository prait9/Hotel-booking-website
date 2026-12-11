<script setup>
import { computed } from 'vue';
import AppButton from './AppButton.vue';
import AppIcon from './AppIcon.vue';
import { addDays, formatShortDate, today } from '../utils/dates.js';

// { hotelId: '' | '1'..., checkIn: 'YYYY-MM-DD', checkOut: 'YYYY-MM-DD', guests: number }
const search = defineModel({ type: Object, required: true });

const props = defineProps({
  hotels: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['submit']);

const MAX_GUESTS = 8;
const minCheckIn = today();
const minCheckOut = computed(() => addDays(search.value.checkIn, 1));

const hotelLabel = computed(
  () => props.hotels.find((h) => String(h.id) === search.value.hotelId)?.name ?? 'All hotels',
);

function guestsLabel(count) {
  return `${count} ${count === 1 ? 'guest' : 'guests'}`;
}

function update(changes) {
  search.value = { ...search.value, ...changes };
}

function setCheckIn(event) {
  const value = event.target.value;
  if (!value || value < minCheckIn) {
    event.target.value = search.value.checkIn;
    return;
  }
  const changes = { checkIn: value };
  if (search.value.checkOut <= value) changes.checkOut = addDays(value, 1);
  update(changes);
}

function setCheckOut(event) {
  const value = event.target.value;
  if (!value || value <= search.value.checkIn) {
    event.target.value = search.value.checkOut;
    return;
  }
  update({ checkOut: value });
}

// The date input is invisible and covers the field, so open its calendar
// on any click, not only on the browser's own calendar button.
function openPicker(event) {
  try {
    event.target.showPicker?.();
  } catch {
    // Not supported: the browser's default behaviour still works.
  }
}
</script>

<template>
  <form class="search-bar" role="search" @submit.prevent="emit('submit')">
    <label class="field">
      <AppIcon name="bed" />
      <span class="field__text">
        <span class="field__label">Hotel</span>
        <span class="field__value" aria-hidden="true">{{ hotelLabel }}</span>
      </span>
      <AppIcon name="chevron-down" />
      <select
        class="field__control"
        :value="search.hotelId"
        @change="update({ hotelId: $event.target.value })"
      >
        <option value="">All hotels</option>
        <option v-for="hotel in hotels" :key="hotel.id" :value="String(hotel.id)">
          {{ hotel.name }}
        </option>
      </select>
    </label>

    <span class="divider" aria-hidden="true" />

    <label class="field">
      <AppIcon name="calendar" />
      <span class="field__text">
        <span class="field__label">Check-in</span>
        <span class="field__value" aria-hidden="true">{{ formatShortDate(search.checkIn) }}</span>
      </span>
      <input
        class="field__control"
        type="date"
        required
        :min="minCheckIn"
        :value="search.checkIn"
        @click="openPicker"
        @change="setCheckIn"
      />
    </label>

    <span class="divider" aria-hidden="true" />

    <label class="field">
      <AppIcon name="calendar" />
      <span class="field__text">
        <span class="field__label">Check-out</span>
        <span class="field__value" aria-hidden="true">{{ formatShortDate(search.checkOut) }}</span>
      </span>
      <input
        class="field__control"
        type="date"
        required
        :min="minCheckOut"
        :value="search.checkOut"
        @click="openPicker"
        @change="setCheckOut"
      />
    </label>

    <span class="divider" aria-hidden="true" />

    <label class="field">
      <AppIcon name="users" />
      <span class="field__text">
        <span class="field__label">Guests</span>
        <span class="field__value" aria-hidden="true">{{ guestsLabel(search.guests) }}</span>
      </span>
      <AppIcon name="chevron-down" />
      <select
        class="field__control"
        :value="search.guests"
        @change="update({ guests: Number($event.target.value) })"
      >
        <option v-for="n in MAX_GUESTS" :key="n" :value="n">{{ guestsLabel(n) }}</option>
      </select>
    </label>

    <AppButton type="submit" class="search-bar__submit">
      <template #icon><AppIcon name="search" /></template>
      Search
    </AppButton>
  </form>
</template>

<style scoped>
.search-bar {
  position: relative;
  display: flex;
  align-items: center;
  height: 88px;
  padding: var(--space-12);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-bg-glass);
  -webkit-backdrop-filter: var(--blur-glass);
  backdrop-filter: var(--blur-glass);
  color-scheme: dark;
}

.field {
  position: relative;
  display: flex;
  flex: 1 1 0;
  align-items: center;
  gap: var(--space-12);
  min-width: 0;
  padding: var(--space-12) var(--space-20);
  border-radius: 8px;
  cursor: pointer;
}

/* The native control is invisible, so show its keyboard focus on the field. */
.field:has(.field__control:focus-visible) {
  outline: 2px solid var(--color-accent-default);
  outline-offset: -2px;
}

.field__text {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}

.field__label {
  font-weight: 500;
  font-size: 12px;
  line-height: 16px;
  letter-spacing: 0.24px;
  color: var(--color-text-muted);
}

.field__value {
  overflow: hidden;
  font-size: 16px;
  line-height: 24px;
  color: var(--color-text-primary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.field__control {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  border: 0;
  opacity: 0;
  font: inherit;
  cursor: pointer;
  appearance: none;
}

.field__control option {
  background: var(--color-bg-sky);
  color: var(--color-text-primary);
}

.divider {
  flex-shrink: 0;
  width: 1px;
  height: 40px;
  background: var(--color-border-subtle);
}

.search-bar .search-bar__submit {
  height: 100%;
}
</style>
