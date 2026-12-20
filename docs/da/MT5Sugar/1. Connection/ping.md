# Ping MT5-serveren (`ping`)

> **Sugar-metode:** Tester serverens responsivitet med en letvægtsanmodning.

**API-information:**

* **Metode:** `sugar.ping(timeout: float = 5.0)`
* **Returnerer:** `True` hvis serveren svarer, ellers `False`
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Input-parametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Nej | `5.0` | Timeout i sekunder for ping-forsøget |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `bool` | `True` hvis serveren svarer inden for timeout, ellers `False` |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Sender en letvægtsanmodning til MT5-serveren
- Venter på svar inden for timeout-perioden
- Tester serverens faktiske tilstand (ikke blot kanaltilstanden)
- Returnerer False ved timeout eller enhver fejl

**Vigtige adfærdstræk:**

- Bruger get_symbols_total() som ping-anmodning
- Standard-timeout på 5 sekunder
- Fanger TimeoutError og alle exceptions
- Ændrer ingen tilstand

---

## ⚡ Under motorhjelmen

```
MT5Sugar.ping()
    ↓ indkapsler med asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ kalder
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**Kaldekæde:**

1. Sugar indkapsler anmodningen med en asyncio.timeout-kontekst
2. Kalder Service.get_symbols_total() med selected_only=True
3. Service videresender til Account.symbols_total()
4. Account sender gRPC-anmodning til terminalen
5. Hvis svar inden for timeout, returneres True
6. Ved timeout eller exception returneres False

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Hvornår bruges den

**Brug `ping()` når:**

- Du tester serverens faktiske responsivitet
- Du validerer forbindelsen efter en timeout
- Du laver health checks i overvågningssystemer
- Før kritiske operationer

**Brug den ikke når:**

- Du kun har brug for kanaltilstanden (brug `is_connected()`)
- Du udfører faktiske operationer (ingen grund til at pinge først)
- Du laver højfrekvente tjek (for meget overhead)

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende server-ping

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

    # Ping serveren
    responsive = await sugar.ping()

    if responsive:
        print("Serveren er responsiv")
    else:
        print("Serveren svarer ikke")

# Output:
# Serveren er responsiv
```

### Eksempel 2: Ping med brugerdefineret timeout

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

    # Hurtig ping med 2 sekunders timeout
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Serveren svarede inden for 2 sekunder")
    else:
        print("Serveren er langsom eller svarer ikke")
```

### Eksempel 3: Overvågning af forbindelsens tilstand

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
        # Tjek både kanal og server
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Tilstand: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Tilstand: FEJL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Genopretter forbindelse...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Almindelige faldgruber

**Faldgrube 1: Brug ved hver operation**
```python
# DÅRLIGT: Ping før hver operation
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # For meget overhead!
```

**Løsning:** Ping periodisk, ikke før hver operation
```python
# Ping én gang ved start
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Udfør derefter operationer uden at pinge
for _ in range(100):
    balance = await sugar.get_balance()
```

**Faldgrube 2: For kort timeout**
```python
# FEJL: 0,1 sekunds timeout er for kort
responsive = await sugar.ping(timeout=0.1)
# Kan fejle selv med god forbindelse
```

**Løsning:** Brug en rimelig timeout (2-5 sekunder)
```python
# Giv tid nok til netværkets round-trip
responsive = await sugar.ping(timeout=3.0)
```

**Faldgrube 3: Ikke at håndtere et False-resultat**
```python
# Ingen handling når ping fejler
if not await sugar.ping():
    pass  # Hvad nu?
```

**Løsning:** Implementer genopretningslogik
```python
if not await sugar.ping():
    print("Ping fejlede - forsøger at genoprette forbindelse")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Genforbindelse fejlede: {e}")
```

---

## Pro-tips

**Tip 1: Kombiner med is_connected for et fuldt tjek**

```python
# Komplet forbindelsestjek
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Hurtigt kanaltjek
    server_ok = await sugar.ping()     # Faktisk servertest

    return channel_ok and server_ok

# Brug før kritiske operationer
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Tip 2: Brug progressive timeouts**
```python
# Prøv en hurtig ping først, derefter en længere
async def smart_ping(sugar):
    # Hurtigt forsøg (1 sekund)
    if await sugar.ping(timeout=1.0):
        return True

    # Langsommere forsøg (5 sekunder)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Tip 3: Log ping-latens**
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

## 📚 Se også

- [is_connected](is_connected.md) - Tjek kanaltilstand
- [quick_connect](quick_connect.md) - Opret forbindelse til MT5-cluster
