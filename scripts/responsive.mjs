import { readFileSync } from 'node:fs';
const index = JSON.parse(readFileSync('node_modules/catcss/scripts/utility-index.json', 'utf8'));
export const modules = [...new Set(index.components.map((row) => row[2]))];
export const utilities = [...new Set(index.rules.flatMap((row) => row.slice(2)))];
export const points = index.points;
export const names = utilities.filter((n) => n.startsWith('md:')).map((n) => n.slice(3));
