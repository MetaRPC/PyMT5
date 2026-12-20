## market_book_get — Paano ito gumagana

---

## 📌 Pangkalahatang-ideya

Ipinapakita ng halimbawang ito kung paano gamitin ang low-level async method na `market_book_get()` para makuha ang **kasalukuyang DOM snapshot** at gumawa ng **custom liquidity calculation** ayon sa panig na BUY at SELL.

Ginagamit ang DOM bilang snapshot ng merkado; lahat ng analytics ay sa client.

---

## Method Signature

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Mahahalagang punto:

* async, tinatawag gamit ang `await`
* **snapshot** ang ibinabalik, hindi stream ng update
* hindi nag-a-aggregate o nagsusuri
* inaasahang naka-open na ang DOM subscription

---

## 🧩 Halimbawa ng code — kabuuang liquidity

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        await account.market_book_add(symbol)

        dom_data = await account.market_book_get(symbol)

        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Kabuuang antas DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Volume BUY: {buy_volume:.2f} lots")
        print(f"  Volume SELL: {sell_volume:.2f} lots")
        print(f"  Kabuuang volume: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Malakas ang liquidity sa panig BUY")
            elif sell_percent > 60:
                print("  [SIGNAL] Malakas ang liquidity sa panig SELL")
            else:
                print("  [SIGNAL] Balanseng liquidity")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

---

## 🟢 Detalyadong paliwanag

### 1️⃣ Buksan ang DOM

Kung walang `market_book_add`, maaaring walang laman ang data.

### 2️⃣ DOM snapshot

List ng `mql_book_infos` — **snapshot**, hindi stream.

### 3️⃣ Hiwalayin ayon sa panig

`type in [0, 2]` — SELL; `type in [1, 3]` — BUY.

### 4️⃣ I-aggregate ang volume

Sa user ang pag-sum; hindi ginagawa ng API.

### 5️⃣ User analytics

Mga threshold at signal — tukoy ng user, wala sa API.

---

## Tungkulin ng low-level method

**`market_book_get()`**: kasalukuyang order book, walang history, walang liquidity math, walang signal.

**User**: aggregate, percent, interpretasyon ng supply/demand.

---

## Buod

> **kunin ang order book snapshot → i-aggregate ang level → suriin ang liquidity → gumawa ng konklusyon**

Raw DOM data mula sa `market_book_get()`; lahat ng analytics at signal ay sa user.