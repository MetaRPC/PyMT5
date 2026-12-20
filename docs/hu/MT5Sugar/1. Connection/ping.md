# MT5 szerver ping (`ping`)

> **Sugar metódus:** Könnyű kéréssel teszteli a szerver válaszát.

**API információk:**

* **Metódus:** `sugar.ping(timeout: float = 5.0)`
* **Visszatér:** `True`, ha a szerver válaszol, különben `False`
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Nem | `5.0` | Timeout másodpercben a ping kísérlethez |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `bool` | `True`, ha a szerver a timeouton belül válaszol, különben `False` |

---

## 🏛️ Lényeg

**Mit csinál:**

- Könnyű kérést küld az MT5 szerverre
- Vár választ a timeout időn belül
- Tényleges szerver health-t tesztel (nem csak csatorna állapotot)
- Timeoutnál vagy bármely hibánál `False`

**Kulcsviselkedések:**

- A `get_symbols_total()`-t használja ping kérésként
- Alapértelmezett 5 másodperces timeout
- Elkapja a TimeoutError-t és minden exceptiont
- Nem módosít semmilyen állapotot

---

## ⚡ A motorháztető alatt

```
MT5Sugar.ping()
    ↓ wraps with asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ calls
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**Hívási lánc:**

1. A Sugar asyncio.timeout kontextussal burkolja a kérést
2. Service.get_symbols_total() hívás selected_only=True-val
3. A Service továbbítja Account.symbols_total()-hoz
4. Az Account gRPC kérést küld a terminalnak
5. Ha válasz jön timeouton belül → True
6. Timeout vagy exception → False

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Mikor használd

**Használd a `ping()`-et, ha:**

- Tényleges szerverválaszt tesztelsz
- Kapcsolatot validálsz timeout után
- Health check monitoring rendszerekben
- Kritikus műveletek előtt

**Ne használd, ha:**

- Csak csatorna állapot kell (`is_connected()`)
- Valódi műveleteket végzel (nem kell előtte ping)
- Magas frekvenciájú ellenőrzések (túl nagy overhead)

---

## 🔗 Példák

### 1. példa: Alap szerver ping

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping server
    responsive = await sugar.ping()

    if responsive:
        print("Server is responsive")
    else:
        print("Server not responding")

# Output:
# Server is responsive
```

### 2. példa: Ping egyedi timeouttal

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Quick ping with 2 second timeout
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Server responded within 2 seconds")
    else:
        print("Server slow or unresponsive")
```

### 3. példa: Kapcsolat health monitor

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # Check both channel and server
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Health: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Health: FAIL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Reconnecting...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Gyakori buktatók

**1. buktató: Minden művelet előtt ping**
```python
# BAD: Pinging before every operation
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Too much overhead!
```

**Megoldás:** Periodikusan pingelj, ne minden művelet előtt
```python
# Ping once at start
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Then perform operations without pinging
for _ in range(100):
    balance = await sugar.get_balance()
```

**2. buktató: Túl rövid timeout**
```python
# ERROR: 0.1 second timeout too short
responsive = await sugar.ping(timeout=0.1)
# May fail even with good connection
```

**Megoldás:** Ésszerű timeout (2–5 másodperc)
```python
# Give enough time for network round-trip
responsive = await sugar.ping(timeout=3.0)
```

**3. buktató: A False eredmény nincs kezelve**
```python
# No action when ping fails
if not await sugar.ping():
    pass  # What now?
```

**Megoldás:** Recovery logika
```python
if not await sugar.ping():
    print("Ping failed - attempting reconnect")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Reconnect failed: {e}")
```

---

## Pro tippek

**1. tipp: Kombináld is_connected-del teljes checkhez**

```python
# Complete connection check
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Fast channel check
    server_ok = await sugar.ping()     # Actual server test

    return channel_ok and server_ok

# Use before critical operations
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**2. tipp: Progresszív timeoutok**
```python
# Try quick ping first, then longer
async def smart_ping(sugar):
    # Quick attempt (1 second)
    if await sugar.ping(timeout=1.0):
        return True

    # Slower attempt (5 seconds)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**3. tipp: Ping latency naplózása**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: timeout")

    return responsive
```

---

## 📚 Lásd még

- [is_connected](is_connected.md) – Csatorna állapot ellenőrzése
- [quick_connect](quick_connect.md) – Kapcsolódás MT5 clusterhez
