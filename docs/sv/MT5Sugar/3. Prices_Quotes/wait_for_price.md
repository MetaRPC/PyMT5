# Vänta på prisuppdatering (`wait_for_price`)

> **Sugar-metod:** Väntar på giltig prisuppdatering med konfigurerbar timeout.

**API-information:**

* **Metod:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Returnerar:** `PriceInfo`-dataclass när priset tas emot
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Symbolnamn (använder standard om inget anges) |
| `timeout` | `float` | Nej | `5.0` | Maximal väntetid i sekunder |

---

## Returvärde

| Fält | Typ | Beskrivning |
|-------|------|-------------|
| `symbol` | `str` | Symbolnamn |
| `bid` | `float` | Aktuellt BID-pris (säljpris) |
| `ask` | `float` | Aktuellt ASK-pris (köppris) |
| `spread` | `float` | Aktuellt spread (ask - bid) |
| `time` | `datetime` | Prisets tidsstämpel |

---

## 🏛️ Grunderna

**Vad den gör:**

- Försöker hämta pris inom timeout-perioden
- Använder asyncio.timeout för tidsbegränsad operation
- Utlöser TimeoutError om inget pris tas emot i tid
- Returnerar PriceInfo vid lyckat resultat

**Viktiga beteenden:**

- Utlöser `ValueError` om ingen symbol anges och ingen standard är inställd
- Utlöser `TimeoutError` om timeouten går ut innan priset tas emot
- Standardtimeouten är 5 sekunder
- Anropar internt `get_price_info()`

---

## ⚡ Under huven

```
MT5Sugar.wait_for_price()
    ↓ lindar med timeout
MT5Sugar.get_price_info()
    ↓ anropar
MT5Service.get_symbol_tick()
    ↓ anropar
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Anropskedja:**

1. Sugar lindar get_price_info() med en asyncio.timeout-kontext
2. Om priset tas emot inom timeouten returneras PriceInfo
3. Om timeouten går ut utlöses TimeoutError med ett beskrivande meddelande
4. Timeout-mekanismen förhindrar oändlig väntan

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Internt anrop till get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## När du ska använda den

**Använd `wait_for_price()` när:**

- Du startar upp och behöver säkerställa marknadsanslutning
- Du validerar att en symbol har live-noteringar
- Du behöver pris med timeout-garanti
- Du bygger robusta uppstartssekvenser

**Använd den inte när:**

- Du vet att marknaden är öppen (använd `get_price_info()`)
- Du behöver strömmande uppdateringar (använd position profit streaming)
- Timeouten inte är viktig (använd `get_price_info()`)

---

## 🔗 Exempel

### Exempel 1: Säker anslutningsuppstart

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
        # Vänta upp till 10 sekunder på giltigt pris
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Anslutning validerad! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Kunde inte hämta pris: {e}")
        await sugar.disconnect()
        return

    # Fortsätt med handelslogik
    await sugar.disconnect()
```

### Exempel 2: Validering av flera symboler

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
            print(f"{symbol}: Inga noteringar tillgängliga")

    await sugar.disconnect()
```

### Exempel 3: Nya försök med exponentiell backoff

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
            print(f"Lyckades vid försök {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Försök {attempt + 1} misslyckades, försöker igen...")
            timeout *= 2  # Exponentiell backoff

            if attempt == max_attempts - 1:
                print("Alla försök misslyckades")

    await sugar.disconnect()
```

---

## Vanliga fallgropar

**Fallgrop 1: För kort timeout**
```python
# FEL: Timeout för kort för långsamma anslutningar
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Misslyckas även med giltig anslutning
    pass
```

**Lösning:** Använd en rimlig timeout (5-10 sekunder)
```python
# Ge tillräckligt med tid för nätverk och terminal
price = await sugar.wait_for_price(timeout=10.0)
```

**Fallgrop 2: Att använda den när marknaden är stängd**
```python
# Marknaden stängd, kommer alltid att nå timeout
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Förväntat under helger/helgdagar
    pass
```

**Lösning:** Kontrollera marknadens öppettider först eller hantera timeouten på ett robust sätt
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Marknaden kan vara stängd eller symbolen otillgänglig")
```

**Fallgrop 3: Att inte hantera TimeoutError**
```python
# FEL: Ohanterat undantag kraschar programmet
price = await sugar.wait_for_price(timeout=3.0)  # Kan utlösa!
```

**Lösning:** Linda alltid i try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Hantera timeout på ett robust sätt
    logger.error(f"Pris-timeout: {e}")
```

---

## Proffstips

**Tips 1: Validera anslutningen efter connect**
```python
await sugar.quick_connect("YourBroker-Demo")

# Säkerställ att anslutningen är fullt funktionsduglig
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Anslutning klar")
except TimeoutError:
    print("Anslutning upprättad men ingen marknadsdata")
```

**Tips 2: Använd för att upptäcka marknadens öppettider**
```python
# Snabb kontroll av marknadens tillgänglighet
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Marknad {'öppen' if market_open else 'stängd'}")
```

**Tips 3: Kombinera med symbolval**
```python
# Säkerställ att symbolen är vald och har noteringar
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Vänta på pris för att bekräfta att valet fungerade
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} vald och tar emot noteringar")
except TimeoutError:
    print(f"{symbol} val misslyckades eller inga noteringar")
```

---

## 📚 Se även

- [get_price_info](get_price_info.md) - Hämta pris utan timeout
- [get_bid](get_bid.md) - Hämta endast BID-pris
- [get_ask](get_ask.md) - Hämta endast ASK-pris
- [get_spread](get_spread.md) - Hämta endast spread
