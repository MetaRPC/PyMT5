# MT5Account - Streaming Methods - Přehled

> Streamy v reálném čase: ticky, obchody, aktualizace zisku, protokol transakcí. Na této stránce vyberete správné API pro odběry v reálném čase.

## 📁 Co zde najdete

### Aktualizace cen v reálném čase

* **[on_symbol_tick](./on_symbol_tick.md)** - tick stream symbolů v reálném čase.

### Obchodní události

* **[on_trade](./on_trade.md)** - změny pozic/pokynů (otevřeno, zavřeno, upraveno).
* **[on_trade_transaction](./on_trade_transaction.md)** - podrobný protokol transakcí (kompletní auditní stopa).

### Monitorování pozic

* **[on_position_profit](./on_position_profit.md)** - periodické aktualizace zisku/ztráty.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - periodické seznamy ticketů (odlehčené).

---

## 📚 Podrobné návody krok za krokem

**Poznámka:** Streamovací metody jsou API založená na async generátorech. Podrobné příklady vzorů asyncio a zpracování událostí najdete na stránkách jednotlivých metod.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Podrobné příklady streamování ticků
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Vzory monitorování obchodních událostí
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Příklady protokolování transakcí
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - Vzory monitorování P/L
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Příklady sledování ticketů

---

## 🧭 Srozumitelně

* **on_symbol_tick** -> **streamování živých cen** symbolů (aktualizace bid, ask, objemu).
* **on_trade** -> **monitorování obchodních událostí** (pozice otevřena/zavřena/upravena).
* **on_trade_transaction** -> **podrobný auditní protokol** všech obchodních operací.
* **on_position_profit** -> **periodické aktualizace P/L** otevřených pozic.
* **on_positions_and_pending_orders_tickets** -> **periodické seznamy ticketů** (odlehčené monitorování).

> Praktické pravidlo: potřebujete **živé ceny** -> `on_symbol_tick`; potřebujete **upozornění na obchody** -> `on_trade`; potřebujete **podrobný audit** -> `on_trade_transaction`; potřebujete **monitorování P/L** -> `on_position_profit`.

---

## Rychlá volba

| Pokud potřebujete...                             | Použijte                                    | Vrací (async stream)               | Klíčové vstupy                      |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Cenové ticky v reálném čase                      | `on_symbol_tick`                            | OnSymbolTickData                   | Seznam názvů symbolů                |
| Upozornění na obchodní události                  | `on_trade`                                  | OnTradeData                        | *(žádné)*                           |
| Podrobný auditní protokol transakcí              | `on_trade_transaction`                      | OnTradeTransactionData             | *(žádné)*                           |
| Aktualizace zisku/ztráty v reálném čase          | `on_position_profit`                        | OnPositionProfitData               | Interval (ms), příznak ignore_empty |
| Změny seznamu ticketů v reálném čase             | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Interval (ms)                   |

---

## ℹ️ Křížové odkazy a úskalí

* **Streaming = async generátory** - Metody vracejí async generátory, k získávání dat použijte `async for`.
* **Zrušení** - Použijte `asyncio.Event` a zavolejte `event.set()` pro elegantní zastavení streamů.
* **Async generátory (ne `await`)** - Streamovací metody vracejí async generátory a konzumují se pomocí `async for`, nikoli obyčejným `await`.
* **on_symbol_tick** - Vysoká frekvence, může generovat mnoho aktualizací za sekundu.
* **on_trade** - Spouští se při každé obchodní události (otevření, zavření, úprava, smazání).
* **on_trade_transaction** - Nejpodrobnější, zahrnuje všechny typy a stavy transakcí.
* **on_position_profit** - Periodické aktualizace ve stanovených intervalech (např. každých 500 ms).
* **Správa zdrojů** - Streamy po dokončení vždy zrušte, abyste uzavřeli spojení a uvolnili zdroje.
* **Zpracování chyb** - Chyby jsou vyvolávány jako výjimky - pro zpracování chyb obalte kód do try/except.
* **Automatické opětovné připojení** - Všechny streamy mají vestavěné opětovné připojení přes `execute_stream_with_reconnect`.

---

## 🟢 Minimální úryvky

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Streamování živých ticků pro EURUSD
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
        print("Zastavuji...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Monitorování obchodních událostí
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
                print(f"Nové pozice: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Zavřené pozice: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Monitorování zisku/ztráty pozic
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
# Monitorování ticketů pozic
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
            print(f"Otevřené pozice: {len(update.position_tickets)}")
            print(f"Čekající pokyny: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Podrobný protokol transakcí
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
            print(f"Transakce: Order #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, State: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Více streamů se zrušením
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
            print(f"[TRADE] Událost přijata")

    try:
        # Spuštění více streamů souběžně
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Zastavit vše po 30 sekundách
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Použití události zrušení pro elegantní vypnutí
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
        """Čekat na Ctrl+C a spustit zrušení"""
        try:
            await asyncio.Event().wait()  # Čekat donekonečna
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Vytvořit úlohu pro zpracování přerušení z klávesnice
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Stream s podporou zrušení
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nElegantně zastavuji stream...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Viz také

* **Informace o účtu:** [account_summary](../1.%20Account_Information/account_summary.md) - získat aktuální stav účtu
* **Pozice:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - získat snímek aktuálních pozic
* **Informace o symbolu:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - získat snímek aktuální ceny
