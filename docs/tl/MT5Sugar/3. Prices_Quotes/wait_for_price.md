# Maghintay ng Price Update (`wait_for_price`)

> **Metodong Sugar:** Naghihintay ng valid na price update na may ma-configure na timeout.

**Impormasyon ng API:**

* **Metode:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Ibinabalik:** `PriceInfo` dataclass kapag nakatanggap ng presyo
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hindi | `None` | Pangalan ng symbol (default kung hindi tinukoy) |
| `timeout` | `float` | Hindi | `5.0` | Pinakamataas na oras ng paghihintay sa segundo |

---

## Halagang Ibinabalik

| Field | Uri | Paglalarawan |
|-------|------|-------------|
| `symbol` | `str` | Pangalan ng symbol |
| `bid` | `float` | Kasalukuyang BID |
| `ask` | `float` | Kasalukuyang ASK |
| `spread` | `float` | Kasalukuyang spread (ask − bid) |
| `time` | `datetime` | Timestamp ng quote |

---

## 🏛️ Mahahalaga

**Ano ang ginagawa nito:**

- Sinusubukang kunin ang presyo sa loob ng timeout
- Gumagamit ng `asyncio.timeout` para sa time-bounded na operasyon
- `TimeoutError` kung walang presyo sa tamang oras
- `PriceInfo` kapag tagumpay

**Pangunahing kilos:**

- `ValueError` kung walang symbol at walang default
- `TimeoutError` kapag naubos ang timeout bago may presyo
- Default timeout: 5 segundo
- Sa loob tumatawag sa `get_price_info()`

---

## ⚡ Sa Likod ng mga Kulisa

```
MT5Sugar.wait_for_price()
    ↓ binabalot ng timeout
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

1. Binabalot ng Sugar ang `get_price_info()` gamit ang `asyncio.timeout`
2. Kapag may presyo sa loob ng timeout, `PriceInfo`
3. Kapag timeout, `TimeoutError` na may malinaw na mensahe
4. Pinipigilan ng timeout ang walang hanggang pag-hang

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Internal call sa get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## Kailan Gamitin

**Gamitin ang `wait_for_price()` kapag:**

- Nag-start at gusto mong siguraduhin ang market connection
- I-validate na may live quote ang symbol
- Kailangan ng presyo na may guaranteed timeout
- Gumagawa ng maaasahang startup sequence

**Huwag gamitin kapag:**

- Alam mong bukas ang market (gamitin ang `get_price_info()`)
- Kailangan ng streaming updates
- Hindi mahalaga ang timeout (`get_price_info()`)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Ligtas na startup ng koneksyon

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
        # Hanggang 10 segundo para sa valid na presyo
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Na-validate ang koneksyon! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Hindi nakuha ang presyo: {e}")
        await sugar.disconnect()
        return

    # Magpatuloy sa trading logic
    await sugar.disconnect()
```

### Halimbawa 2: I-validate ang maraming symbol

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
            print(f"{symbol}: Walang available na quote")

    await sugar.disconnect()
```

### Halimbawa 3: Retry na may exponential backoff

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
            print(f"Tagumpay sa pagsubok {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Nabigo ang pagsubok {attempt + 1}, susubukan ulit...")
            timeout *= 2

            if attempt == max_attempts - 1:
                print("Lahat ng pagsubok ay nabigo")

    await sugar.disconnect()
```

---

## Karaniwang Bitag

**Bitag 1: Masyadong maikling timeout**
```python
# ERROR: Sobrang ikli para sa mabagal na koneksyon
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Maaaring mabigo kahit valid ang koneksyon
    pass
```

**Solusyon:** Makatwirang timeout (5–10 segundo)
```python
price = await sugar.wait_for_price(timeout=10.0)
```

**Bitag 2: Ginagamit kapag sarado ang market**
```python
# Sarado ang market, laging timeout
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Normal sa weekend/holiday
    pass
```

**Solusyon:** Suriin ang market hours o hawakan ang timeout nang maayos
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Maaaring sarado ang market o hindi available ang symbol")
```

**Bitag 3: Hindi hinahawakan ang TimeoutError**
```python
# ERROR: Maaaring mag-crash ang program
price = await sugar.wait_for_price(timeout=3.0)
```

**Solusyon:** Laging try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    logger.error(f"Price timeout: {e}")
```

---

## Mga Tip

**Tip 1: I-validate pagkatapos ng connect**
```python
await sugar.quick_connect("YourBroker-Demo")

try:
    await sugar.wait_for_price(timeout=10.0)
    print("Handa na ang koneksyon")
except TimeoutError:
    print("Nakakonekta pero walang market data")
```

**Tip 2: Para sa market hours detection**
```python
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Market {'bukas' if market_open else 'sarado'}")
```

**Tip 3: Pagsamahin sa symbol selection**
```python
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} napili at may quote")
except TimeoutError:
    print(f"{symbol} — nabigo ang selection o walang quote")
```

---

## 📚 Tingnan Rin

- [get_price_info](get_price_info.md) - Kunin ang presyo nang walang timeout
- [get_bid](get_bid.md) - BID lang
- [get_ask](get_ask.md) - ASK lang
- [get_spread](get_spread.md) - Spread lang