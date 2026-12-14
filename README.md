# igordm0 · hub

Mój osobisty hub ze wszystkimi stronami → **https://igordm0.github.io**

## Jak dodać stronę

**Strona na GitHub Pages** — nic nie musisz robić. Hub sam wykrywa każde moje repo z włączonym GitHub Pages i pokazuje je na liście (najnowsze na górze, z plakietką NOWE przez 7 dni).

Żeby nadać jej ładną nazwę, ikonę, opis i tagi — dopisz ją do `sites.json`:

```json
{ "repo": "nazwa-repo", "title": "Ładna nazwa", "icon": "🚀", "desc": "Krótki opis.", "tags": ["gra"] }
```

**Strona spoza GitHuba** — dodaj wpis z polem `url`:

```json
{ "title": "Moja strona", "icon": "🌐", "url": "https://example.com", "desc": "Opis", "tags": ["inne"] }
```

**Ukrycie strony** — `{ "repo": "nazwa-repo", "hidden": true }`

## Skróty
- `/` — szukaj, `Enter` — otwórz pierwszy wynik, `Esc` — wyczyść
