## market_book_add / market_book_get / market_book_release — Paano ito gumagana

---

## 📌 Pangkalahatang-ideya

Ipinapakita ng halimbawang ito ang **buong lifecycle ng pagtrabaho sa Depth of Market (DOM)**:

1. mag-subscribe sa DOM para sa isang simbolo
2. periodic na kunin ang kasalukuyang order book
3. ipakita ang mga antas ng order
4. wastong isara ang subscription

Ginagamit ang DOM bilang **live na kalagayan ng merkado** na na-update sa paglipas ng panahon; ang low-level methods ay pinagkukunan ng data at control.

---

## Mga method na ginagamit

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

* `market_book_add` — bubuksan ang DOM at magre-register ng subscription
* `market_book_get` — snapshot ng kasalukuyang order book
* `market_book_release` — isasara ang DOM at palalayain ang resource

---

## 🧩 Halimbawa ng code — mag-subscribe at mag-monitor ng DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Mag-subscribe at mag-monitor ng DOM sa loob ng itinakdang oras"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. Mag-subscribe sa DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Hindi ma-subscribe ang DOM para sa {symbol}")
            return

        print(f"[SUBSCRIBED] Monitor ang DOM {symbol} sa loob ng {duration} segundo\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Periodic na basahin ang DOM snapshot
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # clear screen

            print(f"=== {symbol} Market Depth ===")
            print(f"Kabuuang antas: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Uri':<10} {'Presyo':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Mag-unsubscribe sa DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Tapos na ang monitor ng DOM {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Detalyadong paliwanag

### 1️⃣ Pag-subscribe sa DOM

Kailangan bago gumana nang maayos ang `market_book_get`.

### 2️⃣ Monitoring loop

Regular na humihingi ng kasalukuyang DOM — snapshot lang, walang kasaysayan.

### 3️⃣ Kunin ang order book

List ng level na may presyo, volume, at uri — **snapshot sa isang sandali**.

### 4️⃣ Pagpapakita ng level

Nasa user ang bilang ng level, interpretasyon ng BUY/SELL, at format.

### 5️⃣ Pagsara ng subscription

Dapat explicit ang `market_book_release` para palayain ang resource.

---

## Tungkulin ng low-level methods

**`market_book_add`**: magbukas at mag-register  
**`market_book_get`**: snapshot, hindi stream  
**`market_book_release`**: magsara at mag-release  

**User**: polling frequency, formatting, tagal ng monitoring

---

## Buod

> **mag-subscribe → regular na kunin ang kalagayan → iproseso → wastong mag-unsubscribe**

Kontrolado ng low-level methods ang access sa DOM; ang monitoring logic ay nasa user.