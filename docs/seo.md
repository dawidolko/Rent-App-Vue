# Search plan

One page answers one intent, in English at `/` and in Polish at `/pl/`. Titles and descriptions of the guides live in `src/content/guides.ts`, the others in `src/server/index.ts`. `tests/content.test.ts` and `scripts/check-export.mjs` keep titles under 60 characters and descriptions under 155.

The phrases were chosen by reading what people type for these subjects, not from a paid keyword tool, so they carry no volumes. Search Console should decide the next changes.

## Rules

- **The flats are invented, so they are not offers.** The pages of single flats and the saved list are `noindex`, stay out of the sitemap and have no structured data. Never add `Product`, `Offer`, `Apartment` or `RealEstateListing`, and never write for phrases such as "flats for sale Warsaw": the person who types them wants a real flat.
- What is worth finding is real: the interactive building, the calculator, the comparison and the four guides.
- The phrase comes first in the title and stands in the single `h1`.
- Every page is a finished HTML file: text, links and structured data are there without scripts.
- Structured data says only what a visitor can see: `WebSite` and `WebApplication` on the home page, `WebApplication` on the tools, `FAQPage` on the calculator, whose questions are on the page, `Article` with sources on the guides, `BreadcrumbList` below the home page.
- Every indexed page has a canonical address, `hreflang` for `en`, `pl` and `x-default`, and its own 1200 x 630 picture: the page itself above the band of all dawidolko.pl projects, drawn by [standard/share](https://github.com/dawidolko/dawidolko/tree/main/standard/share).
- `sitemap.xml`, `robots.txt` and `llms.txt` are written during the build from the same list of pages.
- The first version had one address, `/`, which did not change, so there is nothing to redirect. A page that moves needs a redirect page.
- The guide about costs carries the date it was checked. When a rate changes, change `src/lib/loan.ts`, both language files of the guide and that date together.

## Pages in English

| Address | Intent | Phrases | Title | Description |
| --- | --- | --- | --- | --- |
| `/` | try the tool | interactive apartment building, interactive floor plan building, interactive building plan demo | Interactive apartment building: flats by floor &#124; Rent App | Point at a floor and a flat to see its plan, price and state. A demonstration of an interactive building plan with invented flats for sale and to rent. |
| `/flats/` | browse the demonstration | flats list with filters, apartment filter demo | Flats for sale and to rent: list with filters &#124; Rent App | Example flats in one list: filter by price, area, rooms, floor and side of the world. Plans to scale, saved flats and a comparison. Demonstration data. |
| `/compare/` | use a tool | compare apartments side by side, compare floor plans to scale | Compare apartments side by side to scale &#124; Rent App | Put up to three flats next to each other: plans at one scale, price per square metre, sunlight and floor. A demonstration with example flats. |
| `/mortgage-calculator/` | use a tool | mortgage calculator with schedule, mortgage calculator extra payments, equal or decreasing instalments | Mortgage calculator with a schedule by year &#124; Rent App | Count a mortgage instalment from your own rate: equal or falling, extra payments, interest by year and the formula. Includes one-time costs in Poland. |
| `/guides/` | learn | buying a flat in poland guide, renting in poland guide | Guides to buying and renting a flat in Poland &#124; Rent App | Short guides with sources: how to read a floor plan, sunlight by direction, costs of buying a flat in Poland and a checklist before renting. |
| `/guides/how-to-read-a-floor-plan/` | learn | how to read a floor plan, floor plan symbols apartment | How to read a floor plan of an apartment &#124; Rent App | What the lines on an apartment plan mean: load-bearing walls, doors, windows, sizes and areas. How to check if your furniture fits, with an example. |
| `/guides/apartment-orientation-and-sunlight/` | learn | apartment orientation sunlight, south or west facing apartment | Apartment orientation and sunlight by hour &#124; Rent App | Hours of direct sun for windows facing north, south, east and west in June, March and December in Poland, and what each side means for daily life. |
| `/guides/costs-of-buying-a-flat-in-poland/` | learn, count | costs of buying a flat in poland, notary fees poland 2026, pcc tax poland | Costs of buying a flat in Poland in 2026 &#124; Rent App | One-time costs of buying an apartment in Poland: 2% tax and who is free from it, the highest notary fees since November 2026 and court fees. |
| `/guides/renting-a-flat-in-poland-checklist/` | learn | renting a flat in poland, rental deposit poland, occasional lease poland | Renting a flat in Poland: checklist for tenants &#124; Rent App | What to check before renting a flat in Poland: the deposit limit and its return, occasional lease, the handover report, notice and raising the rent. |
| `/about/` | check the project | rent app vue, vue real estate demo | About Rent App: what is real and what is invented | Rent App is an open source demonstration made with Vue. The building and prices are invented; plans, sunlight and calculators are counted for real. |

## Pages in Polish

| Address | Intent | Phrases | Title | Description |
| --- | --- | --- | --- | --- |
| `/pl/` | wypróbować narzędzie | interaktywny budynek, interaktywny plan budynku, wybór mieszkania na budynku | Interaktywny budynek: wybór mieszkania &#124; Rent App | Wskaż piętro i mieszkanie, a zobaczysz rzut, cenę i stan. Demonstracja interaktywnego planu budynku z wymyślonymi mieszkaniami na sprzedaż i wynajem. |
| `/pl/mieszkania/` | przejrzeć demonstrację | lista mieszkań z filtrami, mieszkania filtry | Mieszkania na sprzedaż i wynajem: filtry &#124; Rent App | Przykładowe mieszkania na jednej liście: filtry ceny, powierzchni, pokoi, piętra i stron świata. Rzuty w skali, zapisane i porównanie. Dane demonstracyjne. |
| `/pl/porownanie/` | użyć narzędzia | porównanie mieszkań, porównywarka rzutów mieszkań | Porównanie mieszkań: rzuty w jednej skali &#124; Rent App | Zestaw do trzech mieszkań obok siebie: rzuty w jednej skali, cena za metr, nasłonecznienie i piętro. Demonstracja na przykładowych mieszkaniach. |
| `/pl/kalkulator-kredytu-hipotecznego/` | użyć narzędzia | kalkulator kredytu hipotecznego, harmonogram spłaty kredytu, raty równe czy malejące, nadpłata kredytu kalkulator | Kalkulator kredytu hipotecznego i harmonogram &#124; Rent App | Policz ratę kredytu z własnym oprocentowaniem: raty równe i malejące, nadpłata, odsetki w każdym roku, wzór oraz koszty jednorazowe zakupu. |
| `/pl/poradniki/` | dowiedzieć się | poradnik zakup mieszkania, poradnik wynajem mieszkania | Poradniki o zakupie i wynajmie mieszkania &#124; Rent App | Krótkie poradniki ze źródłami: jak czytać rzut mieszkania, strony świata i słońce, koszty zakupu oraz na co uważać przy wynajmie. |
| `/pl/poradniki/jak-czytac-rzut-mieszkania/` | dowiedzieć się | jak czytać rzut mieszkania, oznaczenia na rzucie mieszkania | Jak czytać rzut mieszkania: ściany i wymiary &#124; Rent App | Co oznaczają linie na rzucie mieszkania: ściany nośne, drzwi, okna, wymiary i powierzchnia. Jak sprawdzić, czy zmieszczą się meble, na przykładzie. |
| `/pl/poradniki/strony-swiata-i-naslonecznienie-mieszkania/` | dowiedzieć się | strony świata mieszkanie, nasłonecznienie mieszkania, mieszkanie okna na zachód | Nasłonecznienie mieszkania a strony świata &#124; Rent App | Ile godzin słońca mają okna na północ, południe, wschód i zachód w czerwcu, marcu i grudniu oraz co każda strona znaczy na co dzień. |
| `/pl/poradniki/koszty-zakupu-mieszkania/` | dowiedzieć się, policzyć | koszty zakupu mieszkania 2026, taksa notarialna 2026, pcc pierwsze mieszkanie | Koszty zakupu mieszkania 2026: PCC, notariusz &#124; Rent App | Koszty jednorazowe przy zakupie mieszkania: PCC 2% i zwolnienie na pierwsze mieszkanie, taksa notarialna od listopada 2026, opłaty sądowe. |
| `/pl/poradniki/wynajem-mieszkania-na-co-uwazac/` | dowiedzieć się | wynajem mieszkania na co uważać, kaucja za mieszkanie, najem okazjonalny, protokół zdawczo-odbiorczy | Wynajem mieszkania: na co uważać w umowie &#124; Rent App | Co sprawdzić przed wynajmem mieszkania: limit i zwrot kaucji, najem okazjonalny, protokół zdawczo-odbiorczy, wypowiedzenie i podwyżka czynszu. |
| `/pl/o-projekcie/` | sprawdzić projekt | rent app | O Rent App: co jest prawdziwe, a co wymyślone | Rent App to demonstracja z otwartym kodem, zrobiona w Vue. Budynek i ceny są wymyślone; rzuty, słońce i kalkulatory są liczone naprawdę. |
