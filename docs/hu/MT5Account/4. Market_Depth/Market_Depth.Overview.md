# MT5Account – Market Depth – Áttekintés

> Depth of Market (DOM) adatok feliratkozása, lekérése és kezelése: order book figyelés, likviditás elemzése, bid/ask szintek.

## 📁 Mi található itt

### DOM műveletek

* **[market_book_add](./market_book_add.md)** – feliratkozás DOM frissítésekre szimbólumhoz.
* **[market_book_get](./market_book_get.md)** – aktuális DOM adat lekérése.
* **[market_book_release](./market_book_release.md)** – leiratkozás DOM frissítésekről.

---

## 📚 Lépésről lépésre oktatóanyagok

**Megjegyzés:** Minden DOM művelet async. Részletes példák az egyedi metódus oldalakon.

* **[market_book_add](../HOW_IT_WORK/4.%20Market_Depth(DOM)_HOW/market_book_add_HOW.md)** – feliratkozási példák
* **[market_book_get](../HOW_IT_WORK/4.%20Market_Depth(DOM)_HOW/market_book_get_HOW.md)** – DOM elemzési minták
* **[market_book_release](../HOW_IT_WORK/4.%20Market_Depth(DOM)_HOW/market_book_release_HOW.md)** – erőforrás-takarítási példák

---

## 🧭 Egyszerűen

* **market_book_add** → **feliratkozás** Level 2 piaci adatra (order book).
* **market_book_get** → **aktuális DOM pillanatkép** bid/ask szintekkel.
* **market_book_release** → **leiratkozás** és erőforrások felszabadítása.

> Ökölszabály: **egyszer feliratkozol** `market_book_add`-dal, **ismételten pollolsz** `market_book_get`-tel, **kitakarítasz** `market_book_release`-szel.

---

## Gyors választás

| Ha kell...                                   | Használd                   | Visszatér                    | Kulcs bemenetek                          |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Feliratkozás DOM frissítésekre                         | `market_book_add`     | MarketBookAddData          | symbol                              |
| Aktuális order book pillanatkép                  | `market_book_get`     | MarketBookGetData          | symbol                              |
| Leiratkozás DOM-ról                             | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Bid/ask likviditás elemzése                        | `market_book_get`     | MarketBookGetData          | symbol                              |
| Order flow figyelése                               | `market_book_get`     | MarketBookGetData          | symbol (loopban)                    |
| Támasz/ellenállás szintek                   | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Kapcsolódó és buktatók

* **Bróker támogatás:** Nem minden bróker ad DOM adatot — egyeztess a brókereddel.
* **Feliratkozás kötelező:** `market_book_add` a `market_book_get` előtt.
* **Szimbólum Market Watchban:** Feliratkozás előtt legyen a Market Watchban.
* **Mindig release:** `market_book_release` a végén az erőforrásokért.
* **Üres adat:** Üres lista, ha nincs DOM vagy nincs feliratkozás.
* **Async metódusok:** Minden DOM művelet async — használd az `await`-et.
* **Automatikus újracsatlakozás:** Beépített `execute_with_reconnect`.
* **Szimbólumonként:** Minden szimbólumot külön kell fel-/leiratkoztatni.
* **Type enum:** `MrpcMqlBookInfo`-ban a 0 és 2 = SELL, 1 és 3 = BUY.
* **Volume mezők:** Használd a `volume_real` (double) mezőt a `volume` (int64) helyett.
* **Valós idejű adat:** A DOM valós időben frissül — monitoringhoz ismételd a `market_book_get`-et.

---

## 🟢 Minimális snippetek

```python
import asyncio
from MetaRpcMT5 import MT5Account

# DOM feliratkozás
async def subscribe_dom():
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
        # Feliratkozás EURUSD DOM-ra
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Subscribed to EURUSD DOM")
        else:
            print(f"[FAILED] Could not subscribe")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# DOM adat lekérése
async def get_dom():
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
        # Először feliratkozás
        await account.market_book_add("EURUSD")

        # DOM pillanatkép
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD has {len(dom_data.mql_book_infos)} levels")

        for entry in dom_data.mql_book_infos[:5]:  # Első 5
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Leiratkozás DOM-ról
async def unsubscribe_dom():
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
        # Feliratkozás
        await account.market_book_add("EURUSD")

        # Elemzés...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} levels")

        # Leiratkozás kész után
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM released")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Teljes DOM munkafolyamat
async def dom_workflow():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # 1. Feliratkozás DOM-ra
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Could not subscribe to {symbol}")
            return

        print(f"[1] Subscribed to {symbol} DOM")

        # 2. DOM monitorozás 10 másodpercig
        print(f"[2] Monitoring DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Likviditás számítása
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Levels: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Leiratkozás
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM released successfully")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Bid/ask spread elemzése
async def analyze_spread():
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

        # Feliratkozás and get DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Buy és sell szétválasztása
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f}")
            print(f"  Best Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # Takarítás
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Több szimbólum monitorozása
async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Feliratkozás to all symbols
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # Minden szimbólum monitorozása
        print("\n[MONITORING] DOM for all symbols:")

        for _ in range(5):  # 5 iteráció
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Levels: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(1)

        # Takarítás
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

---

## 📚 Lásd még

* **Symbol Information:** [Symbol_Information.Overview](../2.%20Symbol_Information/Symbol_Information.Overview.md) – árak és szimbólum paraméterek
* **Trading Operations:** [Trading_Operations.Overview](../5.%20Trading_Operations/Trading_Operations.Overview.md) – trade-ek
* **Streaming Methods:** [Streaming_Methods.Overview](../6.%20Streaming_Methods/Streaming_Methods.Overview.md) – valós idejű streamek
