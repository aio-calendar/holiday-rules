// data/countries.json is the source of the rules. This writes it into
// src/data.ts so the package works in every runtime without JSON imports.
import { readFileSync, writeFileSync } from 'node:fs'

const { countries } = JSON.parse(readFileSync(new URL('../data/countries.json', import.meta.url), 'utf8'))
const body = `// Generated from data/countries.json by scripts/build-data.mjs. Do not edit by hand.
import type { Country } from './holidays.js'

export const COUNTRIES: Country[] = ${JSON.stringify(countries, null, 2)}
`
writeFileSync(new URL('../src/data.ts', import.meta.url), body)
console.log(`src/data.ts: ${countries.length} countries`)
