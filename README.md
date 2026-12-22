# Gym — dziennik treningowy

Aplikacja na telefon (PWA) do prowadzenia treningu i śledzenia postępów. Plan: Góra A, Interwały, Góra B, Cardio, Nogi i brzuch.

- **Trening** — plan tygodnia, tryb serii (obciążenie, powtórzenia, automatyczna przerwa, superserie A → B), stoper interwałów.
- **Postępy** — cel 12 podciągnięć, wyniki i wykres każdego ćwiczenia, historia treningów.

Działa offline. Dane zapisują się w telefonie; opcjonalnie kopia na serwerze.

## Uruchomienie lokalnie

```
npm start
```

Potem otwórz http://localhost:3000. Brak zależności, wystarczy Node 18+.

## Railway

1. New Project → Deploy from GitHub repo → to repozytorium. Railway sam wykryje Node i uruchomi `npm start`.
2. Settings → Networking → Generate Domain.
3. Otwórz adres w telefonie i dodaj do ekranu początkowego (iPhone: Safari → Udostępnij → „Do ekranu początkowego”; Android: Chrome → „Zainstaluj aplikację”).

### Kopia danych na serwerze (opcjonalnie)

1. Dodaj do usługi Volume (np. zamontowany w `/data`).
2. Ustaw zmienną `APP_TOKEN` na własne hasło.
3. W aplikacji: ⚙ → Kopia na serwerze → wpisz to samo hasło.

Bez `APP_TOKEN` aplikacja działa tylko lokalnie. Kopię do pliku można pobrać w ⚙ → Dane.

## Zmiana planu

Plan jest na początku pliku `public/app.js` (tablica `DAYS`). Po zmianie plików podnieś numer wersji `CACHE` w `public/sw.js`.

## Zdjęcia i czcionka

Zdjęcia ćwiczeń pochodzą z [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (domena publiczna, Unlicense). Czcionka Nunito jest na licencji SIL Open Font License 1.1.
- Animacja 3D odznak: three.js (licencja MIT), plik `public/vendor/three.module.min.js`.
- Efekty dźwiękowe w `public/sfx` wygenerowane w ElevenLabs (Sound Effects), kwestie mówione w `public/sfx/voice` – ElevenLabs Text to Speech, głos „Agnieszka”.

## Strona sprzedażowa

Pod `/start/` jest landing (plik `public/start/index.html`), teksty reklam są w `marketing/reklamy.md`. Warianty nagłówka: `?k=trener`, `sekret`, `bez`, `nuda`, `gra`.

- `CHECKOUT_URL` – link do płatności (np. Stripe Payment Link). Gdy ustawiony, przyciski prowadzą do płatności. Bez niego strona zbiera e-maile na listę oczekujących.
- `CONTACT_EMAIL` – adres kontaktowy pokazywany na stronie.
- Lista zapisanych: `GET /api/leads` z nagłówkiem `Authorization: Bearer APP_TOKEN` (plik `leads.jsonl` w katalogu danych; na Railway potrzebny wolumen, inaczej znika przy wdrożeniu).

## Konta i dostęp

Każdy użytkownik ma konto (e-mail i hasło), własne dane na serwerze i imię z profilu. Dane leżą w katalogu danych (`DATA_DIR` albo wolumen Railway): `users.json`, `sessions.json`, `u_<id>.json`. **Bez wolumenu konta znikają przy każdym wdrożeniu.**

- `INVITE_CODE` – kod zaproszenia (domyślnie `8810`). Rejestracja z kodem daje dostęp bez płatności.
- `ADMIN_EMAIL` – konto z tym adresem ma dostęp zawsze.
- `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID` (cena 49 zł/mies.), `STRIPE_WEBHOOK_SECRET`, opcjonalnie `STRIPE_COUPON_ID` (kupon obniżający pierwszy miesiąc do 9 zł). Gdy trzy pierwsze są ustawione, rejestracja jest otwarta, a dostęp wymaga aktywnej subskrypcji. Webhook: `POST /api/stripe/webhook`, zdarzenia `checkout.session.completed` i `customer.subscription.*`.
- `APP_TOKEN` – hasło administratora: `GET /api/admin/users`, `POST /api/admin/access` (`{email, access}`), `POST /api/admin/password` (`{email, password}`), `GET /api/leads`.

Dane sprzed kont (z telefonu) przechodzą na pierwsze konto zalogowane na danym urządzeniu.
