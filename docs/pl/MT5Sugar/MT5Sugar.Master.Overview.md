# MT5Sugar - Przegląd ogólny

> Wysokopoziomowe metody pomocnicze do automatyzacji handlu na MetaTrader 5 w Pythonie

**MT5Sugar** opakowuje instancję `MT5Service` (kompozycja, nie dziedziczenie) i dodaje wygodne metody do:

- Doboru wielkości pozycji na podstawie ryzyka (ryzyko procentowe, SL/TP w pipsach)
- Automatycznej normalizacji wolumenu i ceny
- Operacji zbiorczych (zamknięcie wszystkich pozycji, zarządzanie wieloma transakcjami)
- Analizy historycznej i statystyk
- Walidacji przed transakcją i sprawdzania depozytu
- Monitorowania P/L w czasie rzeczywistym i śledzenia pozycji
- Uproszczonego zarządzania połączeniem

---

## Nawigacja według kategorii

### 🔌 [01] POŁĄCZENIE

**Łączenie z terminalem MT5 i sprawdzanie stanu połączenia**

| Metoda | Opis | Dokumentacja |
|--------|-------------|---------------|
| `quick_connect()` | Łączenie przy użyciu nazwy klastra (ZALECANE) | [Dokumentacja](1.%20Connection/quick_connect.md) |
| `is_connected()` | Sprawdzenie, czy jest połączenie z MT5 | [Dokumentacja](1.%20Connection/is_connected.md) |
| `ping()` | Weryfikacja, czy połączenie jest aktywne | [Dokumentacja](1.%20Connection/ping.md) |

---

### 💰 [02] WŁAŚCIWOŚCI KONTA

**Szybki dostęp do salda konta i metryk depozytu**

| Metoda | Opis | Dokumentacja |
|--------|-------------|---------------|
| `get_balance()` | Saldo konta (tylko zrealizowany zysk) | [Dokumentacja](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Bieżące equity (saldo + pływający P/L) | [Dokumentacja](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Aktualnie wykorzystany depozyt | [Dokumentacja](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Depozyt dostępny dla nowych pozycji | [Dokumentacja](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Poziom depozytu w procentach (Equity / Margin x 100) | [Dokumentacja](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Łączny pływający zysk/strata ze wszystkich otwartych pozycji | [Dokumentacja](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Kompletna migawka konta w jednym wywołaniu | [Dokumentacja](2.%20Account_Properties/get_account_info.md) |

**Składnia właściwości:**

- `balance` -- asynchroniczna właściwość, równoważna `get_balance()` | [Dokumentacja](2.%20Account_Properties/balance_property.md)

**Struktury danych:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] CENY I NOTOWANIA

**Praca z bieżącymi cenami rynkowymi**

| Metoda | Opis | Dokumentacja |
|--------|-------------|---------------|
| `get_bid()` | Bieżąca cena BID dla symbolu | [Dokumentacja](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Bieżąca cena ASK dla symbolu | [Dokumentacja](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Bieżący Spread (ASK - BID) w jednostkach ceny | [Dokumentacja](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Kompletna migawka ceny (bid, ask, spread, time) | [Dokumentacja](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Oczekiwanie na prawidłową cenę z limitem czasu | [Dokumentacja](3.%20Prices_Quotes/wait_for_price.md) |

**Struktury danych:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] PROSTY HANDEL

**Składanie zleceń rynkowych i oczekujących bez SL/TP**

#### Zlecenia rynkowe

| Metoda | Opis | Dokumentacja |
|--------|-------------|---------------|
| `buy_market()` | BUY po bieżącej cenie ASK | [Dokumentacja](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL po bieżącej cenie BID | [Dokumentacja](4.%20Simple_Trading/sell_market.md) |

#### Zlecenia oczekujące

| Metoda | Opis | Dokumentacja |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- kupno poniżej bieżącej ceny | [Dokumentacja](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- sprzedaż powyżej bieżącej ceny | [Dokumentacja](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- kupno powyżej bieżącej ceny (wybicie) | [Dokumentacja](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- sprzedaż poniżej bieżącej ceny (przełamanie) | [Dokumentacja](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] HANDEL Z SL/TP

**Składanie zleceń ze Stop Loss i Take Profit w jednym wywołaniu**

Obsługuje zarówno bezwzględne wartości cen, jak i notację w pipsach poprzez parametry `sl_pips` / `tp_pips`.

#### Zlecenia rynkowe z SL/TP

| Metoda | Opis | Dokumentacja |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY z SL/TP (ceny lub pips) | [Dokumentacja](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL z SL/TP (ceny lub pips) | [Dokumentacja](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Zlecenia oczekujące z SL/TP

| Metoda | Opis | Dokumentacja |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit z SL/TP | [Dokumentacja](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit z SL/TP | [Dokumentacja](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Przykład:**
```python
# BUY EURUSD: SL 50 pips, TP 100 pips (R:R 1:2)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] ZARZĄDZANIE POZYCJAMI

**Modyfikowanie i zamykanie istniejących pozycji**

| Metoda | Opis | Dokumentacja |
|--------|-------------|---------------|
| `close_position()` | Zamknięcie całej pozycji po tickecie | [Dokumentacja](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Częściowe zamknięcie z określonym wolumenem | [Dokumentacja](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Zamknięcie wszystkich otwartych pozycji (opcjonalnie wg symbolu) | [Dokumentacja](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Modyfikacja SL i/lub TP (przekaż None, aby zachować) | [Dokumentacja](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Modyfikacja tylko Stop Loss | [Dokumentacja](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Modyfikacja tylko Take Profit | [Dokumentacja](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] INFORMACJE O POZYCJACH

**Odpytywanie i analiza otwartych pozycji**

| Metoda | Opis | Dokumentacja |
|--------|-------------|---------------|
| `get_open_positions()` | Pobranie wszystkich otwartych pozycji | [Dokumentacja](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Pobranie konkretnej pozycji po tickecie (None, jeśli nie znaleziono) | [Dokumentacja](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Pobranie wszystkich pozycji dla konkretnego symbolu | [Dokumentacja](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Sprawdzenie, czy istnieją pozycje (opcjonalnie wg symbolu) | [Dokumentacja](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Łączna liczba otwartych pozycji | [Dokumentacja](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Łączny pływający P/L ze wszystkich pozycji | [Dokumentacja](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | Pływający P/L dla konkretnego symbolu | [Dokumentacja](7.%20Position_Information/get_profit_by_symbol.md) |

**Struktury danych:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] HISTORIA I STATYSTYKI

**Pobieranie historii handlu i analityki wyników**

| Metoda | Opis | Dokumentacja |
|--------|-------------|---------------|
| `get_deals()` | Zamknięte pozycje za wskazany okres | [Dokumentacja](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Łączny zrealizowany P/L za wskazany okres | [Dokumentacja](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Kompleksowe statystyki dzienne | [Dokumentacja](8.%20History_Statistics/get_daily_stats.md) |

**Wrappery pomocnicze dla `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (od poniedziałku do teraz)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Wrappery pomocnicze dla `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Struktury danych:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] INFORMACJE O SYMBOLU

**Właściwości symbolu i warunki handlu**

| Metoda | Opis | Dokumentacja |
|--------|-------------|---------------|
| `get_symbol_info()` | Kompletne parametry symbolu w jednym wywołaniu | [Dokumentacja](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Lista wszystkich dostępnych symboli u brokera | [Dokumentacja](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Sprawdzenie, czy symbol istnieje i jest dostępny | [Dokumentacja](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Minimalny dystans SL/TP w punktach | [Dokumentacja](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Precyzja dziesiętna ceny symbolu | [Dokumentacja](9.%20Symbol_Information/get_symbol_digits.md) |

**Struktury danych:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] ZARZĄDZANIE RYZYKIEM

**Dobór wielkości pozycji, obliczenia depozytu i walidacja przed transakcją**

| Metoda | Opis | Dokumentacja |
|--------|-------------|---------------|
| `calculate_position_size()` | Automatyczne obliczenie wielkości lota wg procentu ryzyka | [Dokumentacja](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Depozyt potrzebny dla konkretnej pozycji | [Dokumentacja](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Pełna walidacja przed transakcją przez MT5 order_check | [Dokumentacja](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Maksymalny możliwy do zawarcia wolumen dla symbolu | [Dokumentacja](10.%20Risk_Management/get_max_lot_size.md) |

**Przykład:**
```python
# Automatyczne obliczenie wielkości lota przy ryzyku 2% i SL 50 pips
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Typowe przypadki użycia

### 1. Proste zlecenie rynkowe
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Pozycja otwarta: #{ticket}")
```

### 2. Zlecenie rynkowe z SL/TP w pipsach
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} otwarta (R:R 1:2)")
```

### 3. Dobór wielkości pozycji na podstawie ryzyka
```python
symbol = "EURUSD"
risk_percent = 2.0      # Ryzyko 2% salda
sl_pips = 50            # Stop loss 50 pips

# Automatyczne obliczenie wielkości lota
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Walidacja przed transakcją
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Nie można handlować: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Pozycja #{ticket} otwarta (ryzyko {risk_percent}%)")
```

### 4. Kompletny przepływ handlowy
```python
# Krok 1: Połączenie
await sugar.quick_connect("FxPro-MT5 Demo")

# Krok 2: Sprawdzenie symbolu
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbol niedostępny")

# Krok 3: Obliczenie wielkości pozycji (ryzyko 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Krok 4: Walidacja
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Nie można handlować: {reason}")

# Krok 5: Handel
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Pozycja #{ticket} otwarta")
```

### 5. Monitorowanie pozycji i zamknięcie przy obsunięciu
```python
total_profit = await sugar.get_total_profit()
print(f"Pływający P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Obsunięcie $500 -- zamykanie wszystkich pozycji")
    closed_count = await sugar.close_all_positions()
    print(f"Zamknięto {closed_count} pozycji")
```

### 6. Dzienny raport wyników
```python
info = await sugar.get_account_info()
print(f"Konto: #{info.login}, Saldo: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Dziś -- Transakcje: {stats.deals_count}, Zysk: ${stats.profit:.2f}")
```

### 7. Analiza dla konkretnego symbolu
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} ma otwartą pozycję: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} pływający P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"Zamknięto {closed} pozycji dla {symbol}")
```

### 8. Zlecenie oczekujące z walidacją
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Pobranie bieżącej ceny
price_info = await sugar.get_price_info(symbol)
print(f"Bieżący bid: {price_info.bid}, ask: {price_info.ask}")

# Walidacja depozytu
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Niewystarczający depozyt")

# Złożenie Buy Limit poniżej bieżącej ceny
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Złożono Buy Limit: #{ticket}")
```

### 9. Tygodniowe śledzenie wyników
```python
deals = await sugar.get_deals_this_week()
print(f"Transakcje w tym tygodniu: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Skuteczność: {win_rate:.1f}%")
    print(f"Łączny zysk: ${total_profit:.2f}")
```

### 10. Portfel wielu symboli
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("STATUS PORTFELA")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} pozycji, P/L: ${profit:.2f}")

print(f"\nŁączny pływający P/L: ${total_floating:.2f}")
```

---

## Powiązana dokumentacja

- **MT5Account** -- Niskopoziomowe metody gRPC/Proto | [Przegląd MT5Account](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- Warstwa usługowa średniego poziomu | [Przegląd MT5Service](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (ten dokument) -- Wysokopoziomowe metody pomocnicze

---

## Architektura

```
MT5Sugar (wysoki poziom)  <-- Jesteś tutaj
    |  Uproszczony handel, zarządzanie ryzykiem, analityka
    v
MT5Service (średni poziom)
    |  Konwersja typów, zarządzanie limitami czasu
    v
MT5Account (niski poziom)
    |  Bezpośrednie wywołania gRPC/Protobuf
    v
Terminal MetaTrader 5
```

**Porównanie warstw:**

| Cecha | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Złożoność | Niskopoziomowe Proto | Typowane średniego poziomu | Wysokopoziomowa wygoda |
| Krzywa uczenia | Stroma | Umiarkowana | Łagodna |
| Rozwlekłość | Wysoka | Średnia | Niska |
| Zarządzanie ryzykiem | Ręczne | Ręczne | Wbudowane |
| Dobór wielkości pozycji | Ręczny | Ręczny | Automatyczny |
| SL/TP | Tylko ceny | Tylko ceny | Pips lub ceny |
| Zastosowanie | Własne wrappery | Standardowe aplikacje | Boty handlowe |

---

## Konwencje

- Wszystkie metody są asynchroniczne -- zawsze używaj `await`
- Ceny są zawsze bezwzględne (np. 1.08500), nie względne
- Wolumeny są zawsze w lotach (np. 0.1), nie w jednostkach walutowych
- **Points** -- minimalny przyrost ceny (dla 5 cyfr: 0.00001)
- **Pips** -- standardowa jednostka tradera (dla 5 cyfr: 1 pip = 10 points = 0.0001)
- Parametry `sl_pips` / `tp_pips` przyjmują pips
- `get_min_stop_level()` zwraca points (nie pips)
- Limity czasu są wbudowane (zwykle 5 sekund) -- nie trzeba ich podawać
- Wszystkie czasy to czas serwera MT5 (nie czas lokalny)
- Nazwy symboli rozróżniają wielkość liter -- używaj wielkich liter (np. "EURUSD")
- `get_profit()` zwraca zysk brutto -- nie odejmuje commission/swap. Użyj `get_daily_stats()`, aby uzyskać wartość netto
- `get_deals()` zwraca do 10 000 pozycji na żądanie -- dziel duże zakresy dat

---

## Dobre praktyki

### Zarządzanie ryzykiem

```python
# ZAWSZE używaj calculate_position_size do handlu opartego na ryzyku
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Dobrze

# Nie używaj stałych wielkości lota -- nie skalują się z wielkością konta
# volume = 0.1  # Źle
```

### Walidacja przed transakcją

```python
# ZAWSZE waliduj przed transakcją
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Nie można handlować: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Obsługa błędów

```python
# ZAWSZE sprawdzaj błędy
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Sukces: #{ticket}")
except RuntimeError as e:
    print(f"Transakcja nieudana: {e}")
```

### Używaj metod opartych na pipsach

```python
# Preferuj notację w pipsach (bardziej intuicyjna)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Dobrze

# Zamiast ręcznego obliczania cen (podatne na błędy)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Źle -- ręczne obliczenie
```

### Zarządzanie połączeniem

```python
# Sprawdź połączenie przed handlem
if not sugar.is_connected():  # is_connected() jest synchroniczne (bez await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Zweryfikuj za pomocą ping
if not await sugar.ping():
    raise RuntimeError("Utracono połączenie")
```

---

## Szybki start

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Utworzenie instancji
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Połączenie
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Obliczenie wielkości pozycji (ryzyko 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Walidacja
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Nie można handlować: {reason}")

    # 5. Handel z pipsami
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Pozycja #{ticket} otwarta")
    print(f"Ryzyko: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

Zacznij od `buy_market_with_sltp()`, `calculate_position_size()` i `can_open_position()` -- te trzy metody pokrywają 80% potrzeb handlowych.
