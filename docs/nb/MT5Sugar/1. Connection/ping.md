# Ping MT5-serveren (`ping`)

> **Sugar-metode:** tester om serveren svarer, med en lett forespørsel.

**API-informasjon:**

* **Metode:** `sugar.ping(timeout: float = 5.0)`
* **Returverdi:** `True` hvis serveren svarer, ellers `False`
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `timeout` | `float` | Nei | `5.0` | Tidsavbrudd i sekunder for ping-forsøket |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `bool` | `True` hvis serveren svarer innen tidsavbruddet, ellers `False` |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Sender en lett forespørsel til MT5-serveren
- Venter på svar innen tidsavbruddet
- Tester om serveren faktisk er oppe (ikke bare kanalstatus)
- Returnerer False ved tidsavbrudd eller enhver feil

**Viktig oppførsel:**

- Bruker get_symbols_total() som ping-forespørsel
- Standard tidsavbrudd er 5 sekunder
- Fanger TimeoutError og alle unntak
- Endrer ingen tilstand

---

## ⚡ Under panseret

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

**Kallkjede:**

1. Sugar pakker forespørselen inn i en asyncio.timeout-kontekst
2. Kaller Service.get_symbols_total() med selected_only=True
3. Service sender videre til Account.symbols_total()
4. Account sender en gRPC-forespørsel til terminalen
5. Hvis svaret kommer innen tidsavbruddet, returneres True
6. Ved tidsavbrudd eller unntak returneres False

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Når du bruker den

**Bruk `ping()` når:**

- du skal teste om serveren faktisk svarer
- du skal sjekke tilkoblingen etter et tidsavbrudd
- du kjører helsesjekk i et overvåkingssystem
- du skal gjøre noe kritisk

**Ikke bruk den når:**

- du bare trenger kanalstatus (bruk `is_connected()`)
- du allerede skal gjøre et ekte kall (du trenger ikke pinge først)
- du sjekker veldig ofte (for mye overhead)

---

## 🔗 Eksempler

### Eksempel 1: enkel serverping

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

    # ping serveren
    responsive = await sugar.ping()

    if responsive:
        print("Serveren svarer")
    else:
        print("Serveren svarer ikke")

# Utdata:
# Serveren svarer
```

### Eksempel 2: ping med eget tidsavbrudd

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

    # rask ping med 2 sekunders tidsavbrudd
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Serveren svarte innen 2 sekunder")
    else:
        print("Serveren er treg eller svarer ikke")
```

### Eksempel 3: overvåk tilkoblingen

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
        # sjekk både kanal og server
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Tilstand: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Tilstand: FEIL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Kobler til på nytt...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Vanlige feil

**Feil 1: ping før hvert kall**
```python
# DÅRLIG: ping før hvert kall
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # for mye overhead
```

**Løsning:** ping av og til, ikke før hvert kall
```python
# ping én gang i starten
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# deretter kall uten ping
for _ in range(100):
    balance = await sugar.get_balance()
```

**Feil 2: for kort tidsavbrudd**
```python
# FEIL: 0,1 sekund er for kort
responsive = await sugar.ping(timeout=0.1)
# kan feile selv med god tilkobling
```

**Løsning:** bruk et rimelig tidsavbrudd (2–5 sekunder)
```python
# gi nok tid til turen over nettverket
responsive = await sugar.ping(timeout=3.0)
```

**Feil 3: False blir ignorert**
```python
# ingen handling når ping feiler
if not await sugar.ping():
    pass  # hva nå?
```

**Løsning:** legg inn gjenoppretting
```python
if not await sugar.ping():
    print("Ping feilet — prøver å koble til på nytt")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Ny tilkobling feilet: {e}")
```

---

## Tips

**Tips 1: kombiner med is_connected for en full sjekk**

```python
# full tilkoblingssjekk
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # rask kanalsjekk
    server_ok = await sugar.ping()     # faktisk servertest

    return channel_ok and server_ok

# bruk før kritiske kall
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Tips 2: bruk stigende tidsavbrudd**
```python
# prøv rask ping først, deretter lengre
async def smart_ping(sugar):
    # raskt forsøk (1 sekund)
    if await sugar.ping(timeout=1.0):
        return True

    # tregere forsøk (5 sekunder)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Tips 3: logg ping-forsinkelsen**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: tidsavbrudd")

    return responsive
```

---

## 📚 Se også

- [is_connected](is_connected.md) — sjekk kanalstatus
- [quick_connect](quick_connect.md) — koble til en MT5-klynge
