# Strömma symbol-ticks i realtid

> **Begäran:** prenumerera på tick-data i realtid för angivna symboler.

**API-information:**

* **Python-API:** `MT5Account.on_symbol_tick(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.SubscriptionService`
* **Proto-definition:** `OnSymbolTick` (definierad i `mt5-term-api-subscriptions.proto`)

### RPC

* **Tjänst:** `mt5_term_api.SubscriptionService`
* **Metod:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Klient på låg nivå (genererad):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Bara det väsentliga

* **Vad det är.** Realtidsström av pris-ticks för angivna symboler.
* **Varför du behöver det.** Övervaka live-priser, implementera tick-baserade strategier, följ marknadsrörelser.
* **Hög frekvens.** Kan generera många uppdateringar per sekund under aktiv handel.

---

## 🎯 Syfte

Använd det för att:

* Övervaka prisförändringar i realtid för symboler
* Implementera tick-baserade handelsstrategier
* Följ bid/ask-spreadar i realtid
* Bygg live-prispaneler
* Upptäck prisrörelser omedelbart
* Samla in tick-data för analys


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
        Prenumererar på tick-data i realtid för angivna symboler.

        Yields:
            OnSymbolTickData: asynkron ström av svar med tick-data.
        """
```

**Begäranmeddelande:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 Indata

| Parameter            | Typ                            | Beskrivning                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Symbolnamn att prenumerera på (t.ex. ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Händelse för att avbryta strömning (valfri)   |

---

## ⬆️ Utdata - Asynkron generator

Returnerar en asynkron generator som producerar `OnSymbolTickData`-objekt.

**OnSymbolTickData-fält:**

| Fält                          | Typ                       | Beskrivning                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Tick-data (se nedan)                 |
| `terminal_instance_guid_id`   | `str`                     | Identifierare för terminalinstansen  |

**MrpcSubscriptionMqlTick-fält:**

| Fält          | Typ                           | Beskrivning                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Symbolnamn                               |
| `time`        | `google.protobuf.Timestamp`   | Tid för senaste prisuppdatering          |
| `time_msc`    | `int64`                       | Tid för senaste prisuppdatering (millisekunder) |
| `bid`         | `float64`| Aktuellt Bid-pris                        |
| `ask`         | `float64`| Aktuellt Ask-pris                        |
| `last`        | `float64`| Pris för senaste affär (Last)            |
| `volume`      | `uint64` | Volym för aktuellt Last-pris             |
| `volume_real` | `float64`| Volym för aktuellt Last-pris (verklig)   |
| `flags`       | `uint32` | Tick-flaggor (köp/sälj-indikation)       |


---

## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**[OnSymbolTick - Hur det fungerar](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla strömmande `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_stream_with_reconnect`.
* **Asynkron generator:** metoden returnerar en asynkron generator - använd `async for` för att konsumera data.
* **Flera symboler:** du kan prenumerera på flera symboler i en enda ström.
* **Avbrytning:** skicka en `asyncio.Event` och anropa `event.set()` för att stoppa strömmen på ett ordnat sätt.
* **Hög frekvens:** tick-strömmar kan ha mycket hög frekvens - säkerställ att din bearbetning är effektiv.
* **Resurshantering:** avbryt alltid strömmar när du är klar för att frigöra resurser.
* **Felhantering:** fel kastas som undantag - använd try/except för felhantering.
* **UUID-hantering:** terminalinstansens UUID genereras automatiskt av servern om det inte anges. 
  För explicit kontroll (t.ex. i streaming-scenarier), skicka `id_=uuid4()` till konstruktorn.

---

## 🔗 Användningsexempel

### 1) Övervaka live-ticks för EURUSD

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
        # Prenumerera på EURUSD-ticks
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Stoppar tick-strömmen...")

    finally:
        await account.channel.close()

# Kör
asyncio.run(monitor_ticks())
```

### 2) Övervaka flera symboler med avbrytning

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

    # Skapa avbrytningshändelse
    cancel_event = asyncio.Event()

    # Stoppa efter 30 sekunder
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nStoppar strömmen...")

    try:
        # Starta uppgift för automatisk avbrytning
        cancel_task = asyncio.create_task(auto_cancel())

        # Prenumerera på flera symboler
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # för par med 4 siffror

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Följ statistik för bid-ask-spread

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

    # Statistiklagring
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Stoppa efter 60 sekunder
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

        # Skriv ut statistik
        print("\n=== Spread-statistik ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Mottagna ticks: {len(spread_list)}")
            print(f"  Genomsnittlig spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min spread: {min_spread * 10000:.1f} pips")
            print(f"  Max spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Prisvarningssystem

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

    # Ställ in prisvarningar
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

            # Kontrollera övre tröskel
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"är ÖVER {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Kontrollera nedre tröskel
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"är UNDER {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Stoppa om alla varningar utlösts
            if len(triggered) == len(alerts) * 2:
                print("\nAlla varningar utlösta. Stoppar...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Realtidslogga ticks till CSV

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

    # Stoppa efter 5 minuter
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Öppna CSV-fil
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Skriv till CSV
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
                    print(f"Loggade {tick_count} ticks...")
                    csvfile.flush()  # Töm till disk

        await stop_task
        print(f"\nTotalt loggade ticks: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Samtidig tick-övervakning med uppgifter

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Bearbeta EURUSD-ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Begränsa utdatafrekvensen

async def process_gbpusd_ticks(account):
    """Bearbeta GBPUSD-ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Begränsa utdatafrekvensen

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
        # Kör flera strömmar samtidigt
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nStoppar strömmarna...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Se även

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Hämta ögonblicksbild av aktuell tick (engångs)
* [OnTrade](./on_trade.md) - Strömma handelshändelser
* [OnPositionProfit](./on_position_profit.md) - Strömma uppdateringar av positioners vinst
