# MT5Account - Marknadsdjup - Översikt

> Prenumerera på, hämta och hantera Depth of Market-data (DOM): övervaka orderboken, analysera likviditet, följ bid/ask-nivåer.

## 📁 Vad finns här

### DOM-operationer

* **[market_book_add](./market_book_add.md)** - prenumerera på DOM-uppdateringar för en symbol.
* **[market_book_get](./market_book_get.md)** - hämta aktuella DOM-data.
* **[market_book_release](./market_book_release.md)** - avsluta prenumeration på DOM-uppdateringar.

---

## 📚 Steg-för-steg-handledningar

**Obs:** Alla DOM-operationer är async-metoder. Se de enskilda metodsidorna för detaljerade exempel.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - Exempel på prenumeration
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - Mönster för DOM-analys
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Exempel på resursrensning

---

## 🧭 På ren svenska

* **market_book_add** -> **prenumerera** på Level 2-marknadsdata (orderbok).
* **market_book_get** -> **hämta** aktuell DOM-ögonblicksbild med bid/ask-nivåer.
* **market_book_release** -> **avsluta prenumerationen** och frigör resurser när du är klar.

> Tumregel: **prenumerera en gång** med `market_book_add`, **polla upprepade gånger** med `market_book_get`, **rensa** med `market_book_release`.

---

## Snabbval

| Om du behöver...                                 | Använd                | Returnerar                 | Nyckelindata                        |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Prenumerera på DOM-uppdateringar                 | `market_book_add`     | MarketBookAddData          | symbol                              |
| Hämta aktuell ögonblicksbild av orderboken       | `market_book_get`     | MarketBookGetData          | symbol                              |
| Avsluta prenumeration på DOM                     | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Analysera bid/ask-likviditet                     | `market_book_get`     | MarketBookGetData          | symbol                              |
| Övervaka orderflöde                              | `market_book_get`     | MarketBookGetData          | symbol (i loop)                     |
| Hitta stöd-/motståndsnivåer                      | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Korsreferenser och fallgropar

* **Broker-stöd:** Alla brokers tillhandahåller inte DOM-data - kontrollera med din broker.
* **Prenumeration krävs:** Du måste anropa `market_book_add` före `market_book_get`.
* **Symbolen måste vara vald:** Säkerställ att symbolen finns i Market Watch innan du prenumererar.
* **Frigör alltid:** Anropa `market_book_release` när du är klar för att frigöra resurser.
* **Tomma data:** Returnerar en tom lista om inga DOM-data finns tillgängliga eller om ingen prenumeration finns.
* **Async-metoder:** Alla DOM-operationer är async - använd `await`.
* **Automatisk återanslutning:** Alla metoder har inbyggd återanslutning via `execute_with_reconnect`.
* **Per symbol:** Prenumerera/avsluta prenumeration för varje symbol separat.
* **Typ-enum:** I `MrpcMqlBookInfo` är typerna 0 och 2 = SELL-order, typerna 1 och 3 = BUY-order.
* **Volymfält:** Använd `volume_real` (double) i stället för `volume` (int64).
* **Realtidsdata:** DOM uppdateras i realtid, anropa `market_book_get` upprepade gånger för övervakning.

---

## 🟢 Minimala kodsnuttar

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Prenumerera på DOM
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
        # Prenumerera på EURUSD DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[LYCKADES] Prenumererar på EURUSD DOM")
        else:
            print(f"[MISSLYCKADES] Kunde inte prenumerera")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# Hämta DOM-data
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
        # Prenumerera först
        await account.market_book_add("EURUSD")

        # Hämta DOM-ögonblicksbild
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD har {len(dom_data.mql_book_infos)} nivåer")

        for entry in dom_data.mql_book_infos[:5]:  # Visa de första 5
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Avsluta prenumeration på DOM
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
        # Prenumerera
        await account.market_book_add("EURUSD")

        # Utför analys...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYS] {len(dom_data.mql_book_infos)} nivåer")

        # Avsluta prenumeration när klart
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[LYCKADES] DOM frigjord")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Komplett DOM-arbetsflöde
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
        # 1. Prenumerera på DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Kunde inte prenumerera på {symbol}")
            return

        print(f"[1] Prenumererar på {symbol} DOM")

        # 2. Övervaka DOM i 10 sekunder
        print(f"[2] Övervakar DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Beräkna likviditet
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Nivåer: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Avsluta prenumeration
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM frigjordes korrekt")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Analysera bid/ask-spread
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

        # Prenumerera och hämta DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Separera BUY- och SELL-order
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Bästa Bid: {best_bid.price:.5f}")
            print(f"  Bästa Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # Rensning
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Övervaka flera symboler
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
        # Prenumerera på alla symboler
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[PRENUMERERAD] {symbol}")

        # Övervaka alla symboler
        print("\n[ÖVERVAKNING] DOM för alla symboler:")

        for _ in range(5):  # Övervaka i 5 iterationer
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Nivåer: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Avsluta prenumeration på alla symboler
        print("\n[FRIGÖR] Alla prenumerationer...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Context manager för automatisk rensning
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager för automatisk rensning av DOM-prenumeration"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Kunde inte prenumerera på {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)

async def main():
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
        # DOM frigörs automatiskt vid utgång
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} nivåer")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Hitta viktiga likviditetsnivåer
async def find_key_levels():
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

        # Hitta de 5 nivåerna med högst volym
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[NYCKELNIVÅER] {symbol} - Topp 5-nivåer efter volym:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # Rensning
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Se även

* **Symboler:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - lägg till symbol i Market Watch innan du prenumererar
* **Priser:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - hämta aktuella tick-priser
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - tick-ström i realtid
