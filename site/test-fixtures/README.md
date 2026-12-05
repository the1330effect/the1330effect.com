# TEST fixtures (not real content)

Everything in this folder is **TEST placeholder content** used only by `npm run build:staging`
and `npm run test:leakage-canary`. None of it is Thirukkural text: the Tamil lines are placeholder
sentences that literally say "this is not a Kural", and chapter names are placeholders.

- `episodes/test-0099-future-canary.json` and `weekly/test-week-02-future-canary.json` are dated
  far in the future. They must never appear in any build; the leakage check proves it.
- Do not copy anything from here into `public-release/episodes` or `public-release/weekly`.
