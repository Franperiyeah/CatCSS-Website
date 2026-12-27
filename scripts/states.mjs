import { utilities } from './responsive.mjs';
export const states = ['hover', 'focus', 'focus-visible', 'active', 'disabled'];
export const stateNames = utilities.filter((n) => n.startsWith('hover:')).map((n) => n.slice(6));
