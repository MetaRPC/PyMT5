# MT5Account - Strömmande metoder - Översikt

> Realtidsströmmar: ticks, affärer, vinstuppdateringar, transaktionslogg. Använd denna sida för att välja rätt API för realtidsprenumerationer.

## 📁 Vad som finns här

### Prisuppdateringar i realtid

* **[on_symbol_tick](./on_symbol_tick.md)** - tick-ström i realtid för symboler.

### Handelshändelser

* **[on_trade](./on_trade.md)** - ändringar i positioner/ordrar (öppnade, stängda, modifierade).
* **[on_trade_transaction](./on_trade_transaction.md)** - detaljerad transaktionslogg (fullständigt granskningsspår).

### Positionsövervakning

* **[on_position_profit](./on_position_profit.md)** - periodiska vinst/förlust-uppdateringar.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - periodiska ticket-listor (lättviktig).

---

## 📚 Steg-för-steg-tutorials

**Obs:** strömmande metoder är API:er baserade på asynkrona generatorer. Se respektive metodsida för detaljerade exempel på asyncio-mönster och händelsehantering.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Detaljerade exempel på tick-strömning
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Mönster för övervakning av handelshändelser
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Exempel på transaktionsloggning
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - Mönster för P/L-övervakning
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Exempel på ticket-spårning

---

## 🧭 I klartext

* **on_symbol_tick** -> **strömma live-priser** för symboler (bid-, ask-, volymuppdateringar).
* **on_trade** -> **övervaka handelshändelser** (position öppnad/stängd/modifierad).
* **on_trade_transaction** -> **detaljerad granskningslogg** över alla handelsoperationer.
* **on_position_profit** -> **periodiska P/L-uppdateringar** för öppna positioner.
* **on_positions_and_pending_orders_tickets** -> **periodiska ticket-listor** (lättviktig övervakning).

> Tumregel: behöver **live-priser** -> `on_symbol_tick`; behöver **handelsnotiser** -> `on_trade`; behöver **detaljerad granskning** -> `on_trade_transaction`; behöver **P/L-övervakning** -> `on_position_profit`.

---

## Snabbval

| Om du behöver...                                 | Använd                                      | Returnerar (asynkron ström)        | Viktiga indata                      |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Pristicks i realtid                              | `on_symbol_tick`                            | OnSymbolTickData                   | Lista med symbolnamn                |
| Notiser om handelshändelser                      | `on_trade`                                  | OnTradeData                        | *(ingen)*                           |
| Detaljerad transaktionsgranskningslogg           | `on_trade_transaction`                      | OnTradeTransactionData             | *(ingen)*                           |
| Vinst/förlust-uppdateringar i realtid            | `on_position_profit`                        | OnPositionProfitData               | Intervall (ms), ignore_empty-flagga |
| Ändringar i ticket-lista i realtid               | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Intervall (ms)                  |

---

## ℹ️ Korsreferenser och fallgropar

* **Streaming = asynkrona generatorer** - metoder returnerar asynkrona generatorer, använd `async for` för att konsumera data.
* **Avbrytning** - använd `asyncio.Event` och anropa `event.set()` för att stoppa strömmar på ett ordnat sätt.
* **Asynkrona generatorer (inte `await`)** - strömmande metoder returnerar asynkrona generatorer och konsumeras med `async for`, inte med ett enkelt `await`.
* **on_symbol_tick** - hög frekvens, kan generera många uppdateringar per sekund.
* **on_trade** - utlöses vid varje handelshändelse (öppna, stänga, modifiera, ta bort).
* **on_trade_transaction** - mest detaljerad, inkluderar alla transaktionstyper och tillstånd.
* **on_position_profit** - periodiska uppdateringar vid angivna intervall (t.ex. var 500:e ms).
* **Resurshantering** - avbryt alltid strömmar när du är klar för att stänga anslutningar och frigöra resurser.
* **Felhantering** - fel kastas som undantag - använd try/except för felhantering.
* **Automatisk återanslutning** - alla strömmar har inbyggd återanslutning via `execute_stream_with_reconnect`.

---

## 🟢 Minimala kodsnuttar

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Strömma live-ticks för EURUSD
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
        print("Stoppar...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Övervaka handelshändelser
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
                print(f"Nya positioner: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Stängda positioner: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Övervaka positioners vinst/förlust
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
# Övervaka positions-tickets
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
            print(f"Öppna positioner: {len(update.position_tickets)}")
            print(f"Väntande ordrar: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Detaljerad transaktionslogg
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
            print(f"Transaktion: Order #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, Tillstånd: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Flera strömmar med avbrytning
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
            print(f"[TRADE] Händelse mottagen")

    try:
        # Kör flera strömmar samtidigt
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Stoppa alla efter 30 sekunder
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Använd avbrytningshändelse för ordnad avstängning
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
        """Vänta på Ctrl+C och utlös avbrytning"""
        try:
            await asyncio.Event().wait()  # Vänta för evigt
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Skapa task för hantering av tangentbordsavbrott
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Ström med stöd för avbrytning
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nStoppar strömmen på ett ordnat sätt...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Se även

* **Kontoinformation:** [account_summary](../1.%20Account_Information/account_summary.md) - hämta kontots aktuella tillstånd
* **Positioner:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - hämta en ögonblicksbild av aktuella positioner
* **Symbolinformation:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - hämta en ögonblicksbild av aktuellt pris
