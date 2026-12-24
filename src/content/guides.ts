/* Titles, descriptions and sources of the guides. Their text is in src/content/guides/<language>/<id>.md. */
import type { GuideId, Locale } from '../lib/routes.ts';

export interface GuideInfo { short: string; line: string; title: string; seoTitle: string; description: string; lead: string; sources: [name: string, address: string][] }
const PCC = 'https://eli.gov.pl/eli/DU/2000/959/ogl';
const COURT = 'https://eli.gov.pl/eli/DU/2005/1398/ogl';
const TENANTS = 'https://eli.gov.pl/eli/DU/2001/733/ogl';
const NOTARY = 'https://eli.gov.pl/eli/DU/2024/1566/ogl';
const NOTARY_CHANGE = 'https://eli.gov.pl/eli/DU/2026/1370/ogl';
const NOAA = 'https://gml.noaa.gov/grad/solcalc/';

export const guideTitles: Record<Locale, Record<GuideId, GuideInfo>> = {
  en: {
    plan: {
      short: 'Reading a floor plan', line: 'Walls, doors and what sizes leave out', title: 'How to read a floor plan of a flat', seoTitle: 'How to read a floor plan of an apartment | Rent App',
      description: 'What the lines on an apartment plan mean: load-bearing walls, doors, windows, sizes and areas. How to check if your furniture fits, with an example.',
      lead: 'A plan answers more questions than photographs do. You only need to know which line is a wall that stays and which number leaves something out.',
      sources: [],
    },
    sun: {
      short: 'Sunlight and directions', line: 'Hours of sun on each side, by season', title: 'Apartment orientation: which side gets sun and when', seoTitle: 'Apartment orientation and sunlight by hour | Rent App',
      description: 'Hours of direct sun for windows facing north, south, east and west in June, March and December in Poland, and what each side means for daily life.',
      lead: 'The side of the world decides when a room is bright and when it is hot. It can be counted, so here are the hours for every direction and season.',
      sources: [['NOAA: solar position calculator', NOAA]],
    },
    costs: {
      short: 'Costs of buying a flat', line: 'Taxes, notary and court fees in Poland', title: 'Costs of buying a flat in Poland in 2026', seoTitle: 'Costs of buying a flat in Poland in 2026 | Rent App',
      description: 'One-time costs of buying an apartment in Poland: 2% tax and who is free from it, the highest notary fees since November 2026 and court fees.',
      lead: 'The price in the advert is not the whole price. Taxes and fees are set by law, so most of them can be counted before you talk to anybody.',
      sources: [['Act on the tax on civil law transactions (in Polish)', PCC], ['Regulation on the highest notary fees (in Polish)', NOTARY], ['Change of the notary fees, October 2026 (in Polish)', NOTARY_CHANGE], ['Act on court costs in civil cases (in Polish)', COURT]],
    },
    renting: {
      short: 'Before you rent', line: 'Deposit, contract and the handover report', title: 'Renting a flat in Poland: a checklist before you sign', seoTitle: 'Renting a flat in Poland: checklist for tenants | Rent App',
      description: 'What to check before renting a flat in Poland: the deposit limit and its return, occasional lease, the handover report, notice and raising the rent.',
      lead: 'Half an hour with the contract saves months of arguing about the deposit. The numbers below come from the act that protects tenants.',
      sources: [['Act on the protection of tenants’ rights (in Polish)', TENANTS]],
    },
  },
  pl: {
    plan: {
      short: 'Jak czytać rzut', line: 'Ściany, drzwi i to, czego wymiary nie mówią', title: 'Jak czytać rzut mieszkania', seoTitle: 'Jak czytać rzut mieszkania: ściany i wymiary | Rent App',
      description: 'Co oznaczają linie na rzucie mieszkania: ściany nośne, drzwi, okna, wymiary i powierzchnia. Jak sprawdzić, czy zmieszczą się meble, na przykładzie.',
      lead: 'Rzut odpowiada na więcej pytań niż zdjęcia. Trzeba tylko wiedzieć, która linia to ściana na zawsze i która liczba coś pomija.',
      sources: [],
    },
    sun: {
      short: 'Strony świata i słońce', line: 'Godziny słońca z każdej strony i w każdej porze roku', title: 'Strony świata a nasłonecznienie mieszkania', seoTitle: 'Nasłonecznienie mieszkania a strony świata | Rent App',
      description: 'Ile godzin słońca mają okna na północ, południe, wschód i zachód w czerwcu, marcu i grudniu oraz co każda strona znaczy na co dzień.',
      lead: 'Strona świata decyduje, kiedy w pokoju jest jasno, a kiedy gorąco. Da się to policzyć, więc oto godziny dla każdego kierunku i pory roku.',
      sources: [['NOAA: kalkulator położenia słońca (po angielsku)', NOAA]],
    },
    costs: {
      short: 'Koszty zakupu', line: 'Podatek, notariusz i opłaty sądowe', title: 'Koszty zakupu mieszkania w 2026 roku', seoTitle: 'Koszty zakupu mieszkania 2026: PCC, notariusz | Rent App',
      description: 'Koszty jednorazowe przy zakupie mieszkania: PCC 2% i zwolnienie na pierwsze mieszkanie, taksa notarialna od listopada 2026, opłaty sądowe.',
      lead: 'Cena z ogłoszenia to nie cała cena. Podatki i opłaty wynikają z przepisów, więc większość policzysz przed pierwszą rozmową.',
      sources: [['Ustawa o podatku od czynności cywilnoprawnych', PCC], ['Rozporządzenie w sprawie maksymalnych stawek taksy notarialnej', NOTARY], ['Zmiana stawek taksy notarialnej z października 2026', NOTARY_CHANGE], ['Ustawa o kosztach sądowych w sprawach cywilnych', COURT]],
    },
    renting: {
      short: 'Zanim wynajmiesz', line: 'Kaucja, umowa i protokół', title: 'Wynajem mieszkania: na co uważać przed podpisaniem umowy', seoTitle: 'Wynajem mieszkania: na co uważać w umowie | Rent App',
      description: 'Co sprawdzić przed wynajmem mieszkania: limit i zwrot kaucji, najem okazjonalny, protokół zdawczo-odbiorczy, wypowiedzenie i podwyżka czynszu.',
      lead: 'Pół godziny z umową oszczędza miesiące sporu o kaucję. Liczby poniżej pochodzą z ustawy o ochronie praw lokatorów.',
      sources: [['Ustawa o ochronie praw lokatorów', TENANTS]],
    },
  },
};
