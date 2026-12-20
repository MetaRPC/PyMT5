# Hent fullstendig prisinformasjon (`get_price_info`)

> **Sugar-metode:** returnerer fullstendige prisdata (BID, ASK, spread og tidsstempel) i ett kall.

**API-informasjon:**

* **Metode:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Returverdi:** `PriceInfo`-dataklasse med bid, ask, spread, time og symbol
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `Optional[str]` | Nei | `None` | Symbolnavn (bruker standard hvis ikke angitt) |

---

## Returverdi

| Felt | Type | Beskrivelse |
|------|------|-------------|
| `symbol` | `str` | Symbolnavn |
| `bid` | `float` | Gjeldende BID-pris (salgspris) |
| `ask` | `float` | Gjeldende ASK-pris (kjøpspris) |
| `spread` | `float` | Gjeldende spread (ask − bid) |
| `time` | `datetime` | Tidsstempel for prisen |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Henter fullstendige tick-data fra MT5-terminalen
- Regner ut spread automatisk
- Returnerer en strukturert PriceInfo-dataklasse
- Bruker standardsymbol hvis ikke noe er angitt

**Viktig oppførsel:**

- Kaster `ValueError` hvis ingen symbol er angitt og ingen standard er satt
- Returnerer markedsdata i sanntid
- Spread beregnes (ikke fra terminalens spread-felt)

---

## ⚡ Under panseret

```
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar validerer symbolet (bruker standard, eller kaster feil)
2. Service henter ticken via Account-laget
3. Account sender en gRPC-forespørsel til terminalen
4. Sugar pakker resultatet inn i en PriceInfo-dataklasse med beregnet spread

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Når du bruker den

**Bruk `get_price_info()` når:**

- du trenger et fullstendig prisbilde med tidsstempel
- du bygger systemer for prisovervåking
- du skal logge prisdata med nøyaktig tidspunkt
- du vil ha strukturerte data i stedet for separate kall

**Ikke bruk den når:**

- du bare trenger BID eller ASK (bruk `get_bid()` eller `get_ask()`)
- du bare trenger spread (bruk `get_spread()`)
- du trenger strømmende oppdateringer (bruk strømming av posisjonsgevinst i stedet)

---

## 🔗 Eksempler

### Eksempel 1: grunnleggende prisinformasjon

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

    # Hent fullstendig prisinfo
    price = await sugar.get_price_info()

    print(f"Symbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Tid: {price.time}")

    await sugar.disconnect()

# Utdata:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Tid: 2026-02-03 14:23:15
```

### Eksempel 2: pris for et bestemt symbol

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

    # Hent priser for flere symboler
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD-spread: {eurusd.spread:.5f}")
    print(f"GBPUSD-spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Eksempel 3: logging av priser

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

    # Logg priser hvert 5. sekund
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

## Vanlige feil

**Feil 1: ingen standardsymbol er satt**
```python
# FEIL: ingen symbol er angitt
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # kaster ValueError
```

**Løsning:** angi alltid symbol, eller sett en standard
```python
# Alternativ 1: sett standard
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Alternativ 2: send symbolet inn
price = await sugar.get_price_info("EURUSD")
```

**Feil 2: utdaterte prisdata brukes**
```python
# Prisen er et øyeblikksbilde og oppdateres ikke av seg selv
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Viser prisen fra 60 sekunder siden
```

**Løsning:** hent alltid ferske data før du bruker dem
```python
# Hent et nytt øyeblikksbilde når du trenger det
price = await sugar.get_price_info()
print(price.bid)  # Gjeldende pris
```

---

## Tips

**Tips 1: strukturerte data er lette å bruke**

```python
price = await sugar.get_price_info()

# Ryddig tilgang til alle feltene
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Tips 2: bruk den til å validere prisen**

```python
price = await sugar.get_price_info()

# Sjekk om spreaden er for bred
if price.spread > 0.0005:  # 5 pip for EURUSD
    print(f"Advarsel: bred spread oppdaget ({price.spread})")
```

**Tips 3: kombiner med symbolinfo**

```python
# Hent prisen og regn i kontovaluta
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Bruk prisen sammen med digits for riktig formatering
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Se også

- [get_bid](get_bid.md) — hent bare BID-pris
- [get_ask](get_ask.md) — hent bare ASK-pris
- [get_spread](get_spread.md) — hent bare spread
- [wait_for_price](wait_for_price.md) — vent på prisoppdatering med tidsavbrudd
