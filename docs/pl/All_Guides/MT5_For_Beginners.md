# MT5 dla początkujących: Twoje pierwsze kroki w tradingu

Witaj! Ten przewodnik jest przeznaczony dla kompletnie początkujących, którzy nigdy nie pracowali z MetaTrader 5 ani z tradingiem. Przeprowadzimy cię przez wszystko, co musisz wiedzieć, aby zacząć.

---

## Czym jest MetaTrader 5 (MT5)?

**MetaTrader 5** to potężna platforma handlowa używana przez miliony traderów na całym świecie. Pozwala ci:

- Handlować na forex, akcjach, towarach i kryptowalutach
- Analizować rynki za pomocą wykresów i wskaźników
- Wykonywać zautomatyzowane strategie handlowe
- Monitorować swoje pozycje w czasie rzeczywistym

Pomyśl o MT5 jak o swoim „kokpicie” do dostępu do rynków finansowych. PyMT5 pozwala programowo sterować tym kokpitem za pomocą Pythona.

---

## Konto demo vs rzeczywiste: Zacznij bezpiecznie

### Dlaczego zacząć od konta demo?

**Konto demo** to wolne od ryzyka konto treningowe z wirtualnymi pieniędzmi. **Zdecydowanie zalecamy** zaczęcie od demo z kilku powodów:

- ✅ **Zero ryzyka** - ćwicz z wirtualnymi środkami (zwykle $10,000 - $100,000)
- ✅ **Rzeczywiste warunki rynkowe** - ceny na żywo i zachowanie rynku
- ✅ **Poznaj platformę** - zrozum, jak działa MT5, zanim zaryzykujesz prawdziwe pieniądze
- ✅ **Przetestuj swój kod** - idealne do tworzenia i testowania twoich aplikacji PyMT5

### Konto rzeczywiste

**Konto rzeczywiste** używa twoich prawdziwych pieniędzy. Przejdź na handel rzeczywisty dopiero, gdy:

- Rozumiesz, jak działa MT5
- Dokładnie przetestowałeś swoje strategie na demo
- Jesteś świadomy związanego z tym ryzyka

---

## Szybki start: Tworzenie konta demo

Konto demo MT5 możesz uzyskać na dwa sposoby — **natychmiast za $1** przez MetaRPC Explorer lub **bezpłatnie**, tworząc je w terminalu MT5 (droga krok po kroku poniżej).

### ⚡ Najszybciej — jedno kliknięcie na mrpc.pro ($1)

**[Eksplorator API klienta MT5](https://mrpc.pro/explorer/mt5-client)** (interaktywne środowisko testowe API na żywo) natychmiast tworzy konto demo — bez instalacji terminala:

1. Otwórz **[Eksplorator API klienta MT5](https://mrpc.pro/explorer/mt5-client)** (najpierw zaloguj się). Twój **klucz API** jest już pokazany u góry (*Active* · **Copy key**).
2. Serwer demo **jest ustawiony na stałe na `MetaQuotes-Demo`**. Kliknij **Open demo account ($1)**. **$1 jest pobierany z twojego salda MetaRPC** (konto, które przechowuje twój klucz API) — a *nie* od brokera.
3. Demo jest tworzone **natychmiast** z gotowym **loginem / hasłem / serwerem** — możesz nawet uruchamiać prawdziwe wywołania API bezpośrednio na tej stronie (klucz jest dołączany automatycznie).

Skopiuj **login / hasło / serwer** demo i przejdź od razu do [Pierwszych kroków](GETTING_STARTED.md), aby połączyć się z Pythona.

### 🖥️ Bezpłatnie — utwórz demo w terminalu MT5

Droga bez kosztów: utwórz konto demo MetaQuotes bezpośrednio przez aplikację terminala MT5. Reszta tej sekcji przeprowadza przez to krok po kroku.

### Krok 1️⃣: Pobierz i zainstaluj terminal MT5

1. Odwiedź oficjalną stronę MetaTrader: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. Pobierz wersję dla swojego systemu operacyjnego (Windows/Mac/Linux)

3. Zainstaluj aplikację

---

### Krok 2️⃣: Uruchom MT5 i znajdź panel Nawigator

Gdy otworzysz aplikację MetaTrader 5, zwykle zobaczysz wyskakujące okno oferujące:

- Rejestrację w społeczności MQL

- Otwarcie nowego konta lub zalogowanie się do istniejącego

Jeśli to okno nie pojawi się automatycznie, musisz znaleźć panel **Nawigator**.

![Lokalizacja panelu Nawigator](../../Guide_Images/1.%20NAV.png)


**Znajdowanie panelu Nawigator:**

Panel **Nawigator** zwykle znajduje się po **lewej stronie** ekranu, poniżej panelu **Market Watch**.

**Wewnątrz panelu Nawigator** zobaczysz kilka sekcji:

- Konta
- Subskrypcje
- Wskaźniki
- Expert Advisors
- I inne

---

### Krok 3️⃣: Otwieranie nowego konta demo

1. W panelu **Nawigator** znajdź sekcję **Konta**
2. **Kliknij prawym przyciskiem** na „Konta”
3. Wybierz **„Otwórz konto”** z menu kontekstowego

Otworzy to panel wyszukiwania serwerów brokerów.

---

### Krok 4️⃣: Wybierz serwer demo MetaQuotes

W oknie wyszukiwania brokera zobaczysz listę dostępnych serwerów MT5.

**Dla twojego pierwszego konta demo użyjemy najprostszej opcji:**

- Poszukaj na liście **„MetaQuotes-Demo”** lub **„MetaQuotes Ltd”**
- To standardowy serwer demo udostępniany przez twórców MetaTrader
- Jeśli nie widzisz go od razu, użyj pola wyszukiwania u góry, aby go znaleźć

**Wybierz serwer MetaQuotes** i kliknij **Dalej**.

![Wybór serwera MetaQuotes](../../Guide_Images/2.%20META.png)

---

### Krok 5️⃣: Wybór typu konta

Na następnym ekranie będziesz mieć opcje:

- **Otwórz nowe konto demo** (górna opcja)
- Zaloguj się do istniejącego konta (demo lub rzeczywistego)

**Wybierz „Otwórz nowe konto demo”** i kliknij **Dalej**.

![Otwórz nowe konto demo](../../Guide_Images/3.%20OPEN.png)


---

### Krok 6️⃣: Wprowadź swoje dane osobowe

Teraz zobaczysz formularz proszący o twoje dane:

- **Imię**: Twoje imię
- **Nazwisko**: Twoje nazwisko
- **E-mail**: Twój adres e-mail
- **Telefon**: Opcjonalnie (można pominąć dla demo)
- **Typ konta**: Wybierz preferowane ustawienia konta
- **Depozyt**: Wirtualna kwota (np. $10,000)
- **Dźwignia**: 1:100 to dobry punkt startowy
- **Waluta**: USD, EUR itp.

**Zaznacz pole**, aby zaakceptować regulamin, a następnie kliknij **Dalej**.

![Formularz danych osobowych](../../Guide_Images/4.%20creator.png)

---

### Krok 7️⃣: Zapisz dane logowania do konta

MT5 utworzy teraz twoje konto demo i wyświetli twoje dane logowania:

**Wyświetlane ważne dane logowania:**

- **Login**: Numer twojego konta (np. 591129415)
- **Hasło**: Twoje hasło główne do handlu
- **Hasło inwestora**: Hasło tylko do odczytu (do monitorowania)
- **Serwer**: Nazwa serwera (np. „MetaQuotes-Demo”)

**⚠️ NIEZWYKLE WAŻNE**: **Zapisz te dane logowania natychmiast!** Będą ci potrzebne do:

- Ponownego logowania do MT5
- Konfiguracji PyMT5 w `examples/0_common/settings.json`

Kliknij **Zakończ**, aby ukończyć tworzenie konta.

![Dane logowania do konta](../../Guide_Images/5.%20OKK.png)

---

### Krok 8️⃣: Skonfiguruj PyMT5 swoimi danymi logowania

Teraz, gdy masz konto demo MT5, musisz skonfigurować PyMT5, aby się z nim połączyć.

1. Otwórz swój projekt PyMT5
2. Przejdź do **`examples/0_common/settings.json`**
3. Wprowadź dane logowania, które właśnie zapisałeś:


```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

**Ważne uwagi:**

- **user**: Zastąp numerem swojego loginu
- **password**: Zastąp swoim hasłem
- **mt_cluster**: Użyj dokładnej nazwy serwera z MT5 (np. „MetaQuotes-Demo”)
- **host, port, grpc_server**: Dostarczone przez zespół MetaRPC (pozostaw bez zmian)
- **api_key**: Twój klucz MetaRPC; `"TRIAL"` działa do wypróbowania (lub ustaw zamiast tego `MRPC_API_KEY`)

---

### Krok 9️⃣: Zweryfikuj połączenie MT5

Z powrotem w terminalu MT5:

1. MT5 powinien automatycznie zalogować cię do twojego nowego konta demo
2. Sprawdź **prawy dolny róg** okna terminala - powinieneś zobaczyć:
   - **Zielony wskaźnik połączenia** (oznacza połączenie z serwerem)
   - **Saldo twojego konta** (np. $10,000)

**Jesteś teraz gotowy do testowania!**

---

### Krok 🔟: Zacznij testować PyMT5

Mając utworzone konto demo MT5 i skonfigurowany `settings.json`, możesz zacząć uruchamiać przykłady:

```bash
# Przejdź do folderu examples
cd examples

# Uruchom swój pierwszy przykład
python main.py 1

# Lub uruchom interaktywnie
python main.py
```

Gdy wystąpią operacje handlowe, saldo twojego konta demo odpowiednio wzrośnie lub spadnie. **Eksperymentuj swobodnie** - to wirtualne pieniądze, więc nie ma ryzyka!

Wszystkie transakcje wykonane przez PyMT5 pojawią się w twoim terminalu MT5 w czasie rzeczywistym.

---

## 💡 Podstawowe pojęcia tradingowe

Zanim cokolwiek zautomatyzujesz, oto kilka pojęć, dzięki którym reszta dokumentacji nabierze sensu.

### Słowa o pieniądzach

| Termin | W jednej linii |
| ---- | ----------- |
| **Balance (Saldo)** | Twoje rozliczone pieniądze (bez liczenia otwartych transakcji). |
| **Equity** | Saldo **plus** zysk/strata transakcji, które masz teraz otwarte. |
| **Margin (Depozyt)** | Pieniądze „zarezerwowane” na czas, gdy transakcja jest otwarta. |
| **Free margin (Wolny depozyt)** | To, co pozostało na otwieranie nowych transakcji. |

Gdy otwierasz transakcję, equity porusza się tick po ticku. Gdy ją zamykasz, wynik wtapia się w saldo. W PyMT5 są to `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` i `sugar.get_free_margin()`.

### Kupno i sprzedaż

* **Buy** (zajmij pozycję długą) — zyskujesz, jeśli cena **rośnie**.
* **Sell** (zajmij pozycję krótką) — zyskujesz, jeśli cena **spada**.

Handlujesz w **lots** (wolumen). `0.01` to mikrolot — najmniejszy typowy rozmiar, idealny do nauki.

Dwa sposoby wejścia:

* **Zlecenie rynkowe** — realizacja **teraz** po bieżącej cenie (`sugar.buy_market` / `sugar.sell_market`).
* **Zlecenie oczekujące** — czeka na cenę. **LIMIT** czeka na lepszą cenę; **STOP** czeka na wybicie (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Ochrona transakcji

* **Stop-Loss (SL)** — automatyczne zamknięcie, jeśli cena pójdzie przeciwko tobie o określoną wartość. Ogranicza stratę.
* **Take-Profit (TP)** — automatyczne zamknięcie po osiągnięciu twojego celu.

Ustaw je jako ceny lub pozwól SDK obliczyć je na podstawie odległości w **pips**:

```python
# stop 20 pips, cel 40 pips, wielkość dobrana automatycznie (ryzyko 1% salda)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Zlecenia, pozycje, transakcje

To wprowadza w błąd nowicjuszy, więc zapamiętaj:

* **Zlecenie** (order) to *instrukcja*.
* **Pozycja** (position) to wynikająca *otwarta transakcja*.
* **Transakcja** (deal) to każde *wykonanie* (fill), które buduje pozycję.

W MT5 są to **osobne** rzeczy (w przeciwieństwie do MT4). Zrealizowany rynkowy BUY daje ci **pozycję**, identyfikowaną przez **ticket** — liczbę, którą zwraca `buy_market()` i którą przyjmuje `close_position(ticket)`.

---

## 🧩 Zrozumienie typów haseł MT5

MT5 używa **dwóch typów haseł** dla bezpieczeństwa i elastyczności:

### Hasło główne (Master Password)

- **Pełny dostęp** do twojego konta handlowego
- Może otwierać/zamykać transakcje, wpłacać/wypłacać środki, zmieniać ustawienia
- **To hasło, które utworzyłeś** podczas rejestracji konta
- Używaj tego hasła do:
  - Handlu (w tym aplikacji PyMT5)
  - Zmiany ustawień konta
  - Wypłaty środków (konta rzeczywiste)

### Hasło inwestora (Read-Only Password)

- **Dostęp tylko do podglądu** twojego konta
- Może widzieć transakcje, saldo, historię - **ale nie może handlować**
- Przydatne do:
  - Dzielenia się swoimi wynikami handlowymi z innymi (inwestorami, znajomymi)
  - Monitorowania twojego konta bez ryzyka
  - Narzędzi audytu i analityki

**Jak uzyskać hasło inwestora:**

1. W MT5 przejdź do **Narzędzia → Opcje**
2. Wybierz zakładkę **Serwer**
3. Kliknij **Zmień** obok „Investor Password”
4. Ustaw nowe hasło inwestora

---

## Wybór brokera (opcjonalnie)

Chociaż do ćwiczeń możesz używać serwera demo MetaQuotes, możesz chcieć wybrać konkretnego brokera do:

- Późniejszego handlu rzeczywistego
- Lepszych warunków demo (spready, instrumenty)
- Konkretnego wsparcia regionalnego

### Popularni brokerzy MT5:

**Uwaga**: To nie jest porada finansowa. Zawsze przeprowadź własne badania przed wyborem brokera.

- **IC Markets** - Popularny dla forex i niskich spreadów
- **Pepperstone** - Dobrze regulowany, przyjazny początkującym
- **OANDA** - Mocna reputacja, przyjmuje klientów z USA
- **XM** - Łatwe otwieranie konta, wiele typów kont
- **RoboForex** - Dobry do handlu automatycznego
- **FxPro** - Doskonałe warunki handlu demo (używany w przykładach PyMT5)

### Na co zwrócić uwagę:

- ✅ **Regulacja** - Sprawdź, czy jest regulowany przez FCA, ASIC, CySEC itp.

- ✅ **Wsparcie MT5** - Upewnij się, że oferują MT5 (nie tylko MT4).

- ✅ **Konto demo** - Darmowe demo bez wygasania (choć konta demo zwykle działają 30 dni, a potem stają się nieaktywne).

- ✅ **Dobre spready** - Niższe spready = niższe koszty handlu.

- ✅ **Obsługa klienta** - Responsywne wsparcie w twoim języku.

---

## Co dalej?

Teraz, gdy masz konto demo i rozumiesz podstawy, jesteś gotowy na:

### 1. Konfiguracja PyMT5

Postępuj zgodnie z naszym głównym przewodnikiem pierwszych kroków, aby połączyć PyMT5 z twoim kontem MT5:

👉 **[Pierwsze kroki z PyMT5](GETTING_STARTED.md)**

### 2. Zrozumienie architektury API

PyMT5 jest zbudowany na **trzech poziomach**, od niskopoziomowego do wysokopoziomowego. Możesz wybrać, od czego zacząć, w zależności od swoich potrzeb:

#### Poziom 1: MT5Account (niskopoziomowa podstawa gRPC)
👉 **[Przegląd MT5Account](../MT5Account/MT5Account.Master.Overview.md)**

- **Bezpośrednie wywołania gRPC** do terminala MT5
- **Podstawa wszystkiego** - wszystkie inne poziomy używają tego wewnętrznie
- Maksymalna kontrola i elastyczność
- Najlepsze dla: Zaawansowanych użytkowników, którzy potrzebują precyzyjnej kontroli

#### Poziom 2: MT5Service (wygodne wrappery)
👉 **[Przegląd MT5Service](../MT5Service/MT5Service.Overview.md)**

- **Metody wrapperów** nad wywołaniami gRPC MT5Account
- Uproszczona obsługa błędów i parsowanie odpowiedzi
- Łatwiejsze w użyciu niż surowy gRPC
- Najlepsze dla: Najczęstszych scenariuszy handlowych

#### Poziom 3: MT5Sugar (wysokopoziomowe helpery)
👉 **[Przegląd API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Lukier składniowy** i metody wygody
- Operacje łańcuchowe, inteligentne wartości domyślne
- Najbardziej intuicyjny i przyjazny początkującym
- Najlepsze dla: Szybkiego prototypowania i prostych strategii

---

## Ważne przypomnienia

### 🛡️ Bezpieczeństwo

- **Nigdy nie udostępniaj nikomu swojego hasła głównego**
- Używaj hasła inwestora do narzędzi monitorowania/analityki
- Przechowuj dane logowania bezpiecznie (używaj menedżerów haseł)

### 📊 Zarządzanie ryzykiem

- Konta demo są **wolne od ryzyka**, ale wyrabiaj dobre nawyki:
  - Zawsze używaj Stop Loss
  - Nie ryzykuj więcej niż 1-2% na transakcję
  - Rozumiej obliczenia doboru wielkości pozycji

### 🧪 Testowanie

- Testuj cały swój kod PyMT5 **najpierw na demo**
- Weryfikuj strategie przez tygodnie/miesiące, nie dni
- Handel papierowy (demo) nie gwarantuje wyników na rachunku rzeczywistym

### 📚 Edukacja

- Trading ma stromą krzywą uczenia się
- Skup się na nauce, nie na zarabianiu
- Rozważ kursy, książki i społeczności

---

## Przydatne polecenia Pythona

### Instalacja

```bash
# Zainstaluj pakiet PyMT5 ze wszystkimi zależnościami
pip install MetaRpcMT5
```

### Uruchamianie przykładów

```bash
# Najpierw przejdź do folderu examples
cd examples

# Opcja 1: Uruchom konkretny przykład po numerze
python main.py 1

# Opcja 2: Menu interaktywne
python main.py

# Opcja 3: Uruchom plik przykładu bezpośrednio
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Sprawdzanie środowiska

```bash
# Zweryfikuj wersję Pythona (wymaga 3.8+)
python --version
```

---

**Gotowy, aby zacząć kodować?** Przejdź do [Pierwszych kroków](GETTING_STARTED.md), aby połączyć PyMT5 z twoim kontem MT5!

**Powodzenia w twojej przygodzie z tradingiem! 🚀**
