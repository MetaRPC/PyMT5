# MT5Account - Marktdiepte - Overzicht

> Abonneer je op marktdieptegegevens (Depth of Market, DOM), haal ze op en beheer ze: monitor het orderboek, analyseer de liquiditeit en volg bid/ask-niveaus.

## 📁 Wat staat hier

### DOM-operaties

* **[market_book_add](./market_book_add.md)** - abonneren op DOM-updates voor een symbool.
* **[market_book_get](./market_book_get.md)** - huidige DOM-gegevens ophalen.
* **[market_book_release](./market_book_release.md)** - het abonnement op DOM-updates opzeggen.

---

## 📚 Stapsgewijze tutorials

**Opmerking:** alle DOM-operaties zijn async-methoden. Bekijk de pagina's van de afzonderlijke methoden voor gedetailleerde voorbeelden.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - Abonnementsvoorbeelden
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - DOM-analysepatronen
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Voorbeelden van resource-opschoning

---

## 🧭 In gewone taal

* **market_book_add** -> **abonneren** op Level 2-marktgegevens (orderboek).
* **market_book_get** -> huidige DOM-momentopname met bid/ask-niveaus **ophalen**.
* **market_book_release** -> **abonnement opzeggen** en resources vrijgeven wanneer je klaar bent.

> Vuistregel: **abonneer één keer** met `market_book_add`, **poll herhaaldelijk** met `market_book_get`, **ruim op** met `market_book_release`.

---

## Snel kiezen

| Als je nodig hebt...                             | Gebruik               | Geeft terug                | Belangrijkste invoer                |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Abonneren op DOM-updates                         | `market_book_add`     | MarketBookAddData          | symbol                              |
| Huidige momentopname van het orderboek ophalen   | `market_book_get`     | MarketBookGetData          | symbol                              |
| Abonnement op DOM opzeggen                        | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Bid/ask-liquiditeit analyseren                   | `market_book_get`     | MarketBookGetData          | symbol                              |
| Orderflow monitoren                              | `market_book_get`     | MarketBookGetData          | symbol (in een loop)                |
| Steun-/weerstandsniveaus vinden                  | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Kruisverwijzingen & valkuilen

* **Broker-ondersteuning:** niet alle brokers leveren DOM-gegevens - raadpleeg je broker.
* **Abonnement vereist:** je moet `market_book_add` aanroepen vóór `market_book_get`.
* **Symbool moet geselecteerd zijn:** zorg dat het symbool in Market Watch staat voordat je je abonneert.
* **Altijd vrijgeven:** roep `market_book_release` aan wanneer je klaar bent om resources vrij te geven.
* **Lege gegevens:** geeft een lege lijst terug als er geen DOM-gegevens beschikbaar zijn of als er geen abonnement is.
* **Async-methoden:** alle DOM-operaties zijn async - gebruik `await`.
* **Automatische herverbinding:** alle methoden hebben ingebouwde herverbinding via `execute_with_reconnect`.
* **Per symbool:** abonneer/zeg per symbool afzonderlijk op.
* **Type-enum:** in `MrpcMqlBookInfo` zijn de typen 0 en 2 = SELL-orders, de typen 1 en 3 = BUY-orders.
* **Volumevelden:** gebruik `volume_real` (double) in plaats van `volume` (int64).
* **Realtime gegevens:** DOM wordt in realtime bijgewerkt, roep `market_book_get` herhaaldelijk aan om te monitoren.

---

## 🟢 Minimale fragmenten

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Abonneren op DOM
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
        # Abonneren op EURUSD-DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Geabonneerd op EURUSD-DOM")
        else:
            print(f"[FAILED] Kon niet abonneren")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# DOM-gegevens ophalen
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
        # Eerst abonneren
        await account.market_book_add("EURUSD")

        # Een DOM-momentopname ophalen
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD heeft {len(dom_data.mql_book_infos)} niveaus")

        for entry in dom_data.mql_book_infos[:5]:  # De eerste 5 tonen
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Abonnement op DOM opzeggen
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
        # Abonneren
        await account.market_book_add("EURUSD")

        # Analyse uitvoeren...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} niveaus")

        # Abonnement opzeggen wanneer klaar
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM vrijgegeven")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Volledige DOM-workflow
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
        # 1. Abonneren op DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Kon niet abonneren op {symbol}")
            return

        print(f"[1] Geabonneerd op {symbol}-DOM")

        # 2. De DOM 10 seconden lang monitoren
        print(f"[2] DOM monitoren...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # De liquiditeit berekenen
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Niveaus: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Abonnement opzeggen
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM succesvol vrijgegeven")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# De bid/ask-spread analyseren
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

        # Abonneren en het DOM ophalen
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Buy- en sell-orders scheiden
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

        # Opschonen
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Meerdere symbolen monitoren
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
        # Abonneren op alle symbolen
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # Alle symbolen monitoren
        print("\n[MONITORING] DOM voor alle symbolen:")

        for _ in range(5):  # 5 iteraties lang monitoren
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Niveaus: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Abonnementen op alle symbolen opzeggen
        print("\n[RELEASING] Alle abonnementen...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Context manager voor automatische opschoning
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager voor automatische opschoning van het DOM-abonnement"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Kon niet abonneren op {symbol}-DOM")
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
        # DOM wordt bij het afsluiten automatisch vrijgegeven
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} niveaus")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Belangrijke liquiditeitsniveaus vinden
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

        # De 5 niveaus met het hoogste volume vinden
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KEY LEVELS] {symbol} - Top 5 volumeniveaus:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # Opschonen
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Zie ook

* **Symbolen:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - voeg het symbool toe aan Market Watch voordat je je abonneert
* **Koersen:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - huidige tick-koersen ophalen
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - realtime tick-stream
