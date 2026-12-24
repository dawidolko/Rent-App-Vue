<p align="center">
  <a href="https://rent.dawidolko.pl/"><img src="docs/readme/banner.webp" alt="Rent App: a building with the upper floors lifted off, so that the flats of the third floor can be seen" width="100%"></a>
</p>

# Rent App

> Choose a flat on the building itself

**Rent App** shows how a developer's website could let people choose a flat: click a floor and the ones above it lift off, click a flat and see its plan, price and state. The building, its address, the flats and the prices are invented. Nothing can be bought, rented or booked here, and every page says so.

What is counted is real. A room is a shape in metres, and the areas, the plans, the drawing of the house, the hours of sun and the comparison all come from the same data. The mortgage calculator shows its formula and takes the rate from the visitor.

![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

**[Live site](https://rent.dawidolko.pl/)** · [Polska wersja](https://rent.dawidolko.pl/pl/) · [Screenshots](#screenshots) · [Getting started](#getting-started) · [Changelog](CHANGELOG.md)

## Features

- **The building**: 36 flats on seven floors, lit windows for the free ones. It turns round, and the light on the walls and the shadow follow the hour and the season. Everything also works from the buttons beside it, without the pointer.
- **A page for every flat**: a plan to scale with sizes, rooms, hours of sun on its windows, costs, similar flats, and a version for the printer.
- **Filters**: offer, price, area, rooms, floor, side of the world and outdoor space. The address keeps them, so a view can be sent.
- **Saved flats and a comparison**: up to three plans at one scale, with the lowest price and the largest rooms marked. A comparison has an address too.
- **Mortgage calculator**: equal or falling instalments, extra payments, a chart and a table by year, the formula with your numbers, and what happens when the rate rises. It knows no bank and no offer.
- **Costs of buying in Poland**: tax, notary and court fees counted from the acts, checked on 24 December 2026.
- **Four guides with sources**: reading a floor plan, sunlight by direction, costs of buying, renting.
- **English and Polish**, a light and a dark theme, an accessibility panel, a site that can be installed and opened without a connection.

## Screenshots

| The building | A chosen flat |
| --- | --- |
| ![The building with lit windows of free flats](docs/screenshots/home.webp) | ![The third floor open, with the plan and the price of flat 3.02](docs/screenshots/floor.webp) |

| Dark theme | The list with filters |
| --- | --- |
| ![The fourth floor open in the dark theme](docs/screenshots/floor-dark.webp) | ![The list of flats with filters](docs/screenshots/flats.webp) |

| One flat | Comparison |
| --- | --- |
| ![The plan of flat 1.03 with sizes in metres](docs/screenshots/flat.webp) | ![Three flats next to each other at one scale](docs/screenshots/compare.webp) |

| Mortgage calculator | Hours of sun |
| --- | --- |
| ![The calculator with interest and capital in each year](docs/screenshots/mortgage.webp) | ![The guide to sunlight with hours for each side](docs/screenshots/sunlight.webp) |

| Phone | Phone, a flat | Phone, dark theme |
| --- | --- | --- |
| ![The building on a phone, in Polish](docs/screenshots/phone-home.webp) | ![A chosen flat on a phone](docs/screenshots/phone-flat.webp) | ![The list on a phone in the dark theme](docs/screenshots/phone-dark.webp) |

<p align="center">
  <img src="docs/readme/demo.webp" alt="The sun moves round the building, floors lift off, a flat is chosen and compared" width="80%">
</p>

## Getting Started

Node.js 24 is used in the deployment; 22.18 is the oldest version that runs the tests.

```bash
git clone https://github.com/dawidolko/Rent-App-Vue.git
cd Rent-App-Vue
npm install
npm run dev
```

The site opens at [http://localhost:5173](http://localhost:5173).

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server; pages are rendered on every request |
| `npm run build` | Writes the finished site to `dist/` |
| `npm run preview` | Serves `dist/` on port 4173 |
| `npm run typecheck`, `npm run lint`, `npm test` | Types, lint rules, unit tests |
| `npm run test:export` | Reads the built pages: titles, links, languages, structured data, sitemap |
| `npm run verify` | All of the above in one go, as in the workflow |
| `npm run test:browser` | Clicks through the built site and runs axe; needs a local Chrome |
| `npm run images` | Draws the share pictures, icons and screenshots again |

`test:browser` and `images` take their tools from the environment, because the site itself does not need them: `PLAYWRIGHT` (path to `playwright-core/index.mjs`), `CHROME` (path to a browser), `AXE` (path to `axe.min.js`) and `PYTHON` (with Pillow).

## Changing the building

Everything is in `src/lib/building.ts`: the four types of flats as rooms, doors, windows and furniture in metres, their places on a floor, and one letter for the offer and the state of each flat. Plans, areas, prices, the drawing and the list follow. `npm test` fails when rooms leave a hole, overlap or stand outside the walls.

Rates of taxes and fees are in `src/lib/loan.ts`. Change them together with the guide about costs in both languages.

## Architecture

```mermaid
flowchart LR
  A[src/lib/building: rooms in metres] --> B[src/lib/view: the house as SVG paths]
  A --> C[Plans, areas, prices, list]
  B --> D[src/components and src/pages]
  C --> D
  E[src/content: texts and guides, EN and PL] --> D
  D --> F[src/server and scripts/prerender: HTML, sitemap]
  F --> G[dist/]
  D --> H[client script of one page and one language] --> G
```

| Folder | What is in it |
| --- | --- |
| `src/lib` | Logic without a page: the building, its projection, the sun, the loan, filters, addresses |
| `src/content` | Texts in both languages and the guides in Markdown |
| `src/components`, `src/pages` | Vue components; the controls are in `src/components/ui` |
| `src/server` | Code used only during the build: list of pages, titles, structured data |
| `src/styles` | Plain CSS with variables for both themes |
| `scripts` | Prerender, checks, pictures, the font subset |
| `tests` | Unit tests |

There is no server and no tracker, and the content policy of the pages allows no request to another address. Saved flats stay in the browser. The search plan is in [docs/seo.md](docs/seo.md).

## Deployment

A push to `main` runs `npm run verify` and publishes `dist/` on GitHub Pages; a pull request only runs the checks. The domain is set by `public/CNAME`.

## Support

If Rent App was useful to you, you can support further work through [GitHub Sponsors](https://github.com/sponsors/dawidolko) or [Buy Coffee](https://buycoffee.to/dawidolko).

## License

[MIT](LICENSE) © [Dawid Olko](https://dawidolko.pl). The font and the icons keep their own licences, listed in [CREDITS.md](CREDITS.md).

## Author

**Dawid Olko**, Fullstack / AI Developer

[Website](https://dawidolko.pl) · [Portfolio](https://olkodawid.dawidolko.pl) · [CV](https://cv.dawidolko.pl) · [LinkedIn](https://www.linkedin.com/in/dawidolko/) · [GitHub](https://github.com/dawidolko)
