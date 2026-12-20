# Οδηγός streaming gRPC και διαχείρισης συνδρομών

> **Πλήρης οδηγός** για την εργασία με συνδρομές σε πραγματικό χρόνο στο PyMT5

Αυτό το έγγραφο καλύπτει:

- ✅ **Πώς να εγγραφείτε σωστά** σε ροές δεδομένων αγοράς
- ✅ **Πώς να σταματάτε τις συνδρομές** χωρίς διαρροές πόρων
- ✅ **Συνηθισμένα μοτίβα** από απλά έως προχωρημένα
- ✅ **Αρχιτεκτονική** και ενσωματωμένοι μηχανισμοί ασφαλείας
- ✅ **Αντιμετώπιση προβλημάτων** και βέλτιστες πρακτικές

---

## Πίνακας περιεχομένων

1. [Γρήγορη εκκίνηση - Απλή συνδρομή](#quick-start-simple-subscription)
2. [Διαθέσιμες μέθοδοι streaming](#available-streaming-methods)
3. [Πλήρη μοτίβα (Απλά → Προχωρημένα)](#complete-patterns-simple-advanced)
4. [Πρόβλημα: Γιατί οι ροές χρειάζονται διαχείριση](#problem-why-streams-need-management)
5. [Λύσεις και βέλτιστες πρακτικές](#solutions-and-best-practices)
6. [Προχωρημένα παραδείγματα με Enums](#advanced-examples-with-enums)
7. [Πολλαπλές ταυτόχρονες ροές](#multiple-concurrent-streams)
8. [Αρχιτεκτονική και ασφάλεια](#architecture-notes)
9. [Αντιμετώπιση προβλημάτων](#troubleshooting-and-async-task-leaks)

---

## Γρήγορη εκκίνηση - Απλή συνδρομή

### 1️⃣ Το απλούστερο μοτίβο (Αυτόματο timeout)

**Χρησιμοποιήστε το asyncio.wait_for** - σταματά αυτόματα μετά τη λήξη του χρόνου:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Ρύθμιση σύνδεσης
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Ροή για 10 δευτερόλεπτα - σταματά αυτόματα!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Η ροή ολοκληρώθηκε")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")

asyncio.run(main())
```

**Πότε να το χρησιμοποιήσετε:** Γρήγορα παραδείγματα, δοκιμές, σύντομες συνεδρίες παρακολούθησης

---

### 2️⃣ Μοτίβο χειροκίνητου ελέγχου

**Για πλήρη έλεγχο** - εσείς αποφασίζετε πότε θα σταματήσετε:

```python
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

    # ✅ Δημιουργία event ακύρωσης
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Τιμή: {tick.bid:.5f}")

    # Έναρξη παρακολούθησης στο παρασκήνιο
    monitor_task = asyncio.create_task(monitor_prices())

    # ... εκτέλεση άλλης εργασίας ...

    # Διακοπή όταν χρειαστεί
    await asyncio.sleep(5)
    cancel_event.set()  # Σήμα διακοπής της ροής
    await asyncio.sleep(0.5)  # Χρόνος για καθαρισμό της ροής

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")

asyncio.run(main())
```

**Πότε να το χρησιμοποιήσετε:** Μακροχρόνια παρακολούθηση, υπηρεσίες παρασκηνίου, εφαρμογές παραγωγής

---

## Διαθέσιμες μέθοδοι streaming

### MT5Account (Ροές χαμηλού επιπέδου)

Όλες οι μέθοδοι streaming επιστρέφουν **async generators** που παράγουν (yield) αντικείμενα δεδομένων.

| Μέθοδος | Περιγραφή | Επιστρέφει (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Ticks τιμών σε πραγματικό χρόνο για σύμβολα | `OnSymbolTickData` |
| `on_trade()` | Γεγονότα συναλλαγών (εντολές εκτελεσμένες, τροποποιημένες κ.λπ.) | `OnTradeData` |
| `on_position_profit()` | Ενημερώσεις P&L θέσεων | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Tickets εντολών/θέσεων | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Γεγονότα συναλλαγών χαμηλού επιπέδου | `OnTradeTransactionData` |

**Όλες υποστηρίζουν την παράμετρο `cancellation_event` για ομαλή διακοπή!**

**Τεκμηρίωση:**

- [Streaming Methods Overview](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Παραδείγματα:**

- `examples/1_lowlevel/03_streaming_methods.py` - Παραδείγματα streaming χαμηλού επιπέδου

- `examples/2_service/05_service_streaming.py` - Παραδείγματα streaming μεσαίου επιπέδου

---

## Πλήρη μοτίβα (Απλά → Προχωρημένα)

### Μοτίβο 1: Γρήγορο παράδειγμα (5-10 δευτερόλεπτα)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ Αυτόματο timeout - ιδανικό για δοκιμές
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")

asyncio.run(quick_stream_example())
# Σταματά μετά από 5 ticks ή 10 δευτερόλεπτα αυτόματα ✅
```

---

### Μοτίβο 2: Streaming με όριο γεγονότων

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"Μέγιστα γεγονότα ({max_events}) συμπληρώθηκαν - διακοπή")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Αναμονή για ομαλό καθαρισμό
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")

asyncio.run(event_limited_streaming())
```

---

### Μοτίβο 3: Διακοπή βάσει συνθήκης

```python
async def condition_based_stop():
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

    try:
        # ✅ Διακοπή όταν ικανοποιηθεί συγκεκριμένη συνθήκη
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Τιμή: {tick.bid:.5f}")

            # Διακοπή αν η τιμή ξεπεράσει το όριο
            if tick.bid > 1.10000:
                print("Η τιμή-στόχος επιτεύχθηκε!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")

asyncio.run(condition_based_stop())
```

---

### Μοτίβο 4: Υπηρεσία παρασκηνίου με χειροκίνητο έλεγχο

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Έναρξη παρακολούθησης στο παρασκήνιο"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Εσωτερικός βρόχος παρακολούθησης"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Επεξεργασία κάθε tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Η λογική σας εδώ...

    async def stop(self):
        """Ομαλή διακοπή παρακολούθησης"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Χρόνος για καθαρισμό
            await self.task

# Χρήση:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("Παρακολούθηση... Πατήστε Ctrl+C για διακοπή")
    await asyncio.sleep(30)  # Παρακολούθηση για 30 δευτερόλεπτα

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")

asyncio.run(main())
```

---

## Πρόβλημα: Γιατί οι ροές χρειάζονται διαχείριση

Κατά την εργασία με gRPC streaming στο PyMT5, η κατανόηση του κύκλου ζωής της ροής είναι κρίσιμη:

**Οι συνδρομές ροών** (`on_symbol_tick`, `on_trade` κ.λπ.) είναι **ενεργά async tasks με συνδέσεις δικτύου** που συνεχίζουν να τρέχουν μέχρι να σταματήσουν ρητά.

---

## Επεξήγηση του προβλήματος

### Τι συμβαίνει χωρίς σωστό καθαρισμό

```python
# ❌ ΚΑΚΟ: Η ροή συνεχίζει να τρέχει για πάντα
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ ΠΡΟΒΛΗΜΑ: Η ροή τρέχει ακόμα στο παρασκήνιο!
                   # ❌ ΠΡΟΒΛΗΜΑ: Η σύνδεση gRPC δεν έκλεισε!

    # ❌ Η ροή συνεχίζει να καταναλώνει πόρους
    # ❌ Η σύνδεση δικτύου παραμένει ανοιχτή
    # ❌ Η μνήμη συσσωρεύεται σταδιακά
```

**Αποτέλεσμα:**

- Το async task παρασκηνίου συνεχίζει να καταναλώνει πόρους
- Το τερματικό MT5 συνεχίζει να στέλνει ενημερώσεις
- **Διαρροή async task** - τα tasks συσσωρεύονται στο event loop
- Η σύνδεση δικτύου παραμένει ανοιχτή
- Πολλές εγκαταλελειμμένες ροές = **σοβαρή διαρροή πόρων**

---

## Λύσεις και βέλτιστες πρακτικές

## Λύση 1: Χρησιμοποιείτε πάντα το cancellation_event ✅

### Μοτίβο 1: Δημιουργήστε το cancellation_event νωρίς

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ ΚΡΙΣΙΜΟ: Δημιουργία event ακύρωσης
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Πέρασμα στη ροή
        ):
            tick = tick_data.symbol_tick
            print(f"Τιμή: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ ΣΩΣΤΟ: Σήμα διακοπής
                break

    finally:
        # ✅ ΚΡΙΣΙΜΟ: Δώστε χρόνο στη ροή να καθαρίσει
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")

asyncio.run(proper_cancellation())
```

### Μοτίβο 2: Timeout με asyncio.wait_for

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"Τιμή: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Σταματά αυτόματα μετά από 30 δευτερόλεπτα
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Η ροή έφτασε στο timeout")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")

asyncio.run(timeout_pattern())
```

---

## Λύση 2: Καθαρίζετε πάντα στο μπλοκ finally ✅

**ΚΡΙΣΙΜΟ:** Αποσυνδέεστε πάντα και περιμένετε τον καθαρισμό της ροής

### ✅ ΣΩΣΤΟ - Σωστός καθαρισμός

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Επεξεργασία δεδομένων...
            pass

    finally:
        # ✅ ΚΡΙΣΙΜΟ: Σωστή ακολουθία καθαρισμού
        # Βήμα 1: Σήμα διακοπής σε όλες τις ροές
        cancel_event.set()

        # Βήμα 2: Αναμονή για ομαλό καθαρισμό (0.5-1.0 δευτερόλεπτα)
        await asyncio.sleep(0.5)

        # Βήμα 3: Κλείσιμο του καναλιού gRPC
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")

asyncio.run(proper_cleanup())
```

---

## Συνηθισμένα λάθη στο streaming

### ❌ Λάθος 1: Χωρίς event ακύρωσης

```python
# ❌ ΛΑΘΟΣ: Δεν υπάρχει τρόπος ομαλής διακοπής της ροής
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Αν θέλετε να σταματήσετε - ΔΕΝ ΜΠΟΡΕΙΤΕ να σταματήσετε ομαλά!
```

**Διόρθωση:**
```python
# ✅ ΣΩΣΤΟ: Μπορείτε να σταματήσετε ομαλά οποιαδήποτε στιγμή
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Τώρα μπορείτε να καλέσετε cancel_event.set() για διακοπή
```

---

### ❌ Λάθος 2: Break χωρίς καθαρισμό

```python
# ❌ ΛΑΘΟΣ: Το break δεν καθαρίζει τους πόρους
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Η ροή τρέχει ακόμα!

    # ❌ Χωρίς καθαρισμό - διαρροή πόρων!
```

**Διόρθωση:**
```python
# ✅ ΣΩΣΤΟ: Σωστός καθαρισμός στο finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ Χρόνος καθαρισμού
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")
```

---

### ❌ Λάθος 3: Χωρίς disconnect

```python
# ❌ ΛΑΘΟΣ: Το κανάλι δεν κλείνει ποτέ
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Επεξεργασία...
        pass

    # ❌ Ξεχάσατε το disconnect - διαρροή σύνδεσης!
```

**Διόρθωση:**
```python
# ✅ ΣΩΣΤΟ: Πάντα disconnect στο finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Επεξεργασία...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ ΚΡΙΣΙΜΟ: κλείνει το κανάλι gRPC
```

---

## Προχωρημένα παραδείγματα με Enums

### Παράδειγμα 1: Φιλτράρισμα γεγονότων συναλλαγών κατά τύπο

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Παρακολούθηση γεγονότων συναλλαγών και φιλτράρισμα κατά τύπο με enums protobuf.
    Δείχνει πώς να εργαστείτε με το SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Χρήση enums protobuf για φιλτράρισμα
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Παρακολούθηση συναλλαγών (φιλτραρισμένες κατά τύπο)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Φιλτράρισμα κατά τύπο συναλλαγής με enums
                if tx.type == ORDER_ADD:
                    print(f"[ΝΕΑ ΕΝΤΟΛΗ] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Price={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ΕΝΤΟΛΗ ΔΙΑΓΡΑΦΗΚΕ] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[ΝΕΑ ΣΥΝΑΛΛΑΓΗ] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Price={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")

asyncio.run(filter_trade_events())
```

---

### Παράδειγμα 2: Ταξινόμηση και φιλτράρισμα θέσεων κατά κέρδος

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Παρακολούθηση κερδών θέσεων και ταξινόμηση κατά P&L.
    Δείχνει προχωρημένη επεξεργασία δεδομένων με streaming.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Παρακολούθηση θέσεων (ταξινομημένες κατά κέρδος)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Συλλογή όλων των ενημερωμένων θέσεων
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Ταξινόμηση κατά κέρδος (φθίνουσα - πρώτα οι νικητές)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] Σύνολο θέσεων: {len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'Profit':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ Εμφάνιση των 5 κορυφαίων νικητών και των 5 κορυφαίων χαμένων
            for pos in positions_sorted[:5]:  # Top 5 νικητές
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... παραλείπονται οι ενδιάμεσες θέσεις ...")

            for pos in positions_sorted[-5:]:  # Top 5 χαμένοι
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Υπολογισμός στατιστικών
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Συνολικό P&L: {total_profit:+.2f} | Νικητές: {winners} | Χαμένοι: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Παράδειγμα 3: Φιλτράρισμα εντολών κατά κατάσταση και τύπο

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Παρακολούθηση γεγονότων συναλλαγών και φιλτράρισμα εντολών κατά κατάσταση και τύπο.
    Δείχνει σύνθετο φιλτράρισμα με χρήση πολλαπλών enums.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Ορισμός τιμών enum για φιλτράρισμα
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Παρακολούθηση εκκρεμών εντολών (φιλτραρισμένες κατά κατάσταση)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Επεξεργασία νέων εντολών - φιλτράρισμα μόνο εκκρεμών limit εντολών
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[ΝΕΑ ΕΚΚΡΕΜΗΣ] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Επεξεργασία εντολών με αλλαγή κατάστασης - εμφάνιση μόνο filled ή cancelled
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] Η εντολή #{current.ticket} εκτελέστηκε: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] Η εντολή #{current.ticket} ακυρώθηκε: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Παράδειγμα 4: Συνάθροιση ticks πολλαπλών συμβόλων με ταξινόμηση

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Συνάθροιση ticks από πολλαπλά σύμβολα και ταξινόμηση κατά spread.
    Δείχνει προχωρημένη επεξεργασία δεδομένων με πολλαπλά σύμβολα.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Παρακολούθηση του τελευταίου tick για κάθε σύμβολο
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Παρακολούθηση {len(symbols)} συμβόλων, ταξινόμηση κατά spread...")
        print("-" * 80)

        update_interval = 5  # Εμφάνιση ταξινομημένων αποτελεσμάτων κάθε 5 ticks
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Ενημέρωση του τελευταίου tick για το σύμβολο
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Κάθε N ticks, εμφάνιση ταξινομημένης σύνοψης
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Σύνοψη ticks (ταξινομημένα κατά spread):")
                print("-" * 80)
                print(f"{'Rank':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ Υπολογισμός spreads και ταξινόμηση
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Ταξινόμηση κατά spread (αύξουσα - πρώτα τα στενότερα)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Εμφάνιση ταξινομημένων αποτελεσμάτων
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # Για ζεύγη 4 digits
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Σύνολο ληφθέντων ticks: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Πολλαπλές ταυτόχρονες ροές

### Παράδειγμα: Εκτέλεση πολλαπλών ροών ταυτόχρονα

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Εκτέλεση πολλαπλών μεθόδων streaming ταυτόχρονα.
    Δείχνει σωστή διαχείριση πολλαπλών ροών.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Ένα event ακύρωσης για ΟΛΕΣ τις ροές
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Παρακολούθηση δεδομένων tick"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """Παρακολούθηση γεγονότων συναλλαγών"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Ελήφθη γεγονός: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """Παρακολούθηση κερδών θέσεων"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} θέσεις ενημερώθηκαν")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """Αυτόματη διακοπή μετά τη διάρκεια"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Αυτόματη διακοπή μετά από {duration} δευτερόλεπτα...")
        cancel_event.set()

    try:
        print("Έναρξη πολλαπλών ταυτόχρονων ροών...")
        print("-" * 60)

        # ✅ Εκτέλεση όλων των ροών ταυτόχρονα
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Διακοπή όλων μετά από 30 δευτερόλεπτα
        )

    finally:
        # ✅ Βεβαιωθείτε ότι το event ακύρωσης έχει οριστεί
        cancel_event.set()

        # ✅ Αναμονή για καθαρισμό όλων των ροών
        await asyncio.sleep(0.5)

        # ✅ Αποσύνδεση (κλείνει το κανάλι)
        try:
            await account.disconnect()
            print("[DONE] Όλες οι ροές σταμάτησαν ομαλά")
        except Exception as e:
            print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Σημειώσεις αρχιτεκτονικής

### Πώς λειτουργεί το Python streaming στο MT5Account

**🔑 Κρίσιμη κατανόηση:**

**ΟΛΕΣ οι μέθοδοι streaming** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) χρησιμοποιούν εσωτερικά τον **ίδιο κρυφό μηχανισμό**: `execute_stream_with_reconnect`.

Γι' αυτό:
- Η συμπεριφορά του while loop ισχύει για **ΟΛΕΣ** τις λειτουργίες streaming
- Ο μηχανισμός `cancellation_event` απαιτείται για **ΟΛΕΣ** τις μεθόδους streaming
- Οι κανόνες καθαρισμού πόρων είναι **πανομοιότυποι** για όλες τις λειτουργίες streaming

**Οι χρήστες δεν το βλέπουν αυτό άμεσα** - όταν καλείτε το `account.on_symbol_tick()`, εσωτερικά καλεί το `execute_stream_with_reconnect` που περιέχει τον ατέρμονα βρόχο επανασύνδεσης.

**Ροή δεδομένων:**

```
Κώδικας χρήστη (async for loop)
    ↓
Async generator (παράγει δεδομένα)
    ↓
execute_stream_with_reconnect (async task παρασκηνίου)
    ↓
gRPC ClientStream
    ↓
Δίκτυο (προς το τερματικό MT5)
```

**Διάδοση ακύρωσης:**
```
Κώδικας χρήστη → cancellation_event → async generator → κλήση gRPC → Δίκτυο
```

**Όταν ορίζετε το cancellation_event:**

1. Ο χρήστης καλεί `cancel_event.set()` στον κώδικά του
2. Ο while loop ελέγχει τη συνθήκη στην επόμενη επανάληψη:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Μετά το .set() → και οι δύο συνθήκες False → ο βρόχος ΣΤΑΜΑΤΑ
   ```
3. Η τρέχουσα επανάληψη ολοκληρώνεται (το async for παράγει τα τελευταία δεδομένα)
4. Εκτελείται το μπλοκ `finally` → το `stream.cancel()` κλείνει τη ροή gRPC ✅
5. Ο βρόχος διακόπτεται (δεν δημιουργούνται νέες ροές)
6. Η σύνδεση δικτύου κλείνει
7. Οι πόροι απελευθερώνονται ✅

**Βασική διαπίστωση:** Ο while loop ελέγχει το `cancellation_event.is_set()` **σε κάθε επανάληψη**. Η κλήση του `.set()` κάνει τον βρόχο να εξέλθει αφού ολοκληρωθεί η τρέχουσα ροή.

### Μηχανισμός καθαρισμού του MT5Account

⚠️ **Σημαντικό:** Αυτός ο μηχανισμός είναι **εσωτερικός σε ΟΛΕΣ τις μεθόδους streaming**. Όταν καλείτε οποιαδήποτε μέθοδο streaming (`on_symbol_tick`, `on_trade` κ.λπ.), στην πραγματικότητα χρησιμοποιείτε το `execute_stream_with_reconnect` στο παρασκήνιο.

Η μέθοδος `execute_stream_with_reconnect` διαθέτει ενσωματωμένη λογική επανασύνδεσης με αυτόματο καθαρισμό ροών:

```python
# Στο MT5Account (πραγματική δομή)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ ΚΡΙΣΙΜΟ: Ατέρμων βρόχος επανασύνδεσης
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Παράδοση δεδομένων στον χρήστη
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Σφάλμα δικτύου → προσπάθεια επανασύνδεσης
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ ΠΑΝΤΑ κλείνει την τρέχουσα ροή gRPC

        # Λογική επανασύνδεσης
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Ο βρόχος συνεχίζεται → δημιουργεί ΝΕΑ ροή
        else:
            break  # Έξοδος μόνο εδώ
```

**Τι σημαίνει αυτό:**

✅ **Τι ΚΑΝΕΙ:**
- Κλείνει την τρέχουσα ροή gRPC αυτόματα (στο μπλοκ `finally`)
- Χειρίζεται σφάλματα δικτύου με αυτόματη επανασύνδεση
- Καθαρίζει τους πόρους για κάθε μεμονωμένη ροή

⚠️ **Τι ΔΕΝ ΚΑΝΕΙ:**
- **Δεν σταματά τον βρόχο επανασύνδεσης** χωρίς `cancellation_event`
- **Δεν αποτρέπει τη δημιουργία νέων ροών**

**Κρίσιμη κατανόηση:**

```python
# ❌ ΧΩΡΙΣ cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Χωρίς cancellation_event!
    if count >= 10:
        break  # Ο χρήστης κάνει break → η τρέχουσα ροή κλείνει ✅
                # ΑΛΛΑ ο while loop συνεχίζεται → δημιουργεί ΝΕΑ ροή ❌
                # → ΔΙΑΡΡΟΗ: η ορφανή ροή συνεχίζει να τρέχει

# ✅ ΜΕ cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Σταματά τον while loop ✅
        break               # Η τρέχουσα ροή κλείνει ✅
                            # → ΚΑΘΑΡΟ: δεν δημιουργούνται νέες ροές
```

**Συμπέρασμα:**

- ✅ Το `stream.cancel()` καθαρίζει την **τρέχουσα** ροή
- ❌ **Μόνο** το `cancellation_event.set()` σταματά τον **while loop επανασύνδεσης**
- 🔑 **Πώς λειτουργεί**: το `while cancellation_event is None or not cancellation_event.is_set()` ελέγχει σε κάθε επανάληψη
- 🔴 **Χωρίς cancellation_event** → η συνθήκη while είναι πάντα True → ο βρόχος τρέχει για πάντα → **ΔΙΑΡΡΟΗ**
- 🔴 **Με cancellation_event αλλά χωρίς .set()** → η συνθήκη while παραμένει True → ο βρόχος τρέχει για πάντα → **ΔΙΑΡΡΟΗ**
- ✅ **Με cancellation_event.set()** → η συνθήκη while γίνεται False → ο βρόχος σταματά → **ΚΑΘΑΡΟ**
- ✅ **ΠΡΕΠΕΙ να καλέσετε το `disconnect()`** για να απελευθερώσετε τη σύνδεση gRPC (κλείνει το κανάλι)

---

## Συστάσεις

### ✅ ΚΑΝΤΕ:

1. **Χρησιμοποιείτε πάντα το `cancellation_event`** με τις μεθόδους streaming
2. **Καλείτε πάντα το `cancel_event.set()`** πριν την έξοδο
3. **Χρησιμοποιείτε πάντα μπλοκ `try/finally`** για τον καθαρισμό
4. **Περιμένετε πάντα 0.5-1.0 δευτερόλεπτα** μετά τον ορισμό του cancellation_event
5. **Αποσυνδέεστε πάντα** στο μπλοκ finally: `await account.disconnect()`
6. **Χρησιμοποιήστε το `asyncio.wait_for()`** για αυτόματα timeouts
7. **Χρησιμοποιήστε το `asyncio.gather()`** για εκτέλεση πολλαπλών ροών ταυτόχρονα

### ❌ ΜΗΝ:

1. **Μην ξεκινάτε ποτέ streaming χωρίς cancellation_event**
2. **Μην κάνετε ποτέ break από τον βρόχο χωρίς να ορίσετε το cancellation_event**
3. **Μην ξεχνάτε ποτέ το μπλοκ finally** με κώδικα καθαρισμού
4. **Μην παραλείπετε ποτέ την περίοδο αναμονής** μετά την ακύρωση
5. **Μην αφήνετε ποτέ το κανάλι ανοιχτό** μετά το streaming
6. **Μην αγνοείτε ποτέ τις εξαιρέσεις** από τις ροές

---

## Αντιμετώπιση προβλημάτων και διαρροές async tasks

### Έλεγχος για διαρροές tasks

```python
import asyncio

async def check_task_leaks():
    # Πριν το streaming
    before = len(asyncio.all_tasks())
    print(f"Tasks πριν: {before}")

    # Ο κώδικας streaming σας εδώ...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Προειδοποίηση αποσύνδεσης: {e}")

    # Μετά το streaming (περιμένετε λίγο για τον καθαρισμό)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Tasks μετά: {after}")
    print(f"Tasks που διέρρευσαν: {after - before}")
    # Θα πρέπει να είναι 0-1 αν έγινε σωστός καθαρισμός

asyncio.run(check_task_leaks())
```

### Αποσφαλμάτωση εκκρεμών tasks

```python
import asyncio

async def debug_pending_tasks():
    # Λήψη όλων των tasks
    tasks = asyncio.all_tasks()

    print(f"Σύνολο εκκρεμών tasks: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Done: {task.done()}")
        if not task.done():
            print(f"  ⚠️  ΤΡΕΧΕΙ ΑΚΟΜΑ!")
        print()
```

### Συνηθισμένα μοτίβα διαρροής

1. **Μη χρήση του cancellation_event:**
   ```python
   # ❌ Διαρροή: η ροή δεν σταματά ποτέ
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Ξεχάσατε την παράμετρο cancellation_event
       pass
   ```

2. **Μη ορισμός του cancellation_event:**
   ```python
   # ❌ Διαρροή: η ροή συνεχίζει να τρέχει μετά το break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Ξεχάσατε το cancel_event.set()
   ```

3. **Μη κλείσιμο του καναλιού:**
   ```python
   # ❌ Διαρροή: η σύνδεση παραμένει ανοιχτή
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Ξεχάσατε το await account.disconnect()
   ```

---

## Δείτε επίσης

* **[Streaming Methods Overview](../MT5Account/MT5Account.Master.Overview.md)** - Πλήρης τεκμηρίωση μεθόδων streaming
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Αναφορά streaming ticks
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - Αναφορά γεγονότων συναλλαγών
* **[Python asyncio documentation](https://docs.python.org/3/library/asyncio.html)** - Επίσημος οδηγός asyncio
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - Επίσημος οδηγός gRPC Python

---

**Θυμηθείτε:** Οι ροές είναι ισχυρά εργαλεία για δεδομένα αγοράς σε πραγματικό χρόνο, αλλά απαιτούν σωστή διαχείριση του κύκλου ζωής. Κατακτήστε το cancellation_event, καθαρίζετε πάντα στα μπλοκ finally, και ο κώδικας streaming σας θα είναι ανθεκτικός και χωρίς διαρροές. Καλό streaming! 🚀
