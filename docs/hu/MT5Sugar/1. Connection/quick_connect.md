# Gyors kapcsolódás MT5 clusterhez (`quick_connect`)

> **Sugar metódus:** A legkönnyebb mód MT5 szerverhez kapcsolódni cluster névvel.

**API információk:**

* **Metódus:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Visszatér:** None (hiba esetén exception)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Igen | - | MT5 cluster azonosító (pl. "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Nem | `30` | Másodperc a terminal ready állapotáig |
| `**kwargs` | - | Nem | - | Fenntartva előre kompatibilis kapcsolódási opciókhoz |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `None` | Siker esetén semmit, hibánál exception |

**Dobhat:**

- `RuntimeError`, ha a credentials nem elérhetők az MT5Accountban
- `Exception`, ha a cluster kapcsolódás sikertelen

---

## 🏛️ Lényeg

**Mit csinál:**

- MT5 szerverhez kapcsolódik cluster névvel
- Az MT5Account credentials-eit használja
- Validálja a kapcsolatot a terminallal
- Akár 30 másodpercig vár a terminal ready-re
- Frissíti a session GUID-ot a szerverről

**Kulcsviselkedések:**

- Legegyszerűbb kapcsolódási metódus (csak cluster név)
- Belsőleg `connect_by_server_name`-et használ
- Blokkol, amíg a terminal ready vagy timeout
- Ideális újracsatlakozáshoz vagy számla váltáshoz

---

## ⚡ A motorháztető alatt

```
MT5Sugar.quick_connect()
    ↓ validates credentials
    ↓ calls
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ waits for terminal ready (30s timeout)
    ↓ updates session GUID
```

**Hívási lánc:**

1. A Sugar eléri az underlying MT5Accountot
2. Validálja, hogy user és password attribútumok léteznek
3. Account.connect_by_server_name() hívás cluster névvel
4. Az Account ConnectEx gRPC kérést küld a terminalnak
5. A terminal validálja a credentials-eket és kapcsolódik
6. Vár terminal_is_alive-ra 30 másodperces timeouttal
7. Frissíti a session GUID-ot a szerver válaszából
8. Siker esetén return, különben exception

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Mikor használd

**Használd a `quick_connect()`-et, ha:**

- Első kapcsolódás MT5 szerverhez
- Újracsatlakozás disconnect után
- Demo/live clusterek közötti váltás
- Egyszerű kapcsolódás komplex setup nélkül

**Ne használd, ha:**

- Egyedi kapcsolódási paraméterek kellenek
- Nem ismered a cluster nevet
- Nem blokkoló kapcsolódást akarsz

---

## 🔗 Példák

### 1. példa: Alap kapcsolódás

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Create account with credentials
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Connect to FxPro demo cluster
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Connected successfully")

    # Check connection
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Balance: ${balance}")
```

### 2. példa: Kapcsolódás egyedi timeouttal

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Allow up to 60 seconds for the terminal to become ready
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Connected")
```

### 3. példa: Auto-reconnect hibánál

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"Connection attempt {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Connected successfully")
            break

        except Exception as e:
            print(f"Attempt {attempt} failed: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 seconds
                print(f"Retrying in {wait_time} seconds...")
                await asyncio.sleep(wait_time)
            else:
                print("All connection attempts failed")
                raise

    # Verify connection
    if await sugar.ping():
        print("Server is responsive")
```

---

## Gyakori buktatók

**1. buktató: Rossz cluster név**
```python
# ERROR: Cluster name doesn't exist or typo
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Wrong hyphen
except Exception as e:
    print(e)  # Connection failed
```

**Megoldás:** Pontos cluster név a brokertől
```python
# Get cluster name from your broker's documentation
await sugar.quick_connect("FxPro-MT5 Demo")  # Correct
```

**2. buktató: Credentials nincsenek beállítva**
```python
# ERROR: MT5Account created without credentials
account = MT5Account(id_=uuid4())  # No user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Megoldás:** Mindig create()-tel credentials-ekkel
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**3. buktató: Kapcsolódási hiba nincs kezelve**

```python
# No error handling
await sugar.quick_connect("FxPro-MT5 Demo")
# If fails, program crashes
```

**Megoldás:** try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Connected")
except Exception as e:
    print(f"Connection failed: {e}")
    # Handle gracefully
```

---

## Pro tippek

**1. tipp: Cluster név configban**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**2. tipp: Kapcsolat ellenőrzése connect után**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Verify both channel and server
assert sugar.is_connected(), "Channel not connected"
assert await sugar.ping(), "Server not responding"

print("Fully connected and verified")
```

**3. tipp: Demo és live közötti váltás**
```python
# Connect to demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Trading on DEMO")

# Later: switch to live (if using different account)
# Note: Need to create new MT5Account with live credentials
# quick_connect() uses existing credentials
```

**4. tipp: Context automatikus cleanuphoz**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # Do trading operations
        balance = await sugar.get_balance()
        print(f"Balance: ${balance}")

    finally:
        # Cleanup if needed
        print("Session ended")
```

---

## 📚 Lásd még

- [is_connected](is_connected.md) – Kapcsolat állapotának ellenőrzése
- [ping](ping.md) – Szerver válaszának tesztelése
