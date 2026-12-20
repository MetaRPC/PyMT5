# MT5Account: fluxuri de date

> Urmărește în timp real cotațiile, evenimentele de tranzacționare, profitul pozițiilor și jurnalul tranzacțiilor. Alege metoda în funcție de datele de care ai nevoie.

## 📁 Metode disponibile

### Cotații în timp real

* **[on_symbol_tick](./on_symbol_tick.md)** — transmite cotații noi pentru instrumentele selectate.

### Evenimente de tranzacționare

* **[on_trade](./on_trade.md)** — urmărește deschiderea, închiderea și modificarea pozițiilor și a ordinelor.
* **[on_trade_transaction](./on_trade_transaction.md)** — transmite evenimente detaliate pentru jurnal și audit.

### Monitorizarea pozițiilor

* **[on_position_profit](./on_position_profit.md)** — transmite actualizări periodice ale profitului și pierderii.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** — transmite periodic liste compacte de identificatori.

---

## 📚 Tutoriale pas cu pas

Metodele de streaming folosesc generatoare asincrone. Tutorialele explică lucrul cu `asyncio` și tratarea evenimentelor.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** — exemple detaliate de citire a cotațiilor.
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** — exemple de monitorizare a evenimentelor de tranzacționare.
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** — exemple de jurnalizare a tranzacțiilor.
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** — exemple de monitorizare a profitului și pierderii.
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** — exemple de urmărire a identificatorilor.

---

## 🧭 Pe scurt

* **on_symbol_tick** — urmărește prețurile Bid și Ask și actualizările de volum.
* **on_trade** — urmărește evenimente precum deschiderea, închiderea sau modificarea unei poziții.
* **on_trade_transaction** — înregistrează în detaliu operațiunile de tranzacționare.
* **on_position_profit** — citește periodic rezultatul nerealizat al pozițiilor deschise.
* **on_positions_and_pending_orders_tickets** — citește periodic doar identificatorii ordinelor și ai pozițiilor.

> Alege `on_symbol_tick` pentru cotații, `on_trade` pentru notificări, `on_trade_transaction` pentru audit și `on_position_profit` pentru monitorizarea rezultatelor.

---

## Alegerea metodei

| Dacă ai nevoie de | Metodă | Tipul datelor din flux | Parametri principali |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Cotații în timp real | `on_symbol_tick` | `OnSymbolTickData` | Lista instrumentelor |
| Notificări despre evenimente de tranzacționare | `on_trade` | `OnTradeData` | Niciunul |
| Jurnal detaliat de tranzacții | `on_trade_transaction` | `OnTradeTransactionData` | Niciunul |
| Actualizări ale profitului și pierderii | `on_position_profit` | `OnPositionProfitData` | Intervalul în milisecunde și `ignore_empty` |
| Modificări ale listelor de identificatori | `on_positions_and_pending_orders_tickets` | `OnPositionsAndPendingOrdersTicketsData` | Intervalul în milisecunde |

---

## ℹ️ Detalii de utilizare

* **Generatoare asincrone:** Parcurge datele cu `async for`.
* **Anulare:** Transmite un `asyncio.Event` și apelează `event.set()` pentru a semnala oprirea fluxului.
* **Apelare:** Folosește direct rezultatul metodei în bucla `async for`.
* **on_symbol_tick** poate furniza multe actualizări pe secundă.
* **on_trade** transmite evenimente de deschidere, închidere, modificare și anulare.
* **on_trade_transaction** include tipurile și stările operațiunilor pentru analiza detaliată.
* **on_position_profit** furnizează actualizări periodice, de exemplu la fiecare 500 ms.
* **Resurse:** Oprește fluxurile la final pentru a elibera resursele.
* **Erori:** Tratează excepțiile din flux într-un bloc `try/except`.
* **Reconectare:** Fluxurile folosesc `execute_stream_with_reconnect` pentru restabilirea conexiunii.

---

## 🟢 Exemple scurte

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Urmărește fluxul de cotații pentru EURUSD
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
        print("Opresc fluxul...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Urmărește evenimentele de tranzacționare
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
                print(f"Poziții noi: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Poziții închise: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Urmărește profitul și pierderea pozițiilor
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
# Urmărește identificatorii pozițiilor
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
            print(f"Poziții deschise: {len(update.position_tickets)}")
            print(f"Ordine în așteptare: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Înregistrează detaliile tranzacțiilor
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
            print(f"Tranzacție: ordinul nr. {tx.order_ticket}, "
                  f"execuția nr. {tx.deal_ticket}, stare: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Rulează mai multe fluxuri cu un semnal de anulare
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
            print(f"[COTAȚIE] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRANZACȚII] Eveniment primit")

    try:
        # Rulează fluxurile simultan
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Oprește toate fluxurile după 30 de secunde
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Folosește un eveniment de anulare pentru oprirea controlată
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
        """Așteaptă Ctrl+C și semnalează anularea."""
        try:
            await asyncio.Event().wait()  # Așteaptă fără termen-limită
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Pornește sarcina care gestionează întreruperea de la tastatură
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Citește fluxul cu posibilitatea de a-l anula
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nOpresc fluxul...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Vezi și

* **Cont:** [account_summary](../1.%20Account_Information/account_summary.md) — consultă starea curentă a contului.
* **Poziții:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) — consultă pozițiile deschise.
* **Instrumente:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) — citește ultima cotație.
