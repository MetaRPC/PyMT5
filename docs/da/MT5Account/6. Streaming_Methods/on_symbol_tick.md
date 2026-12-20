# Stream realtids-symbol-ticks

> **Anmodning:** abonner på realtids-tick-data for angivne symboler.

**API-information:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.SubscriptionService`
* **Proto-definition:** `OnSymbolTick` (defineret i `mt5-term-api-subscriptions.proto`)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Metode:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Lav-niveau-klient (genereret):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Kun det væsentlige

* **Hvad det er.** Realtids-stream af pris-ticks for angivne symboler.
* **Hvorfor du har brug for det.** Overvåg live-priser, implementér tick-baserede strategier, følg markedsbevægelser.
* **Høj frekvens.** Kan generere mange opdateringer per sekund under aktiv handel.

---

## 🎯 Formål

Brug det til at:

* Overvåge realtids-prisændringer for symboler
* Implementere tick-baserede handelsstrategier
* Følge bid/ask-spreads i realtid
* Bygge live-prisdashboards
* Registrere prisbevægelser øjeblikkeligt
* Indsamle tick-data til analyse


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
        Abonnerer på realtids-tick-data for angivne symboler.

        Yields:
            OnSymbolTickData: Async stream af tick-data-svar.
        """
```

**Request message:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 Input

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Symbolnavne der skal abonneres på (f.eks. ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event til at annullere streaming (valgfri)    |

---

## ⬆️ Output - Async Generator

Returnerer en async generator, der yielder `OnSymbolTickData`-objekter.

**OnSymbolTickData-felter:**

| Felt                          | Type                      | Beskrivelse                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Tick-data (se nedenfor)              |
| `terminal_instance_guid_id`   | `str`                     | Terminal-instans-identifikator       |

**MrpcSubscriptionMqlTick-felter:**

| Felt          | Type                          | Beskrivelse                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Symbolnavn                               |
| `time`        | `google.protobuf.Timestamp`   | Tidspunkt for seneste prisopdatering     |
| `time_msc`    | `int64`                       | Tidspunkt for seneste prisopdatering (millisekunder) |
| `bid`         | `float64`| Aktuel Bid-pris                          |
| `ask`         | `float64`| Aktuel Ask-pris                          |
| `last`        | `float64`| Pris på seneste handel (Last)            |
| `volume`      | `uint64` | Volumen for den aktuelle Last-pris       |
| `volume_real` | `float64`| Volumen for den aktuelle Last-pris (reel)|
| `flags`       | `uint32` | Tick-flags (buy/sell-indikation)         |


---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**[OnSymbolTick - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Noter & tips

* **Automatisk genopkobling:** Alle `MT5Account`-streaming-metoder har indbygget beskyttelse mod forbigående gRPC-errors med automatisk genopkobling via `execute_stream_with_reconnect`.
* **Async generator:** Metoden returnerer en async generator - brug `async for` til at forbruge data.
* **Flere symboler:** Du kan abonnere på flere symboler i en enkelt stream.
* **Annullering:** Send en `asyncio.Event` og kald `event.set()` for at stoppe streamen på en pæn måde.
* **Høj frekvens:** Tick-streams kan have meget høj frekvens - sørg for, at din behandling er effektiv.
* **Resource-håndtering:** Annuller altid streams, når du er færdig, for at frigøre resources.
* **Error-håndtering:** Errors rejses som exceptions - pak ind i try/except til error-håndtering.
* **UUID-håndtering:** Terminal-instans-UUID'en auto-genereres af serveren, hvis den ikke angives.
  For eksplicit kontrol (f.eks. i streaming-scenarier), send `id_=uuid4()` til constructoren.

---

## 🔗 Anvendelseseksempler

### 1) Overvåg live-ticks for EURUSD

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
        # Abonner på EURUSD-ticks
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Stopper tick-stream...")

    finally:
        await account.channel.close()

# Kør
asyncio.run(monitor_ticks())
```

### 2) Overvåg flere symboler med annullering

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

    # Opret annulleringshændelse
    cancel_event = asyncio.Event()

    # Stop efter 30 sekunder
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nStopper stream...")

    try:
        # Start auto-cancel-task
        cancel_task = asyncio.create_task(auto_cancel())

        # Abonner på flere symboler
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # for 4-cifrede par

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Følg bid-ask-spread-statistik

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

    # Opbevaring af statistik
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Stop efter 60 sekunder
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

        # Udskriv statistik
        print("\n=== Spread-statistik ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Modtagne ticks: {len(spread_list)}")
            print(f"  Gennemsnitlig spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min. spread: {min_spread * 10000:.1f} pips")
            print(f"  Maks. spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Prisalarmsystem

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

    # Indstil prisalarmer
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

            # Tjek grænse for over
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALARM] {symbol} bid {tick.bid:.5f} "
                          f"er OVER {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Tjek grænse for under
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALARM] {symbol} bid {tick.bid:.5f} "
                          f"er UNDER {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Stop hvis alle alarmer er udløst
            if len(triggered) == len(alerts) * 2:
                print("\nAlle alarmer udløst. Stopper...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Realtids-tick-logger til CSV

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

    # Stop efter 5 minutter
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Åbn CSV-fil
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Skriv til CSV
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
                    print(f"Loggede {tick_count} ticks...")
                    csvfile.flush()  # Skyl til disk

        await stop_task
        print(f"\nTotalt loggede ticks: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Samtidig tick-overvågning med tasks

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Behandl EURUSD-ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Begræns output

async def process_gbpusd_ticks(account):
    """Behandl GBPUSD-ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Begræns output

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
        # Kør flere streams samtidig
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nStopper streams...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Se også

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Hent aktuelt tick-øjebliksbillede (engangs)
* [OnTrade](./on_trade.md) - Stream handelshændelser
* [OnPositionProfit](./on_position_profit.md) - Stream positions-profit-opdateringer
