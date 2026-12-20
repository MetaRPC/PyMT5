# MT5Account - Μέθοδοι Streaming - Επισκόπηση

> Streams σε πραγματικό χρόνο: ticks, συναλλαγές, ενημερώσεις κέρδους, αρχείο καταγραφής συναλλαγών. Χρησιμοποιήστε αυτή τη σελίδα για να επιλέξετε το κατάλληλο API για συνδρομές σε πραγματικό χρόνο.

## 📁 Τι βρίσκεται εδώ

### Ενημερώσεις τιμών σε πραγματικό χρόνο

* **[on_symbol_tick](./on_symbol_tick.md)** - stream tick σε πραγματικό χρόνο για σύμβολα.

### Συμβάντα συναλλαγών

* **[on_trade](./on_trade.md)** - αλλαγές σε θέσεις/εντολές (άνοιγμα, κλείσιμο, τροποποίηση).
* **[on_trade_transaction](./on_trade_transaction.md)** - λεπτομερές αρχείο καταγραφής συναλλαγών (πλήρες ιστορικό ελέγχου).

### Παρακολούθηση θέσεων

* **[on_position_profit](./on_position_profit.md)** - περιοδικές ενημερώσεις κέρδους/ζημίας.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - περιοδικές λίστες ticket (ελαφρύ).

---

## 📚 Βήμα προς βήμα οδηγοί

**Σημείωση:** Οι μέθοδοι streaming είναι API βασισμένα σε async generators. Δείτε τις σελίδες των επιμέρους μεθόδων για λεπτομερή παραδείγματα μοτίβων asyncio και διαχείρισης συμβάντων.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Λεπτομερή παραδείγματα streaming tick
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Μοτίβα παρακολούθησης συμβάντων συναλλαγών
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Παραδείγματα καταγραφής συναλλαγών
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - Μοτίβα παρακολούθησης P/L
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Παραδείγματα παρακολούθησης ticket

---

## 🧭 Με απλά λόγια

* **on_symbol_tick** -> **μεταδώστε ζωντανές τιμές** για σύμβολα (ενημερώσεις bid, ask, όγκου).
* **on_trade** -> **παρακολουθήστε συμβάντα συναλλαγών** (άνοιγμα/κλείσιμο/τροποποίηση θέσης).
* **on_trade_transaction** -> **λεπτομερές αρχείο καταγραφής ελέγχου** όλων των λειτουργιών συναλλαγών.
* **on_position_profit** -> **περιοδικές ενημερώσεις P/L** για ανοιχτές θέσεις.
* **on_positions_and_pending_orders_tickets** -> **περιοδικές λίστες ticket** (ελαφριά παρακολούθηση).

> Πρακτικός κανόνας: χρειάζεστε **ζωντανές τιμές** -> `on_symbol_tick`; χρειάζεστε **ειδοποιήσεις συναλλαγών** -> `on_trade`; χρειάζεστε **λεπτομερή έλεγχο** -> `on_trade_transaction`; χρειάζεστε **παρακολούθηση P/L** -> `on_position_profit`.

---

## Γρήγορη επιλογή

| Αν χρειάζεστε...                                  | Χρησιμοποιήστε                               | Επιστρέφει (async stream)          | Βασικά δεδομένα εισόδου              |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Ticks τιμών σε πραγματικό χρόνο                   | `on_symbol_tick`                            | OnSymbolTickData                   | Λίστα ονομάτων συμβόλων              |
| Ειδοποιήσεις συμβάντων συναλλαγών                 | `on_trade`                                  | OnTradeData                        | *(κανένα)*                          |
| Λεπτομερές αρχείο καταγραφής ελέγχου συναλλαγών   | `on_trade_transaction`                      | OnTradeTransactionData             | *(κανένα)*                          |
| Ενημερώσεις κέρδους/ζημίας σε πραγματικό χρόνο    | `on_position_profit`                        | OnPositionProfitData               | Διάστημα (ms), σημαία ignore_empty  |
| Αλλαγές λίστας ticket σε πραγματικό χρόνο         | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Διάστημα (ms)                   |

---

## ℹ️ Διασταυρούμενες αναφορές & παγίδες

* **Streaming = async generators** - Οι μέθοδοι επιστρέφουν async generators, χρησιμοποιήστε `async for` για την κατανάλωση των δεδομένων.
* **Ακύρωση** - Χρησιμοποιήστε `asyncio.Event` και καλέστε `event.set()` για να σταματήσετε ομαλά τα streams.
* **Async generators (όχι `await`)** - Οι μέθοδοι streaming επιστρέφουν async generators και καταναλώνονται με `async for`, δεν καλούνται με απλό `await`.
* **on_symbol_tick** - Υψηλή συχνότητα, μπορεί να παράγει πολλές ενημερώσεις ανά δευτερόλεπτο.
* **on_trade** - Ενεργοποιείται σε κάθε συμβάν συναλλαγής (άνοιγμα, κλείσιμο, τροποποίηση, διαγραφή).
* **on_trade_transaction** - Το πιο λεπτομερές, περιλαμβάνει όλους τους τύπους και τις καταστάσεις συναλλαγών.
* **on_position_profit** - Περιοδικές ενημερώσεις σε καθορισμένα διαστήματα (π.χ. κάθε 500ms).
* **Διαχείριση πόρων** - Ακυρώνετε πάντα τα streams όταν τελειώσετε, για να κλείνουν οι συνδέσεις και να ελευθερώνονται πόροι.
* **Διαχείριση σφαλμάτων** - Τα σφάλματα εγείρονται ως exceptions - τυλίξτε σε try/except για τη διαχείριση σφαλμάτων.
* **Αυτόματη επανασύνδεση** - Όλα τα streams διαθέτουν ενσωματωμένη επανασύνδεση μέσω του `execute_stream_with_reconnect`.

---

## 🟢 Ελάχιστα αποσπάσματα

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Stream ζωντανών ticks για EURUSD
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
        print("Διακοπή...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Παρακολούθηση συμβάντων συναλλαγών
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
                print(f"Νέες θέσεις: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Κλειστές θέσεις: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Παρακολούθηση κέρδους/ζημίας θέσεων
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
# Παρακολούθηση ticket θέσεων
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
            print(f"Ανοιχτές θέσεις: {len(update.position_tickets)}")
            print(f"Εκκρεμείς εντολές: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Λεπτομερές αρχείο καταγραφής συναλλαγών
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
            print(f"Συναλλαγή: Order #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, State: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Πολλαπλά streams με ακύρωση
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
            print(f"[TRADE] Ελήφθη συμβάν")

    try:
        # Εκτέλεση πολλαπλών streams ταυτόχρονα
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Διακοπή όλων μετά από 30 δευτερόλεπτα
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Χρήση event ακύρωσης για ομαλό τερματισμό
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
        """Αναμονή για Ctrl+C και ενεργοποίηση της ακύρωσης"""
        try:
            await asyncio.Event().wait()  # Αναμονή επ' αόριστον
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Δημιουργία task για τη διαχείριση της διακοπής από το πληκτρολόγιο
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Stream με υποστήριξη ακύρωσης
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nΟμαλή διακοπή του stream...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Δείτε επίσης

* **Πληροφορίες λογαριασμού:** [account_summary](../1.%20Account_Information/account_summary.md) - λήψη της τρέχουσας κατάστασης του λογαριασμού
* **Θέσεις:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - λήψη στιγμιότυπου των τρεχουσών θέσεων
* **Πληροφορίες συμβόλων:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - λήψη στιγμιότυπου της τρέχουσας τιμής
