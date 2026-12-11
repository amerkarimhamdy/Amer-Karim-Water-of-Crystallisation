# Amer Karim - Water of Crystallisation

The hydrated salts practical as a working page: the mass of water lost on heating as a percentage, the moles
of water per mole of the anhydrous salt, the nearest whole number of waters, and the hydrate formula written
back out, plus the molar mass of a hydrate from its formula.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **The percentage of water** from the mass before and after heating, refusing a "after" mass that is not
  smaller, which would mean something other than water left the sample.
- **The waters of crystallisation**: `n` from the moles of water over the moles of salt, the nearest whole
  number, and a plain statement when the measurement does not land on a whole number instead of pretending it
  does.
- **The hydrate formula** written with its dot, `CuSO4·5H2O`, and the molar mass of the hydrate itself.
- **A formula reader** for the salts on the course, brackets included, so `Ca(OH)2` and `Na2CO3` both work.
- Refusals: an unclosed bracket, an element not in the table, a zero or inverted mass and a water count that
  is not a whole number all raise a clear message.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - the formula reader, the molar masses and the hydrate arithmetic, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/hydrates.test.mjs` - the suite.

## License

MIT, Amer Karim.