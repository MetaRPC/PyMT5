# Ping naar de MT5-server (`ping`)

> **Sugar-methode:** test of de server reageert met een lichtgewicht verzoek.

**API-informatie:**

* **Methode:** `sugar.ping(timeout: float = 5.0)`
* **Geeft terug:** `True` als de server reageert, anders `False`
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Invoerparameters

| Parameter | Type | Verplicht | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Nee | `5.0` | Time-out in seconden voor de pingpoging |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `bool` | `True` als de server binnen de time-out reageert, anders `False` |

---

## 🏛️ Essentie

**Wat het doet:**

- Stuurt een lichtgewicht verzoek naar de MT5-server
- Wacht op een antwoord binnen de time-outperiode
- Test de daadwerkelijke gezondheid van de server (niet alleen de kanaalstatus)
- Geeft False terug bij een time-out of een fout

**Belangrijkste gedrag:**

- Gebruikt get_symbols_total() als pingverzoek
- Standaard time-out van 5 seconden
- Vangt TimeoutError en alle exceptions op
- Wijzigt geen enkele status

---

## ⚡ Onder de motorkap

```
MT5Sugar.ping()
    ↓ verpakt met asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ roept aan
MT5Account.symbols_total()
    ↓ gRPC-protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar verpakt het verzoek in een asyncio.timeout-context
2. Roept Service.get_symbols_total() aan met selected_only=True
3. De service stuurt het door naar Account.symbols_total()
4. Het account stuurt een gRPC-verzoek naar de terminal
5. Als er binnen de time-out een antwoord komt, wordt True teruggegeven
6. Bij een time-out of exception wordt False teruggegeven

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Wanneer te gebruiken

**Gebruik `ping()` wanneer:**

- je wilt testen of de server daadwerkelijk reageert
- je de verbinding wilt valideren na een time-out
- je gezondheidscontroles uitvoert in bewakingssystemen
- vóór kritieke bewerkingen

**Gebruik het niet wanneer:**

- je alleen de kanaalstatus nodig hebt (gebruik `is_connected()`)
- je een normale bewerking uitvoert (geen ping vooraf nodig)
- je zeer frequente controles doet (te veel overhead)

---

## 🔗 Voorbeelden

### Voorbeeld 1: Basisping naar de server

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

    # Ping naar de server
    responsive = await sugar.ping()

    if responsive:
        print("De server reageert")
    else:
        print("De server reageert niet")

# Uitvoer:
# De server reageert
```

### Voorbeeld 2: Ping met een aangepaste time-out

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

    # Snelle ping met een time-out van 2 seconden
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("De server reageerde binnen 2 seconden")
    else:
        print("De server is traag of reageert niet")
```

### Voorbeeld 3: Gezondheidsmonitor voor de verbinding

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
        # Controleer zowel het kanaal als de server
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Gezondheid: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Gezondheid: FAIL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Opnieuw verbinden...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Veelvoorkomende valkuilen

**Valkuil 1: Gebruiken bij elke bewerking**
```python
# SLECHT: ping vóór elke bewerking
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Te veel overhead!
```

**Oplossing:** ping periodiek, niet vóór elke bewerking
```python
# Ping één keer bij de start
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Voer daarna bewerkingen uit zonder te pingen
for _ in range(100):
    balance = await sugar.get_balance()
```

**Valkuil 2: Te korte time-out**
```python
# ERROR: een time-out van 0,1 seconde is te kort
responsive = await sugar.ping(timeout=0.1)
# Kan mislukken, zelfs met een goede verbinding
```

**Oplossing:** gebruik een redelijke time-out (2-5 seconden)
```python
# Geef genoeg tijd voor de round-trip over het netwerk
responsive = await sugar.ping(timeout=3.0)
```

**Valkuil 3: Het False-resultaat niet afhandelen**
```python
# Er gebeurt niets als de ping mislukt
if not await sugar.ping():
    pass  # Wat nu?
```

**Oplossing:** implementeer herstellogica
```python
if not await sugar.ping():
    print("Ping mislukt - bezig met opnieuw verbinden")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Opnieuw verbinden mislukt: {e}")
```

---

## Pro-tips

**Tip 1: Combineer met is_connected voor een volledige controle**

```python
# Volledige verbindingscontrole
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Snelle kanaalcontrole
    server_ok = await sugar.ping()     # Daadwerkelijke servertest

    return channel_ok and server_ok

# Gebruik vóór kritieke bewerkingen
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Tip 2: Gebruik progressieve time-outs**
```python
# Probeer eerst een snelle ping, daarna een langere
async def smart_ping(sugar):
    # Snelle poging (1 seconde)
    if await sugar.ping(timeout=1.0):
        return True

    # Langzamere poging (5 seconden)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Tip 3: Log de pinglatentie**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: time-out")

    return responsive
```

---

## 📚 Zie ook

- [is_connected](is_connected.md) - controleer de kanaalstatus
- [quick_connect](quick_connect.md) - verbind met het MT5-cluster
