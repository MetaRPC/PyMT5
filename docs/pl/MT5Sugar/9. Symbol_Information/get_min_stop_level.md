# Pobierz minimalny poziom stopu (`get_min_stop_level`)

> **Metoda Sugar:** zwraca minimalną dozwoloną odległość dla Stop Loss i Take Profit w points.

**Informacje o API:**

* **Metoda:** `sugar.get_min_stop_level(symbol)`
* **Zwraca:** minimalny poziom stopu w points (liczba całkowita)
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Tak | - | Symbol handlowy (np. "EURUSD") |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `int` | Minimalny poziom stopu w points (0 oznacza brak ograniczenia) |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Pobiera minimalną dozwoloną odległość między ceną a SL/TP
- Zwraca wartość w points (nie w pips)
- Służy do walidacji ustawienia SL/TP
- Ograniczenie definiowane przez brokera

**Kluczowe zachowania:**

- Zwraca 0, jeśli brak minimalnego ograniczenia
- Wartość jest w points (EURUSD: 1 point = 0.00001)
- To samo minimum dotyczy zarówno SL, jak i TP
- Mierzone od bieżącej ceny, nie od ceny otwarcia
- Naruszenie tego powoduje odrzucenie transakcji

---

## ⚡ Pod maską

```
MT5Sugar.get_min_stop_level()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ returns minimum stop level
```

**Łańcuch wywołań:**

1. Sugar wywołuje Service.get_symbol_integer() z właściwością SYMBOL_TRADE_STOPS_LEVEL
2. Service przekazuje do Account.symbol_info_integer()
3. Account wysyła żądanie gRPC z enumem właściwości
4. Terminal pobiera minimalny poziom stopu dla symbolu
5. Zwraca wartość całkowitą w points

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Kiedy używać

**Użyj `get_min_stop_level()`, gdy:**

- Walidujesz SL/TP przed złożeniem zlecenia
- Obliczasz bezpieczne odległości SL/TP
- Budujesz logikę walidacji zleceń
- Zapobiegasz błędom w handlu automatycznym
- Dostosowujesz SL/TP do wymagań brokera

**Nie używaj, gdy:**

- Broker nie ma ograniczeń (i tak zwraca 0)
- Znasz już minimalny poziom
- Nie używasz SL/TP w zleceniach
- Składasz tylko zlecenia rynkowe bez SL/TP

---

## 🔗 Przykłady

### Przykład 1: sprawdzenie minimalnego poziomu stopu

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Pobierz minimalny poziom stopu
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: brak ograniczenia minimalnego poziomu stopu")
    else:
        print(f"{symbol}: minimalny poziom stopu = {min_level} points")

        # Pobierz informacje o symbolu, aby przeliczyć points na cenę
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Minimalna odległość SL/TP: {min_distance:.{info.digits}f}")

# Wynik:
# EURUSD: minimalny poziom stopu = 20 points
# Minimalna odległość SL/TP: 0.00020
```

### Przykład 2: walidacja SL/TP przed zleceniem

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Pobierz bieżącą cenę i min. poziom
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Pożądany SL 10 points od ceny
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Waliduj
    if min_level > 0 and desired_sl_points < min_level:
        print(f"BŁĄD: SL zbyt blisko ceny")
        print(f"Pożądany: {desired_sl_points} points")
        print(f"Minimum: {min_level} points")

        # Dostosuj do minimum
        adjusted_sl = bid - (min_level * info.point)
        print(f"Dostosowany SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"Walidacja SL zakończona pomyślnie")

        # Można bezpiecznie złożyć zlecenie
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Wynik:
# BŁĄD: SL zbyt blisko ceny
# Pożądany: 10 points
# Minimum: 20 points
# Dostosowany SL: 1.08412
```

### Przykład 3: kalkulator bezpiecznego SL/TP

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Pobierz wymagania
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Użytkownik chce SL/TP 50 pips
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # Sprawdź względem minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Dostosowano z {desired_pips} do {actual_points/10} pips (minimum brokera)")

    # Oblicz SL/TP dla zlecenia BUY
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Wejście: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # Złóż zlecenie
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Zlecenie złożone: {ticket}")
```

---

## Częste pułapki

**Pułapka 1: mylenie points i pips**
```python
# BŁĄD: min_level jest w points, nie w pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Zwraca 20 (points), a nie 2 (pips)

# Ustawienie SL 20 pips dalej zamiast 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # ŹLE! Zbyt daleko
```

**Rozwiązanie:** używaj points bezpośrednio
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Poprawnie: min_level jest już w points
sl = bid - (min_level * info.point)
```

**Pułapka 2: brak sprawdzenia zera**
```python
# Założenie, że minimum zawsze istnieje
min_level = await sugar.get_min_stop_level("EURUSD")

# Jeśli zwraca 0, minimum nie jest wymagane
# Twoja logika walidacji może zawieść
if desired_points < min_level:  # Zawsze False, jeśli min_level=0
    print("Zbyt blisko")
```

**Rozwiązanie:** sprawdzaj zero jawnie
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Zbyt blisko, minimum to {min_level} points")
```

**Pułapka 3: użycie ceny otwarcia zamiast ceny bieżącej**
```python
# BŁĄD: minimum liczone jest od ceny BIEŻĄCEJ, nie od ceny otwarcia
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Jeśli cena bieżąca się zmieniła, ten SL może naruszać minimum
```

**Rozwiązanie:** zawsze używaj bieżącej ceny rynkowej
```python
# Dla pozycji BUY (sprawdź względem BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# Dla pozycji SELL (sprawdź względem ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Wskazówki

**Wskazówka 1: funkcja pomocnicza do walidacji SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Sprawdź, czy SL/TP spełniają wymóg minimalnej odległości."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Brak ograniczenia

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Sprawdź SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL zbyt blisko: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Sprawdź TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP zbyt blisko: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Użycie
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Wskazówka 2: automatyczne dostosowanie do minimum**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Upewnij się, że SL/TP spełnia minimalny wymóg."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Użyj większej z wartości: pożądanej lub minimalnej
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Dostosowano z {desired_points} do {actual_points} points (minimum brokera)")

    return actual_points

# Użycie
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Wskazówka 3: funkcja pomocnicza do przeliczania points na cenę**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Oblicz ceny SL/TP, zapewniając minimalną odległość."""
    # Pobierz minimum i dostosuj
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# Użycie
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Wejście: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Zobacz także

- [get_symbol_info](get_symbol_info.md) - pobranie parametrów symbolu, w tym wartości point
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - otwarcie BUY z SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - modyfikacja SL/TP pozycji
