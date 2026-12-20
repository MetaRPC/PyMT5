# MT5Account - Streaming Methods - Panoramica

> Stream in tempo reale: tick, operazioni, aggiornamenti di profitto, log delle transazioni. Usa questa pagina per scegliere l'API giusta per le sottoscrizioni in tempo reale.

## 📁 Cosa si trova qui

### Aggiornamenti dei prezzi in tempo reale

* **[on_symbol_tick](./on_symbol_tick.md)** - stream di tick in tempo reale per i simboli.

### Eventi di trading

* **[on_trade](./on_trade.md)** - variazioni di posizioni/ordini (aperti, chiusi, modificati).
* **[on_trade_transaction](./on_trade_transaction.md)** - log dettagliato delle transazioni (audit trail completo).

### Monitoraggio delle posizioni

* **[on_position_profit](./on_position_profit.md)** - aggiornamenti periodici di profitto/perdita.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - liste periodiche di ticket (leggero).

---

## 📚 Tutorial passo passo

**Nota:** I metodi di streaming sono API basate su generatori async. Consulta le pagine dei singoli metodi per esempi dettagliati di pattern asyncio e gestione degli eventi.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Esempi dettagliati di streaming di tick
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Pattern di monitoraggio degli eventi di trade
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Esempi di logging delle transazioni
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - Pattern di monitoraggio del P/L
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Esempi di tracciamento dei ticket

---

## 🧭 In parole semplici

* **on_symbol_tick** -> **trasmetti i prezzi in tempo reale** per i simboli (aggiornamenti di bid, ask, volume).
* **on_trade** -> **monitora gli eventi di trade** (posizione aperta/chiusa/modificata).
* **on_trade_transaction** -> **log di audit dettagliato** di tutte le operazioni di trading.
* **on_position_profit** -> **aggiornamenti periodici di P/L** per le posizioni aperte.
* **on_positions_and_pending_orders_tickets** -> **liste periodiche di ticket** (monitoraggio leggero).

> Regola pratica: se servono i **prezzi in tempo reale** -> `on_symbol_tick`; se servono le **notifiche di trade** -> `on_trade`; se serve un **audit dettagliato** -> `on_trade_transaction`; se serve il **monitoraggio del P/L** -> `on_position_profit`.

---

## Scelta rapida

| Se ti serve...                                   | Usa                                         | Restituisce (stream async)         | Input principali                    |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Tick di prezzo in tempo reale                    | `on_symbol_tick`                            | OnSymbolTickData                   | Lista di nomi di simboli            |
| Notifiche di eventi di trade                     | `on_trade`                                  | OnTradeData                        | *(nessuno)*                         |
| Log di audit dettagliato delle transazioni       | `on_trade_transaction`                      | OnTradeTransactionData             | *(nessuno)*                         |
| Aggiornamenti di profitto/perdita in tempo reale | `on_position_profit`                        | OnPositionProfitData               | Intervallo (ms), flag ignore_empty  |
| Variazioni della lista di ticket in tempo reale  | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Intervallo (ms)                 |

---

## ℹ️ Riferimenti incrociati e insidie

* **Streaming = generatori async** - I metodi restituiscono generatori async, usa `async for` per consumare i dati.
* **Cancellazione** - Usa `asyncio.Event` e chiama `event.set()` per fermare gli stream in modo ordinato.
* **Generatori async (non `await`)** - I metodi di streaming restituiscono generatori async e si consumano con `async for`, non si chiamano con un semplice `await`.
* **on_symbol_tick** - Alta frequenza, può generare molti aggiornamenti al secondo.
* **on_trade** - Attivato a ogni evento di trade (apertura, chiusura, modifica, eliminazione).
* **on_trade_transaction** - Il più dettagliato, include tutti i tipi e gli stati di transazione.
* **on_position_profit** - Aggiornamenti periodici a intervalli specificati (ad es. ogni 500ms).
* **Gestione delle risorse** - Cancella sempre gli stream quando hai finito per chiudere le connessioni e liberare le risorse.
* **Gestione degli errori** - Gli errori vengono sollevati come eccezioni - avvolgi in try/except per gestirli.
* **Riconnessione automatica** - Tutti gli stream hanno la riconnessione integrata tramite `execute_stream_with_reconnect`.

---

## 🟢 Snippet minimi

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Streaming dei tick in tempo reale per EURUSD
async def stream_ticks():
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
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"EURUSD: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("Arresto in corso...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Monitora gli eventi di trade
async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            if event.new_positions:
                print(f"Nuove posizioni: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Posizioni chiuse: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Monitora il profitto/perdita delle posizioni
async def monitor_pnl():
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            for pos in update.updated_positions:
                print(f"#{pos.ticket} ({pos.position_symbol}): ${pos.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(monitor_pnl())
```

```python
# Monitora i ticket delle posizioni
async def monitor_tickets():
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            print(f"Posizioni aperte: {len(update.position_tickets)}")
            print(f"Ordini pendenti: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Log dettagliato delle transazioni
async def transaction_log():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction
            print(f"Transazione: Ordine #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, Stato: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Più stream con cancellazione
async def multiple_streams():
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

    async def stop_after(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    async def stream_ticks():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"[TICK] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] Evento ricevuto")

    try:
        # Esegui più stream simultaneamente
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Ferma tutto dopo 30 secondi
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Uso di un evento di cancellazione per un arresto ordinato
async def stream_with_cancellation():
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

    async def handle_keyboard_interrupt():
        """Attendi Ctrl+C e attiva la cancellazione"""
        try:
            await asyncio.Event().wait()  # Attendi indefinitamente
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Crea un task per gestire l'interruzione da tastiera
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Stream con supporto alla cancellazione
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nArresto ordinato dello stream...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Vedi anche

* **Account info:** [account_summary](../1.%20Account_Information/account_summary.md) - ottieni lo stato attuale del conto
* **Posizioni:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - ottieni uno snapshot delle posizioni attuali
* **Symbol info:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - ottieni uno snapshot del prezzo attuale
