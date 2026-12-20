# Wachten op een prijsupdate (`wait_for_price`)

> **Sugar-methode:** wacht op een geldige prijsupdate met configureerbare time-out.

**API-informatie:**

* **Methode:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Geeft terug:** `PriceInfo`-dataclass wanneer de prijs wordt ontvangen
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Invoerparameters

| Parameter | Type | Verplicht | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nee | `None` | Symboolnaam (gebruikt standaard als niet opgegeven) |
| `timeout` | `float` | Nee | `5.0` | Maximale wachttijd in seconden |

---

## Retourwaarde

| Veld | Type | Beschrijving |
|-------|------|-------------|
| `symbol` | `str` | Symboolnaam |
| `bid` | `float` | Huidige BID-prijs (verkoopprijs) |
| `ask` | `float` | Huidige ASK-prijs (koopprijs) |
| `spread` | `float` | Huidige spread (ask - bid) |
| `time` | `datetime` | Prijstijdstempel |

---

## 🏛️ Essentie

**Wat het doet:**

- Probeert de prijs binnen de time-outperiode op te halen
- Gebruikt asyncio.timeout voor een tijdgebonden bewerking
- Gooit TimeoutError als er niet op tijd een prijs is ontvangen
- Geeft PriceInfo terug bij succes

**Belangrijkste gedrag:**

- Gooit `ValueError` als er geen symbool is opgegeven en geen standaard is ingesteld
- Gooit `TimeoutError` als de time-out verstrijkt voordat de prijs is ontvangen
- Standaard time-out is 5 seconden
- Roept intern `get_price_info()` aan

---

## ⚡ Onder de motorkap

```
MT5Sugar.wait_for_price()
    ↓ verpakt met time-out
MT5Sugar.get_price_info()
    ↓ roept aan
MT5Service.get_symbol_tick()
    ↓ roept aan
MT5Account.symbol_info_tick()
    ↓ gRPC-protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar verpakt get_price_info() in een asyncio.timeout-context
2. Als de prijs binnen de time-out wordt ontvangen, geeft het PriceInfo terug
3. Als de time-out verstrijkt, gooit het TimeoutError met een beschrijvend bericht
4. Het time-outmechanisme voorkomt dat het oneindig blijft hangen

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Interne aanroep naar get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## Wanneer te gebruiken

**Gebruik `wait_for_price()` wanneer:**

- je opstart en de marktverbinding wilt verzekeren
- je wilt valideren dat een symbool live koersen heeft
- je een prijs met time-outgarantie nodig hebt
- je robuuste opstartsequenties bouwt

**Gebruik het niet wanneer:**

- je weet dat de markt open is (gebruik `get_price_info()`)
- je streaming-updates nodig hebt (gebruik position profit streaming)
- de time-out niet belangrijk is (gebruik `get_price_info()`)

---

## 🔗 Voorbeelden

### Voorbeeld 1: Veilige opstart van de verbinding

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Wacht tot 10 seconden op een geldige prijs
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Verbinding gevalideerd! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Prijs ophalen mislukt: {e}")
        await sugar.disconnect()
        return

    # Ga verder met de handelslogica
    await sugar.disconnect()
```

### Voorbeeld 2: Validatie van meerdere symbolen

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: geen koersen beschikbaar")

    await sugar.disconnect()
```

### Voorbeeld 3: Opnieuw proberen met exponentiële backoff

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Succes bij poging {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Poging {attempt + 1} mislukt, opnieuw proberen...")
            timeout *= 2  # Exponentiële backoff

            if attempt == max_attempts - 1:
                print("Alle pogingen mislukt")

    await sugar.disconnect()
```

---

## Veelvoorkomende valkuilen

**Valkuil 1: Te korte time-out**
```python
# ERROR: time-out te kort voor trage verbindingen
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Mislukt zelfs met een geldige verbinding
    pass
```

**Oplossing:** gebruik een redelijke time-out (5-10 seconden)
```python
# Geef genoeg tijd voor netwerk en terminal
price = await sugar.wait_for_price(timeout=10.0)
```

**Valkuil 2: Gebruiken tijdens marktsluiting**
```python
# Markt gesloten, zal altijd een time-out geven
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Verwacht tijdens weekenden/feestdagen
    pass
```

**Oplossing:** controleer eerst de markttijden of handel de time-out netjes af
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Markt is mogelijk gesloten of symbool niet beschikbaar")
```

**Valkuil 3: TimeoutError niet afhandelen**
```python
# ERROR: niet-afgehandelde exception laat het programma crashen
price = await sugar.wait_for_price(timeout=3.0)  # Kan gooien!
```

**Oplossing:** verpak altijd in try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Handel de time-out netjes af
    logger.error(f"Prijs-time-out: {e}")
```

---

## Pro-tips

**Tip 1: Valideer de verbinding na het verbinden**
```python
await sugar.quick_connect("YourBroker-Demo")

# Zorg dat de verbinding volledig operationeel is
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Verbinding gereed")
except TimeoutError:
    print("Verbinding tot stand gebracht maar geen marktgegevens")
```

**Tip 2: Gebruik voor detectie van markttijden**
```python
# Snelle controle van marktbeschikbaarheid
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Markt {'open' if market_open else 'gesloten'}")
```

**Tip 3: Combineer met symboolselectie**
```python
# Zorg dat het symbool is geselecteerd en koersen heeft
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Wacht op een prijs om te bevestigen dat de selectie werkte
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} geselecteerd en ontvangt koersen")
except TimeoutError:
    print(f"{symbol}-selectie mislukt of geen koersen")
```

---

## 📚 Zie ook

- [get_price_info](get_price_info.md) - haal de prijs op zonder time-out
- [get_bid](get_bid.md) - haal alleen de BID-prijs op
- [get_ask](get_ask.md) - haal alleen de ASK-prijs op
- [get_spread](get_spread.md) - haal alleen de spread op
