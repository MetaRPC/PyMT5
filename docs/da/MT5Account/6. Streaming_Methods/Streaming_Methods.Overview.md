# MT5Account - Streaming Methods - Overview

> Realtids-streams: ticks, handler, profit-opdateringer, transaktionslog. Brug denne side til at vælge den rette API til realtidsabonnementer.

## 📁 Hvad findes her

### Realtids-prisopdateringer

* **[on_symbol_tick](./on_symbol_tick.md)** - realtids-tick-stream for symboler.

### Handelshændelser

* **[on_trade](./on_trade.md)** - ændringer i positioner/ordrer (åbnet, lukket, ændret).
* **[on_trade_transaction](./on_trade_transaction.md)** - detaljeret transaktionslog (komplet revisionsspor).

### Positionsovervågning

* **[on_position_profit](./on_position_profit.md)** - periodiske profit/tab-opdateringer.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - periodiske ticket-lister (letvægts).

---

## 📚 Trin-for-trin-tutorials

**Bemærk:** Streaming-metoder er API'er baseret på async generators. Se de enkelte metodesiders detaljerede eksempler på asyncio-mønstre og hændelseshåndtering.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Detaljerede eksempler på tick-streaming
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Mønstre til overvågning af handelshændelser
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Eksempler på transaktionslogning
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - Mønstre til P/L-overvågning
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Eksempler på ticket-sporing

---

## 🧭 På almindeligt dansk

* **on_symbol_tick** -> **stream live-priser** for symboler (bid-, ask-, volumenopdateringer).
* **on_trade** -> **overvåg handelshændelser** (position åbnet/lukket/ændret).
* **on_trade_transaction** -> **detaljeret revisionslog** over alle handelsoperationer.
* **on_position_profit** -> **periodiske P/L-opdateringer** for åbne positioner.
* **on_positions_and_pending_orders_tickets** -> **periodiske ticket-lister** (letvægtsovervågning).

> Tommelfingerregel: brug for **live-priser** -> `on_symbol_tick`; brug for **handelsnotifikationer** -> `on_trade`; brug for **detaljeret revision** -> `on_trade_transaction`; brug for **P/L-overvågning** -> `on_position_profit`.

---

## Hurtigt valg

| Hvis du har brug for...                          | Brug                                        | Returnerer (async stream)          | Vigtigste input                     |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Realtids-pris-ticks                              | `on_symbol_tick`                            | OnSymbolTickData                   | Liste over symbolnavne              |
| Notifikationer om handelshændelser               | `on_trade`                                  | OnTradeData                        | *(ingen)*                           |
| Detaljeret transaktionsrevisionslog              | `on_trade_transaction`                      | OnTradeTransactionData             | *(ingen)*                           |
| Realtids-profit/tab-opdateringer                 | `on_position_profit`                        | OnPositionProfitData               | Interval (ms), ignore_empty-flag    |
| Realtidsændringer i ticket-liste                 | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Interval (ms)                   |

---

## ℹ️ Krydsreferencer & faldgruber

* **Streaming = async generators** - Metoderne returnerer async generators; brug `async for` til at forbruge data.
* **Annullering** - Brug `asyncio.Event` og kald `event.set()` for at stoppe streams på en pæn måde.
* **Async generators (ikke `await`)** - Streaming-metoder returnerer async generators og forbruges med `async for`, ikke med et almindeligt `await`.
* **on_symbol_tick** - Høj frekvens, kan generere mange opdateringer per sekund.
* **on_trade** - Udløses ved hver handelshændelse (åbn, luk, ændr, slet).
* **on_trade_transaction** - Mest detaljeret, inkluderer alle transaktionstyper og -tilstande.
* **on_position_profit** - Periodiske opdateringer med angivne intervaller (f.eks. hver 500 ms).
* **Resource-håndtering** - Annuller altid streams, når du er færdig, for at lukke forbindelser og frigøre resources.
* **Error-håndtering** - Errors rejses som exceptions - pak ind i try/except til error-håndtering.
* **Automatisk genopkobling** - Alle streams har indbygget genopkobling via `execute_stream_with_reconnect`.

---

## 🟢 Minimale snippets

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Stream live-ticks for EURUSD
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
        print("Stopper...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Overvåg handelshændelser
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
                print(f"Nye positioner: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Lukkede positioner: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Overvåg positions-profit/tab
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
# Overvåg positions-tickets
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
            print(f"Åbne positioner: {len(update.position_tickets)}")
            print(f"Afventende ordrer: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Detaljeret transaktionslog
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
            print(f"Transaktion: Ordre #{tx.order_ticket}, "
                  f"Handel #{tx.deal_ticket}, Tilstand: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Flere streams med annullering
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
            print(f"[TRADE] Hændelse modtaget")

    try:
        # Kør flere streams samtidig
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Stop alle efter 30 sekunder
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Brug af annulleringshændelse til pæn nedlukning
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
        """Vent på Ctrl+C og udløs annullering"""
        try:
            await asyncio.Event().wait()  # Vent for evigt
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Opret task til håndtering af keyboard interrupt
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Stream med understøttelse af annullering
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nStopper stream på en pæn måde...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Se også

* **Kontoinfo:** [account_summary](../1.%20Account_Information/account_summary.md) - hent aktuel kontotilstand
* **Positioner:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - hent øjebliksbillede af aktuelle positioner
* **Symbolinfo:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - hent øjebliksbillede af aktuel pris
