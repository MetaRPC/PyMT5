# Minimum stop szint (`get_min_stop_level`)

> **Sugar metódus:** A Stop Loss és Take Profit minimálisan megengedett távolságát adja vissza pointban.

**API információk:**

* **Metódus:** `sugar.get_min_stop_level(symbol)`
* **Visszatér:** Minimum stop szint pointban (`int`)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Igen | - | Kereskedési szimbólum (pl. `"EURUSD"`) |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `int` | Minimum stop szint pointban (`0` = nincs korlát) |

---

## 🏛️ Lényeg

**Mit csinál:**

- Lekéri az ár és az SL/TP között megengedett minimális távolságot
- Érték pointban van (nem pipben)
- SL/TP elhelyezés validálásához
- Bróker által meghatározott korlát

**Kulcsviselkedések:**

- `0`, ha nincs minimum korlát
- Pointban méri (EURUSD: 1 point = 0.00001)
- SL-re és TP-re ugyanaz a minimum
- Az aktuális ártól méri, nem a nyitó ártól
- Megsértése megbízás elutasítást okoz

---

## ⚡ A motorháztető alatt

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

**Hívási lánc:**

1. A Sugar meghívja a `Service.get_symbol_integer()`-t `SYMBOL_TRADE_STOPS_LEVEL` tulajdonsággal
2. A Service továbbítja az `Account.symbol_info_integer()`-nek
3. Az Account gRPC kérést küld enum tulajdonsággal
4. A terminál lekéri a minimum stop szintet
5. Egész értéket ad vissza pointban

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Mikor használd

**Használd a `get_min_stop_level()`-t, ha:**

- SL/TP-t validálsz megbízás előtt
- Biztonságos SL/TP távolságot számolsz
- Megbízás-validáló logikát építesz
- Automatizált kereskedésben hibát akarsz elkerülni
- SL/TP-t a bróker követelményeihez igazítod

**Ne használd, ha:**

- Nincs brókerkorlát (úgyis `0`-t ad)
- Már ismered a minimumot
- Nincs SL/TP a megbízásban
- Csak SL/TP nélküli piaci megbízás

---

## 🔗 Példák

### 1. példa: Minimum stop szint ellenőrzése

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

    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: No minimum stop level restriction")
    else:
        print(f"{symbol}: Minimum stop level = {min_level} points")

        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Minimum SL/TP distance: {min_distance:.{info.digits}f}")

# Output:
# EURUSD: Minimum stop level = 20 points
# Minimum SL/TP distance: 0.00020
```

### 2. példa: SL/TP validálás megbízás előtt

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

    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    if min_level > 0 and desired_sl_points < min_level:
        print(f"ERROR: SL too close to price")
        print(f"Desired: {desired_sl_points} points")
        print(f"Minimum: {min_level} points")

        adjusted_sl = bid - (min_level * info.point)
        print(f"Adjusted SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL validation passed")

        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Output:
# ERROR: SL too close to price
# Desired: 10 points
# Minimum: 20 points
# Adjusted SL: 1.08412
```

### 3. példa: Biztonságos SL/TP kalkulátor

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

    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    desired_pips = 50
    desired_points = desired_pips * 10

    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Adjusted from {desired_pips} to {actual_points/10} pips (broker minimum)")

    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Entry: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Order placed: {ticket}")
```

---

## Gyakori buktatók

**1. buktató: Point és pip összekeverése**
```python
min_level = await sugar.get_min_stop_level("EURUSD")
# 20 pointot ad, nem 2 pipet

info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # ROSSZ! Túl messze
```

**Megoldás:** Pointot közvetlenül használd
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

sl = bid - (min_level * info.point)
```

**2. buktató: A nulla nincs kezelve**
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if desired_points < min_level:  # Ha min_level=0, mindig hamis
    print("Too close")
```

**Megoldás:** Explicit nullaellenőrzés
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Too close, minimum is {min_level} points")
```

**3. buktató: Nyitó ár helyett aktuális ár**
```python
open_price = 1.08500
sl = open_price - (min_level * info.point)
# Ha az ár elmozdult, megsérülhet a minimum
```

**Megoldás:** Mindig aktuális piaci ár
```python
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Pro tippek

**1. tipp: SL/TP validátor**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """SL/TP minimum távolság ellenőrzése."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL too close: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP too close: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**2. tipp: Automatikus igazítás minimumra**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """SL/TP távolság a minimumnak megfelelően."""
    min_level = await sugar.get_min_stop_level(symbol)

    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Adjusted from {desired_points} to {actual_points} points (broker minimum)")

    return actual_points

actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**3. tipp: Pointból ár**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """SL/TP árak minimum távolsággal."""
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Entry: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Lásd még

- [get_symbol_info](get_symbol_info.md) – Szimbólumparaméterek, point érték
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) – BUY SL/TP-vel
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) – SL/TP módosítása