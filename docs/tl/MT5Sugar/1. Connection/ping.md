# Ping sa MT5 Server (`ping`)

> **Metodong Sugar:** Sinusubok ang pagtugon ng server gamit ang magaan na request.

**Impormasyon ng API:**

* **Metode:** `sugar.ping(timeout: float = 5.0)`
* **Ibinabalik:** `True` kung tumugon ang server, `False` kung hindi
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Hindi | `5.0` | Timeout sa segundo para sa ping |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `bool` | `True` kung tumugon ang server sa loob ng timeout, `False` kung hindi |

---

## 🏛️ Mahahalaga

**Ano ang ginagawa nito:**

- Nagpapadala ng magaan na request sa MT5 server
- Naghihintay ng sagot sa loob ng timeout
- Sinusubok ang tunay na kalusugan ng server (hindi lang status ng channel)
- Nagbabalik ng `False` sa timeout o anumang error

**Pangunahing kilos:**

- Gumagamit ng `get_symbols_total()` bilang ping request
- Default na timeout: 5 segundo
- Hinuhuli ang `TimeoutError` at lahat ng exception
- Hindi binabago ang anumang status

---

## ⚡ Sa Likod ng mga Kulisa

```
MT5Sugar.ping()
    ↓ binabalot ng asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ tumatawag sa
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**Kadena ng tawag:**

1. Binabalot ng Sugar ang request gamit ang `asyncio.timeout`
2. Tumatawag sa `Service.get_symbols_total()` na may `selected_only=True`
3. Pinapasa ng Service sa `Account.symbols_total()`
4. Nagpapadala ang Account ng gRPC request sa terminal
5. Kapag may sagot sa loob ng timeout, `True`
6. Kapag timeout o exception, `False`

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Kailan Gamitin

**Gamitin ang `ping()` kapag:**

- Sinusubok ang tunay na pagtugon ng server
- Pinapatunayan ang koneksyon pagkatapos ng timeout
- Health check sa monitoring system
- Bago ang kritikal na operasyon

**Huwag gamitin kapag:**

- Channel status lang ang kailangan (gamitin ang `is_connected()`)
- Gagawa ka na ng tunay na operasyon (hindi kailangang mag-ping muna)
- Mataas na dalas ng check (masyadong mabigat)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Batayang Ping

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

    # Ping sa server
    responsive = await sugar.ping()

    if responsive:
        print("Tumutugon ang server")
    else:
        print("Hindi tumutugon ang server")

# Output:
# Tumutugon ang server
```

### Halimbawa 2: Ping na May Custom Timeout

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

    # Mabilis na ping, 2 segundong timeout
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Tumugon ang server sa loob ng 2 segundo")
    else:
        print("Mabagal o hindi tumutugon ang server")
```

### Halimbawa 3: Monitor ng Kalusugan ng Koneksyon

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
        # Suriin ang channel at server
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Kalusugan: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Kalusugan: NABIGO ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Nagre-reconnect...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Karaniwang Bitag

**Bitag 1: Ping bago bawat operasyon**
```python
# MASAMA: Ping bago bawat operasyon
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Sobrang overhead!
```

**Solusyon:** Mag-ping pana-panahon, hindi bago bawat operasyon
```python
# Isang ping sa simula
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Pagkatapos, operasyon nang walang ping
for _ in range(100):
    balance = await sugar.get_balance()
```

**Bitag 2: Masyadong maikling timeout**
```python
# ERROR: 0.1 segundo ay masyadong maikli
responsive = await sugar.ping(timeout=0.1)
# Maaaring mabigo kahit maganda ang koneksyon
```

**Solusyon:** Gumamit ng makatwirang timeout (2–5 segundo)
```python
# Bigyan ng sapat na oras para sa network round-trip
responsive = await sugar.ping(timeout=3.0)
```

**Bitag 3: Hindi ginagawa ang kahit ano kapag False**
```python
# Walang aksyon kapag nabigo ang ping
if not await sugar.ping():
    pass  # Ano ang susunod?
```

**Solusyon:** Maglagay ng recovery logic
```python
if not await sugar.ping():
    print("Nabigo ang ping — susubukang mag-reconnect")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Hindi makareconnect: {e}")
```

---

## Mga Tip

**Tip 1: Pagsamahin sa `is_connected` para sa kumpletong check**

```python
# Kumpletong pagsusuri ng koneksyon
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Mabilis na channel check
    server_ok = await sugar.ping()     # Tunay na server test

    return channel_ok and server_ok

# Gamitin bago ang kritikal na operasyon
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Tip 2: Unti-unting timeout**
```python
# Muna mabilis, saka mas mahaba
async def smart_ping(sugar):
    # Mabilis na subok (1 segundo)
    if await sugar.ping(timeout=1.0):
        return True

    # Mas mahabang subok (5 segundo)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Tip 3: Itala ang latency ng ping**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: timeout")

    return responsive
```

---

## 📚 Tingnan Rin

- [is_connected](is_connected.md) - Suriin ang status ng channel
- [quick_connect](quick_connect.md) - Kumonekta sa MT5 cluster