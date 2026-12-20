# Czy można otworzyć pozycję (`can_open_position`)

> **Metoda Sugar:** waliduje, czy pozycję można otworzyć z podanymi parametrami.

**Informacje o API:**

* **Metoda:** `sugar.can_open_position(symbol, volume)`
* **Zwraca:** krotkę (can_open: bool, reason: str)
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Tak | - | Symbol handlowy (np. "EURUSD") |
| `volume` | `float` | Tak | - | Wolumen pozycji w lots |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `Tuple[bool, str]` | Pierwszy element: True, jeśli można otworzyć, w przeciwnym razie False. Drugi element: ciąg z powodem ("OK" lub opis błędu) |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Waliduje zlecenie przed faktycznym złożeniem
- Sprawdza wymagania depozytu
- Sprawdza dostępność symbolu
- Sprawdza ograniczenia wolumenu
- Zwraca wynik walidacji wraz z powodem

**Kluczowe zachowania:**

- Symuluje zlecenie BUY po bieżącej cenie ASK
- NIE składa faktycznie zlecenia
- Używa funkcji order_check z MT5
- Zwraca krotkę (success, message)
- Kod zwrotny 0 = OK
- Niezerowy kod = walidacja nieudana

---

## ⚡ Pod maską

```
MT5Sugar.can_open_position()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ calls
MT5Service.check_order(request)
    ↓ calls
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**Łańcuch wywołań:**

1. Sugar wywołuje Service.get_symbol_tick() dla bieżącej ceny
2. Sugar tworzy MrpcMqlTradeRequest ze zleceniem BUY
3. Sugar opakowuje żądanie w OrderCheckRequest
4. Sugar wywołuje Service.check_order()
5. Service przekazuje do Account.order_check()
6. Account wysyła żądanie gRPC sprawdzenia zlecenia
7. Terminal waliduje parametry zlecenia
8. Zwraca wynik z kodem i komentarzem
9. Sugar zwraca krotkę (success: bool, reason: str)

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Kiedy używać

**Użyj `can_open_position()`, gdy:**
- Walidujesz zlecenia przed złożeniem
- Sprawdzasz dostępność depozytu
- Przeprowadzasz kontrole wstępne w systemach handlowych
- Zapobiegasz błędom
- Budujesz bezpieczne aplikacje handlowe

**Nie używaj, gdy:**
- Masz już pewność, że zlecenie się powiedzie
- Wydajność jest krytyczna (dodaje dodatkowe wywołanie)
- Walidacja zlecenia jest zbędna
- Testujesz na koncie demo

---

## 🔗 Przykłady

### Przykład 1: walidacja przed otwarciem

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Sprawdź, czy można otworzyć
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Walidacja zaliczona: {reason}")

        # Można bezpiecznie otworzyć
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Zlecenie otwarte: {ticket}")
    else:
        print(f"Nie można otworzyć pozycji: {reason}")

# Wynik:
# Walidacja zaliczona: OK
# Zlecenie otwarte: 123456789
```

### Przykład 2: sprawdzenie depozytu przed handlem

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Chcemy otworzyć dużą pozycję
    desired_volume = 10.0

    # Sprawdź, czy to możliwe
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Nie można otworzyć {desired_volume} lots: {reason}")

        # Spróbuj mniejszej wielkości
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Można otworzyć {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Otwarto: {ticket}")
                break
    else:
        print(f"Można otworzyć pełne {desired_volume} lots")

# Wynik:
# Nie można otworzyć 10.0 lots: Check failed: code=1
# Można otworzyć 2.0 lots
# Otwarto: 123456789
```

### Przykład 3: walidacja wielu symboli

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Sprawdź wiele symboli
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Sprawdzanie, którymi symbolami można handlować:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nHandlowalne ({len(tradable)}): {tradable}")
    print(f"Niehandlowalne ({len(not_tradable)}): {not_tradable}")
```

---

## Częste pułapki

**Pułapka 1: oczekiwanie szczegółowych komunikatów o błędzie**
```python
# BŁĄD: ciąg z powodem może nie być zbyt opisowy
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Może to być tylko "Check failed: code=1"
```

**Rozwiązanie:** sprawdzaj konkretne warunki osobno
```python
# Sprawdź depozyt osobno
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Niewystarczający depozyt: potrzeba ${margin_needed:.2f}, jest ${free_margin:.2f}")
```

**Pułapka 2: założenie, że walidacja gwarantuje powodzenie**
```python
# Walidacja zaliczona, ale zlecenie nadal może się nie udać
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Warunki rynkowe mogą się zmienić między sprawdzeniem a wykonaniem
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Nadal może się nie udać
```

**Rozwiązanie:** obsłuż błędy zlecenia
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Zlecenie nieudane mimo walidacji: {e}")
```

**Pułapka 3: walidowanie tylko zleceń BUY**
```python
# can_open_position sprawdza tylko zlecenia BUY
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Ale możesz chcieć otworzyć SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Rozwiązanie:** walidacja jest niezależna od kierunku dla depozytu
```python
# Na potrzeby depozytu walidacja BUY/SELL jest podobna
# Wymagania co do wolumenu i depozytu są takie same
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Oba kierunki powinny zadziałać
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Wskazówki

**Wskazówka 1: bezpieczny wrapper handlowy**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Otwórz pozycję BUY z walidacją."""
    # Najpierw waliduj
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Nie można otworzyć pozycji: {reason}")

    # Otwórz pozycję
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Użycie
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Otwarto: {ticket}")
except ValueError as e:
    print(f"Błąd: {e}")
```

**Wskazówka 2: znajdź maksymalny handlowalny wolumen**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Znajdź maksymalny wolumen, który można otworzyć."""
    volume = start_volume

    # Wyszukiwanie binarne maksimum
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Spróbuj połowy
        volume = volume / 2

    return 0.01  # Minimum

# Użycie
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Maksymalny wolumen: {max_vol} lots")
```

**Wskazówka 3: lista kontrolna walidacji przed transakcją**
```python
async def validate_trade(sugar, symbol, volume):
    """Pełna walidacja transakcji."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Sprawdzenie 1: symbol istnieje
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol niedostępny"

    # Sprawdzenie 2: można otworzyć pozycję
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Walidacja nieudana: {reason}"

    # Sprawdzenie 3: sprawdzenie depozytu
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Niewystarczający depozyt: potrzeba ${margin_needed:.2f}, dostępne ${free_margin:.2f}"

    return checks, "Wszystkie sprawdzenia zaliczone"

# Użycie
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Walidacja: {message}")
print(f"Sprawdzenia: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Zobacz także

- [calculate_required_margin](calculate_required_margin.md) - obliczenie potrzebnego depozytu
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - sprawdzenie dostępnego depozytu
- [buy_market](../4.%20Simple_Trading/buy_market.md) - otwarcie pozycji BUY
- [calculate_position_size](calculate_position_size.md) - obliczenie bezpiecznej wielkości pozycji
