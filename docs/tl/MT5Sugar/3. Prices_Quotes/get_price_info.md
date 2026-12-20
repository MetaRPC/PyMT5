# Kunin ang Kumpletong Impormasyon ng Presyo (`get_price_info`)

> **Metodong Sugar:** Nagbabalik ang kumpletong price data (BID, ASK, spread, timestamp) sa isang tawag.

**Impormasyon ng API:**

* **Metode:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Ibinabalik:** `PriceInfo` dataclass na may bid, ask, spread, time, symbol
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hindi | `None` | Pangalan ng symbol (default kung hindi tinukoy) |

---

## Halagang Ibinabalik

| Field | Uri | Paglalarawan |
|-------|------|-------------|
| `symbol` | `str` | Pangalan ng symbol |
| `bid` | `float` | Kasalukuyang BID (presyo ng pagbenta) |
| `ask` | `float` | Kasalukuyang ASK (presyo ng pagbili) |
| `spread` | `float` | Kasalukuyang spread (ask − bid) |
| `time` | `datetime` | Timestamp ng quote |

---

## 🏛️ Mahahalaga

**Ano ang ginagawa nito:**

- Kumukuha ng kumpletong tick data mula sa MT5 terminal
- Awtomatikong kinakalkula ang spread
- Nagbabalik ng structured na `PriceInfo` dataclass
- Gumagamit ng default symbol kung hindi tinukoy

**Pangunahing kilos:**

- `ValueError` kung walang symbol at walang default
- Real-time na market data
- Kinakalkula ang spread (hindi mula sa spread field ng terminal)

---

## ⚡ Sa Likod ng mga Kulisa

```
MT5Sugar.get_price_info()
    ↓ tumatawag sa
MT5Service.get_symbol_tick()
    ↓ tumatawag sa
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Kadena ng tawag:**

1. Pinapatunayan ng Sugar ang symbol (default o error)
2. Kinukuha ng Service ang tick sa pamamagitan ng Account layer
3. Nagpapadala ang Account ng gRPC request sa terminal
4. Binalot ng Sugar ang resulta sa `PriceInfo` na may kinakalkulang spread

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Kailan Gamitin

**Gamitin ang `get_price_info()` kapag:**

- Kailangan mo ng kumpletong price snapshot na may timestamp
- Gumagawa ng price monitoring system
- Kailangan i-log ang price data na may tiyak na oras
- Gusto mo ng structured data imbes na hiwalay na tawag

**Huwag gamitin kapag:**

- BID o ASK lang ang kailangan (`get_bid()` o `get_ask()`)
- Spread lang (`get_spread()`)
- Kailangan ng streaming updates (streaming position profit)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Batayang impormasyon ng presyo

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

    # Kumpletong price info
    price = await sugar.get_price_info()

    print(f"Symbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Oras: {price.time}")

    await sugar.disconnect()

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Oras: 2026-02-03 14:23:15
```

### Halimbawa 2: Presyo para sa partikular na symbol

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

    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Halimbawa 3: Sistema ng pag-log ng presyo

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

    # I-log bawat 5 segundo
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

## Karaniwang Bitag

**Bitag 1: Walang default symbol**
```python
# ERROR: Walang tinukoy na symbol
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # ValueError
```

**Solusyon:** Tumukoy ng symbol o mag-set ng default
```python
# Opsyon 1: Default
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Opsyon 2: Eksplisito
price = await sugar.get_price_info("EURUSD")
```

**Bitag 2: Gumamit ng lumang price data**
```python
# Snapshot lang, hindi live stream
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Presyo mula 60 segundo na ang nakalipas
```

**Solusyon:** Kumuhang muli bago gamitin
```python
price = await sugar.get_price_info()
print(price.bid)  # Kasalukuyang presyo
```

---

## Mga Tip

**Tip 1: Structured data para sa madaling access**

```python
price = await sugar.get_price_info()

mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Tip 2: Para sa price validation**

```python
price = await sugar.get_price_info()

if price.spread > 0.0005:  # 5 pips para sa EURUSD
    print(f"Babala: Malawak na spread ({price.spread})")
```

**Tip 3: Pagsamahin sa symbol info**

```python
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Tingnan Rin

- [get_bid](get_bid.md) - BID price lang
- [get_ask](get_ask.md) - ASK price lang
- [get_spread](get_spread.md) - Spread lang
- [wait_for_price](wait_for_price.md) - Maghintay ng price update na may timeout