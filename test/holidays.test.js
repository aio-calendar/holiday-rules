// Checked against published official dates, not against this code's own output.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { holidays, daysOff, isDayOff, workdays, easter, lunarNewYear, countries } from '../dist/index.js'

const dates = (code, year) => daysOff(code, year).map((h) => h.date)

test('US federal holidays 2027 (opm.gov), with Saturday/Sunday observed days', () => {
  assert.deepEqual(dates('us', 2027), [
    '2027-01-01', '2027-01-18', '2027-02-15', '2027-05-31',
    '2027-06-18', '2027-06-19', // Juneteenth on Saturday -> Friday
    '2027-07-04', '2027-07-05', // Independence Day on Sunday -> Monday
    '2027-09-06', '2027-10-11', '2027-11-11', '2027-11-25',
    '2027-12-24', '2027-12-25', // Christmas on Saturday -> Friday
    '2027-12-31', // New Year's Day 2028 is a Saturday -> observed in 2027
  ])
})

test('UK bank holidays 2027, England and Wales (gov.uk)', () => {
  assert.deepEqual(
    daysOff('uk', 2027).filter((h) => h.observedFor || !['2027-12-25', '2027-12-26'].includes(h.date)).map((h) => h.date),
    ['2027-01-01', '2027-03-26', '2027-03-29', '2027-05-03', '2027-05-31', '2027-08-30', '2027-12-27', '2027-12-28'],
  )
})

test('Christmas and Boxing Day on a weekend move together to Monday and Tuesday', () => {
  const moved = daysOff('uk', 2027).filter((h) => h.observedFor)
  assert.deepEqual(moved.map((h) => [h.observedFor, h.date]), [['2027-12-25', '2027-12-27'], ['2027-12-26', '2027-12-28']])
})

test('Western Easter', () => {
  assert.equal(easter(2024), '2024-03-31')
  assert.equal(easter(2025), '2025-04-20')
  assert.equal(easter(2027), '2027-03-28')
  assert.equal(easter(2038), '2038-04-25') // latest possible date
  assert.equal(easter(2285), '2285-03-22') // earliest possible date
})

test('Lunar New Year (China, UTC+8)', () => {
  assert.equal(lunarNewYear(2024), '2024-02-10')
  assert.equal(lunarNewYear(2025), '2025-01-29')
  assert.equal(lunarNewYear(2026), '2026-02-17')
  assert.equal(lunarNewYear(2027), '2027-02-06')
  assert.equal(lunarNewYear(2028), '2028-01-26')
})

test('Vietnamese Tet (UTC+7) can start a day before Chinese New Year', () => {
  assert.equal(lunarNewYear(2007, 8), '2007-02-18')
  assert.equal(lunarNewYear(2007, 7), '2007-02-17')
})

test('New Zealand Matariki follows the published table', () => {
  assert.ok(isDayOff('nz', '2026-07-10'))
  assert.ok(isDayOff('nz', '2027-06-25'))
})

test('options: observances and regional holidays can be left out', () => {
  const all = holidays('us', 2027)
  assert.ok(all.some((h) => h.name === 'Halloween'))
  assert.ok(!daysOff('us', 2027).some((h) => h.kind === 'observance'))
})

test('workdays counts Monday-Friday minus days off', () => {
  assert.equal(workdays('us', 2027, 7), 21) // July 2027: 22 weekdays, July 5 off
})

test('every country resolves every year without errors', () => {
  for (const c of countries) for (let y = 1950; y <= 2150; y++) holidays(c.code, y)
})

test('unknown country code throws a helpful error', () => {
  assert.throws(() => holidays('xx', 2027), /Unknown country code: xx/)
})
