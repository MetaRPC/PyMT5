# Pinga MT5-servern (`ping`)

> **Sugar-metod:** Testar serverns svarsförmåga med en lätt begäran.

**API-information:**

* **Metod:** `sugar.ping(timeout: float = 5.0)`
* **Returnerar:** `True` om servern svarar, annars `False`
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standardvärde | Beskrivning |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Nej | `5.0` | Tidsgräns i sekunder för pingförsöket |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `bool` | `True` om servern svarar inom tidsgränsen, annars `False` |

---

## 🏛️ Grunderna

**Vad den gör:**

- Skickar en lätt begäran till MT5-servern
- Väntar på svar inom tidsgränsen
- Testar serverns faktiska hälsa (inte bara kanaltillståndet)
- Returnerar False vid tidsgräns eller fel

**Viktiga beteenden:**

- Använder get_symbols_total() som pingbegäran
- Standardtidsgräns på 5 sekunder
- Fångar TimeoutError och alla undantag
- Ändrar inget tillstånd

---

## ⚡ Under huven

```
MT5Sugar.ping()
    ↓ omsluter med asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ anropar
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**Anropskedja:**

1. Sugar omsluter begäran med en asyncio.timeout-kontext
2. Anropar Service.get_symbols_total() med selected_only=True
3. Service vidarebefordrar till Account.symbols_total()
4. Account skickar en gRPC-begäran till terminalen
5. Om svar kommer inom tidsgränsen returneras True
6. Vid tidsgräns eller undantag returneras False

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## När du ska använda den

**Använd `ping()` när du:**

- Testar serverns faktiska svarsförmåga
- Validerar anslutningen efter en tidsgräns
- Gör hälsokontroller i övervakningssystem
- Agerar före kritiska operationer

**Använd den inte när:**

- Du bara behöver kanaltillståndet (använd `is_connected()`)
- Du utför vanliga operationer (ingen ping behövs först)
- Du gör högfrekventa kontroller (för mycket overhead)

---

## 🔗 Exempel

### Exempel 1: Grundläggande serverping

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

    # Pinga servern
    responsive = await sugar.ping()

    if responsive:
        print("Servern svarar")
    else:
        print("Servern svarar inte")

# Utdata:
# Servern svarar
```

### Exempel 2: Ping med anpassad tidsgräns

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

    # Snabb ping med 2 sekunders tidsgräns
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Servern svarade inom 2 sekunder")
    else:
        print("Servern är långsam eller svarar inte")
```

### Exempel 3: Hälsoövervakning av anslutningen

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
        # Kontrollera både kanalen och servern
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Hälsa: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Hälsa: FEL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Återansluter...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Vanliga fallgropar

**Fallgrop 1: Att använda den före varje operation**
```python
# DÅLIGT: Pinga före varje operation
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # För mycket overhead!
```

**Lösning:** Pinga periodiskt, inte före varje operation
```python
# Pinga en gång vid start
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Utför sedan operationerna utan att pinga
for _ in range(100):
    balance = await sugar.get_balance()
```

**Fallgrop 2: För kort tidsgräns**
```python
# ERROR: 0.1 sekunds tidsgräns är för kort
responsive = await sugar.ping(timeout=0.1)
# Kan misslyckas även med en bra anslutning
```

**Lösning:** Använd en rimlig tidsgräns (2-5 sekunder)
```python
# Ge tillräckligt med tid för nätverkets tur och retur
responsive = await sugar.ping(timeout=3.0)
```

**Fallgrop 3: Att inte hantera resultatet False**
```python
# Ingen åtgärd när pingen misslyckas
if not await sugar.ping():
    pass  # Vad nu?
```

**Lösning:** Implementera återställningslogik
```python
if not await sugar.ping():
    print("Pingen misslyckades - försöker återansluta")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Återanslutningen misslyckades: {e}")
```

---

## Proffstips

**Tips 1: Kombinera med is_connected för en fullständig kontroll**

```python
# Fullständig anslutningskontroll
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Snabb kanalkontroll
    server_ok = await sugar.ping()     # Faktiskt servertest

    return channel_ok and server_ok

# Använd före kritiska operationer
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Tips 2: Använd progressiva tidsgränser**
```python
# Prova en snabb ping först, sedan en längre
async def smart_ping(sugar):
    # Snabbt försök (1 sekund)
    if await sugar.ping(timeout=1.0):
        return True

    # Långsammare försök (5 sekunder)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Tips 3: Logga pinglatensen**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: tidsgräns överskriden")

    return responsive
```

---

## 📚 Se även

- [is_connected](is_connected.md) - Kontrollera kanaltillståndet
- [quick_connect](quick_connect.md) - Anslut till MT5-klustret
