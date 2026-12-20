# Ροή ticks συμβόλων σε πραγματικό χρόνο

> **Αίτημα:** εγγραφείτε σε δεδομένα tick σε πραγματικό χρόνο για συγκεκριμένα σύμβολα.

**Πληροφορίες API:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.SubscriptionService`
* **Ορισμός Proto:** `OnSymbolTick` (ορίζεται στο `mt5-term-api-subscriptions.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.SubscriptionService`
* **Μέθοδος:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Client χαμηλού επιπέδου (generated):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Μόνο τα βασικά

* **Τι είναι.** Stream τιμών tick σε πραγματικό χρόνο για συγκεκριμένα σύμβολα.
* **Γιατί το χρειάζεστε.** Παρακολούθηση ζωντανών τιμών, υλοποίηση στρατηγικών βασισμένων σε tick, παρακολούθηση των κινήσεων της αγοράς.
* **Υψηλή συχνότητα.** Μπορεί να παράγει πολλές ενημερώσεις ανά δευτερόλεπτο κατά την ενεργή διαπραγμάτευση.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να:

* Παρακολουθείτε τις αλλαγές τιμών για σύμβολα σε πραγματικό χρόνο
* Υλοποιήσετε στρατηγικές συναλλαγών βασισμένες σε tick
* Παρακολουθείτε τα spreads bid/ask σε πραγματικό χρόνο
* Δημιουργήσετε dashboards ζωντανών τιμών
* Εντοπίζετε άμεσα τις κινήσεις των τιμών
* Συλλέγετε δεδομένα tick για ανάλυση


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
        Subscribes to real-time tick data for specified symbols.

        Yields:
            OnSymbolTickData: Async stream of tick data responses.
        """
```

**Μήνυμα αιτήματος:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 Είσοδος

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Ονόματα συμβόλων για εγγραφή (π.χ. ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event για την ακύρωση του streaming (προαιρετικό)          |

---

## ⬆️ Έξοδος - Async Generator

Επιστρέφει έναν async generator που παράγει αντικείμενα `OnSymbolTickData`.

**Πεδία OnSymbolTickData:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Δεδομένα tick (δείτε παρακάτω)        |
| `terminal_instance_guid_id`   | `str`                     | Αναγνωριστικό της instance του terminal |

**Πεδία MrpcSubscriptionMqlTick:**

| Field         | Type                          | Description                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Όνομα συμβόλου                            |
| `time`        | `google.protobuf.Timestamp`   | Χρόνος της τελευταίας ενημέρωσης τιμής    |
| `time_msc`    | `int64`                       | Χρόνος της τελευταίας ενημέρωσης τιμής (milliseconds) |
| `bid`         | `float64`| Τρέχουσα τιμή Bid                         |
| `ask`         | `float64`| Τρέχουσα τιμή Ask                         |
| `last`        | `float64`| Τιμή της τελευταίας συναλλαγής (Last)     |
| `volume`      | `uint64` | Όγκος για την τρέχουσα τιμή Last          |
| `volume_real` | `float64`| Όγκος για την τρέχουσα τιμή Last (πραγματικός) |
| `flags`       | `uint32` | Flags του tick (ένδειξη buy/sell)         |


---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**[OnSymbolTick - Πώς λειτουργεί](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι streaming του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_stream_with_reconnect`.
* **Async generator:** η μέθοδος επιστρέφει έναν async generator - χρησιμοποιήστε `async for` για την κατανάλωση των δεδομένων.
* **Πολλαπλά σύμβολα:** μπορείτε να εγγραφείτε σε πολλαπλά σύμβολα σε ένα μόνο stream.
* **Ακύρωση:** περάστε ένα `asyncio.Event` και καλέστε `event.set()` για να σταματήσετε ομαλά το stream.
* **Υψηλή συχνότητα:** τα streams tick μπορεί να έχουν πολύ υψηλή συχνότητα - βεβαιωθείτε ότι η επεξεργασία σας είναι αποδοτική.
* **Διαχείριση πόρων:** ακυρώνετε πάντα τα streams όταν τελειώσετε, για να ελευθερώνετε πόρους.
* **Διαχείριση σφαλμάτων:** τα σφάλματα εγείρονται ως exceptions - τυλίξτε σε try/except για τη διαχείριση σφαλμάτων.
* **Διαχείριση UUID:** το UUID της instance του terminal δημιουργείται αυτόματα από τον server αν δεν παρέχεται.
  Για ρητό έλεγχο (π.χ. σε σενάρια streaming), περάστε `id_=uuid4()` στον constructor.

---

## 🔗 Παραδείγματα χρήσης

### 1) Παρακολούθηση ζωντανών ticks για EURUSD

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
        # Εγγραφή στα ticks του EURUSD
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Διακοπή του stream tick...")

    finally:
        await account.channel.close()

# Εκτέλεση
asyncio.run(monitor_ticks())
```

### 2) Παρακολούθηση πολλαπλών συμβόλων με ακύρωση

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

    # Δημιουργία event ακύρωσης
    cancel_event = asyncio.Event()

    # Διακοπή μετά από 30 δευτερόλεπτα
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nΔιακοπή του stream...")

    try:
        # Εκκίνηση του task αυτόματης ακύρωσης
        cancel_task = asyncio.create_task(auto_cancel())

        # Εγγραφή σε πολλαπλά σύμβολα
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # για ζεύγη 4 ψηφίων

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Παρακολούθηση στατιστικών spread bid-ask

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

    # Αποθήκευση στατιστικών
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Διακοπή μετά από 60 δευτερόλεπτα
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

        # Εκτύπωση στατιστικών
        print("\n=== Στατιστικά spread ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Ticks που ελήφθησαν: {len(spread_list)}")
            print(f"  Μέσο spread: {avg_spread * 10000:.1f} pips")
            print(f"  Ελάχιστο spread: {min_spread * 10000:.1f} pips")
            print(f"  Μέγιστο spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Σύστημα ειδοποιήσεων τιμών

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

    # Ορισμός ειδοποιήσεων τιμών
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

            # Έλεγχος του ανώτερου ορίου
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] Το bid του {symbol} {tick.bid:.5f} "
                          f"είναι ΠΑΝΩ ΑΠΟ {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Έλεγχος του κατώτερου ορίου
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] Το bid του {symbol} {tick.bid:.5f} "
                          f"είναι ΚΑΤΩ ΑΠΟ {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Διακοπή αν ενεργοποιηθούν όλες οι ειδοποιήσεις
            if len(triggered) == len(alerts) * 2:
                print("\nΕνεργοποιήθηκαν όλες οι ειδοποιήσεις. Διακοπή...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Καταγραφή ticks σε πραγματικό χρόνο σε CSV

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

    # Διακοπή μετά από 5 λεπτά
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Άνοιγμα του αρχείου CSV
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Εγγραφή στο CSV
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
                    print(f"Καταγράφηκαν {tick_count} ticks...")
                    csvfile.flush()  # Εγγραφή στον δίσκο

        await stop_task
        print(f"\nΣύνολο ticks που καταγράφηκαν: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Ταυτόχρονη παρακολούθηση ticks με tasks

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Επεξεργασία ticks EURUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Περιορισμός της εξόδου

async def process_gbpusd_ticks(account):
    """Επεξεργασία ticks GBPUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Περιορισμός της εξόδου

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
        # Εκτέλεση πολλαπλών streams ταυτόχρονα
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nΔιακοπή των streams...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Δείτε επίσης

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Λήψη στιγμιότυπου του τρέχοντος tick (μία φορά)
* [OnTrade](./on_trade.md) - Ροή συμβάντων συναλλαγών
* [OnPositionProfit](./on_position_profit.md) - Ροή ενημερώσεων κέρδους θέσεων
