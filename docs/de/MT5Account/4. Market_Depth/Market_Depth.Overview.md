# MT5Account - Market Depth - Übersicht

> Abonnieren, abrufen und verwalten Sie Daten der Markttiefe (Depth of Market, DOM): Order-Buch überwachen, Liquidität analysieren, Bid/Ask-Niveaus verfolgen.

## 📁 Was sich hier befindet

### DOM-Operationen

* **[market_book_add](./market_book_add.md)** - DOM-Updates für ein Symbol abonnieren.
* **[market_book_get](./market_book_get.md)** - aktuelle DOM-Daten abrufen.
* **[market_book_release](./market_book_release.md)** - DOM-Updates abbestellen.

---

## 📚 Schritt-für-Schritt-Anleitungen

**Hinweis:** Alle DOM-Operationen sind asynchrone Methoden. Detaillierte Beispiele finden Sie auf den Seiten der einzelnen Methoden.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - Abonnement-Beispiele
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - Muster zur DOM-Analyse
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Beispiele zur Ressourcenfreigabe

---

## 🧭 In einfachen Worten

* **market_book_add** -> **abonnieren** von Level-2-Marktdaten (Order-Buch).
* **market_book_get** -> **abrufen** der aktuellen DOM-Momentaufnahme mit Bid/Ask-Niveaus.
* **market_book_release** -> **abbestellen** und Ressourcen freigeben, wenn fertig.

> Faustregel: **einmal abonnieren** mit `market_book_add`, **wiederholt abfragen** mit `market_book_get`, **aufräumen** mit `market_book_release`.

---

## Schnellauswahl

| Wenn Sie ... benötigen                           | Verwenden Sie         | Gibt zurück                | Wichtige Eingaben                   |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| DOM-Updates abonnieren                           | `market_book_add`     | MarketBookAddData          | symbol                              |
| Aktuelle Momentaufnahme des Order-Buchs abrufen  | `market_book_get`     | MarketBookGetData          | symbol                              |
| DOM abbestellen                                  | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Bid/Ask-Liquidität analysieren                   | `market_book_get`     | MarketBookGetData          | symbol                              |
| Order-Fluss überwachen                           | `market_book_get`     | MarketBookGetData          | symbol (in Schleife)                |
| Unterstützungs-/Widerstandsniveaus finden        | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Querverweise & Fallstricke

* **Broker-Unterstützung:** Nicht alle Broker stellen DOM-Daten bereit - klären Sie dies mit Ihrem Broker.
* **Abonnement erforderlich:** `market_book_add` muss vor `market_book_get` aufgerufen werden.
* **Symbol muss ausgewählt sein:** Stellen Sie sicher, dass das Symbol vor dem Abonnieren in Market Watch ist.
* **Immer freigeben:** Rufen Sie `market_book_release` auf, wenn Sie fertig sind, um Ressourcen freizugeben.
* **Leere Daten:** Gibt eine leere Liste zurück, wenn keine DOM-Daten verfügbar sind oder kein Abonnement besteht.
* **Asynchrone Methoden:** Alle DOM-Operationen sind asynchron - verwenden Sie `await`.
* **Automatische Wiederverbindung:** Alle Methoden verfügen über eingebaute Wiederverbindung über `execute_with_reconnect`.
* **Je Symbol:** Abonnieren/abbestellen Sie jedes Symbol separat.
* **Typ-Enum:** In `MrpcMqlBookInfo` sind die Typen 0 und 2 = SELL-Orders, die Typen 1 und 3 = BUY-Orders.
* **Volumenfelder:** Verwenden Sie `volume_real` (double) statt `volume` (int64).
* **Echtzeitdaten:** DOM wird in Echtzeit aktualisiert, rufen Sie `market_book_get` zum Überwachen wiederholt auf.

---

## 🟢 Minimale Fragmente

```python
import asyncio
from MetaRpcMT5 import MT5Account

# DOM abonnieren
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
        # DOM für EURUSD abonnieren
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] EURUSD DOM abonniert")
        else:
            print(f"[FAILED] Konnte nicht abonniert werden")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# DOM-Daten abrufen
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
        # Zuerst abonnieren
        await account.market_book_add("EURUSD")

        # DOM-Momentaufnahme abrufen
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD hat {len(dom_data.mql_book_infos)} Level")

        for entry in dom_data.mql_book_infos[:5]:  # Erste 5 anzeigen
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# DOM abbestellen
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
        # Abonnieren
        await account.market_book_add("EURUSD")

        # Analyse durchführen...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} Level")

        # Abbestellen, wenn fertig
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM freigegeben")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Vollständiger DOM-Workflow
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
        # 1. DOM abonnieren
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] {symbol} konnte nicht abonniert werden")
            return

        print(f"[1] {symbol} DOM abonniert")

        # 2. DOM 10 Sekunden lang überwachen
        print(f"[2] Überwache DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Liquidität berechnen
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Level: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Abbestellen
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM erfolgreich freigegeben")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Bid/Ask-Spread analysieren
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

        # Abonnieren und DOM abrufen
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Kauf- und Verkaufsorders trennen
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

        # Aufräumen
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Mehrere Symbole überwachen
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
        # Alle Symbole abonnieren
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # Alle Symbole überwachen
        print("\n[MONITORING] DOM für alle Symbole:")

        for _ in range(5):  # 5 Iterationen lang überwachen
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Level: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Alle Symbole abbestellen
        print("\n[RELEASING] Alle Abonnements...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Kontext-Manager für automatisches Aufräumen
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Kontext-Manager für automatisches Aufräumen des DOM-Abonnements"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")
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
        # DOM wird beim Verlassen automatisch freigegeben
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} Level")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Wichtige Liquiditätsniveaus finden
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

        # Top-5-Niveaus nach Volumen finden
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KEY LEVELS] {symbol} - Top-5-Volumenstufen:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # Aufräumen
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Siehe auch

* **Symbole:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - Symbol vor dem Abonnieren zu Market Watch hinzufügen
* **Kurse:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - aktuelle Tick-Kurse abrufen
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - Tick-Stream in Echtzeit
