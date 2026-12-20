# Nyitható-e a pozíció (`can_open_position`)

> **Sugar metódus:** Ellenőrzi, hogy a megadott paraméterekkel nyitható-e pozíció.

**API információk:**

* **Metódus:** `sugar.can_open_position(symbol, volume)`
* **Visszatér:** `(can_open: bool, reason: str)` tuple
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Igen | - | Kereskedési szimbólum (pl. `"EURUSD"`) |
| `volume` | `float` | Igen | - | Pozíció volumen lotban |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `Tuple[bool, str]` | Első elem: `True`, ha nyitható, különben `False`. Második: indok (`"OK"` vagy hiba leírása) |

---

## 🏛️ Lényeg

**Mit csinál:**

- Megbízást validál tényleges küldés előtt
- Ellenőrzi a margin követelményt
- Ellenőrzi a szimbólum elérhetőségét
- Ellenőrzi a volumenkorlátokat
- Eredményt indokkal ad vissza

**Kulcsviselkedések:**

- BUY megbízást szimulál az aktuális ASK-on
- NEM helyez el tényleges megbízást
- Az MT5 `order_check` függvényét használja
- Tuple: (siker, üzenet)
- Return code `0` = OK
- Nem nulla kód = validáció sikertelen

---

## ⚡ A motorháztető alatt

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

**Hívási lánc:**

1. `Service.get_symbol_tick()` az aktuális árért
2. `MrpcMqlTradeRequest` BUY megbízással
3. `OrderCheckRequest` burkoló
4. `Service.check_order()`
5. `Account.order_check()` továbbítás
6. gRPC ellenőrzés a terminálon
7. Kód és komment visszaadása
8. Tuple `(success: bool, reason: str)`

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Mikor használd

**Használd a `can_open_position()`-t, ha:**

- Megbízás validálás küldés előtt
- Margin elérhetőség ellenőrzése
- Pre-flight ellenőrzés kereskedési rendszerben
- Hibák megelőzése
- Biztonságos kereskedési alkalmazás

**Ne használd, ha:**

- Biztos a sikerben
- Teljesítmény kritikus (extra hívás)
- A validáció felesleges
- Demo számlán tesztelsz csak

---

## 🔗 Példák

### 1. példa: Validálás nyitás előtt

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

    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Validation passed: {reason}")

        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Order opened: {ticket}")
    else:
        print(f"Cannot open position: {reason}")

# Output:
# Validation passed: OK
# Order opened: 123456789
```

### 2. példa: Margin ellenőrzés kereskedés előtt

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

    desired_volume = 10.0

    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Cannot open {desired_volume} lots: {reason}")

        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Can open {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Opened: {ticket}")
                break
    else:
        print(f"Can open full {desired_volume} lots")

# Output:
# Cannot open 10.0 lots: Check failed: code=1
# Can open 2.0 lots
# Opened: 123456789
```

### 3. példa: Több szimbólum validálása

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

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Checking which symbols can be traded:")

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

    print(f"\nTradable ({len(tradable)}): {tradable}")
    print(f"Not tradable ({len(not_tradable)}): {not_tradable}")
```

---

## Gyakori buktatók

**1. buktató: Részletes hibaüzenetet vársz**
```python
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Pl. csak "Check failed: code=1"
```

**Megoldás:** Ellenőrizd külön a feltételeket
```python
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Insufficient margin: need ${margin_needed:.2f}, have ${free_margin:.2f}")
```

**2. buktató: Validáció nem garantálja a sikert**
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Még elbukhat
```

**Megoldás:** Kezeld a megbízás hibákat
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Order failed despite validation: {e}")
```

**3. buktató: Csak BUY-t ellenőriz**
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Megoldás:** Margin szempontból BUY/SELL hasonló
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Pro tippek

**1. tipp: Biztonságos BUY burkoló**
```python
async def safe_buy_market(sugar, symbol, volume):
    """BUY pozíció validációval."""
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Cannot open position: {reason}")

    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Opened: {ticket}")
except ValueError as e:
    print(f"Error: {e}")
```

**2. tipp: Maximális kereskedhető volumen**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Maximális nyitható volumen."""
    volume = start_volume

    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        volume = volume / 2

    return 0.01

max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Maximum volume: {max_vol} lots")
```

**3. tipp: Pre-trade ellenőrzőlista**
```python
async def validate_trade(sugar, symbol, volume):
    """Teljes trade validáció."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol not available"

    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validation failed: {reason}"

    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Insufficient margin: ${margin_needed:.2f} needed, ${free_margin:.2f} available"

    return checks, "All checks passed"

checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Validation: {message}")
print(f"Checks: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Lásd még

- [calculate_required_margin](calculate_required_margin.md) – Szükséges margin
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) – Szabad margin
- [buy_market](../4.%20Simple_Trading/buy_market.md) – BUY pozíció nyitása
- [calculate_position_size](calculate_position_size.md) – Biztonságos pozícióméret