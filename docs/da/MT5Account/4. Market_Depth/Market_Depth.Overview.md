# MT5Account - Market Depth - Oversigt

> Abonnér på, hent og administrer Depth of Market (DOM)-data: overvåg ordrebogen, analysér likviditet, følg bid/ask-niveauer.

## 📁 Hvad findes her

### DOM-operationer

* **[market_book_add](./market_book_add.md)** - abonnér på DOM-opdateringer for et symbol.
* **[market_book_get](./market_book_get.md)** - hent aktuelle DOM-data.
* **[market_book_release](./market_book_release.md)** - afmeld abonnementet på DOM-opdateringer.

---

## 📚 Trin-for-trin-tutorials

**Bemærk:** Alle DOM-operationer er async-metoder. Se de enkelte metodesider for detaljerede eksempler.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - Abonnementseksempler
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - DOM-analysemønstre
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Eksempler på frigivelse af ressourcer

---

## 🧭 På almindeligt dansk

* **market_book_add** -> **abonnér** på Level 2-markedsdata (ordrebogen).
* **market_book_get** -> **hent** et aktuelt DOM-øjebliksbillede med bid/ask-niveauer.
* **market_book_release** -> **afmeld** og frigiv ressourcer, når du er færdig.

> Tommelfingerregel: **abonnér én gang** med `market_book_add`, **poll gentagne gange** med `market_book_get`, **ryd op** med `market_book_release`.

---

## Vælg hurtigt

| Hvis du har brug for...                          | Brug                  | Returnerer                 | Vigtige input                       |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Abonnér på DOM-opdateringer                       | `market_book_add`     | MarketBookAddData          | symbol                              |
| Hent aktuelt øjebliksbillede af ordrebogen       | `market_book_get`     | MarketBookGetData          | symbol                              |
| Afmeld abonnement på DOM                          | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Analysér bid/ask-likviditet                       | `market_book_get`     | MarketBookGetData          | symbol                              |
| Overvåg ordreflow                                 | `market_book_get`     | MarketBookGetData          | symbol (i løkke)                    |
| Find støtte-/modstandsniveauer                    | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Krydsreferencer & faldgruber

* **Broker-understøttelse:** Ikke alle brokere leverer DOM-data - tjek med din broker.
* **Abonnement påkrævet:** Du skal kalde `market_book_add` før `market_book_get`.
* **Symbolet skal være valgt:** Sørg for, at symbolet er i Market Watch, før du abonnerer.
* **Frigiv altid:** Kald `market_book_release`, når du er færdig, for at frigive ressourcer.
* **Tomme data:** Returnerer en tom liste, hvis der ikke er DOM-data tilgængelige, eller der ikke er abonneret.
* **Async-metoder:** Alle DOM-operationer er async - brug `await`.
* **Automatisk genopkobling:** Alle metoder har indbygget genopkobling via `execute_with_reconnect`.
* **Per symbol:** Abonnér/afmeld hvert symbol separat.
* **Type-enum:** I `MrpcMqlBookInfo` er typerne 0 og 2 = SELL-ordrer, typerne 1 og 3 = BUY-ordrer.
* **Volumenfelter:** Brug `volume_real` (double) i stedet for `volume` (int64).
* **Realtidsdata:** DOM opdateres i realtid; kald `market_book_get` gentagne gange for overvågning.

---

## 🟢 Minimale snippets

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Abonnér på DOM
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
        # Abonnér på EURUSD DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCES] Abonnerede på EURUSD DOM")
        else:
            print(f"[MISLYKKEDES] Kunne ikke abonnere")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# Hent DOM-data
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
        # Abonnér først
        await account.market_book_add("EURUSD")

        # Hent DOM-øjebliksbillede
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD har {len(dom_data.mql_book_infos)} niveauer")

        for entry in dom_data.mql_book_infos[:5]:  # Vis de første 5
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Afmeld abonnement på DOM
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
        # Abonnér
        await account.market_book_add("EURUSD")

        # Udfør analyse...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSE] {len(dom_data.mql_book_infos)} niveauer")

        # Afmeld, når du er færdig
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCES] DOM frigivet")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Komplet DOM-workflow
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
        # 1. Abonnér på DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[FEJL] Kunne ikke abonnere på {symbol}")
            return

        print(f"[1] Abonnerede på {symbol} DOM")

        # 2. Overvåg DOM i 10 sekunder
        print(f"[2] Overvåger DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Beregn likviditet
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Niveauer: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Afmeld
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM frigivet korrekt")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Analysér bid/ask-spread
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

        # Abonnér og hent DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Adskil buy- og sell-ordrer
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Bedste Bid: {best_bid.price:.5f}")
            print(f"  Bedste Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # Oprydning
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Overvåg flere symboler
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
        # Abonnér på alle symboler
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[ABONNERET] {symbol}")

        # Overvåg alle symboler
        print("\n[OVERVÅGER] DOM for alle symboler:")

        for _ in range(5):  # Overvåg i 5 iterationer
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Niveauer: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Afmeld alle symboler
        print("\n[FRIGIVER] Alle abonnementer...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Context manager til automatisk oprydning
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager til automatisk oprydning af DOM-abonnement"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Kunne ikke abonnere på {symbol} DOM")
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
        # DOM frigives automatisk ved exit
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} niveauer")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Find vigtige likviditetsniveauer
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

        # Find de 5 niveauer med størst volumen
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[VIGTIGE NIVEAUER] {symbol} - Top 5 volumenniveauer:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # Oprydning
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Se også

* **Symboler:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - tilføj symbol til Market Watch, før du abonnerer
* **Priser:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - hent aktuelle tick-priser
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - realtids-tick-stream
