# Car Radar

Codziennie zbiera ogłoszenia z OTOMOTO i Autoplaca (opcjonalnie OLX), łączy duplikaty, śledzi ceny, ocenia opisy i zdjęcia przez AI i układa ranking aut w tierach S / A / B / C.

![Panel na przykładowych danych](docs/panel.png)

## Wdrożenie na Mikrusie

1. Zaloguj się na serwer i pobierz sam ten folder z repo huba:
   ```bash
   git clone --depth 1 --filter=blob:none --sparse https://github.com/igordm0/igordm0.github.io car-radar-repo
   cd car-radar-repo && git sparse-checkout set car-radar && cd car-radar
   ```
2. Ustaw `.env`:
   ```bash
   cp .env.example .env && nano .env
   ```
   Wpisz `PORT` (jeden z portów przydzielonych w panelu Mikrusa, inny niż używa bot), `PANEL_PASSWORD` i `ANTHROPIC_API_KEY`. `DISCORD_WEBHOOK_URL` jest opcjonalny.
3. Uruchom:
   ```bash
   docker compose up -d --build
   docker compose logs -f
   ```
4. Podepnij subdomenę pod ten port w panelu Mikrusa. Hasło przesyłane przez zwykłe `http://` da się podsłuchać, więc wchodź przez adres `https://`.

Gdy `docker` nie działa, sprawdź, czy Twój plan Mikrusa go obsługuje. Bez Dockera wystarczy Node 22 lub nowszy: `npm ci --ignore-scripts && npm start`.

## Test bez czekania na crona

```bash
# Czy portale odpowiadają z tego serwera? Nic nie zapisuje.
docker compose exec car-radar node scripts/probe.js accord7

# Pełny skan (to samo co „Odśwież teraz” w panelu)
docker compose exec car-radar node scripts/scan.js
```

Zrób `probe` zaraz po wdrożeniu. Gdy zobaczysz `HTTP 403`, portal nie wpuszcza ruchu z tego serwera. Skaner wtedy odpuszcza do następnego dnia i nie próbuje obchodzić blokady.

Pierwszy skan może potrwać do ok. godziny: przerwy między zapytaniami są celowe, a AI ocenia auta po kolei. Opisy dochodzą po 80 dziennie z każdego portalu, najlepsze najpierw.

Panel na przykładowych danych, bez łączenia z portalami: `npm run demo`, potem `DATA_DIR=./data-demo npm start`.

## Portale

Włączone portale są w `config/config.json`, w `scraping.sources`. OLX jest wyłączony, bo odrzuca adresy serwerowni (HTTP 403). Z domowego internetu zwykle działa, wtedy dopisz `"olx"`.

## Jak powstaje wynik

Każde kryterium ma 0-100 punktów (więcej = lepiej), a wynik to średnia ważona. W szczegółach auta widać, skąd wziął się każdy punkt.

| Kryterium | Waga | Z czego |
|---|---|---|
| Niezawodność | 25% | ocena wersji silnika, przebieg, flagi z opisu |
| Wygląd | 25% | ocena modelu, plus M-pakiet, Type-S, felgi, coupe |
| Cena | 20% | relacja do mediany podobnych aut, przebieg, spadki ceny |
| Tani serwis | 18% | ocena wersji silnika, LPG, świeże naprawy |
| Odległość | 12% | przybliżone km drogą od miasta bazowego |

- Rysy i otarcia nie odejmują punktów. Uczciwie opisane wady dodają.
- Auto uszkodzone albo z problemem w dokumentach nie wejdzie wyżej niż C.
- Auto powyżej `BUDGET` pokazuje się domyślnie tylko w tierze S i A.
- Mediana liczy się z ofert do `BUDGET_MAX`, więc przy droższych modelach (Volvo S60) jest zaniżona względem całego rynku.
- Bez klucza AI działają proste reguły na tekście opisu.

## Koszt na start

Przy każdym aucie widać sumę: cena, PCC, rejestracja, badanie techniczne, OC na rok, serwis startowy i prawdopodobne naprawy.

- **OC:** mediany dla kierowców 18-25 lat (rankomat.pl, pierwsza połowa 2026) według pojemności, z korektą na markę. Bez AC.
- **Typowe naprawy:** każda ma przedział cen i szansę. Do sumy wchodzi średnia cena razy szansa. Szansa rośnie z przebiegiem, a maleje przy fakturach i świeżych naprawach.
- **Naprawy z ogłoszenia:** AI wypisuje to, co wprost jest do zrobienia, i pomija to, co sprzedający już wymienił.
- Suma nie wpływa na punkty. Do porównań służy filtr „Razem na start do” i sortowanie.

Wszystkie kwoty i szanse są w `config/costs.json`. To przybliżenia, warto je poprawiać.

## Co gdzie zmienić

| Co | Gdzie |
|---|---|
| Wagi | przycisk „Wagi” w panelu albo `config/config.json` |
| Progi tierów, punkty za flagi, limity | `config/config.json` |
| Modele i oceny silników | `config/models.json` (`"enabled": false` wyłącza model) |
| Koszty napraw, OC, opłaty | `config/costs.json` |
| Miasto, budżet, godzina, klucze | `.env` |

Po zmianie w `config/`: `docker compose restart`. Po zmianie w `.env`: `docker compose up -d`.

Nowy model: skopiuj wpis w `models.json`. `otomoto` to końcówka adresu z portalu (`bmw/seria-3`). Autoplac używa tej samej, chyba że dodasz pole `autoplac`. `olx.category` to numer marki, który zwraca `https://www.olx.pl/api/v1/friendly-links/query-params/motoryzacja,samochody,MARKA/`. `olx.models` to nazwa modelu z pola `model` w odpowiedzi API.

## Utrzymanie

- Nowa wersja z GitHuba: `git pull && docker compose up -d --build`
- Ostrzeżenia po skanie (zmiana strony, blokada, błąd AI) są na górze panelu i na Discordzie.
- Każdy portal ma własny plik w `src/scrapers/`. Po poprawce: `npm test`, potem `docker compose up -d --build`.
- Kopia bazy: `docker compose cp car-radar:/app/data ./kopia`
- `docker compose down` zostawia bazę. `docker compose down -v` ją kasuje.
