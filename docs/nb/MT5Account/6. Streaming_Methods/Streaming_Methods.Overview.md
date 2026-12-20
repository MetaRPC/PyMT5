# MT5Account - strømmemetoder - Oversikt

> Sanntidsstrømmer: ticks, handler, resultatoppdateringer, transaksjonslogg. Bruk denne siden til å velge riktig API for sanntidsabonnement.

## 📁 Hva som ligger her

### Sanntidsprisoppdateringer

* **[on_symbol_tick](./on_symbol_tick.md)** - sanntids tick-stream for symboler.

### Handelshendelser

* **[on_trade](./on_trade.md)** - endringer i posisjoner/ordre (åpnet, lukket, endret).
* **[on_trade_transaction](./on_trade_transaction.md)** - detaljert transaksjonslogg (full revisjonsspor).

### Posisjonsovervåking

* **[on_position_profit](./on_position_profit.md)** - periodiske oppdateringer av gevinst/tap.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - periodiske ticket-lister (lettvekts).

---

## 📚 Steg-for-steg-veiledninger

**Merknad:** Strømmemetoder er API-er basert på async-generatorer. Se de enkelte metodesidene for detaljerte eksempler på asyncio-mønstre og hendelseshåndtering.

* **[on_symbol_tick](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Detaljerte eksempler på tick-strømming
* **[on_trade](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_trade_HOW.md)** - Mønstre for overvåking av handelshendelser
* **[on_trade_transaction](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Eksempler på transaksjonslogging
* **[on_position_profit](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_position_profit_HOW.md)** - Mønstre for overvåking av P/L
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Eksempler på ticket-sporing

---

## 🧭 Kort forklart

* **on_symbol_tick** -> **stream live-priser** for symboler (bid-, ask- og volumoppdateringer).
* **on_trade** -> **overvåk handelshendelser** (posisjon åpnet/lukket/endret).
* **on_trade_transaction** -> **detaljert revisjonslogg** over alle handelsoperasjoner.
* **on_position_profit** -> **periodiske P/L-oppdateringer** for åpne posisjoner.
* **on_positions_and_pending_orders_tickets** -> **periodiske ticket-lister** (lettvekts overvåking).

> Tommelfingerregel: trenger du **live-priser** -> `on_symbol_tick`; trenger du **handelsvarsler** -> `on_trade`; trenger du **detaljert revisjon** -> `on_trade_transaction`; trenger du **P/L-overvåking** -> `on_position_profit`.

---

## Raskt valg

| Hvis du trenger...                               | Bruk                                        | Returnerer (async-stream)          | Viktige inndata                     |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Sanntids pristicks                               | `on_symbol_tick`                            | OnSymbolTickData                   | Liste med symbolnavn                |
| Varsler om handelshendelser                      | `on_trade`                                  | OnTradeData                        | *(ingen)*                           |
| Detaljert revisjonslogg for transaksjoner        | `on_trade_transaction`                      | OnTradeTransactionData             | *(ingen)*                           |
| Sanntidsoppdateringer av gevinst/tap             | `on_position_profit`                        | OnPositionProfitData               | Intervall (ms), ignore_empty-flagg  |
| Sanntidsendringer i ticket-lister                | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Intervall (ms)                  |

---

## ℹ️ Kryssreferanser og fallgruver

* **Strømming = async-generatorer** - Metodene returnerer async-generatorer; bruk `async for` for å konsumere data.
* **Avbrytelse** - Bruk `asyncio.Event` og kall `event.set()` for å stoppe streamer på en ryddig måte.
* **Async-generatorer (ikke `await`)** - Strømmemetoder returnerer async-generatorer og konsumeres med `async for`, ikke med et vanlig `await`.
* **on_symbol_tick** - Høy frekvens, kan gi mange oppdateringer per sekund.
* **on_trade** - Utløses ved hver handelshendelse (åpne, lukke, endre, slette).
* **on_trade_transaction** - Mest detaljert, inkluderer alle transaksjonstyper og tilstander.
* **on_position_profit** - Periodiske oppdateringer med angitt intervall (f.eks. hvert 500 ms).
* **Ressursstyring** - Avbryt alltid streamer når du er ferdig, slik at tilkoblinger lukkes og ressurser frigjøres.
* **Feilhåndtering** - Feil kastes som unntak - pakk inn i try/except for feilhåndtering.
* **Automatisk ny tilkobling** - Alle streamer har innebygd ny tilkobling via `execute_stream_with_reconnect`.

---

## 🟢 Minimale utdrag

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Stream live ticks for EURUSD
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
# Overvåk handelshendelser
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
                print(f"Nye posisjoner: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Lukkede posisjoner: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Overvåk gevinst/tap på posisjoner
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
# Overvåk posisjonstickets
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
            print(f"Åpne posisjoner: {len(update.position_tickets)}")
            print(f"Ventende ordre: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Detaljert transaksjonslogg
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
            print(f"Transaksjon: Ordre #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, Tilstand: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Flere streamer med avbrytelse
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
            print(f"[TRADE] Hendelse mottatt")

    try:
        # Kjør flere streamer samtidig
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Stopp alle etter 30 sekunder
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Bruk avbrytelseshendelse for ryddig avslutning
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
        """Vent på Ctrl+C og utløs avbrytelse"""
        try:
            await asyncio.Event().wait()  # Vent for alltid
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Opprett oppgave for håndtering av tastaturavbrudd
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Stream med støtte for avbrytelse
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nStopper streamen på en ryddig måte...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Se også

* **Kontoinfo:** [account_summary](../1.%20Account_Information/account_summary.md) - hent gjeldende kontotilstand
* **Posisjoner:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - hent øyeblikksbilde av gjeldende posisjoner
* **Symbolinfo:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - hent øyeblikksbilde av gjeldende pris
