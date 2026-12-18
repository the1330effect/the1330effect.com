# TEST fixtures (not real content)

Everything in this folder is **TEST placeholder content** used only by `npm run build:staging`
and `npm run test:leakage-canary`. None of it is Thirukkural text: the Tamil lines are placeholder
sentences that literally say "this is not a Kural", and chapter names are placeholders.

- `collections/rama/0001.json` is a placeholder collection piece (staging only); its "original text" lines
  say they are tests and are not verses.
- `episodes/test-0099-future-canary.json`, `weekly/test-week-02-future-canary.json` and
  `collections/rama/0099-future-canary.json` are dated
  far in the future. They must never appear in any build; the leakage check proves it.
- Do not copy anything from here into `public-release/episodes`, `public-release/weekly` or `public-release/collections`.
