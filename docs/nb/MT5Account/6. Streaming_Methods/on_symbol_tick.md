# Stream sanntids symbolticks

> **Forespørsel:** abonner på sanntids tick-data for angitte symboler.

**API-informasjon:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.SubscriptionService`
* **Proto-definisjon:** `OnSymbolTick` (definert i `mt5-term-api-subscriptions.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.SubscriptionService`
* **Metode:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Lavnivåklient (generert):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Det viktigste

* **Hva det er.** Sanntids stream av pristicks for angitte symboler.
* **Hvorfor du trenger det.** Overvåk live-priser, lag tick-baserte strategier, følg markedsbevegelser.
* **Høy frekvens.** Kan gi mange oppdateringer per sekund under aktiv handel.

---

## 🎯 Formål

Bruk den til å:

* Overvåke sanntids prisendringer for symboler
* Lage tick-baserte handelsstrategier
* Følge bid/ask-spread i sanntid
* Bygge live prisdashbord
* Oppdage prisbevegelser med en gang
* Samle tick-data til analyse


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
        Abonnerer på sanntids tick-data for angitte symboler.

        Gir:
            OnSymbolTickData: Async stream av tick-datasvar.
        """
```

**Forespørselsmelding:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // Liste med symboler å abonnere på
}
```

---

## 🔽 Inndata

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Symbolnavn å abonnere på (f.eks. ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Hendelse for å avbryte strømming (valgfritt)  |

---

## ⬆️ Utdata - async-generator

Returnerer en async-generator som gir `OnSymbolTickData`-objekter.

**Felt i OnSymbolTickData:**

| Felt                          | Type                      | Beskrivelse                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Tick-data (se under)                 |
| `terminal_instance_guid_id`   | `str`                     | Identifikator for terminalinstans    |

**Felt i MrpcSubscriptionMqlTick:**

| Felt          | Type                          | Beskrivelse                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Symbolnavn                               |
| `time`        | `google.protobuf.Timestamp`   | Tidspunkt for siste prisoppdatering      |
| `time_msc`    | `int64`                       | Tidspunkt for siste prisoppdatering (millisekunder) |
| `bid`         | `float64`| Gjeldende bid-pris                       |
| `ask`         | `float64`| Gjeldende ask-pris                       |
| `last`        | `float64`| Pris på siste deal (Last)                |
| `volume`      | `uint64` | Volum for gjeldende Last-pris            |
| `volume_real` | `float64`| Volum for gjeldende Last-pris (reelt)    |
| `flags`       | `uint32` | Tick-flagg (indikasjon på kjøp/salg)     |


---

## 📚 Veiledning

For en detaljert linje-for-linje-forklaring med eksempler, se:
**[OnSymbolTick - Slik virker det](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle strømmemetoder i `MT5Account` har innebygd beskyttelse mot forbigående gRPC-feil, med automatisk ny tilkobling via `execute_stream_with_reconnect`.
* **Async-generator:** Metoden returnerer en async-generator - bruk `async for` for å konsumere data.
* **Flere symboler:** Du kan abonnere på flere symboler i én stream.
* **Avbrytelse:** Send inn en `asyncio.Event` og kall `event.set()` for å stoppe streamen på en ryddig måte.
* **Høy frekvens:** Tick-streamer kan ha svært høy frekvens - sørg for at behandlingen din er effektiv.
* **Ressursstyring:** Avbryt alltid streamer når du er ferdig, slik at ressurser frigjøres.
* **Feilhåndtering:** Feil kastes som unntak - pakk inn i try/except for feilhåndtering.
* **UUID-håndtering:** UUID for terminalinstansen genereres automatisk av serveren hvis den ikke er oppgitt.
  For eksplisitt kontroll (f.eks. i strømmescenarioer), send `id_=uuid4()` til konstruktøren.

---

## 🔗 Brukseksempler

### 1) Overvåk live ticks for EURUSD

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

# Kjør
asyncio.run(monitor_ticks())
```

### 2) Overvåk flere symboler med avbrytelse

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

    # Opprett avbrytelseshendelse
    cancel_event = asyncio.Event()

    # Stopp etter 30 sekunder
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nStopper stream...")

    try:
        # Start oppgaven for automatisk avbrytelse
        cancel_task = asyncio.create_task(auto_cancel())

        # Abonner på flere symboler
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # for 4-sifrede par

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Følg statistikk for bid-ask-spread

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

    # Lagring av statistikk
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Stopp etter 60 sekunder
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

        # Skriv ut statistikk
        print("\n=== Spread-statistikk ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Ticks mottatt: {len(spread_list)}")
            print(f"  Gjennomsnittlig spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min spread: {min_spread * 10000:.1f} pips")
            print(f"  Maks spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Prisvarslingssystem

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

    # Sett prisvarsler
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

            # Sjekk terskel over
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"er OVER {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Sjekk terskel under
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"er UNDER {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Stopp hvis alle varsler er utløst
            if len(triggered) == len(alerts) * 2:
                print("\nAlle varsler er utløst. Stopper...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Sanntids tick-logger til CSV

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

    # Stopp etter 5 minutter
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Åpne CSV-fil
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
                    print(f"Logget {tick_count} ticks...")
                    csvfile.flush()  # Tøm til disk

        await stop_task
        print(f"\nTotalt antall ticks logget: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Samtidig tick-overvåking med oppgaver

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Behandle EURUSD-ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Begrens utskrift

async def process_gbpusd_ticks(account):
    """Behandle GBPUSD-ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Begrens utskrift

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
        # Kjør flere streamer samtidig
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nStopper streamer...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Se også

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Hent øyeblikksbilde av gjeldende tick (én gang)
* [OnTrade](./on_trade.md) - Stream handelshendelser
* [OnPositionProfit](./on_position_profit.md) - Stream oppdateringer av posisjonsresultat
