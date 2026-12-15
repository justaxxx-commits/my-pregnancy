# Moja ciąża – instrukcje dla Claude

## O właścicielce i sposobie pracy
- Właścicielka projektu nie jest developerką. Odpowiadaj **po polsku**, prostym językiem, bez żargonu (a jeśli termin jest potrzebny, wyjaśnij go jednym zdaniem).
- Gdy coś wymaga jej działania (kliknięcia w GitHubie, na iPadzie), podawaj kroki ponumerowane, z dokładnymi nazwami przycisków.
- Zmiany zapisuj (commit) i wypychaj **bezpośrednio do gałęzi `main`**. Nie twórz pull requestów ani osobnych gałęzi, chyba że zostaniesz o to poproszony.
- Po każdej zmianie sprawdź aplikację w przeglądarce (Playwright, widok iPada) i powiedz krótko, co się zmieniło i jak to zobaczyć.

## Czym jest aplikacja
Aplikacja webowa (PWA) do śledzenia ciąży, używana głównie na **iPadzie** (obie orientacje) jako ikona na ekranie początkowym. Pokazuje tydzień ciąży, termin porodu, trymestr, rozmiar dziecka i opisy tygodni 4–40 oraz harmonogram wizyt, badań, USG i szczepień (wg polskiego standardu opieki okołoporodowej), z odhaczaniem, notatkami i własnymi wizytami.

## Publikacja
- Hosting: **GitHub Pages** z gałęzi `main`, katalog główny. Adres: https://justaxxx-commits.github.io/my-pregnancy/
- Wypchnięcie do `main` = publikacja (po 1–2 minutach). Nie ma kroku budowania.
- Po zmianie plików aplikacji **podbij wersję `CACHE` w `sw.js`** (np. `moja-ciaza-v1` → `moja-ciaza-v2`) i dopisz nowe pliki do listy `FILES`, żeby iPad pobrał nową wersję.

## Dane i prywatność (ważne)
- Repozytorium jest **publiczne**. Nigdy nie umieszczaj w nim danych osobowych ani medycznych właścicielki.
- Dane użytkowniczki są zapisywane **tylko na urządzeniu** (`localStorage`, klucz `ciaza-v1`, obiekt `{prof, st}`). Nie dodawaj wysyłania danych na serwery zewnętrzne bez wyraźnej zgody.
- Zmieniając format danych, zachowaj zgodność wstecz (istniejące dane i pliki kopii zapasowej muszą dalej działać).

## Pliki
- `index.html` – układ strony
- `css/style.css` – wygląd (kolory w zmiennych CSS na górze, jasny i ciemny motyw)
- `js/data.js` – treści: `S` (harmonogram), `BABY` (rozmiary), `FR` (rysunki SVG), `DEV` (opisy tygodni)
- `js/app.js` – logika: wyliczenia, renderowanie, zapis, kopia zapasowa
- `sw.js` – tryb offline; `manifest.webmanifest` i `icons/` – instalacja na ekranie

Czysty HTML/CSS/JS, bez frameworków i bez npm. Tak ma zostać, chyba że jest dobry powód.

## Treści medyczne
Treści mają charakter informacyjny. Zachowaj dopisek, że nie zastępują porady lekarza lub położnej. Zmieniając harmonogram lub opisy, opieraj się na wiarygodnych źródłach i podaj je w odpowiedzi.
