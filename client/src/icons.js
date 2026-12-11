import bed14 from './assets/icons/bed-14.svg';
import bed20 from './assets/icons/bed-20.svg';
import calendar20 from './assets/icons/calendar-20.svg';
import chevronDown16 from './assets/icons/chevron-down-16.svg';
import conference16 from './assets/icons/conference-16.svg';
import mail16 from './assets/icons/mail-16.svg';
import mapPin14 from './assets/icons/map-pin-14.svg';
import mapPin16 from './assets/icons/map-pin-16.svg';
import parking16 from './assets/icons/parking-16.svg';
import phone16 from './assets/icons/phone-16.svg';
import restaurant16 from './assets/icons/restaurant-16.svg';
import search20 from './assets/icons/search-20.svg';
import spa16 from './assets/icons/spa-16.svg';
import star14 from './assets/icons/star-14.svg';
import users20 from './assets/icons/users-20.svg';
import wifi16 from './assets/icons/wifi-16.svg';

// Each icon is exported from Figma for one box size. `inset` places the
// drawing inside the box and `bleed` makes room for the stroke, exactly as
// in the design, so the SVG renders at its own width and height.
export const ICONS = {
  bed: { size: 20, src: bed20, inset: '25% 12.5% 22.92%', bleed: '-7% -4.86%' },
  'bed-small': { size: 14, src: bed14, inset: '25% 12.5% 22.92%', bleed: '-7% -4.86%' },
  calendar: { size: 20, src: calendar20, inset: '10.42% 12.5% 12.5%', bleed: '-4.73% -4.86%' },
  'chevron-down': { size: 16, src: chevronDown16, inset: '37.5% 25%', bleed: '-14.58% -7.29%' },
  conference: { size: 16, src: conference16, inset: '18.75% 12.5% 12.5%', bleed: '-5.3% -4.86%' },
  mail: { size: 16, src: mail16, inset: '18.75% 10.42%', bleed: '-5.83% -4.61%' },
  'map-pin': { size: 16, src: mapPin16, inset: '12.5% 20.83% 10.42%', bleed: '-4.73% -6.25%' },
  'map-pin-small': { size: 14, src: mapPin14, inset: '12.5% 20.83% 10.42%', bleed: '-4.73% -6.25%' },
  parking: { size: 16, src: parking16, inset: '14.58%', bleed: '-5.15%' },
  phone: { size: 16, src: phone16, inset: '14.58% 14.58% 12.46% 12.46%', bleed: '-5%' },
  restaurant: { size: 16, src: restaurant16, inset: '12.5% 27.08% 12.5% 18.75%', bleed: '-4.86% -6.73%' },
  search: { size: 20, src: search20, inset: '16.67%', bleed: '-5.47%' },
  spa: { size: 16, src: spa16, inset: '14.58% 12.5% 15%', bleed: '-5.18% -4.86%' },
  star: { size: 14, src: star14, inset: '12.5% 13.33% 17.5%', bleed: '-5.21% -4.97%' },
  users: { size: 20, src: users20, inset: '18.75% 10.42% 16.67%', bleed: '-5.65% -4.61%' },
  wifi: { size: 16, src: wifi16, inset: '24.1% 10.42% 17.92%', bleed: '-6.29% -4.61%' },
};
