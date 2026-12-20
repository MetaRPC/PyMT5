# Stream dei tick dei simboli in tempo reale

> **Richiesta:** iscriviti ai dati di tick in tempo reale per i simboli specificati.

**Informazioni sull'API:**

* **API Python:** `MT5Account.on_symbol_tick(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.SubscriptionService`
* **Definizione Proto:** `OnSymbolTick` (definito in `mt5-term-api-subscriptions.proto`)

### RPC

* **Servizio:** `mt5_term_api.SubscriptionService`
* **Metodo:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Client di basso livello (generato):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Solo l'essenziale

* **Che cos'è.** Stream in tempo reale dei tick di prezzo per i simboli specificati.
* **Perché ti serve.** Monitorare i prezzi in tempo reale, implementare strategie basate sui tick, seguire i movimenti di mercato.
* **Alta frequenza.** Può generare molti aggiornamenti al secondo durante il trading attivo.

---

## 🎯 Scopo

Usalo per:

* Monitorare le variazioni di prezzo in tempo reale per i simboli
* Implementare strategie di trading basate sui tick
* Seguire gli spread bid/ask in tempo reale
* Costruire dashboard di prezzi in tempo reale
* Rilevare immediatamente i movimenti di prezzo
* Raccogliere dati di tick per l'analisi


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
        Si iscrive ai dati di tick in tempo reale per i simboli specificati.

        Yields:
            OnSymbolTickData: Stream async di risposte con dati di tick.
        """
```

**Messaggio di richiesta:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 Input

| Parametro            | Tipo                           | Descrizione                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Nomi dei simboli a cui iscriversi (ad es. ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento per annullare lo streaming (opzionale) |

---

## ⬆️ Output - Generatore async

Restituisce un generatore async che produce oggetti `OnSymbolTickData`.

**Campi di OnSymbolTickData:**

| Campo                         | Tipo                      | Descrizione                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Dati del tick (vedi sotto)           |
| `terminal_instance_guid_id`   | `str`                     | Identificatore dell'istanza del terminal |

**Campi di MrpcSubscriptionMqlTick:**

| Campo         | Tipo                          | Descrizione                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Nome del simbolo                         |
| `time`        | `google.protobuf.Timestamp`   | Orario dell'ultimo aggiornamento di prezzo |
| `time_msc`    | `int64`                       | Orario dell'ultimo aggiornamento di prezzo (millisecondi) |
| `bid`         | `float64`| Prezzo Bid attuale                       |
| `ask`         | `float64`| Prezzo Ask attuale                       |
| `last`        | `float64`| Prezzo dell'ultima operazione (Last)     |
| `volume`      | `uint64` | Volume per il prezzo Last attuale        |
| `volume_real` | `float64`| Volume per il prezzo Last attuale (reale) |
| `flags`       | `uint32` | Flag del tick (indicazione buy/sell)     |


---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**[OnSymbolTick - Come funziona](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di streaming di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_stream_with_reconnect`.
* **Generatore async:** il metodo restituisce un generatore async - usa `async for` per consumare i dati.
* **Più simboli:** puoi iscriverti a più simboli in un unico stream.
* **Cancellazione:** passa un `asyncio.Event` e chiama `event.set()` per fermare lo stream in modo ordinato.
* **Alta frequenza:** gli stream di tick possono avere una frequenza molto elevata - assicurati che l'elaborazione sia efficiente.
* **Gestione delle risorse:** cancella sempre gli stream quando hai finito per liberare le risorse.
* **Gestione degli errori:** gli errori vengono sollevati come eccezioni - avvolgi in try/except per gestirli.
* **Gestione UUID:** l'UUID dell'istanza del terminal viene generato automaticamente dal server se non fornito.
  Per un controllo esplicito (ad esempio, negli scenari di streaming), passa `id_=uuid4()` al costruttore.

---

## 🔗 Esempi di utilizzo

### 1) Monitorare i tick in tempo reale per EURUSD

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
        # Iscriviti ai tick di EURUSD
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Arresto dello stream di tick...")

    finally:
        await account.channel.close()

# Esegui
asyncio.run(monitor_ticks())
```

### 2) Monitorare più simboli con cancellazione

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

    # Crea l'evento di cancellazione
    cancel_event = asyncio.Event()

    # Ferma dopo 30 secondi
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nArresto dello stream...")

    try:
        # Avvia il task di cancellazione automatica
        cancel_task = asyncio.create_task(auto_cancel())

        # Iscriviti a più simboli
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # per le coppie a 4 cifre

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Tracciare le statistiche dello spread bid-ask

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

    # Archiviazione delle statistiche
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Ferma dopo 60 secondi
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

        # Mostra le statistiche
        print("\n=== Statistiche dello Spread ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Tick ricevuti: {len(spread_list)}")
            print(f"  Spread medio: {avg_spread * 10000:.1f} pips")
            print(f"  Spread minimo: {min_spread * 10000:.1f} pips")
            print(f"  Spread massimo: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Sistema di avvisi di prezzo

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

    # Imposta gli alert di prezzo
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

            # Controlla la soglia superiore
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] il bid di {symbol} {tick.bid:.5f} "
                          f"è SOPRA {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Controlla la soglia inferiore
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] il bid di {symbol} {tick.bid:.5f} "
                          f"è SOTTO {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Ferma se tutti gli alert sono attivati
            if len(triggered) == len(alerts) * 2:
                print("\nTutti gli alert attivati. Arresto in corso...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Logger dei tick in tempo reale su CSV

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

    # Ferma dopo 5 minuti
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Apri il file CSV
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Scrivi nel CSV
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
                    print(f"Registrati {tick_count} tick...")
                    csvfile.flush()  # Scrivi su disco

        await stop_task
        print(f"\nTotale tick registrati: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Monitoraggio concorrente dei tick con i task

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Elabora i tick di EURUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Limita la frequenza di output

async def process_gbpusd_ticks(account):
    """Elabora i tick di GBPUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Limita la frequenza di output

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
        # Esegui più stream simultaneamente
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nArresto degli stream...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Vedi anche

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Ottieni uno snapshot del tick attuale (una tantum)
* [OnTrade](./on_trade.md) - Stream degli eventi di trade
* [OnPositionProfit](./on_position_profit.md) - Stream degli aggiornamenti di profitto delle posizioni
