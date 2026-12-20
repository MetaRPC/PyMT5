# MT5Account - Markedsdybde - Oversikt

> Abonner på, hent og administrer Depth of Market (DOM)-data: overvåk ordreboken, analyser likviditet, følg bid/ask-nivåer.

## 📁 Hva som ligger her

### DOM-operasjoner

* **[market_book_add](./market_book_add.md)** - abonner på DOM-oppdateringer for et symbol.
* **[market_book_get](./market_book_get.md)** - hent gjeldende DOM-data.
* **[market_book_release](./market_book_release.md)** - avslutt abonnementet på DOM-oppdateringer.

---

## 📚 Steg-for-steg-veiledninger

**Merknad:** Alle DOM-operasjoner er asynkrone metoder. Se de enkelte metodesidene for detaljerte eksempler.

* **[market_book_add](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_add_HOW.md)** - Eksempler på abonnement
* **[market_book_get](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_get_HOW.md)** - Mønstre for DOM-analyse
* **[market_book_release](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_release_HOW.md)** - Eksempler på ressursopprydding

---

## 🧭 Enkelt forklart

* **market_book_add** -> **abonner** på Level 2-markedsdata (ordrebok).
* **market_book_get** -> **hent** gjeldende DOM-øyeblikksbilde med bid/ask-nivåer.
* **market_book_release** -> **avslutt abonnementet** og frigjør ressurser når du er ferdig.

> Tommelfingerregel: **abonner én gang** med `market_book_add`, **hent gjentatte ganger** med `market_book_get`, **rydd opp** med `market_book_release`.

---

## Raskt valg

| Hvis du trenger...                               | Bruk                  | Returnerer                 | Viktige inndata                     |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Abonnere på DOM-oppdateringer                    | `market_book_add`     | MarketBookAddData          | symbol                              |
| Hente gjeldende øyeblikksbilde av ordreboken     | `market_book_get`     | MarketBookGetData          | symbol                              |
| Avslutte DOM-abonnement                          | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Analysere bid/ask-likviditet                     | `market_book_get`     | MarketBookGetData          | symbol                              |
| Overvåke ordreflyt                               | `market_book_get`     | MarketBookGetData          | symbol (i løkke)                    |
| Finne støtte-/motstandsnivåer                    | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Kryssreferanser og fallgruver

* **Broker-støtte:** Ikke alle brokere leverer DOM-data - sjekk med din broker.
* **Abonnement kreves:** Du må kalle `market_book_add` før `market_book_get`.
* **Symbolet må være valgt:** Sørg for at symbolet er i Market Watch før du abonnerer.
* **Frigi alltid:** Kall `market_book_release` når du er ferdig for å frigjøre ressurser.
* **Tomme data:** Returnerer tom liste hvis ingen DOM-data er tilgjengelige eller du ikke er abonnert.
* **Asynkrone metoder:** Alle DOM-operasjoner er asynkrone - bruk `await`.
* **Automatisk ny tilkobling:** Alle metoder har innebygd ny tilkobling via `execute_with_reconnect`.
* **Per symbol:** Abonner/avslutt abonnement for hvert symbol separat.
* **Type-enum:** I `MrpcMqlBookInfo` er type 0 og 2 = SELL-ordre, type 1 og 3 = BUY-ordre.
* **Volumfelt:** Bruk `volume_real` (double) i stedet for `volume` (int64).
* **Sanntidsdata:** DOM oppdateres i sanntid; kall `market_book_get` gjentatte ganger for overvåking.

---

## 🟢 Minimale utdrag

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Abonner på DOM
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
        # Abonner på EURUSD DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Abonnerte på EURUSD DOM")
        else:
            print(f"[FAILED] Kunne ikke abonnere")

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
        # Abonner først
        await account.market_book_add("EURUSD")

        # Hent DOM-øyeblikksbilde
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD har {len(dom_data.mql_book_infos)} nivåer")

        for entry in dom_data.mql_book_infos[:5]:  # Vis de første 5
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Avslutt DOM-abonnement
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
        # Abonner
        await account.market_book_add("EURUSD")

        # Gjør analyse...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} nivåer")

        # Avslutt abonnementet når du er ferdig
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM frigitt")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Komplett DOM-arbeidsflyt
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
        # 1. Abonner på DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Kunne ikke abonnere på {symbol}")
            return

        print(f"[1] Abonnerte på {symbol} DOM")

        # 2. Overvåk DOM i 10 sekunder
        print(f"[2] Overvåker DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Beregn likviditet
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Nivåer: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Avslutt abonnement
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM frigitt")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Analyser bid/ask-spread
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

        # Abonner og hent DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Skill buy- og sell-ordre
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Beste Bid: {best_bid.price:.5f}")
            print(f"  Beste Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pip")

        # Opprydding
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Overvåk flere symboler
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
        # Abonner på alle symboler
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # Overvåk alle symboler
        print("\n[MONITORING] DOM for alle symboler:")

        for _ in range(5):  # Overvåk i 5 iterasjoner
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Nivåer: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Avslutt abonnement for alle symboler
        print("\n[RELEASING] Alle abonnementer...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Kontekstbehandler for automatisk opprydding
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Kontekstbehandler for automatisk opprydding av DOM-abonnement"""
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
        # DOM frigis automatisk ved utgang
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} nivåer")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Finn viktige likviditetsnivåer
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

        # Finn de 5 nivåene med høyest volum
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KEY LEVELS] {symbol} - Topp 5 volumnivåer:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lot")

        # Opprydding
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Se også

* **Symboler:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - legg symbolet til i Market Watch før du abonnerer
* **Priser:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - hent gjeldende tick-priser
* **Strømming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - tick-strøm i sanntid
