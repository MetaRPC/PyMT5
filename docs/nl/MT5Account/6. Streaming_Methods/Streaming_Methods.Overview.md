# MT5Account - Streaming-methoden - Overzicht

> Realtime streams: ticks, trades, winstupdates, transactielog. Gebruik deze pagina om de juiste API voor realtime-abonnementen te kiezen.

## 📁 Wat staat hier

### Realtime prijsupdates

* **[on_symbol_tick](./on_symbol_tick.md)** - realtime tick-stream voor symbolen.

### Handelsevents

* **[on_trade](./on_trade.md)** - wijzigingen in posities/orders (geopend, gesloten, gewijzigd).
* **[on_trade_transaction](./on_trade_transaction.md)** - gedetailleerde transactielog (volledige audit trail).

### Positiemonitoring

* **[on_position_profit](./on_position_profit.md)** - periodieke winst-/verliesupdates.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - periodieke ticketlijsten (lichtgewicht).

---

## 📚 Stapsgewijze tutorials

**Opmerking:** streaming-methoden zijn API's op basis van async generators. Bekijk de pagina's van de afzonderlijke methoden voor gedetailleerde voorbeelden van asyncio-patronen en event-afhandeling.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Gedetailleerde voorbeelden van tick-streaming
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Patronen voor het monitoren van handelsevents
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Voorbeelden van transactielogging
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - Patronen voor P/L-monitoring
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Voorbeelden van het bijhouden van tickets

---

## 🧭 In gewone taal

* **on_symbol_tick** -> **live prijzen streamen** voor symbolen (bid-, ask-, volume-updates).
* **on_trade** -> **handelsevents monitoren** (positie geopend/gesloten/gewijzigd).
* **on_trade_transaction** -> **gedetailleerde audit log** van alle handelsoperaties.
* **on_position_profit** -> **periodieke P/L-updates** voor open posities.
* **on_positions_and_pending_orders_tickets** -> **periodieke ticketlijsten** (lichtgewicht monitoring).

> Vuistregel: **live prijzen** nodig -> `on_symbol_tick`; **handelsmeldingen** nodig -> `on_trade`; **gedetailleerde audit** nodig -> `on_trade_transaction`; **P/L-monitoring** nodig -> `on_position_profit`.

---

## Snel kiezen

| Als je nodig hebt...                             | Gebruik                                     | Geeft terug (async stream)         | Belangrijkste invoer                |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Realtime prijs-ticks                             | `on_symbol_tick`                            | OnSymbolTickData                   | Lijst met symboolnamen              |
| Meldingen van handelsevents                      | `on_trade`                                  | OnTradeData                        | *(geen)*                            |
| Gedetailleerde transactie-audit log              | `on_trade_transaction`                      | OnTradeTransactionData             | *(geen)*                            |
| Realtime winst-/verliesupdates                   | `on_position_profit`                        | OnPositionProfitData               | Interval (ms), ignore_empty-vlag    |
| Realtime wijzigingen in de ticketlijst           | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Interval (ms)                   |

---

## ℹ️ Kruisverwijzingen & valkuilen

* **Streaming = async generators** - methoden geven async generators terug, gebruik `async for` om gegevens te consumeren.
* **Annulering** - gebruik `asyncio.Event` en roep `event.set()` aan om streams netjes te stoppen.
* **Async generators (geen `await`)** - streaming-methoden geven async generators terug en worden geconsumeerd met `async for`, niet aangeroepen met een gewone `await`.
* **on_symbol_tick** - hoge frequentie, kan veel updates per seconde genereren.
* **on_trade** - wordt bij elk handelsevent geactiveerd (openen, sluiten, wijzigen, verwijderen).
* **on_trade_transaction** - het meest gedetailleerd, bevat alle transactietypen en -statussen.
* **on_position_profit** - periodieke updates op opgegeven intervallen (bijv. elke 500 ms).
* **Resourcebeheer** - annuleer streams altijd wanneer je klaar bent om verbindingen te sluiten en resources vrij te geven.
* **Foutafhandeling** - fouten worden als exceptions opgeworpen - verpak ze in try/except voor foutafhandeling.
* **Automatische herverbinding** - alle streams hebben ingebouwde herverbinding via `execute_stream_with_reconnect`.

---

## 🟢 Minimale fragmenten

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Live ticks voor EURUSD streamen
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
        print("Stoppen...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Handelsevents monitoren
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
                print(f"Nieuwe posities: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Gesloten posities: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Winst/verlies van posities monitoren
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
# Positie-tickets monitoren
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
            print(f"Open posities: {len(update.position_tickets)}")
            print(f"Pending orders: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Gedetailleerde transactielog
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
            print(f"Transactie: Order #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, Status: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Meerdere streams met annulering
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
            print(f"[TRADE] Event ontvangen")

    try:
        # Meerdere streams gelijktijdig uitvoeren
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Alles na 30 seconden stoppen
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Een cancellation event gebruiken voor een nette afsluiting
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
        """Op Ctrl+C wachten en de annulering activeren"""
        try:
            await asyncio.Event().wait()  # Oneindig wachten
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Een task voor het afhandelen van de keyboard interrupt aanmaken
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Stream met ondersteuning voor annulering
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nStream netjes stoppen...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Zie ook

* **Accountinformatie:** [account_summary](../1.%20Account_Information/account_summary.md) - huidige accountstatus ophalen
* **Posities:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - momentopname van de huidige posities ophalen
* **Symboolinformatie:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - momentopname van de huidige prijs ophalen
