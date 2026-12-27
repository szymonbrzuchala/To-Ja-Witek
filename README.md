<p align="center">
  <img src="assets/ilustracje/01-okladka.jpg" width="320" alt="Okładka książki To ja, Witek!">
</p>

<h1 align="center">⚽ To ja, Witek!</h1>

<p align="center">
  <em>Ilustrowana książka dla dzieci (7–9 lat) o piłce nożnej, wielkich emocjach, przyjaźni i grze zespołowej.</em>
</p>

---

Witek ma siedem lat, chodzi do klasy 1B i strzela mnóstwo bramek w akademii piłkarskiej **Forza Wrocław**. Uwielbia wygrywać i marzy o swojej pierwszej statuetce najlepszego strzelca. Zanim jednak ją zdobędzie, przekona się, że najtrudniejszy mecz czasem rozgrywa się w środku, a najpiękniejsze zwycięstwa smakują najlepiej wtedy, gdy dzieli się je z drużyną i rodziną.

## 📖 Jak czytać książkę?

- **Wersja interaktywna online (GitHub Pages):** po włączeniu GitHub Pages książka działa jako gotowa, ilustrowana strona z powiększaniem czcionki, trybem nocnym, powiększaniem rysunków i zapisywaniem postępu czytania (`index.html`).
- **Wersja do druku / offline (PDF A5):** [Pobierz „To ja, Witek!” (PDF A5)](pdf/To-ja-Witek-A5.pdf)
- **Czytanie bezpośrednio na GitHubie (Markdown):** [Cała książka na jednej stronie](ksiazka/cala-ksiazka.md) albo poszczególne rozdziały poniżej.

## 📚 Spis treści

1. **[Rozdział 1: To ja, Witek!](ksiazka/rozdzial-01.md)** – Poznaj Witka, jego rodzinę, pluszowego dinozaura na bramce i najtrudniejszą obietnicę świata.
2. **[Rozdział 2: Mój klub Forza](ksiazka/rozdzial-02.md)** – Szkoła, treningi z Panią trener Oliwią, Olek z fryzurą na samuraja i plan na pierwszy turniej.
3. **[Rozdział 3: Najwięcej goli, najmniej radości](ksiazka/rozdzial-03.md)** – Turniej w Opolu, grad goli, finałowe emocje i pierwsza trudna lekcja przegrywania.
4. **[Rozdział 4: Kulejący Witek](ksiazka/rozdzial-04.md)** – Przerwa od piłki, wymyślona kontuzja na korytarzu i najtrudniejszy krok – wysiąść z samochodu.
5. **[Rozdział 5: Witek wrócił!](ksiazka/rozdzial-05.md)** – Powrót do drużyny, pierwszy gol po przerwie, zwycięstwo pod balonem i lekcja, o co chodzi w piłce.
6. **[Rozdział 6: Antonio Cup](ksiazka/rozdzial-06.md)** – Trzydniowy wyjazd do Skarbimierza, nocny alarm Olka, zacięty finał i wymarzona statuetka!

## 👥 Bohaterowie

<p align="center">
  <img src="assets/ilustracje/00-arkusz-postaci.jpg" width="680" alt="Arkusz postaci książki To ja, Witek!">
</p>

## 🚀 Jak opublikować książkę na GitHub Pages (3 kroki)

1. Utwórz nowe repozytorium na [GitHub](https://github.com/new) (np. `to-ja-witek`).
2. Wrzuć wszystkie pliki z tej paczki do głównego katalogu repozytorium (przez **Add file → Upload files** albo `git push`).
3. Wejdź w **Settings → Pages → Build and deployment → Source: Deploy from a branch**, wybierz gałąź **`main`** i folder **`/ (root)`**, a następnie kliknij **Save**.

Po około minucie książka będzie dostępna online pod adresem:
`https://<twoja-nazwa-uzytkownika>.github.io/<nazwa-repozytorium>/`

## 📁 Zawartość paczki

```text
├── index.html                  # Interaktywny czytnik książki (GitHub Pages)
├── styles.css                  # Style czytnika (Papier / Sepia / Noc + druk)
├── app.js                      # Nawigacja, powiększanie ilustracji, zakładki
├── book-data.js                # Treść i metadane książki dla czytnika
├── favicon.svg                 # Ikona piłki na karcie przeglądarki
├── .nojekyll                   # Wyłącza przetwarzanie Jekyll na GitHub Pages
├── README.md                   # Strona główna repozytorium
├── assets/ilustracje/          # 15 ilustracji zoptymalizowanych pod WWW
├── ksiazka/                    # Rozdziały i cała książka w Markdown (.md)
└── pdf/To-ja-Witek-A5.pdf      # Gotowa wersja A5 do pobrania i druku
```
