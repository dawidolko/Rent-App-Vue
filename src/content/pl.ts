/* All texts of the interface in Polish. */
import type { Text } from './en.ts';

/** Polish has three forms: 1 mieszkanie, 2 mieszkania, 5 mieszkań. */
export function form(count: number, one: string, few: string, many: string): string {
  if (count === 1) return one;
  const last = count % 10;
  return last >= 2 && last <= 4 && !(count % 100 >= 12 && count % 100 <= 14) ? few : many;
}
const flatsOf = (count: number) => `${count} ${form(count, 'mieszkanie', 'mieszkania', 'mieszkań')}`;
const FLOOR = ['parter', 'pierwsze piętro', 'drugie piętro', 'trzecie piętro', 'czwarte piętro', 'piąte piętro', 'szóste piętro'];

export const pl: Text = {
  langName: 'Polski',
  otherLang: 'English',
  skip: 'Przejdź do treści',
  demo: { short: 'Demonstracja', line: 'Budynek, mieszkania, ceny i adres są wymyślone.', more: 'Co tu jest prawdziwe' },
  nav: {
    main: 'Menu główne', home: 'Budynek', flats: 'Mieszkania', tools: 'Narzędzia i poradniki', about: 'O projekcie', menu: 'Menu', close: 'Zamknij', theme: (dark) => (dark ? 'Jasny motyw' : 'Ciemny motyw'),
    accessibility: 'Ustawienia dostępności', saved: 'Zapisane mieszkania', compare: 'Porównanie', ctaHome: 'Zobacz mieszkania', cta: 'Wybierz na budynku', language: 'Język', support: 'Wesprzyj autora', settings: 'Ustawienia', newTab: 'otwiera się w nowej karcie', install: 'Zainstaluj aplikację', installHint: 'W Safari: Udostępnij, potem Do ekranu początkowego.',
    loan: 'Kalkulator kredytu', loanLine: 'Raty, odsetki i koszty jednorazowe', guides: 'Wszystkie poradniki', compareLine: 'Do trzech rzutów w tej samej skali', savedLine: 'Twoja lista w tej przeglądarce',
  },
  foot: { lead: 'Demonstracja wyboru mieszkania na samym budynku. Zrobiona w Vue, z otwartym kodem.', building: 'Budynek', tools: 'Narzędzia', guides: 'Poradniki', project: 'Projekt', source: 'Kod źródłowy', made: 'Autor:', licence: 'Licencja MIT.' },
  offer: { sale: 'Na sprzedaż', rent: 'Na wynajem', all: 'Wszystkie' },
  offerLow: { sale: 'na sprzedaż', rent: 'na wynajem' },
  state: { sale: { free: 'Wolne', reserved: 'Zarezerwowane', taken: 'Sprzedane' }, rent: { free: 'Wolne', reserved: 'Zarezerwowane', taken: 'Wynajęte' } },
  type: { studio: 'Kawalerka', two: '2 pokoje', three: '3 pokoje', four: '4 pokoje' },
  room: { living: 'Salon', studio: 'Pokój z aneksem', bedroom: 'Sypialnia', kitchen: 'Kuchnia', hall: 'Przedpokój', bath: 'Łazienka', wc: 'Toaleta', storage: 'Schowek' },
  roomShort: { living: 'Salon', studio: 'Pokój', bedroom: 'Sypialnia', kitchen: 'Kuchnia', hall: 'Hol', bath: 'Łazienka', wc: 'WC', storage: 'Schowek' },
  outdoor: { balcony: 'Balkon', garden: 'Ogródek', terrace: 'Taras na dachu' },
  side: { south: 'południe', north: 'północ', east: 'wschód', west: 'zachód' },
  sides: (list) => list.join(' i '),
  flat: 'Mieszkanie',
  floor: (floor) => `${FLOOR[floor][0].toUpperCase()}${FLOOR[floor].slice(1)}`,
  floorLow: (floor) => FLOOR[floor],
  count: flatsOf,
  free: (count) => `${count} ${form(count, 'wolne', 'wolne', 'wolnych')}`,
  month: 'miesięcznie', currency: 'zł',
  perMetre: 'za m²',
  floorShort: (floor) => (floor === 0 ? 'Parter' : `${floor}. piętro`),
  weeks: (weeks) => (weeks === 0 ? 'od razu' : `za ${weeks} ${form(weeks, 'tydzień', 'tygodnie', 'tygodni')}`),
  finish: { sale: { yes: 'Wykończone', no: 'Stan deweloperski' }, rent: { yes: 'Umeblowane', no: 'Bez mebli' } },
  save: { add: 'Zapisz', on: 'Zapisane', added: 'Zapisane pod sercem na górze', removed: 'Usunięte z zapisanych' },
  compare: { add: 'Porównaj', on: 'W porównaniu', added: 'Dodane do porównania', removed: 'Usunięte z porównania', full: 'Porównujesz już trzy mieszkania. Najpierw usuń jedno.', open: 'Otwórz porównanie' },
  update: { text: 'Jest nowa wersja strony.', button: 'Odśwież' },

  home: {
    title: 'Mieszkania na sprzedaż i wynajem: wybierz na budynku',
    lead: 'Wybierz piętro, a wyższe się uniosą. Wybierz mieszkanie, a zobaczysz jego rzut, cenę i to, czy jest wolne.',
    floors: 'Piętro', whole: 'Całość', wholeLong: 'Całość budynku', turn: 'Obróć budynek', seenFrom: (turned) => (turned ? 'Widok od północnego zachodu' : 'Widok od południowego wschodu'),
    picture: (free) => `Rysunek siedmiokondygnacyjnego budynku. ${free} ${form(free, 'mieszkanie jest wolne', 'mieszkania są wolne', 'mieszkań jest wolnych')}. Piętro wybierzesz przyciskami obok.`,
    hour: 'Godzina', season: 'Słońce', seasons: { june: 'Czerwiec', march: 'Marzec', december: 'Grudzień' }, night: 'Słońce jest pod horyzontem',
    legend: { sale: 'Wolne, na sprzedaż', rent: 'Wolne, na wynajem', other: 'Zajęte lub zarezerwowane' },
    panel: 'ul. Przykładowa 7', panelText: (free, all) => `Wolne ${free} z ${all} mieszkań. Pokazują je świecące okna.`,
    byFloor: 'Wolne mieszkania na piętrach', none: 'Brak wolnych mieszkań tego rodzaju', back: 'Wróć do piętra', backWhole: 'Wróć do całego budynku', open: 'Rzut i szczegóły', pick: 'Wybierz mieszkanie',
    freeTitle: 'Wolne teraz', freeText: 'Najtańsze mieszkanie każdej wielkości, na sprzedaż i na wynajem.', freeAll: (count) => `Wszystkie wolne mieszkania (${count})`,
    loanTitle: 'Ile kosztowałby kredyt?', loanText: 'Wpisz oprocentowanie ze swojej oferty. Strona nie zna żadnego banku i żadnego nie poleca.', loanOpen: 'Otwórz kalkulator', loanSmall: 'Kredyt na 80% ceny, 25 lat, raty równe',
    guidesTitle: 'Zanim coś podpiszesz', guidesText: 'Cztery krótkie poradniki o prawdziwych sprawach, sprawdzone w ustawach i w geometrii.',
    aboutTitle: 'Co jest prawdziwe, a co wymyślone',
    about: ['Budynek powstał na potrzeby tego projektu, razem z adresem, mieszkaniami, cenami i ich stanem. Nikt tu niczego nie sprzedaje ani nie wynajmuje, dlatego nie ma numeru telefonu ani formularza.', 'Reszta działa: powierzchnie są policzone z rzutów, nasłonecznienie z położenia słońca, a raty ze wzoru, który widać obok wyniku.'],
  },
  list: {
    title: 'Mieszkania na sprzedaż i wynajem', lead: 'Wszystkie mieszkania przykładowego budynku na jednej liście. Adres strony pamięta filtry, więc widok można komuś wysłać.',
    filters: 'Filtry', show: (count) => `Pokaż ${flatsOf(count)}`, found: flatsOf, clear: 'Wyczyść filtry', remove: 'Usuń filtr',
    offer: 'Oferta', rooms: 'Pokoje', roomsAny: 'pok.', area: 'Powierzchnia', price: { sale: 'Cena', rent: 'Czynsz najmu' }, floors: 'Piętro', side: 'Okna na', anySide: 'Dowolna strona', outdoor: 'Na zewnątrz', finished: 'Wykończone lub umeblowane', all: 'Także zarezerwowane i zajęte', order: 'Kolejność',
    orders: { cheap: 'Cena rosnąco', dear: 'Cena malejąco', large: 'Największe najpierw', small: 'Najmniejsze najpierw', high: 'Najwyższe piętro' },
    from: 'od', to: 'do', priceHint: 'Wybierz „Na sprzedaż” albo „Na wynajem”, aby filtrować po cenie.', empty: 'Żadne mieszkanie nie spełnia wszystkich warunków', emptyText: 'Usuń jeden z filtrów albo wyczyść wszystkie.', groundShort: 'Parter', view: 'Zobacz na budynku',
  },
  card: { plan: (number) => `Rzut mieszkania ${number}`, fee: (fee) => `plus ${fee} opłat`, rooms: 'Wielkość', facing: (sides) => `Okna na ${sides}` },
  detail: {
    title: (number, type, offer) => `Mieszkanie ${number}: ${type.toLowerCase()} ${offer}`,
    plan: 'Rzut', planText: 'Północ jest u góry. Wymiary w metrach, powierzchnie w świetle ścian.', rooms: 'Pomieszczenia', total: 'Razem', print: 'Drukuj', facts: 'Dane',
    fact: { state: 'Stan oferty', floor: 'Piętro', area: 'Powierzchnia', rooms: 'Pokoje', sides: 'Okna', outdoor: 'Na zewnątrz', finish: 'Stan mieszkania', keys: 'Klucze', metre: 'Cena za m²', fee: 'Opłaty do budynku', deposit: 'Kaucja' },
    depositText: 'jeden czynsz najmu', where: 'Gdzie to jest', whereText: (floor, sides) => `Kondygnacja: ${floor}, okna na ${sides}.`,
    sun: 'Nasłonecznienie', sunText: 'Godziny, w których słońce może wpaść do okien w pogodny dzień. Czas słoneczny, szerokość 52°, bez drzew i sąsiednich domów.', sunNone: 'bez słońca', sunSum: (hours) => `${hours} godz.`,
    cost: { sale: 'Ile kosztowałby zakup', rent: 'Ile kosztowałby miesiąc' }, loanLink: 'Policz ratę dla tej ceny', loanLine: 'Kredyt na 80% ceny i 25 lat, z oprocentowaniem, które wpiszesz w kalkulatorze.', rentRow: 'Czynsz najmu', feeRow: 'Opłaty do budynku', rentSum: 'Razem miesięcznie', meters: 'Do tego prąd, woda i ogrzewanie według liczników.',
    buyRows: { price: 'Cena mieszkania', extra: 'Koszty jednorazowe u dewelopera, z kredytem' }, buyLink: 'Co składa się na koszty jednorazowe',
    visit: 'Sprawdź to podczas oglądania', visits: ['Otwórz każde okno i posłuchaj przez minutę.', 'Porównaj rzut ze ścianami: która jest nośna, którędy biegną rury.', 'Sprawdź ciśnienie w prysznicu przy drugim odkręconym kranie.', 'Zapytaj, co obejmują opłaty i ile idzie na fundusz remontowy.', 'Wróć po zmroku: światło, hałas i parking wyglądają wtedy inaczej.'],
    similar: 'Podobne mieszkania', note: 'To mieszkanie jest przykładem. Nie można go kupić ani wynająć.', prev: 'Poprzednie mieszkanie', next: 'Następne mieszkanie',
  },
  comparison: { title: 'Porównanie mieszkań', lead: 'Do trzech rzutów w jednej skali, więc większy pokój wygląda na większy.', empty: 'Nie ma jeszcze czego porównać', emptyText: 'Naciśnij „Porównaj” przy mieszkaniu albo zacznij od tych.', sample: 'Porównaj trzy przykłady', add: 'Dodaj mieszkanie', choose: 'Wybierz mieszkanie', remove: 'Usuń', share: 'Skopiuj adres', copied: 'Adres skopiowany', best: 'najmniej', most: 'najwięcej', rows: { price: 'Cena', month: 'Miesięcznie', metre: 'Cena za m²', area: 'Powierzchnia', living: 'Salon', floor: 'Piętro', sides: 'Okna', sun: 'Słońce w marcu', outdoor: 'Na zewnątrz', finish: 'Stan mieszkania', keys: 'Klucze', state: 'Stan oferty' }, sunHours: (hours) => `${hours} godz.`, mixed: 'Porównujesz zakup z wynajmem. Ceny nie są oznaczone, bo cena całego mieszkania i miesięczny czynsz nie mają wspólnej skali.' },
  savedPage: { title: 'Zapisane mieszkania', lead: 'Lista jest tylko w tej przeglądarce.', empty: 'Brak zapisanych mieszkań', emptyText: 'Naciśnij serce przy mieszkaniu, a będzie tu czekać.', browse: 'Zobacz mieszkania', share: 'Skopiuj odnośnik z tą listą', shared: 'Ktoś przysłał Ci tę listę', take: 'Zapisz te mieszkania', compare: 'Porównaj pierwsze trzy', clear: 'Usuń wszystkie' },
  loan: {
    title: 'Kalkulator kredytu hipotecznego z harmonogramem', lead: 'Policz ratę, wszystkie odsetki i harmonogram dla każdego roku. Oprocentowanie to Twoja liczba: weź je ze swojej oferty.',
    price: 'Cena mieszkania', own: 'Wkład własny', years: 'Lata', rate: 'Oprocentowanie roczne', rateNote: 'To wartość na start, nie oferta. Wpisz oprocentowanie, które Ci podano.', kind: 'Raty', kinds: { equal: 'Równe', falling: 'Malejące' }, extra: 'Nadpłata co miesiąc',
    result: 'Wynik', instalment: 'Rata miesięczna', firstInstalment: 'Pierwsza rata', lastInstalment: (value) => `Ostatnia to ${value}`, amount: 'Kwota kredytu', interest: 'Odsetki razem', total: 'Do oddania razem', time: 'Spłata po', timeOf: (years, months) => [years ? `${years} ${form(years, 'roku', 'latach', 'latach')}` : '', months ? `${months} ${form(months, 'miesiącu', 'miesiącach', 'miesiącach')}` : ''].filter(Boolean).join(' i '), share: (share) => `Wkład własny to ${share}% ceny`,
    saves: (money, time) => `Dzięki nadpłacie odsetki są niższe o ${money}, a kredyt spłacisz po ${time}.`,
    chart: 'Odsetki i kapitał w kolejnych latach', chartInterest: 'Odsetki', chartCapital: 'Kapitał', chartYear: (year) => `Rok ${year}`, left: 'Zostaje do spłaty', table: 'Harmonogram roczny', year: 'Rok', showTable: 'Pokaż tabelę', hideTable: 'Ukryj tabelę',
    formula: 'Jak to jest liczone', formulaEqual: 'Rata równa', formulaFalling: 'Rata malejąca', formulaText: 'R to rata, K kwota kredytu, r oprocentowanie roczne podzielone przez 12, n liczba miesięcy.', formulaFallingText: 'Co miesiąc spłacasz tę samą część kapitału i odsetki od tego, co zostało.', yours: 'Z Twoimi liczbami',
    test: 'Gdy zmieni się oprocentowanie', testText: 'Ten sam kredyt z innym oprocentowaniem, liczony od pierwszego miesiąca.', testRate: 'Oprocentowanie', testDiff: 'Różnica',
    costs: 'Koszty jednorazowe zakupu', costsText: 'Najwyższe kwoty dopuszczone przez przepisy na dzień 24 grudnia 2026.', seller: 'Kupujesz od', sellers: { developer: 'dewelopera', person: 'osoby prywatnej' }, first: 'To moje pierwsze mieszkanie', withLoan: 'Z kredytem',
    costRows: { tax: 'Podatek od czynności cywilnoprawnych, 2%', notary: 'Notariusz, najwyższa stawka z VAT', application: 'Wniosek do sądu składany przez notariusza, z VAT', entry: 'Wpis właściciela do księgi wieczystej', register: 'Założenie księgi wieczystej', mortgage: 'Wpis hipoteki', mortgageTax: 'Podatek od hipoteki' }, costNote: 'Za wypisy aktu płaci się od strony. Nie ma tu prowizji pośrednika, wyceny ani ubezpieczenia.', costGuide: 'Poradnik o tych kosztach',
    not: 'Czego tu nie ma', notText: 'Prowizji, ubezpieczeń, kosztu konta i zmian oprocentowania w czasie. To rachunek, a nie porada ani oferta.',
    questions: [
      ['Co kosztuje mniej, raty równe czy malejące?', 'Przy ratach malejących odsetki są niższe, bo kapitał ubywa szybciej. Pierwsze raty są jednak wyższe, więc na początku trudniej je udźwignąć.'],
      ['Jak liczy się ratę równą?', 'Kwotę kredytu mnoży się przez oprocentowanie miesięczne i dzieli przez jeden minus (1 + oprocentowanie miesięczne) do potęgi minus liczba miesięcy. Strona pokazuje to na Twoich liczbach.'],
      ['Co zmienia nadpłata?', 'Cała nadpłata zmniejsza kapitał, więc następne odsetki liczą się od mniejszej kwoty. Kalkulator pokazuje, ile odsetek i miesięcy mniej to daje.'],
      ['Jakie oprocentowanie wpisać?', 'Roczne, z własnej oferty. Ryzyko zmiennej stopy pokazuje tabela z oprocentowaniem wyższym o jeden, dwa i trzy punkty.'],
    ],
    questionsTitle: 'Pytania',
  },
  guides: { title: 'Poradniki: zakup i wynajem mieszkania', lead: 'Prawdziwa wiedza obok wymyślonego budynku. Każdy poradnik kończy lista źródeł.', read: 'Czytaj', minutes: (count) => `${count} min`, sources: 'Źródła', checked: 'Sprawdzone 24 grudnia 2026', more: 'Inne poradniki', contents: 'W tym poradniku', law: 'To informacja ogólna, nie porada prawna.' },
  about: {
    title: 'O Rent App, czyli o demonstracji', lead: 'Projekt z otwartym kodem o jednym pytaniu: czy wybór mieszkania może zacząć się od budynku, a nie od formularza?',
    parts: [
      ['Wymyślone', ['Budynek przy ul. Przykładowej 7, jego 36 mieszkań, ceny, opłaty, stan ofert i terminy wydania kluczy. Nie ma sprzedawcy, wynajmującego ani pośrednika, więc niczego nie da się zarezerwować i nikt nie zadzwoni.', 'Ceny powstały z prostej reguły: stawka za metr, wyższa na górze, od południa i na rogach. Nie opisują żadnego rynku.']],
      ['Prawdziwe', ['Rzuty: każde pomieszczenie to kształt w metrach, a powierzchnia mieszkania to suma pomieszczeń w świetle ścian. Rysunek budynku, rzuty i porównanie powstają z tych samych danych.', 'Słońce: jego położenie jest liczone dla szerokości 52° w najdłuższy dzień, w równonoc i w najkrótszy dzień. Kalkulator używa wzoru, który pokazuje. Poradniki podają źródła.']],
      ['Twoje dane', ['Nie ma konta, serwera ani analityki. Zapisane mieszkania, porównanie i motyw zostają w tej przeglądarce i znikają po wyczyszczeniu jej danych. Pliki podaje GitHub Pages, który widzi adres Twojego urządzenia, jak każdy serwer.']],
      ['Z czego to jest', ['Vue 3, TypeScript i Vite, a strony są zapisywane jako HTML podczas budowania. Rysunki to SVG liczone przez kod, bez plików z obrazkami.']],
    ],
    source: 'Zobacz kod', report: 'Zgłoś błąd',
  },
  missing: { title: 'Nie ma takiego mieszkania ani strony', text: 'Adres może być błędny albo strona zmieniła miejsce.', home: 'Przejdź do budynku', flats: 'Zobacz mieszkania' },
};
