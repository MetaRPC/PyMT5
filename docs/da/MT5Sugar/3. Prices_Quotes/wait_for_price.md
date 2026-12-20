# Vent på kursopdatering (`wait_for_price`)

> **Sugar-metode:** Venter på en gyldig kursopdatering med konfigurerbar timeout.

**API-information:**

* **Metode:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Returnerer:** `PriceInfo`-dataclass, når en kurs modtages
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Default | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Symbolnavn (bruger default, hvis ikke angivet) |
| `timeout` | `float` | Nej | `5.0` | Maksimal ventetid i sekunder |

---

## Returværdi

| Felt | Type | Beskrivelse |
|-------|------|-------------|
| `symbol` | `str` | Symbolnavn |
| `bid` | `float` | Aktuel BID-kurs (salgskurs) |
| `ask` | `float` | Aktuel ASK-kurs (købskurs) |
| `spread` | `float` | Aktuel spread (ask - bid) |
| `time` | `datetime` | Kursens tidsstempel |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Forsøger at hente en kurs inden for timeout-perioden
- Bruger asyncio.timeout til en tidsbegrænset operation
- Kaster TimeoutError, hvis ingen kurs modtages i tide
- Returnerer PriceInfo ved succes

**Vigtig adfærd:**

- Kaster `ValueError`, hvis intet symbol er angivet og ingen default er sat
- Kaster `TimeoutError`, hvis timeout udløber, før en kurs modtages
- Standard-timeout er 5 sekunder
- Kalder internt `get_price_info()`

---

## ⚡ Under motorhjelmen

```
MT5Sugar.wait_for_price()
    ↓ pakker ind med timeout
MT5Sugar.get_price_info()
    ↓ kalder
MT5Service.get_symbol_tick()
    ↓ kalder
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Kaldkæde:**

1. Sugar pakker get_price_info() ind i en asyncio.timeout-kontekst
2. Hvis en kurs modtages inden for timeout, returneres PriceInfo
3. Hvis timeout udløber, kastes TimeoutError med en beskrivende meddelelse
4. Timeout-mekanismen forhindrer, at det hænger i det uendelige

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Internt kald til get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## Hvornår skal det bruges

**Brug `wait_for_price()`, når:**

- Du starter op og skal sikre markedsforbindelsen
- Du validerer, at symbolet har live-kurser
- Du har brug for en kurs med timeout-garanti
- Du bygger robuste opstartssekvenser

**Brug det ikke, når:**

- Du ved, at markedet er åbent (brug `get_price_info()`)
- Du har brug for streaming-opdateringer (brug position profit-streaming)
- Timeout er uden betydning (brug `get_price_info()`)

---

## 🔗 Eksempler

### Eksempel 1: Sikker opstart af forbindelse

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
        # Vent op til 10 sekunder på en gyldig kurs
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Forbindelse valideret! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Kunne ikke hente kurs: {e}")
        await sugar.disconnect()
        return

    # Fortsæt med handelslogikken
    await sugar.disconnect()
```

### Eksempel 2: Validering af flere symboler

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
            print(f"{symbol}: Ingen kurser tilgængelige")

    await sugar.disconnect()
```

### Eksempel 3: Gentag med eksponentiel backoff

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
            print(f"Succes ved forsøg {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Forsøg {attempt + 1} mislykkedes, prøver igen...")
            timeout *= 2  # Eksponentiel backoff

            if attempt == max_attempts - 1:
                print("Alle forsøg mislykkedes")

    await sugar.disconnect()
```

---

## Almindelige faldgruber

**Faldgrube 1: For kort timeout**
```python
# FEJL: Timeout for kort til langsomme forbindelser
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Mislykkes selv med en gyldig forbindelse
    pass
```

**Løsning:** Brug en rimelig timeout (5-10 sekunder)
```python
# Giv tilstrækkelig tid til netværk og terminal
price = await sugar.wait_for_price(timeout=10.0)
```

**Faldgrube 2: Bruges under markedslukning**
```python
# Markedet lukket, vil altid få timeout
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Forventet i weekender/helligdage
    pass
```

**Løsning:** Kontrollér markedets åbningstider først, eller håndtér timeout elegant
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Markedet kan være lukket, eller symbolet er utilgængeligt")
```

**Faldgrube 3: Håndterer ikke TimeoutError**
```python
# FEJL: Uhåndteret undtagelse får programmet til at gå ned
price = await sugar.wait_for_price(timeout=3.0)  # Kan kaste!
```

**Løsning:** Pak altid ind i try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Håndtér timeout elegant
    logger.error(f"Kurs-timeout: {e}")
```

---

## Pro-tips

**Tip 1: Validér forbindelsen efter connect**
```python
await sugar.quick_connect("YourBroker-Demo")

# Sikr, at forbindelsen er fuldt funktionsdygtig
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Forbindelse klar")
except TimeoutError:
    print("Forbindelse etableret, men ingen markedsdata")
```

**Tip 2: Brug det til registrering af markedets åbningstider**
```python
# Hurtig kontrol af markedets tilgængelighed
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Marked {'åbent' if market_open else 'lukket'}")
```

**Tip 3: Kombinér med symbolvalg**
```python
# Sikr, at symbolet er valgt og har kurser
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Vent på en kurs for at bekræfte, at valget virkede
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} valgt og modtager kurser")
except TimeoutError:
    print(f"{symbol}-valg mislykkedes, eller ingen kurser")
```

---

## 📚 Se også

- [get_price_info](get_price_info.md) - Hent kurs uden timeout
- [get_bid](get_bid.md) - Hent kun BID-kurs
- [get_ask](get_ask.md) - Hent kun ASK-kurs
- [get_spread](get_spread.md) - Hent kun spread
