# Hent komplet kursinformation (`get_price_info`)

> **Sugar-metode:** Returnerer komplette kursdata (BID, ASK, spread, tidsstempel) i ét kald.

**API-information:**

* **Metode:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Returnerer:** `PriceInfo`-dataclass med bid, ask, spread, time, symbol
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Default | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Symbolnavn (bruger default, hvis ikke angivet) |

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

- Henter komplette tick-data fra MT5-terminalen
- Beregner spread automatisk
- Returnerer en struktureret PriceInfo-dataclass
- Bruger default-symbol, hvis ikke angivet

**Vigtig adfærd:**

- Kaster `ValueError`, hvis intet symbol er angivet og ingen default er sat
- Returnerer markedsdata i realtid
- Spread beregnes (ikke fra terminalens spread-felt)

---

## ⚡ Under motorhjelmen

```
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

1. Sugar validerer symbol (bruger default eller kaster en fejl)
2. Service henter tick via Account-laget
3. Account sender en gRPC-anmodning til terminalen
4. Sugar pakker resultatet ind i en PriceInfo-dataclass med beregnet spread

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Hvornår skal det bruges

**Brug `get_price_info()`, når:**

- Du har brug for et komplet kurs-snapshot med tidsstempel
- Du bygger kursovervågningssystemer
- Du skal logge kursdata med et præcist tidspunkt
- Du ønsker strukturerede data i stedet for separate kald

**Brug det ikke, når:**

- Du kun har brug for BID eller ASK (brug `get_bid()` eller `get_ask()`)
- Du kun har brug for spread (brug `get_spread()`)
- Du har brug for streaming-opdateringer (brug position profit-streaming i stedet)

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende kursinformation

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

    # Hent komplet kursinfo
    price = await sugar.get_price_info()

    print(f"Symbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Tid: {price.time}")

    await sugar.disconnect()

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Tid: 2026-02-03 14:23:15
```

### Eksempel 2: Kurs for et bestemt symbol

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

    # Hent kurser for flere symboler
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Eksempel 3: Kurslogningssystem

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

    # Log kurser hvert 5. sekund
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

## Almindelige faldgruber

**Faldgrube 1: Intet default-symbol sat**
```python
# FEJL: Intet symbol angivet
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Kaster ValueError
```

**Løsning:** Angiv altid symbol eller sæt en default
```python
# Mulighed 1: Sæt default
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Mulighed 2: Angiv eksplicit
price = await sugar.get_price_info("EURUSD")
```

**Faldgrube 2: Bruger forældede kursdata**
```python
# Kursen er et snapshot, ikke live-opdateret
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Viser gammel kurs fra 60 sekunder siden
```

**Løsning:** Hent altid friske data, før du bruger dem
```python
# Hent et nyt snapshot, når det er nødvendigt
price = await sugar.get_price_info()
print(price.bid)  # Aktuel kurs
```

---

## Pro-tips

**Tip 1: Strukturerede data for nem adgang**

```python
price = await sugar.get_price_info()

# Ren adgang til alle felter
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Tip 2: Brug det til kursvalidering**

```python
price = await sugar.get_price_info()

# Kontrollér, om spread er for bred
if price.spread > 0.0005:  # 5 pips for EURUSD
    print(f"Advarsel: Bred spread registreret ({price.spread})")
```

**Tip 3: Kombinér med symbolinfo**

```python
# Hent kurs og beregn i kontovaluta
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Brug kursen med symbolets digits til korrekt formatering
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Se også

- [get_bid](get_bid.md) - Hent kun BID-kurs
- [get_ask](get_ask.md) - Hent kun ASK-kurs
- [get_spread](get_spread.md) - Hent kun spread
- [wait_for_price](wait_for_price.md) - Vent på kursopdatering med timeout
