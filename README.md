# holiday-rules

Public holidays for seven countries, for any year, worked out from rules instead of hard-coded date lists. The rules live in one plain JSON file, so they are easy to read, check against the official source, and reuse from any language.

- **Countries:** United States, United Kingdom, Canada, Australia, Ireland, New Zealand, South Africa
- **Any year:** dates come from rules (fixed date, nth weekday, Easter offset, Lunar New Year...), not from a table that runs out
- **The day you actually get off:** US Saturday/Sunday observance, UK/AU/CA/NZ substitute days (Christmas and Boxing Day on a weekend move to Monday and Tuesday together), South Africa's Sunday-to-Monday rule
- **Observances too:** Mother's Day, Halloween, Lunar New Year, daylight saving changes and more, marked `kind: 'observance'`
- Zero dependencies, TypeScript types included, works in Node, Deno, Bun and the browser

## Install

```sh
npm install holiday-rules
```

## Use

```js
import { holidays, daysOff, isDayOff, workdays } from 'holiday-rules'

daysOff('us', 2027)
// [
//   { date: '2027-01-01', name: "New Year's Day", kind: 'public' },
//   { date: '2027-01-18', name: 'Martin Luther King Jr. Day', kind: 'public' },
//   ...
//   { date: '2027-12-24', name: 'Christmas Day (observed)', kind: 'public', observedFor: '2027-12-25' },
//   { date: '2027-12-25', name: 'Christmas Day', kind: 'public' },
//   { date: '2027-12-31', name: "New Year's Day (observed)", kind: 'public', observedFor: '2028-01-01' }
// ]

holidays('uk', 2027)                       // days off and observances
holidays('uk', 2027, { regional: false })  // leave out Scotland / Northern Ireland only days
isDayOff('au', '2027-01-26')               // true, Australia Day
workdays('us', 2027, 7)                    // 21 working days in July 2027
```

Every holiday is `{ date, name, kind, observedFor?, note? }`:

| field | meaning |
|---|---|
| `date` | `YYYY-MM-DD` |
| `kind` | `'public'` (a day off) or `'observance'` (notable, not a day off) |
| `observedFor` | on a moved day off: the date of the holiday itself |
| `note` | the holiday is regional only, e.g. `"Scotland"`, `"most states"` |

Also exported: `easter(year)`, `lunarNewYear(year, utcOffset)`, `lunarDate(iso, utcOffset)`, `resolveRule(rule, year)` and the raw `countries` data.

## The rules

All rules are in [`data/countries.json`](data/countries.json) (also importable as `holiday-rules/countries.json`). A rule looks like this:

```json
{ "name": "Thanksgiving", "kind": "public", "when": { "nth": [11, 4, 4] }, "observe": "us" }
```

| `when` | meaning |
|---|---|
| `{ "fixed": [12, 25] }` | December 25 |
| `{ "nth": [11, 4, 4] }` | 4th Thursday of November (weekday 0 = Sunday; `-1` = last) |
| `{ "easter": -2 }` | 2 days before Western Easter Sunday |
| `{ "before": [5, 25, 1] }` | the Monday before May 25 (Victoria Day) |
| `{ "lunarNewYear": 8 }` | Lunar New Year at UTC+8 (China); 7 for Vietnam, 9 for Korea |
| `{ "table": { "2027": "2027-06-25" } }` | dates set by law each year (New Zealand's Matariki) |

Modifiers: `offset` (days to add), `roll: "nextWeekday"`, and `ifWeekday` / `else` for rules like Ireland's St Brigid's Day: "February 1 if it is a Friday, otherwise the first Monday of February".

`observe` says how a weekend holiday becomes a day off: `"us"`, `"za"` or `"substitute"` (with an optional `group` for holidays that move together).

Sources, checked December 2026: [OPM](https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/) (US), [GOV.UK](https://www.gov.uk/bank-holidays), [Canada.ca](https://www.canada.ca/en/revenue-agency/services/tax/public-holidays.html), [australia.gov.au](https://www.australia.gov.au/public-holidays), [Citizens Information](https://www.citizensinformation.ie/en/employment/employment-rights-and-conditions/leave-and-holidays/public-holidays/) (IE), [Employment New Zealand](https://www.employment.govt.nz/leave-and-holidays/public-holidays/public-holidays-and-anniversary-dates), [gov.za](https://www.gov.za/about-sa/public-holidays). One-off holidays (royal events, days of mourning) cannot be predicted and are not included.

## Why Lunar New Year is computed, not taken from `Intl`

Browsers ship different ICU data, and when a new moon falls close to midnight in China they can disagree by a day (Lunar New Year 2027 is one such case). This package computes new moons and solar terms itself (Meeus, *Astronomical Algorithms*) and applies the calendar rules in the right time zone, which also gives Vietnam's Tết and Korea's Seollal when they differ from China's.

## Printable calendars

These rules power the holidays on [aiocalendar.com](https://aiocalendar.com), free printable yearly, monthly and weekly calendars with your country's holidays filled in.

## Contributing

Spotted a wrong date, or want another country? Open an issue with a link to the official source. Run the tests with `npm test`.

## License

MIT
