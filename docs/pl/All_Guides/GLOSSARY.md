# Słownik PyMT5

> Terminy i pojęcia specyficzne dla projektu. Ten słownik obejmuje architekturę PyMT5, komponenty oraz terminologię automatyzacji handlu używaną w całej bazie kodu.

---

## 🏗️ Terminy architektoniczne

### Architektura trójwarstwowa

Główny wzorzec projektowy PyMT5 z trzema poziomami abstrakcji:

- **Warstwa 1 (MT5Account):** Niskopoziomowa komunikacja gRPC z terminalem MT5
- **Warstwa 2 (MT5Service):** Metody wrapperów z dataclassami i typami Pythona
- **Warstwa 3 (MT5Sugar):** Wysokopoziomowe metody wygody z gotowymi wzorcami

---

### MT5Account

**🔹 Warstwa 1 - Niskopoziomowe API**

Warstwa bazowa zapewniająca bezpośredni dostęp do terminala MT5 przez protokół gRPC.

**Kluczowe cechy:**

- Surowe wywołania gRPC do terminala MT5
- Wbudowana odporność połączenia z automatycznym ponownym łączeniem
- Działa z obiektami Request/Response protobuf
- Pełna kontrola, maksymalna złożoność
- **43 metody async**, obejmujące wszystkie operacje MT5
- Zwraca obiekty Data protobuf
- Automatyczne ponowne łączenie z wykładniczym backoffem
- Zarządzanie sesją ze śledzeniem UUID

**Kiedy używać:** Zaawansowani użytkownicy, którzy potrzebują szczegółowej kontroli, niestandardowych integracji, budowy własnych wrapperów.

**Lokalizacja:** `package/MetaRpcMT5/mt5_account.py` (~1900 linii) — klasa eksportowana przez `MetaRpcMT5`

**Dokumentacja:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Warstwa 2 - API wrapperów**

Warstwa środkowa zapewniająca uproszczone sygnatury metod bez złożoności proto.

**Kluczowe cechy:**

- Zwraca czyste typy Pythona (float, int, str, datetime)
- Automatycznie rozpakowuje wrappery .data protobuf
- Konwertuje Timestamp na obiekty datetime
- Konwersja typów (proto na prymitywy/dataclassy Pythona)
- Uproszczone nazwy metod
- Brak automatycznej normalizacji (ty kontrolujesz precyzję)
- **37 metod** dla częstych scenariuszy
- Główny cel: Architektoniczna warstwa pośrednia dla MT5Sugar

**Rozkład wartości:**

- ✅ **11 metod o WYSOKIEJ/BARDZO WYSOKIEJ wartości** - Agregują wiele wywołań RPC, złożone rozpakowywanie protobuf, konwersje datetime

- ⚪ **25 metod o ŻADNEJ/NISKIEJ wartości** - Bezpośrednie przekazanie lub proste wyodrębnienie pojedynczego pola

**Kiedy używać:** Budowa niestandardowych strategii, które potrzebują więcej kontroli niż Sugar, ale mniejszej złożoności niż MT5Account.

**Lokalizacja:** `src/pymt5/mt5_service.py` (1200+ linii)

**Dokumentacja:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Warstwa 3 - API wygody**

Wysokopoziomowe API dla częstych operacji handlowych.

**Kluczowe cechy:**

- Właściwości dla natychmiastowego dostępu (`await sugar.balance`)
- Obsługa menedżera kontekstu (`async with MT5Sugar(service) as sugar`)
- Enumy zamiast magicznych liczb (`Period.TODAY`, `OrderType.BUY`)
- Ujednolicone metody z inteligentnymi wartościami domyślnymi
- Operacje w jednej linii
- Podpowiedzi typów wszędzie
- Najprostsze API, obsługuje przypadki brzegowe
- **Najlepszy punkt wyjścia** dla 95% przypadków użycia
- **62 metody + 7 właściwości = 69 łącznie**

**Kluczowe funkcje:**

- `buy_market(symbol, volume)` - jedna linia, aby otworzyć pozycję
- `calculate_position_size(symbol, risk_percent, sl_pips)` - automatyczne obliczanie wolumenu wg ryzyka
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - otwórz ze SL/TP w pips
- `get_balance()`, `get_equity()` - metody async dla informacji o koncie
- `close_all_positions()` - wyjście awaryjne

**Kiedy używać:** Szybki development, prototypowanie, proste strategie, szybkie skrypty.

**Lokalizacja:** `src/pymt5/mt5_sugar.py` (2100+ linii)

**Dokumentacja:** [Przegląd MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Pojęcia specyficzne dla Pythona

### Wzorzec Async/Await
Wbudowany w Pythonie model programowania asynchronicznego.

**Wszystkie metody w PyMT5 są async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Utwórz i połącz
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Dla wszystkich operacji async trzeba użyć 'await'
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Uruchom funkcję async
asyncio.run(main())
```

**Dlaczego async?**

- Nieblokujące I/O dla wywołań gRPC
- Lepsza wydajność dla wielu operacji
- Może wydajnie obsługiwać dane strumieniowe
- Standardowy wzorzec Pythona dla operacji sieciowych

**Dokumentacja:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Ustrukturyzowane kontenery danych w Pythonie.

**MT5Service używa dataclass dla czystych struktur danych:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Numer login konta
    balance: float                                  # Saldo konta
    equity: float                                   # Equity (saldo + płynny P&L)
    user_name: str                                  # Nazwa klienta
    leverage: int                                   # Dźwignia konta (np. 100)
    trade_mode: Any                                 # Tryb handlu (demo/real/contest)
    company_name: str                               # Nazwa firmy brokera
    currency: str                                   # Waluta depozytu
    server_time: Optional[datetime]                 # Czas serwera
    utc_timezone_shift_minutes: int                 # Przesunięcie strefy czasowej UTC
    credit: float                                   # Linia kredytowa
    margin: float                                   # Wykorzystany depozyt
    free_margin: float                              # Wolny depozyt
    margin_level: float                             # Poziom depozytu %
    profit: float                                   # Płynny P&L

# Użycie
summary = await service.get_account_summary()
print(f"Saldo: {summary.balance}")  # Czysty dostęp do atrybutu
print(f"Czas: {summary.server_time}")  # Już obiekt datetime
```

**Zalety:**

- Podpowiedzi typów dla autouzupełniania IDE
- Czysty dostęp do atrybutów (bez kluczy dict)
- Automatyczne __repr__ i __eq__
- Niezmienne z frozen=True

---

### Generatory asynchroniczne
Sposób Pythona na asynchroniczne strumieniowanie danych.

**Metody streamingu zwracają generatory asynchroniczne:**
```python
# Streaming zwraca generator asynchroniczny
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Czas: {tick.time}")

    # Można przerwać w dowolnym momencie
    if some_condition:
        break

# Automatyczne sprzątanie po wyjściu z pętli
```

**Kluczowe zasady:**

- Użyj `async for`, aby konsumować dane
- Generator zatrzymuje się automatycznie, gdy przerwiesz
- Nie jest potrzebne ręczne sprzątanie
- Można użyć `async with` dla streamingu o określonym zakresie

**Przykład z timeoutem:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Timeout przetwarzania")
```

---

### ➕ Właściwości
Obliczane atrybuty Pythona, które wyglądają jak proste pola.

**MT5Sugar używa właściwości dla natychmiastowego dostępu:**

```python
# Właściwości - nie potrzeba nawiasów!
balance = await sugar.balance       # Nie sugar.get_balance()
equity = await sugar.equity         # Nie sugar.get_equity()
margin = await sugar.margin         # Nie sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Wszystkie są właściwościami async
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Zalety:**

- Czystsza składnia
- Wygląda jak dostęp do atrybutu
- Nadal async pod spodem
- Lepsze do szybkich skryptów

---

### Menedżery kontekstu
Wzorzec Pythona do automatycznego sprzątania zasobów.

**MT5Sugar obsługuje async with:**
```python
# Utwórz pełny stos
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# Użyj sugar z menedżerem kontekstu
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Posprzątaj po zakończeniu
await account.disconnect()
```

**Dlaczego menedżery kontekstu?**

- Czystsza struktura kodu
- Standardowy wzorzec Pythona
- Użycie zasobów o określonym zakresie

**Ważne: Wymagane ręczne sprzątanie**

Wywołaj `await account.disconnect()`, gdy skończysz. Zamyka ono trwałe połączenie gRPC (`account.channel`) i zwalnia zasoby:

- Zamyka trwałe połączenie gRPC
- Zwalnia zasoby sieciowe
- Zapobiega wyciekom połączeń
- Unika błędów DEADLINE_EXCEEDED przy wyjściu

Bez `disconnect()` połączenie pozostaje otwarte i może powodować wycieki zasobów lub błędy przy zamykaniu programu.

**Zalecany wzorzec z właściwym sprzątaniem:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Pracuj tutaj
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Zawsze sprzątaj
```

---

## 📦 Pojęcia techniczne

### Automatyczna normalizacja
Automatyczne dostosowanie parametrów handlowych do wymagań brokera.

**Co jest normalizowane:**

- **Wolumeny:** Zaokrąglane do kroku wolumenu brokera (np. 0.01 lot)
- **Ceny:** Zaokrąglane do rozmiaru ticku/digits symbolu (np. 5 miejsc po przecinku dla EURUSD)
- **Stop Loss / Take Profit:** Dostosowane do precyzji symbolu

**Gdzie:** Sam terminal MT5 obsługuje normalizację (korzystają z tego zarówno MT5Service, jak i MT5Sugar)

**Przykład:**
```python
# Przekazujesz: volume=0.0234
# Terminal normalizuje do: volume=0.02 (jeśli krok brokera to 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Ręczna normalizacja w razie potrzeby:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz krok wolumenu
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Zaokrąglij do kroku
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Wynik: 0.02

# Pobierz digits symbolu do normalizacji ceny
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Zaokrąglij cenę do digits
price = 1.09876543
normalized_price = round(price, digits)
# Wynik: 1.09877 (dla brokera 5-cyfrowego)
```

---

### Obliczanie wolumenu na podstawie ryzyka

Oblicz wielkość pozycji na podstawie ryzyka w dolarach, a nie stałej wielkości lota.

**Wzór:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parametry:**

- `risk_amount` - Kwota w dolarach, którą jesteś gotów zaryzykować (np. $50)
- `stop_loss_pips` - Odległość do SL w pips (np. 20 pips)
- Wynik: Wielkość lota, która ryzykuje dokładnie $50, jeśli SL zostanie trafiony

**Metody (MT5Sugar):**

```python
# Oblicz wolumen dla danego ryzyka
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2% ryzyka z 50 pip SL

# Kup z obliczeniem na podstawie ryzyka
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Przypadek użycia:** Spójne zarządzanie ryzykiem we wszystkich transakcjach.

---

### Points vs Pips
**Point:** Najmniejszy ruch ceny dla symbolu (1 tick).

**Pip:** Tradycyjna jednostka forex (0.0001 dla większości par).

**Zależność:**

- **Brokerzy 5-cyfrowi:** 1 pip = 10 points (EURUSD: 1.10000 do 1.10010 = 1 pip)
- **Brokerzy 3-cyfrowi:** 1 pip = 1 point (USDJPY: 110.00 do 110.01 = 1 pip)

**W PyMT5:** Wszystkie API używają **points** dla spójności.

**Konwersja:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz rozmiar point
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 dla brokera 5-cyfrowego

# Konwertuj pips na points
pips = 20
points = pips * 10  # Dla par 5-cyfrowych
```

**Dlaczego points?** Uniwersalne dla wszystkich instrumentów (forex, metale, indeksy, krypto).

---

### Metody oparte na pips
Metody wygody, które działają na pips zamiast points, dla traderów forex.

**Metody (MT5Sugar):**

```python
# Zlecenia rynkowe ze SL/TP w pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Lub użyj aliasu:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Lub użyj aliasu:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Zlecenia oczekujące ze SL/TP w pips (wymaga ceny bezwzględnej)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Zalety:**

- SL/TP określone w pips (znane traderom forex)
- Automatyczna konwersja na ceny
- Mniej błędów niż przy ręcznych obliczeniach

---

### Trailing Stop

Dynamiczny Stop Loss, który podąża za ceną w kierunku zysku.

**Jak to działa:**

1. Pozycja otwiera się z początkowym SL
2. Gdy zysk osiągnie próg (np. +40 pips)
3. SL przesuwa się do breakeven lub lepiej
4. SL nadal podąża za ceną w stałej odległości
5. Blokuje zysk, gdy cena porusza się korzystnie

**Przykład implementacji:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Pobierz pozycję, aby sprawdzić zysk
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dolary
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # Dla 5-cyfrowych

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Przesuwaj SL tylko w górę (dla pozycji BUY)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Przypadek użycia:** Blokowanie zysku na rynkach trendowych.

---

### Hedging
Otwieranie przeciwnej pozycji, aby zablokować bieżący poziom zysku/straty.

**Jak to działa:**

1. Główna pozycja otwarta (np. BUY EURUSD 0.1 lot)
2. Cena porusza się przeciwko tobie (-50 pips)
3. Hedge wyzwolony: SELL EURUSD 0.1 lot
4. Pozycja netto = 0 (strata zablokowana na -50 pips)

**Cel:**

- Zablokuj straty zamiast zamykać na stop-loss
- Chroń pozycję podczas zmienności/newsów
- Poczekaj na lepszą okazję do wyjścia

**Implementacja:**
```python
# Główna pozycja
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... cena porusza się przeciwko tobie ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Pozycja netto = 0, strata zablokowana
```

**OSTRZEŻENIE:** Nie wszyscy brokerzy/regulacje dopuszczają hedging. Brokerzy z USA zwykle nie obsługują hedgingu.

---

### Zlecenie oczekujące
Zlecenie, które wykonuje się automatycznie, gdy cena osiągnie określony poziom.

**Typy:**

- **BUY LIMIT:** Kup po cenie PONIŻEJ bieżącej (oczekuj cofnięcia, potem wzrostu)
- **SELL LIMIT:** Sprzedaj po cenie POWYŻEJ bieżącej (oczekuj wzrostu, potem spadku)
- **BUY STOP:** Kup po cenie POWYŻEJ bieżącej (wybicie w górę)
- **SELL STOP:** Sprzedaj po cenie PONIŻEJ bieżącej (wybicie w dół)

**Metody (MT5Sugar):**

```python
# Buy limit bez SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit ze SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop bez SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop ze SL/TP (brak dedykowanej metody, użyj sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 Terminy gRPC i protokołu

### gRPC

Wysokowydajny framework RPC (Remote Procedure Call) używający HTTP/2.

**W PyMT5:**

- Warstwa MT5Account wysyła żądania gRPC do terminala MT5
- Terminal uruchamia serwer gRPC (skonfigurowany przez bramę)
- Wzorzec Request/Response dla wszystkich operacji
- Async/await dla nieblokujących wywołań

**Konfiguracja połączenia:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**Dokumentacja:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - niezależny od języka format serializacji danych firmy Google.

**W PyMT5:**

- Wszystkie metody MT5Account używają Request/Response protobuf
- Wygenerowane z plików .proto
- Wydajna serializacja binarna
- Bezpieczne typowo struktury komunikatów

**Przykład:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Poziom MT5Account - już wewnętrznie rozpakowuje odpowiedź protobuf
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Zwraca: float (np. 10000.0)
# UWAGA: Metoda wewnętrznie wyodrębnia res.data.requested_value przed zwróceniem

# Poziom MT5Service - ten sam wynik, tylko inna nazwa metody
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Zwraca: float (np. 10000.0)
```

**Zarówno MT5Account, jak i MT5Service zwracają czyste typy Pythona (float, int, str), a nie obiekty protobuf.**

---

### ℹ️ Kody zwrotne

Kody zwrotne protobuf wskazujące sukces/niepowodzenie operacji.

**Częste kody:**

- **10009** = Sukces (TRADE_RETCODE_DONE)
- **10008** = Zlecenie oczekujące złożone (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Żądanie odrzucone
- **10013** = Nieprawidłowe żądanie
- **10014** = Nieprawidłowy wolumen
- **10015** = Nieprawidłowa cena
- **10016** = Nieprawidłowe stopy
- **10018** = Rynek zamknięty
- **10019** = Za mało środków
- **10031** = Brak połączenia z serwerem handlowym

**Zawsze sprawdzaj returned_code w operacjach handlowych.**

**Przykład:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Transakcja udana! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Za mało środków")
else:
    print(f"Transakcja nieudana: kod {result.returned_code}")
```

**Dokumentacja:** [Dokumentacja kodów zwrotnych](RETURN_CODES_REFERENCE.md)

---

### 📡 Wzorzec streamingu
Strumienie danych w czasie rzeczywistym używające generatorów asynchronicznych.

**Metody streamingu:**
```python
# Strumieniuj dane ticków
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Automatyczne sprzątanie

# Strumieniuj zdarzenia handlowe
async for trade_data in account.on_trade():
    print(f"Typ: {trade_data.type}")
    if trade_data.event_data:
        print(f"Nowe zlecenia: {len(trade_data.event_data.new_orders)}")

# Strumieniuj zysk pozycji (odpytywanie co 500ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Kluczowe zasady:**

- Użyj `async for`, aby konsumować strumień
- Przerwij, aby zatrzymać strumień (automatyczne sprzątanie)
- Nie jest potrzebne ręczne sprzątanie
- Można użyć asyncio.timeout dla limitów czasu (Python 3.11+)

**Z timeoutem:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # maks. 60 sekund
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 i wcześniejsze - zamiast tego użyj asyncio.wait_for
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Dokumentacja:** [Zarządzanie strumieniami gRPC](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Terminy handlowe

### Podstawowe terminy handlowe

Podstawowe pojęcia handlowe, które każdy trader musi zrozumieć przed pracą z MT5.

| Termin | Opis | Przykład / Szczegóły |
|------|-------------|-------------------|
| **Bid** | Cena, po której broker **kupuje** od ciebie (ty **sprzedajesz** po Bid) | EURUSD Bid: 1.10000 |
| **Ask** | Cena, po której broker **sprzedaje** tobie (ty **kupujesz** po Ask) | EURUSD Ask: 1.10002 |
| **Spread** | Różnica między Ask a Bid (prowizja brokera) | Ask 1.10002 - Bid 1.10000 = 2 pips spread |
| **Pozycja długa / Buy** | Otwarcie pozycji BUY (zysk, gdy cena rośnie) | Kup EURUSD po 1.10000, zamknij po 1.10050 = +50 pips zysku |
| **Pozycja krótka / Sell** | Otwarcie pozycji SELL (zysk, gdy cena spada) | Sprzedaj EURUSD po 1.10000, zamknij po 1.09950 = +50 pips zysku |
| **Pozycja** | Otwarta transakcja (BUY lub SELL), która może przynieść zysk lub stratę | BUY 0.1 lot EURUSD po 1.10000 (obecnie na zysku +$50) |
| **Zlecenie** | Polecenie otwarcia pozycji | Zlecenie rynkowe (natychmiastowe), zlecenie oczekujące (po określonej cenie) |
| **Zlecenie rynkowe** | Zlecenie wykonywane natychmiast po bieżącej cenie | BUY EURUSD po bieżącej cenie Ask |
| **Zlecenie oczekujące** | Zlecenie wyzwalane automatycznie, gdy cena osiągnie poziom | BUY LIMIT po 1.09950 (gdy cena spadnie do tego poziomu) |
| **Lot / Wolumen** | Wielkość pozycji (1 lot = 100 000 jednostek waluty bazowej) | 0.01 lot = 1 000 jednostek (mikrolot) |
| **Stop Loss (SL)** | Poziom ceny dla automatycznego wyjścia ograniczającego stratę | SL po 1.09950 ogranicza stratę do 50 pips |
| **Take Profit (TP)** | Poziom ceny dla automatycznego wyjścia z realizacją zysku | TP po 1.10050 blokuje 50 pips zysku |
| **Pip** | Standardowa jednostka ruchu ceny (0.0001 dla większości forex) | EURUSD: 1.10000 do 1.10001 = 1 pip |
| **Point** | Najmniejszy ruch ceny (1 tick) | Dla brokera 5-cyfrowego: 1 pip = 10 points |
| **Dźwignia** | Kapitał pożyczony od brokera (np. 1:100) | Przy 1:100 kontrolujesz $100 000 z depozytem $1 000 |
| **Depozyt** | Środki zablokowane jako zabezpieczenie otwartych pozycji | Otwarcie 1 lota EURUSD z dźwignią 1:100 = $1 000 depozytu |
| **Wolny depozyt** | Dostępne środki do otwierania nowych pozycji | Saldo $10 000 - Depozyt $1 000 = Wolny depozyt $9 000 |
| **Saldo** | Środki na koncie bez uwzględniania otwartych pozycji | Początkowy depozyt + zysk/strata zamkniętych transakcji |
| **Equity** | Bieżąca wartość konta (Saldo +/- płynny zysk/strata) | Saldo $10 000 + Płynny zysk $500 = Equity $10 500 |
| **Płynny P/L** | Niezrealizowany zysk/strata otwartych pozycji | Pozycja obecnie na zysku +$50 (jeszcze nie zamknięta) |
| **Poziom depozytu** | Stosunek Equity do Depozytu (%) | Equity $10 500 / Depozyt $1 000 = 1050% |
| **Margin Call** | Ostrzeżenie, gdy Poziom depozytu spadnie poniżej progu | Broker ostrzega przy Poziomie depozytu 100% |
| **Stop Out** | Przymusowe zamknięcie pozycji, gdy Poziom depozytu jest krytycznie niski | Broker zamyka pozycje przy Poziomie depozytu 50% |
| **Drawdown** | Spadek od szczytowego salda/equity | Szczyt $11 000 do bieżących $10 000 = drawdown $1 000 (9,09%) |
| **Poślizg** | Różnica między oczekiwaną a wykonaną ceną | Żądano 1.10000, wykonano po 1.10003 = 3 pips poślizgu |

**Kluczowe dla użycia API:**

```python
# Pobierz ceny
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Pobierz stan konta
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Otwórz pozycje
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Zamknij pozycje
await sugar.close_position(buy_ticket)

# Modyfikuj SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Kwota ryzyka
Kwota w dolarach, którą jesteś gotów zaryzykować, jeśli Stop Loss zostanie trafiony.

**Przykład:** Ryzyko $50 na transakcję oznacza, że jeśli SL zostanie trafiony, stracisz dokładnie $50.

**Używane w:**

```python
# Oblicz wolumen dla 2% ryzyka z 50 pip SL
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Otwórz z obliczeniem na podstawie ryzyka
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Ryzykuj dokładnie 2% salda
```

---

### Breakeven
Przesunięcie Stop Loss do ceny wejścia, aby wyeliminować ryzyko.

**Przykład:**

- Wejście: BUY po 1.10000
- Cena rośnie do 1.10050 (+50 pips zysku)
- Przesuń SL z 1.09950 do 1.10000 (breakeven)
- Teraz bez ryzyka: najgorszy przypadek = breakeven

**Implementacja:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid Trading
Strategia składająca wiele zleceń oczekujących w równych odstępach powyżej i poniżej bieżącej ceny.

**Jak to działa:**

1. Składaj zlecenia Buy Limit poniżej bieżącej ceny (np. co 20 pips)
2. Składaj zlecenia Sell Limit powyżej bieżącej ceny (np. co 20 pips)
3. Gdy cena oscyluje, zlecenia wyzwalają się i zamykają na TP
4. Działa najlepiej na rynkach w konsolidacji

**Przykład:**
```
Cena: 1.10000
Buy Limity:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limity: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Implementacja:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Konwertuj pips na points

    # Buy Limit poniżej Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit powyżej Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**OSTRZEŻENIE:** Wysoka zmienność może wyzwolić wiele zleceń, zwiększając ekspozycję.

---

### Scalping
Szybka strategia handlowa z małymi zyskami (5-25 pips) i ciasnymi stopami (10-20 pips).

**Cechy:**

- Bardzo krótki czas utrzymywania (sekundy-minuty)
- Wysoki wskaźnik wygranych, mały zysk na transakcję
- Risk:Reward zwykle 1:1 do 1:2
- Wymaga niskich spreadów

**Implementacja:**
```python
# Scalp z 10 pip SL, 15 pip TP
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News Trading
Składanie zleceń po obu stronach ceny przed ważnymi wydarzeniami newsowymi.

**Jak to działa:**

1. Przed newsem: Złóż Buy Stop powyżej + Sell Stop poniżej
2. Publikacja newsa: Cena wybija w jednym kierunku
3. Jedno zlecenie się wyzwala, anuluj drugie
4. Wykorzystaj skok zmienności

**Przykład:**
```
Bieżąca cena: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> Cena skacze do 1.10050 -> Buy Stop wyzwala się -> Anuluj Sell Stop
```

**Implementacja:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... czekaj na news ...

# UWAGA: MT5Sugar nie ma metody delete_order
# Aby anulować zlecenia oczekujące, użyj metod poziomu MT5Service lub MT5Account
```

**OSTRZEŻENIE:** Poślizg podczas newsa może wyzwolić oba zlecenia.

---

### Limity wolumenu
Ograniczenia brokera dotyczące wielkości pozycji.

**Pobierz przez:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Używane do:** Walidacji wolumenu.

**Walidacja:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Zaokrąglij do kroku
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Terminy konfiguracyjne

### settings.json

Przykłady odczytują swoją konfigurację z **`examples/0_common/settings.json`** — zwykłego JSON wczytywanego przez `load_settings()` w `examples/0_common/demo_helpers.py`. W tym projekcie nie ma warstwy `.env` / zmiennych środowiskowych.

**Pola:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **Wymagane** (walidowane przez `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Opcjonalne:** `api_key` — używa zapasowo zmiennej środowiskowej `MRPC_API_KEY`, a następnie `"TRIAL"`.
- `host`, `port` i `test_volume` są zachowane dla odniesienia, ale **nie** są odczytywane przez `load_settings()` / `create_and_connect_mt5()`.

`grpc_server` to adres bramy MetaRPC; `mt_cluster` to nazwa serwera MT5 przekazywana do `connect_by_server_name()`.

**Użycie:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # odczytuje settings.json
account = await create_and_connect_mt5(config)  # buduje MT5Account, następnie connect_by_server_name(server_name=config["mt_cluster"])
```

**OSTRZEŻENIE:** `settings.json` przechowuje prawdziwe dane logowania — trzymaj go poza gitem (dodaj do `.gitignore`).

---

## Terminy międzykomponentowe

### Operacje wsadowe
Wykonywanie akcji na wielu pozycjach/zleceniach naraz.

**Metody (MT5Sugar):**
```python
# Zamknij wszystkie pozycje
count = await sugar.close_all_positions()          # Wszystkie pozycje
count = await sugar.close_all_positions("EURUSD")  # Tylko według symbolu
```

**Uwaga:** Aby usunąć zlecenia oczekujące, użyj metod poziomu MT5Service lub MT5Account.

**Przypadek użycia:** Wyjścia awaryjne, sprzątanie na koniec sesji, resety strategii.

---

### 📝 Zapytania historyczne
Pobieranie przeszłych zleceń i pozycji do analizy.

**Metody (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Pobierz historię zleceń
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Pobierz historię pozycji
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Przypadek użycia:** Analiza wyników, logi transakcji, walidacja strategii.

---

### Projekt edukacyjny

Przykłady i helpery PyMT5 to materiały edukacyjne i demonstracje API, a NIE produkcyjne systemy handlowe.

**Konsekwencje:**

- Studiuj kod i wzorce (TAK)
- Modyfikuj pod swoje potrzeby (TAK)
- Testuj na kontach demo (TAK)
- Używaj jako szablonów do budowy swoich strategii (TAK)
- Nie używaj bez zmian z prawdziwymi pieniędzmi (NIE)
- Nie oczekuj zarządzania ryzykiem klasy produkcyjnej (NIE)
- Nie oczekuj właściwej obsługi błędów dla wszystkich przypadków brzegowych (NIE)

**Pamiętaj:** To przykłady edukacyjne, a nie sprawdzone w boju systemy produkcyjne.

---

## Wzorce specyficzne dla Pythona

### Obsługa wyjątków
Mechanizm obsługi błędów Pythona dla błędów API.

**Niestandardowe wyjątki:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Połączenie nieudane: {e}")
except ApiExceptionMT5 as e:
    print(f"Błąd API: {e}")
```

**Błędy operacji handlowych:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Pozycja otwarta: ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar zgłasza RuntimeError, jeśli returned_code != 10009
    print(f"Transakcja nieudana: {e}")
except Exception as e:
    print(f"Nieoczekiwany błąd: {e}")
```

---

### Podpowiedzi typów
Opcjonalne statyczne typowanie Pythona dla lepszego wsparcia IDE.

**Cały kod PyMT5 używa podpowiedzi typów:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Pobierz saldo konta."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Otwórz pozycję BUY po cenie rynkowej.

    Returns:
        int: Numer ticketu
    """
    pass
```

**Zalety:**

- Autouzupełnianie IDE
- Statyczne sprawdzanie typów (mypy)
- Lepsza dokumentacja
- Wyłapywanie błędów przed uruchomieniem

---

### 🧱 Enumy
Typy wyliczeniowe Pythona dla nazwanych stałych.

**PyMT5 używa enumów zamiast magicznych liczb:**
```python
# Enumy MT5Sugar
from pymt5.mt5_sugar import OrderType, Period

# Enumy Protobuf
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Zamiast magicznych liczb
order_type = OrderType.BUY  # Nie 0
period = Period.TODAY       # Nie 0

# Właściwości symbolu
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Nie 1
)

# Właściwości konta
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Nie 0
)
```

**Dokumentacja:** [Dokumentacja użycia enumów](ENUMS_USAGE_REFERENCE.md)

---

## Zobacz także

- **[Przegląd główny MT5Account](../MT5Account/MT5Account.Master.Overview.md)** - Pełna dokumentacja niskopoziomowego API
- **[Przegląd API MT5Service](../MT5Service/MT5Service.Overview.md)** - API wrapperów średniego poziomu
- **[Dokumentacja API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** - Wysokopoziomowe API Sugar
- **[Zarządzanie strumieniami gRPC](GRPC_STREAM_MANAGEMENT.md)** - Przewodnik po subskrypcjach streamingu
- **[Dokumentacja kodów zwrotnych](RETURN_CODES_REFERENCE.md)** - Pełna dokumentacja kodów zwrotnych
- **[Przewodnik po sandboxie User Code](USERCODE_SANDBOX_GUIDE.md)** - Jak pisać własny kod
- **[Twój pierwszy projekt](Your_First_Project.md)** - Przewodnik po konfiguracji i szybkim starcie
- **[Dokumentacja użycia enumów](ENUMS_USAGE_REFERENCE.md)** - Wszystkie dostępne enumy
- **[Przewodnik po Inspektorze Protobuf](PROTOBUF_INSPECTOR_GUIDE.md)** - Eksploruj typy protobuf

---

„Handluj bezpiecznie, pisz czysty kod i niech twoje funkcje async zawsze awaitują z gracją.”
