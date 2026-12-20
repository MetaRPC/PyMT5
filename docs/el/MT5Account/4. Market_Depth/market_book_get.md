# Λήψη δεδομένων Βάθους αγοράς

> **Αίτημα:** Ανάκτηση των τρεχόντων δεδομένων Βάθους αγοράς (βιβλίο εντολών) για ένα εγγεγραμμένο σύμβολο.

**Πληροφορίες API:**

* **Python API:** `MT5Account.market_book_get(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.MarketInfo`
* **Ορισμός Proto:** `MarketBookGet` (ορίζεται στο `mt5-term-api-market-info.proto`)
* **Enums σε αυτή τη μέθοδο:** 1 enum με 4 constants (1 έξοδος)

### RPC

* **Υπηρεσία:** `mt5_term_api.MarketInfo`
* **Μέθοδος:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Client χαμηλού επιπέδου (generated):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        Λαμβάνει τα τρέχοντα δεδομένα Βάθους αγοράς (DOM) για ένα σύμβολο.

        Returns:
            MarketBookGetData: Μια λίστα με τις καταχωρήσεις βιβλίου για το DOM του συμβόλου.
        """
```

**Μήνυμα αιτήματος:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Είσοδος

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Όνομα συμβόλου (π.χ. "EURUSD")                 |
| `deadline`           | `Optional[datetime]`           | Προθεσμία για τη λειτουργία (προαιρετικό)      |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event για την ακύρωση του αιτήματος (προαιρετικό) |

---

## ⬆️ Έξοδος

Επιστρέφει ένα αντικείμενο `MarketBookGetData`.

**Πεδία MarketBookGetData:**

| Field                  | Type                     | Description                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Λίστα καταχωρήσεων βιβλίου εντολών    |

**Πεδία MrpcMqlBookInfo:**

| Field                  | Type      | Description                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Τύπος εντολής (enum)                 |
| `price`                | `double`  | Επίπεδο τιμής                         |
| `volume`               | `int64`   | Όγκος σε lots (legacy)               |
| `volume_real`          | `double`  | Πραγματικός όγκος σε lots             |

---

## 🧱 Σχετικά enums (από το proto)

### `BookType`

Χρησιμοποιείται στο `MrpcMqlBookInfo` για να υποδείξει τον τύπο της καταχώρησης βιβλίου εντολών.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Εντολή πώλησης                        |
| `BOOK_TYPE_BUY`         | 1     | Εντολή αγοράς                         |
| `BOOK_TYPE_SELL_MARKET` | 2     | Εντολή πώλησης στην τιμή αγοράς        |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Εντολή αγοράς στην τιμή αγοράς         |

**Χρήση:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Πρόσβαση στις τιμές του enum
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Μόνο τα βασικά

* **Τι είναι.** Ανακτά τα τρέχοντα δεδομένα αγοράς Επιπέδου 2 (βιβλίο εντολών) για ένα σύμβολο.
* **Γιατί το χρειάζεστε.** Αναλύστε το βάθος αγοράς, τη ρευστότητα bid/ask και τη ροή εντολών.
* **Απαιτείται εγγραφή.** Πρέπει να καλέσετε πρώτα το `market_book_add`.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να:

* Λάβετε το τρέχον στιγμιότυπο DOM
* Αναλύσετε τα επίπεδα ρευστότητας bid/ask
* Παρακολουθήσετε το βάθος του βιβλίου εντολών
* Εντοπίσετε ζώνες υποστήριξης/αντίστασης
* Υπολογίσετε τον όγκο στα επίπεδα τιμών
* Εντοπίσετε μεγάλες εντολές (ανίχνευση iceberg)
* Αναλύσετε τη μικροδομή της αγοράς

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**[MarketBookGet - Πώς λειτουργεί](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_with_reconnect`.
* **Απαιτείται εγγραφή:** πρέπει να καλέσετε `market_book_add` πριν από αυτή τη μέθοδο.
* **Κενά δεδομένα:** επιστρέφει κενή λίστα αν δεν υπάρχουν διαθέσιμα δεδομένα DOM.
* **Υποστήριξη broker:** δεν παρέχουν όλοι οι brokers δεδομένα DOM.
* **Στιγμιότυπο σε πραγματικό χρόνο:** επιστρέφει την τρέχουσα κατάσταση τη στιγμή του αιτήματος.
* **Πεδία όγκου:** χρησιμοποιήστε το `volume_real` (double) αντί του `volume` (int64).
* **Επίπεδα τιμών:** ταξινομημένα κατά τιμή (καλύτερο bid/ask πρώτα).

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη των τρεχόντων δεδομένων DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # Πρώτα, εγγραφείτε στο DOM
        await account.market_book_add("EURUSD")

        # Λήψη των δεδομένων DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] Βάθος αγοράς EURUSD:")
        print(f"Σύνολο επιπέδων: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Τύπος':<10} {'Τιμή':<15} {'Όγκος':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Εμφάνιση των πρώτων 10 επιπέδων
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Ανάλυση του spread bid/ask

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

        if not dom_data.mql_book_infos:
            print(f"[WARNING] Δεν υπάρχουν διαθέσιμα δεδομένα DOM για {symbol}")
            return

        # Διαχωρισμός των εντολών αγοράς και πώλησης
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[ΑΝΑΛΥΣΗ SPREAD] {symbol}")
            print(f"  Καλύτερο Bid: {best_bid.price:.5f} (Όγκος: {best_bid.volume_real:.2f})")
            print(f"  Καλύτερο Ask: {best_ask.price:.5f} (Όγκος: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Υπολογισμός της συνολικής ρευστότητας

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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

        # Υπολογισμός του συνολικού όγκου ανά πλευρά
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Σύνολο επιπέδων DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Όγκος πλευράς BUY: {buy_volume:.2f} lots")
        print(f"  Όγκος πλευράς SELL: {sell_volume:.2f} lots")
        print(f"  Συνολικός όγκος: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Ισχυρή ρευστότητα από την πλευρά BUY")
            elif sell_percent > 60:
                print("  [SIGNAL] Ισχυρή ρευστότητα από την πλευρά SELL")
            else:
                print("  [SIGNAL] Ισορροπημένη ρευστότητα")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Εύρεση επιπέδων υποστήριξης/αντίστασης

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[ΒΑΣΙΚΑ ΕΠΙΠΕΔΑ] {symbol} - Επίπεδα με τον μεγαλύτερο όγκο:\n")
        print(f"{'Κατάταξη':<6} {'Τύπος':<10} {'Τιμή':<15} {'Όγκος':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Οι συγκεντρώσεις μεγάλου όγκου μπορεί να λειτουργήσουν ως υποστήριξη/αντίσταση")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) Παρακολούθηση της ανισορροπίας του DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Παρακολούθηση της ανισορροπίας του DOM για την καθορισμένη διάρκεια"""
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
        print(f"[MONITORING] Ανισορροπία του DOM του {symbol} για {duration} δευτερόλεπτα\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Υπολογισμός της ανισορροπίας
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Καθαρισμός οθόνης
                print("\033[2J\033[H")

                print(f"=== Ανισορροπία DOM {symbol} ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nΑνισορροπία: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Ισχυρή πίεση BUY")
                elif imbalance < -20:
                    print("\n[SIGNAL] Ισχυρή πίεση SELL")
                else:
                    print("\n[SIGNAL] Ισορροπημένη αγορά")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] Η παρακολούθηση ολοκληρώθηκε")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Ανάλυση όγκου ανά τιμή (VAP)

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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

        # Ομαδοποίηση του όγκου σε διαστήματα τιμών (π.χ. εύρη των 5 pips)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Στρογγυλοποίηση της τιμής στο πλησιέστερο διάστημα
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Ταξινόμηση κατά τιμή
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[ΟΓΚΟΣ ΑΝΑ ΤΙΜΗ] {symbol} (διαστήματα των {pip_range} pips)\n")
        print(f"{'Εύρος τιμών':<20} {'Όγκος':<15} {'Μπάρα':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Εμφάνιση των 15 κορυφαίων διαστημάτων
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Δείτε επίσης

* [MarketBookAdd](./market_book_add.md) - Εγγραφή στις ενημερώσεις DOM
* [MarketBookRelease](./market_book_release.md) - Κατάργηση εγγραφής από το DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Λήψη των τρεχουσών τιμών tick
