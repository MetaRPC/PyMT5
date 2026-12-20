# Kapcsolat állapotának ellenőrzése (`is_connected`)

> **Sugar metódus:** Ellenőrzi, hogy a gRPC kapcsolat az MT5 szerverrel aktív-e.

**API információk:**

* **Metódus:** `sugar.is_connected()`
* **Visszatér:** `True`, ha kapcsolódva, különben `False`
* **Réteg:** HIGH (MT5Sugar)
* **Típus:** Szinkron metódus (nincs async/await)

---

## Metódus szignatúra

```python
def is_connected(self) -> bool
```

---

## 🔽 Bemeneti paraméterek

Nincs

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `bool` | `True`, ha a gRPC csatorna READY vagy IDLE, különben `False` |

---

## 🏛️ Lényeg

**Mit csinál:**

- Ellenőrzi a gRPC csatorna kapcsolódási állapotát
- READY vagy IDLE állapotnál `True`-t ad
- `False`, ha a csatorna nem elérhető vagy hibás
- Nem próbál kapcsolódni (nem blokkoló ellenőrzés)

**Kulcsviselkedések:**

- Szinkron metódus (nem kell await)
- Bármikor biztonságosan hívható (exceptionöket elkapja)
- Nem módosítja a kapcsolat állapotát
- Bármely exceptionnél `False`

---

## ⚡ A motorháztető alatt

```
MT5Sugar.is_connected()
    ↓ accesses
MT5Service.get_account()
    ↓ checks channel state
grpc.Channel.get_state(try_to_connect=False)
    ↓ returns
ChannelConnectivity enum (READY/IDLE/...)
```

**Hívási lánc:**

1. A Sugar eléri az underlying MT5Accountot a service-ből
2. Ellenőrzi, van-e a accountnak channel attribútuma
3. `channel.get_state()` hívás `try_to_connect=False`-szal
4. Összehasonlítja az állapotot READY vagy IDLE-lel
5. `True`, ha kapcsolódva, különben `False`
6. Minden exceptiont elkap, és `False`-t ad

**Kapcsolódó fájlok:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Mikor használd

**Használd az `is_connected()`-et, ha:**

- Kapcsolatot ellenőrzöl műveletek előtt
- Kapcsolat health monitoringot implementálsz
- Állapotot validálsz kritikus műveletek előtt
- Kapcsolat retry logikát építesz

**Ne használd, ha:**

- A szervert akarod pingelni (használd a `ping()`-et)
- Tényleges szerverválaszt kell tesztelni
- Kapcsolatot akarod létrehozni (használd a `quick_connect()`-et)

---

## 🔗 Példák

### 1. példa: Alap kapcsolatellenőrzés

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Create MT5Sugar instance
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Check connection (no await needed - synchronous)
if sugar.is_connected():
    print("Connected to MT5 server")
else:
    print("Not connected")

# Output:
# Connected to MT5 server
```

### 2. példa: Feltételes műveletek

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Connect first
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Check before operation
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Balance: ${balance}")
    else:
        print("Cannot get balance - not connected")
```

### 3. példa: Kapcsolat monitoring loop

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Monitor connection every 10 seconds
    while True:
        if sugar.is_connected():
            print("Connection OK")
        else:
            print("Connection lost - reconnecting...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Gyakori buktatók

**1. buktató: Összekeverés a pinggel**
```python
# is_connected() only checks channel state, not server health
if sugar.is_connected():
    # Channel is open, but server might not respond
    pass
```

**Megoldás:** Használd a `ping()`-et a tényleges szerver health checkhez
```python
# Check channel state
channel_ok = sugar.is_connected()

# Check server responsiveness
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Fully connected and responsive")
```

**2. buktató: await használata (szinkron)**
```python
# ERROR: is_connected() is NOT async
connected = await sugar.is_connected()  # SyntaxError
```

**Megoldás:** Hívd await nélkül
```python
# Correct: synchronous call
connected = sugar.is_connected()
```

**3. buktató: A False állandó hibát jelent**
```python
if not sugar.is_connected():
    print("Connection permanently lost")
    # Not necessarily true - might just be initializing
```

**Megoldás:** Kombináld retry logikával
```python
if not sugar.is_connected():
    print("Not connected - attempting to connect")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Pro tippek

**1. tipp: Gyors pre-flight check**
```python
# Check before critical operations
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Proceed with operations
balance = await sugar.get_balance()
```

**2. tipp: Assertion debugginghez**
```python
# Ensure connection in tests
assert sugar.is_connected(), "Must be connected before test"

# Run test operations
await sugar.buy_market(volume=0.01)
```

**3. tipp: Kapcsolatállapot változások naplózása**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Connection restored")
        else:
            print("Connection lost")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Lásd még

- [ping](ping.md) – Szerver válaszának tesztelése
- [quick_connect](quick_connect.md) – Kapcsolódás MT5 clusterhez
