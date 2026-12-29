# igordm0 · hub

Mój osobisty hub ze wszystkimi stronami → **https://igordm0.github.io**

Wygląd w klimacie CS 1.6: lista stron to przeglądarka serwerów, a na mapie 3D strony wiszą na ścianach jako plakaty.

## Jak dodać stronę

**Strona na GitHub Pages**: nic nie musisz robić. Hub sam wykrywa każde publiczne repo z włączonym GitHub Pages (najnowsze na górze, z dopiskiem „nowe” przez 7 dni).

Żeby nadać jej ładną nazwę, ikonę, opis i tagi, dopisz ją do `sites.json`:

```json
{ "repo": "nazwa-repo", "title": "Ładna nazwa", "icon": "🚀", "desc": "Krótki opis.", "tags": ["gra"] }
```

Zamiast emoji możesz dać obrazek: `"img": "https://..."`.

**Strona spoza GitHuba**: dodaj wpis z polem `url`:

```json
{ "title": "Moja strona", "icon": "🌐", "url": "https://example.com", "desc": "Opis", "tags": ["inne"] }
```

**Ukrycie strony**: `{ "repo": "nazwa-repo", "hidden": true }`

Po zmianach w `index.html` zwiększ o 1 liczbę w `const VER=...`, wtedy strona sama odświeży się u osób ze starą wersją.

## Skróty

- Menu: `/` szukaj, strzałki i `Enter` wybierz stronę, `` ` `` konsola, `Esc` zamknij
- Mapa `deathrun_arktyka`: korytarze z pułapkami i zakrętami po 90°. Autobunnyhop (trzymaj spację), double jump, air-strafe (samo `A`/`D` + mysz), bez limitu prędkości, `R` od nowa. Medale: złoto 40 s, srebro 62 s, brąz 95 s
- Broń: `2` USP-S, `3` nóż, `Q` albo kółko zmiana, `LPM` atak, `PPM` dźgnięcie lub tłumik, `F` oglądanie, `R` przeładowanie (z nożem w ręce: od nowa). Strzał w terrorystę za oknem wyłącza jego pułapkę do końca biegu
- Wzór noża: w konsoli (`` ` ``) `knife m9` albo `knife classic`. Domyślny ustawia `KNIFE_PRESET` w `index.html`, obok FOV, pozycji i siły odrzutu (obiekt `VM`)
- Smaczki: `T` spray, `Z`/`X`/`C` radio, `B` sklep, `Tab` tablica wyników, w opcjach tryb retro 640×480
- Portale do stron stoją w sali startowej
- Gwiazdka przy nazwie strony przypina ją na górze listy
- Sterowanie: `WASD` i spacja, mysz skręca, `E` wejdź na stronę z plakatu, `Esc` menu

## Ekipa

`ekipa/` to rangi znajomych z FACEIT-a i LoL-a. Automat (`.github/workflows/ekipa.yml`) co 30 minut pobiera je i zapisuje na gałęzi `ekipa-dane`, skąd czyta je strona.

- **Nowa osoba**: dopisz ją do `ekipa/gracze.json`.
- **Peak**: na razie ukryty, ale dalej się zapisuje. Pokazuje go `POKAZ_PEAK=true` w `ekipa/index.html`. API go nie podają, więc strona liczy go od pierwszego pomiaru. Dawny rekord dopisz osobie w `gracze.json`: `"peak": { "faceit": 1700, "lol": "Emerald II 40" }`.
- **Klucze**: Settings → Secrets and variables → Actions, sekrety `RIOT_API_KEY` i `FACEIT_API_KEY`. Nigdy nie wpisuj ich do plików.
- **Powiadomienia na Discordzie** (opcjonalne): sekret `DISCORD_WEBHOOK` z adresem webhooka kanału. Automat pisze o awansach, spadkach i zmianie lidera.
- **Od razu, bez czekania**: Actions → Ekipa → Run workflow.

Modele broni i dłoni są w pliku `weapons.bin`. Bez niego mapa działa, ale nie widać broni.

## Perełki

Terminal skinów CS2 w folderze `perelki`, statyczny, bez backendu.

- `perelki/index.html`: cała strona
- `perelki/zbieracz/zbierz.mjs`: pobiera ceny (CSFloat, Skinport, Market.CSGO, NBP) i liczy ocenę. Opis formatu JSON jest na górze pliku. Testy: `node --test perelki/zbieracz/test.mjs`
- `.github/workflows/perelki.yml`: uruchamia zbieracz według harmonogramu i zapisuje wynik na gałęzi `perelki-dane`. **Nie usuwaj tej gałęzi**: jest na niej codzienna historia cen, której nie da się odtworzyć
- `perelki/h`: historia ze Steama do czerwca 2026, `perelki/test.json`: wyniki backtestu
- `perelki/analiza.json`: indeks rynku, segmenty, sezonowość i zależności, `perelki/staty.json`: statystyki każdego skina (oba policzone raz, dane do maja 2026)

Gdy ceny są stare: Actions, Perelki, „Run workflow”.

## Car Radar

Ranking aut z OTOMOTO i OLX w folderze `car-radar`. To aplikacja serwerowa (Node, SQLite, Docker) na Mikrusa, więc na GitHub Pages nie działa. Instrukcja: `car-radar/README.md`.

Panel (na hasło): https://carradarigor.byst.re. OLX odrzuca adres Mikrusa (HTTP 403), więc oferty przychodzą z OTOMOTO, razem z tymi z OLX, które OTOMOTO pokazuje. Pliku `.env` nigdy tu nie wrzucaj.
