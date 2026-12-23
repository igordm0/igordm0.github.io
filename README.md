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
- Mapa `deathrun_arktyka`: korytarze z pułapkami i zakrętami po 90°. Autobunnyhop (trzymaj spację), double jump, air-strafe (samo `A`/`D` + mysz), bez limitu prędkości, `R` od nowa. Medale: złoto 45 s, srebro 70 s, brąz 110 s
- Portale do stron stoją w sali startowej
- Gwiazdka przy nazwie strony przypina ją na górze listy
- Sterowanie: `WASD` i spacja, mysz skręca, `E` wejdź na stronę z plakatu, `Esc` menu
