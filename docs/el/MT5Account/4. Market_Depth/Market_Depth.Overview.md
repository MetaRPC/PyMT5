# MT5Account - Βάθος αγοράς - Επισκόπηση

> Εγγραφείτε, ανακτήστε και διαχειριστείτε δεδομένα βάθους αγοράς (DOM): παρακολουθήστε το βιβλίο εντολών, αναλύστε τη ρευστότητα, παρακολουθήστε τα επίπεδα bid/ask.

## 📁 Τι βρίσκεται εδώ

### Λειτουργίες DOM

* **[market_book_add](./market_book_add.md)** - εγγραφή στις ενημερώσεις DOM για ένα σύμβολο.
* **[market_book_get](./market_book_get.md)** - ανάκτηση των τρεχόντων δεδομένων DOM.
* **[market_book_release](./market_book_release.md)** - κατάργηση εγγραφής από τις ενημερώσεις DOM.

---

## 📚 Βήμα προς βήμα οδηγοί

**Σημείωση:** Όλες οι λειτουργίες DOM είναι async μέθοδοι. Δείτε τις σελίδες των επιμέρους μεθόδων για λεπτομερή παραδείγματα.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - Παραδείγματα εγγραφής
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - Μοτίβα ανάλυσης DOM
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Παραδείγματα καθαρισμού πόρων

---

## 🧭 Με απλά λόγια

* **market_book_add** -> **εγγραφή** στα δεδομένα αγοράς Επιπέδου 2 (βιβλίο εντολών).
* **market_book_get** -> **ανάκτηση** του τρέχοντος στιγμιότυπου DOM με τα επίπεδα bid/ask.
* **market_book_release** -> **κατάργηση εγγραφής** και απελευθέρωση πόρων όταν ολοκληρωθεί.

> Πρακτικός κανόνας: **εγγραφείτε μία φορά** με το `market_book_add`, **αντλήστε επανειλημμένα** με το `market_book_get`, **καθαρίστε** με το `market_book_release`.

---

## Γρήγορη επιλογή

| Αν χρειάζεστε...                                  | Χρησιμοποιήστε        | Επιστρέφει                 | Βασικά δεδομένα εισόδου              |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Εγγραφή στις ενημερώσεις DOM                      | `market_book_add`     | MarketBookAddData          | symbol                              |
| Λήψη στιγμιότυπου του τρέχοντος βιβλίου εντολών   | `market_book_get`     | MarketBookGetData          | symbol                              |
| Κατάργηση εγγραφής από το DOM                     | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Ανάλυση της ρευστότητας bid/ask                   | `market_book_get`     | MarketBookGetData          | symbol                              |
| Παρακολούθηση της ροής εντολών                    | `market_book_get`     | MarketBookGetData          | symbol (σε βρόχο)                   |
| Εύρεση επιπέδων υποστήριξης/αντίστασης            | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Διασταυρούμενες αναφορές & παγίδες

* **Υποστήριξη broker:** δεν παρέχουν όλοι οι brokers δεδομένα DOM - ελέγξτε με τον broker σας.
* **Απαιτείται εγγραφή:** πρέπει να καλέσετε `market_book_add` πριν από το `market_book_get`.
* **Το σύμβολο πρέπει να είναι επιλεγμένο:** βεβαιωθείτε ότι το σύμβολο βρίσκεται στο Market Watch πριν την εγγραφή.
* **Απελευθερώνετε πάντα:** καλέστε `market_book_release` όταν ολοκληρώσετε για να απελευθερώσετε πόρους.
* **Κενά δεδομένα:** επιστρέφει κενή λίστα αν δεν υπάρχουν διαθέσιμα δεδομένα DOM ή αν δεν υπάρχει εγγραφή.
* **Async μέθοδοι:** όλες οι λειτουργίες DOM είναι async - χρησιμοποιήστε `await`.
* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι διαθέτουν ενσωματωμένη επανασύνδεση μέσω του `execute_with_reconnect`.
* **Ανά σύμβολο:** εγγραφή/κατάργηση εγγραφής για κάθε σύμβολο ξεχωριστά.
* **Enum τύπου:** στο `MrpcMqlBookInfo`, οι τύποι 0 και 2 = εντολές SELL, οι τύποι 1 και 3 = εντολές BUY.
* **Πεδία όγκου:** χρησιμοποιήστε το `volume_real` (double) αντί του `volume` (int64).
* **Δεδομένα σε πραγματικό χρόνο:** το DOM ενημερώνεται σε πραγματικό χρόνο, καλέστε το `market_book_get` επανειλημμένα για παρακολούθηση.

---

## 🟢 Ελάχιστα αποσπάσματα

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Εγγραφή στο DOM
async def subscribe_dom():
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
        # Εγγραφή στο DOM του EURUSD
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Έγινε εγγραφή στο DOM του EURUSD")
        else:
            print(f"[FAILED] Δεν ήταν δυνατή η εγγραφή")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# Λήψη δεδομένων DOM
async def get_dom():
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
        # Εγγραφή πρώτα
        await account.market_book_add("EURUSD")

        # Λήψη στιγμιότυπου DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] Το EURUSD έχει {len(dom_data.mql_book_infos)} επίπεδα")

        for entry in dom_data.mql_book_infos[:5]:  # Εμφάνιση των πρώτων 5
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Κατάργηση εγγραφής από το DOM
async def unsubscribe_dom():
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
        # Εγγραφή
        await account.market_book_add("EURUSD")

        # Εκτέλεση ανάλυσης...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} επίπεδα")

        # Κατάργηση εγγραφής όταν ολοκληρωθεί
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] Το DOM απελευθερώθηκε")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Πλήρης ροή εργασίας DOM
async def dom_workflow():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # 1. Εγγραφή στο DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Δεν ήταν δυνατή η εγγραφή στο {symbol}")
            return

        print(f"[1] Έγινε εγγραφή στο DOM του {symbol}")

        # 2. Παρακολούθηση του DOM για 10 δευτερόλεπτα
        print(f"[2] Παρακολούθηση του DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Υπολογισμός της ρευστότητας
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Επίπεδα: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Κατάργηση εγγραφής
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] Το DOM απελευθερώθηκε επιτυχώς")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Ανάλυση του spread bid/ask
async def analyze_spread():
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
        symbol = "EURUSD"

        # Εγγραφή και λήψη του DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Διαχωρισμός των εντολών αγοράς και πώλησης
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Καλύτερο Bid: {best_bid.price:.5f}")
            print(f"  Καλύτερο Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # Καθαρισμός
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Παρακολούθηση πολλαπλών συμβόλων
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

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Εγγραφή σε όλα τα σύμβολα
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # Παρακολούθηση όλων των συμβόλων
        print("\n[MONITORING] DOM για όλα τα σύμβολα:")

        for _ in range(5):  # Παρακολούθηση για 5 επαναλήψεις
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Επίπεδα: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Κατάργηση εγγραφής από όλα τα σύμβολα
        print("\n[RELEASING] Όλες οι εγγραφές...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Context manager για αυτόματο καθαρισμό
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager για αυτόματο καθαρισμό της εγγραφής DOM"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Αποτυχία εγγραφής στο DOM του {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)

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
        # Το DOM απελευθερώνεται αυτόματα κατά την έξοδο
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} επίπεδα")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Εύρεση βασικών επιπέδων ρευστότητας
async def find_key_levels():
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
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Εύρεση των 5 κορυφαίων επιπέδων όγκου
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[ΒΑΣΙΚΑ ΕΠΙΠΕΔΑ] {symbol} - Τα 5 κορυφαία επίπεδα όγκου:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # Καθαρισμός
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Δείτε επίσης

* **Σύμβολα:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - προσθέστε το σύμβολο στο Market Watch πριν την εγγραφή
* **Τιμές:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - λήψη των τρεχουσών τιμών tick
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - ροή ticks σε πραγματικό χρόνο
