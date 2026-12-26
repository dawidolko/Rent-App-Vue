# Changelog

The versions follow [Semantic Versioning](https://semver.org/).

## [2.0.1] - 2026-12-26

New pictures for shared links.

- Every shared page has a new picture: the page itself above a band with the logo, the name and the address.

## [2.0.0] - 2026-12-24

The site was written again. Version 1 was one page with a hero picture, a slider and a list of sample flats.

### Added

- An interactive building: choose a floor, the ones above it lift off, choose a flat and see its plan, price and state. The house can be turned, and the light and the shadow follow the hour and the season.
- 36 flats described in metres. Areas, plans, the drawing of the house and prices are counted from the same data.
- A page for every flat with a plan to scale, rooms, hours of sun, costs and similar flats.
- Filters by offer, price, area, rooms, floor, side of the world and outdoor space. The address keeps them, so a view can be sent.
- Saved flats and a comparison of up to three flats with plans at one scale.
- A mortgage calculator with equal and falling instalments, extra payments, a schedule by year, the formula and a table of higher rates. The rate is typed in by the visitor; the site knows no bank.
- One-time costs of buying in Poland, checked on 24 December 2026 against the acts and regulations.
- Four guides with sources: reading a floor plan, sunlight by direction, costs of buying, renting.
- Polish and English, a dark theme, a note on every page that the building is invented.
- Pages as finished HTML, structured data, language links, share pictures, a sitemap and `llms.txt`.
- Unit tests, a check of the built pages and a browser test with axe. The workflow runs the first two before publishing.

### Changed

- Vue 3.5 with TypeScript and Vite 8. Plain CSS with variables for both themes.
- One self-hosted font, Familjen Grotesk, instead of DM Sans.
- New logo and icons.
- The workflow uses Node.js 24, runs `npm run verify` and checks pull requests too.

### Removed

- The hero with 3D lettering, the generated pictures, the sample phone number and the sentence with a mortgage rate, because nothing stood behind them.
- `@vueform/slider`, `noUiSlider`, `vue-select` and `gh-pages`.

## [1.0.0]

- One page with a list of sample flats and filters in Vue 3.
