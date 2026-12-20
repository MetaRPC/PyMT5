# Volledige prijsinformatie ophalen (`get_price_info`)

> **Sugar-methode:** geeft volledige prijsgegevens (BID, ASK, spread, tijdstempel) in één aanroep terug.

**API-informatie:**

* **Methode:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Geeft terug:** `PriceInfo`-dataclass met bid, ask, spread, time, symbol
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Invoerparameters

| Parameter | Type | Verplicht | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nee | `None` | Symboolnaam (gebruikt standaard als niet opgegeven) |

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

- Haalt volledige tickgegevens op uit de MT5-terminal
- Berekent automatisch de spread
- Geeft een gestructureerde PriceInfo-dataclass terug
- Gebruikt het standaardsymbool als er geen is opgegeven

**Belangrijkste gedrag:**

- Gooit `ValueError` als er geen symbool is opgegeven en geen standaard is ingesteld
- Geeft realtime marktgegevens terug
- De spread wordt berekend (niet uit het spread-veld van de terminal)

---

## ⚡ Onder de motorkap

```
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

1. Sugar valideert het symbool (gebruikt de standaard of gooit een fout)
2. Service haalt de tick op via de Account-laag
3. Account stuurt een gRPC-verzoek naar de terminal
4. Sugar verpakt het resultaat in een PriceInfo-dataclass met berekende spread

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Wanneer te gebruiken

**Gebruik `get_price_info()` wanneer:**

- je een volledige prijsmomentopname met tijdstempel nodig hebt
- je prijsbewakingssystemen bouwt
- je prijsgegevens met exacte tijd wilt loggen
- je gestructureerde gegevens wilt in plaats van aparte aanroepen

**Gebruik het niet wanneer:**

- je alleen BID of ASK nodig hebt (gebruik `get_bid()` of `get_ask()`)
- je alleen de spread nodig hebt (gebruik `get_spread()`)
- je streaming-updates nodig hebt (gebruik in plaats daarvan position profit streaming)

---

## 🔗 Voorbeelden

### Voorbeeld 1: Basis-prijsinformatie

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Volledige prijsinformatie ophalen
    price = await sugar.get_price_info()

    print(f"Symbool: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Tijd: {price.time}")

    await sugar.disconnect()

# Uitvoer:
# Symbool: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Tijd: 2026-02-03 14:23:15
```

### Voorbeeld 2: Prijs voor een specifiek symbool

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Haal prijzen voor meerdere symbolen op
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Voorbeeld 3: Prijslogsysteem

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Log prijzen elke 5 seconden
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## Veelvoorkomende valkuilen

**Valkuil 1: Geen standaardsymbool ingesteld**
```python
# ERROR: Geen symbool opgegeven
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Gooit ValueError
```

**Oplossing:** geef altijd een symbool op of stel een standaard in
```python
# Optie 1: stel een standaard in
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Optie 2: geef expliciet door
price = await sugar.get_price_info("EURUSD")
```

**Valkuil 2: Verouderde prijsgegevens gebruiken**
```python
# Prijs is een momentopname, wordt niet live bijgewerkt
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Toont oude prijs van 60 seconden geleden
```

**Oplossing:** haal altijd verse gegevens op vóór gebruik
```python
# Haal een nieuwe momentopname op wanneer nodig
price = await sugar.get_price_info()
print(price.bid)  # Huidige prijs
```

---

## Pro-tips

**Tip 1: Gestructureerde gegevens voor eenvoudige toegang**

```python
price = await sugar.get_price_info()

# Nette toegang tot alle velden
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Tip 2: Gebruik voor prijsvalidatie**

```python
price = await sugar.get_price_info()

# Controleer of de spread te breed is
if price.spread > 0.0005:  # 5 pips voor EURUSD
    print(f"Waarschuwing: brede spread gedetecteerd ({price.spread})")
```

**Tip 3: Combineer met symboolinformatie**

```python
# Haal de prijs op en bereken in de accountvaluta
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Gebruik de prijs met symbol-digits voor de juiste opmaak
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Zie ook

- [get_bid](get_bid.md) - haal alleen de BID-prijs op
- [get_ask](get_ask.md) - haal alleen de ASK-prijs op
- [get_spread](get_spread.md) - haal alleen de spread op
- [wait_for_price](wait_for_price.md) - wacht op een prijsupdate met time-out
