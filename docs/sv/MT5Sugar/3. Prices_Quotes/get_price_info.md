# Hämta komplett prisinformation (`get_price_info`)

> **Sugar-metod:** Returnerar komplett prisdata (BID, ASK, spread, tidsstämpel) i ett anrop.

**API-information:**

* **Metod:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Returnerar:** `PriceInfo`-dataclass med bid, ask, spread, time, symbol
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Symbolnamn (använder standard om inget anges) |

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

- Hämtar komplett tick-data från MT5-terminalen
- Beräknar spread automatiskt
- Returnerar en strukturerad PriceInfo-dataclass
- Använder standardsymbolen om ingen anges

**Viktiga beteenden:**

- Utlöser `ValueError` om ingen symbol anges och ingen standard är inställd
- Returnerar marknadsdata i realtid
- Spread beräknas (inte från terminalens spread-fält)

---

## ⚡ Under huven

```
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

1. Sugar validerar symbolen (använder standard eller utlöser fel)
2. Service hämtar ticken via Account-lagret
3. Account skickar en gRPC-begäran till terminalen
4. Sugar lindar resultatet i en PriceInfo-dataclass med beräknat spread

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## När du ska använda den

**Använd `get_price_info()` när:**

- Du behöver en komplett prisögonblicksbild med tidsstämpel
- Du bygger system för prisövervakning
- Du behöver logga prisdata med exakt tid
- Du vill ha strukturerad data i stället för separata anrop

**Använd den inte när:**

- Du bara behöver BID eller ASK (använd `get_bid()` eller `get_ask()`)
- Du bara behöver spread (använd `get_spread()`)
- Du behöver strömmande uppdateringar (använd position profit streaming i stället)

---

## 🔗 Exempel

### Exempel 1: Grundläggande prisinformation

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

    # Hämta komplett prisinformation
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

### Exempel 2: Pris för en specifik symbol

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

    # Hämta priser för flera symboler
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Exempel 3: System för prisloggning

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

    # Logga priser var 5:e sekund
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

## Vanliga fallgropar

**Fallgrop 1: Ingen standardsymbol inställd**
```python
# FEL: Ingen symbol angiven
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Utlöser ValueError
```

**Lösning:** Ange alltid symbol eller ställ in en standard
```python
# Alternativ 1: Ställ in standard
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Alternativ 2: Ange explicit
price = await sugar.get_price_info("EURUSD")
```

**Fallgrop 2: Att använda inaktuell prisdata**
```python
# Priset är en ögonblicksbild, inte löpande uppdaterat
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Visar gammalt pris från 60 sekunder sedan
```

**Lösning:** Hämta alltid färsk data innan du använder den
```python
# Hämta en ny ögonblicksbild vid behov
price = await sugar.get_price_info()
print(price.bid)  # Aktuellt pris
```

---

## Proffstips

**Tips 1: Strukturerad data för enkel åtkomst**

```python
price = await sugar.get_price_info()

# Ren åtkomst till alla fält
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Tips 2: Använd för prisvalidering**

```python
price = await sugar.get_price_info()

# Kontrollera om spreaden är för bred
if price.spread > 0.0005:  # 5 pips för EURUSD
    print(f"Varning: Brett spread upptäckt ({price.spread})")
```

**Tips 3: Kombinera med symbolinformation**

```python
# Hämta pris och beräkna i kontovaluta
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Använd priset med symbolens digits för korrekt formatering
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Se även

- [get_bid](get_bid.md) - Hämta endast BID-pris
- [get_ask](get_ask.md) - Hämta endast ASK-pris
- [get_spread](get_spread.md) - Hämta endast spread
- [wait_for_price](wait_for_price.md) - Vänta på prisuppdatering med timeout
