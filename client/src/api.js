async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

// Hotels with the cheapest free room for the dates and guests.
// `priceFrom` is null when a hotel has no suitable free room.
export function fetchHotels({ checkIn, checkOut, guests }) {
  const params = new URLSearchParams({ checkIn, checkOut, guests: String(guests) });
  return getJson(`/api/hotels?${params}`);
}
