# Stream van realtime symbool-ticks

> **Verzoek:** abonneren op realtime tick-gegevens voor de opgegeven symbolen.

**API-informatie:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.SubscriptionService`
* **Proto-definitie:** `OnSymbolTick` (gedefinieerd in `mt5-term-api-subscriptions.proto`)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Methode:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Low-level client (gegenereerd):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Alleen het essentiële

* **Wat het is.** Realtime stream van prijs-ticks voor de opgegeven symbolen.
* **Waarom je het nodig hebt.** Live prijzen monitoren, tick-gebaseerde strategieën implementeren, marktbewegingen volgen.
* **Hoge frequentie.** Kan tijdens actief handelen veel updates per seconde genereren.

---

## 🎯 Doel

Gebruik het om:

* Realtime prijswijzigingen voor symbolen te monitoren
* Tick-gebaseerde handelsstrategieën te implementeren
* Bid/ask-spreads in realtime te volgen
* Live prijsdashboards te bouwen
* Prijsbewegingen onmiddellijk te detecteren
* Tick-gegevens te verzamelen voor analyse


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Abonneert op realtime tick-gegevens voor de opgegeven symbolen.

        Yields:
            OnSymbolTickData: async stream van antwoorden met tick-gegevens.
        """
```

**Verzoekbericht:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 Invoer

| Parameter            | Type                           | Beschrijving                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Symboolnamen om op te abonneren (bijv. ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event om de streaming te annuleren (optioneel) |

---

## ⬆️ Uitvoer - Async generator

Geeft een async generator terug die `OnSymbolTickData`-objecten yield't.

**OnSymbolTickData-velden:**

| Veld                          | Type                      | Beschrijving                         |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Tick-gegevens (zie hieronder)        |
| `terminal_instance_guid_id`   | `str`                     | Identifier van de terminalinstantie  |

**MrpcSubscriptionMqlTick-velden:**

| Veld          | Type                          | Beschrijving                             |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Symboolnaam                              |
| `time`        | `google.protobuf.Timestamp`   | Tijd van de laatste prijsupdate          |
| `time_msc`    | `int64`                       | Tijd van de laatste prijsupdate (milliseconden) |
| `bid`         | `float64`| Huidige Bid-prijs                        |
| `ask`         | `float64`| Huidige Ask-prijs                        |
| `last`        | `float64`| Prijs van de laatste deal (Last)         |
| `volume`      | `uint64` | Volume voor de huidige Last-prijs        |
| `volume_real` | `float64`| Volume voor de huidige Last-prijs (reëel) |
| `flags`       | `uint32` | Tick-flags (buy/sell-indicatie)          |


---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**[OnSymbolTick - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle streaming-methoden van `MT5Account` hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_stream_with_reconnect`.
* **Async generator:** de methode geeft een async generator terug - gebruik `async for` om gegevens te consumeren.
* **Meerdere symbolen:** je kunt je in één stream op meerdere symbolen abonneren.
* **Annulering:** geef een `asyncio.Event` door en roep `event.set()` aan om de stream netjes te stoppen.
* **Hoge frequentie:** tick-streams kunnen een zeer hoge frequentie hebben - zorg dat je verwerking efficiënt is.
* **Resourcebeheer:** annuleer streams altijd wanneer je klaar bent om resources vrij te geven.
* **Foutafhandeling:** fouten worden als exceptions opgeworpen - verpak ze in try/except voor foutafhandeling.
* **UUID-afhandeling:** de UUID van de terminalinstantie wordt automatisch door de server gegenereerd als die niet wordt opgegeven. 
  Voor expliciete controle (bijv. in streaming-scenario's) geef je `id_=uuid4()` door aan de constructor.

---

## 🔗 Gebruiksvoorbeelden

### 1) Live ticks voor EURUSD monitoren

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # Abonneren op EURUSD-ticks
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Tick-stream stoppen...")

    finally:
        await account.channel.close()

# Uitvoeren
asyncio.run(monitor_ticks())
```

### 2) Meerdere symbolen monitoren met annulering

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

    # Een cancellation event aanmaken
    cancel_event = asyncio.Event()

    # Na 30 seconden stoppen
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nStream stoppen...")

    try:
        # De auto-cancel-task starten
        cancel_task = asyncio.create_task(auto_cancel())

        # Abonneren op meerdere symbolen
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # voor paren met 4 cijfers

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Bid-ask-spread-statistieken bijhouden

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Statistiekenopslag
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Na 60 seconden stoppen
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # De statistieken afdrukken
        print("\n=== Spread-statistieken ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Ticks ontvangen: {len(spread_list)}")
            print(f"  Gemiddelde spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min. spread: {min_spread * 10000:.1f} pips")
            print(f"  Max. spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Prijswaarschuwingssysteem

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Prijswaarschuwingen instellen
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # De bovengrens controleren
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"ligt BOVEN {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # De ondergrens controleren
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"ligt ONDER {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Stoppen als alle waarschuwingen zijn geactiveerd
            if len(triggered) == len(alerts) * 2:
                print("\nAlle waarschuwingen geactiveerd. Stoppen...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Realtime tick-logger naar CSV

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    # Na 5 minuten stoppen
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Het CSV-bestand openen
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Naar de CSV schrijven
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"{tick_count} ticks gelogd...")
                    csvfile.flush()  # Naar schijf wegschrijven

        await stop_task
        print(f"\nTotaal aantal gelogde ticks: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Gelijktijdige tick-monitoring met tasks

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """EURUSD-ticks verwerken"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Uitvoer afremmen

async def process_gbpusd_ticks(account):
    """GBPUSD-ticks verwerken"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Uitvoer afremmen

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
        # Meerdere streams gelijktijdig uitvoeren
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nStreams stoppen...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Zie ook

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Momentopname van de huidige tick ophalen (eenmalig)
* [OnTrade](./on_trade.md) - Handelsevents streamen
* [OnPositionProfit](./on_position_profit.md) - Positiewinst-updates streamen
