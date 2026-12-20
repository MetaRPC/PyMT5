# Κατάργηση εγγραφής από το Βάθος αγοράς

> **Αίτημα:** Κατάργηση εγγραφής από τις ενημερώσεις Βάθους αγοράς (βιβλίο εντολών) για ένα σύμβολο.

**Πληροφορίες API:**

* **Python API:** `MT5Account.market_book_release(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.MarketInfo`
* **Ορισμός Proto:** `MarketBookRelease` (ορίζεται στο `mt5-term-api-market-info.proto`)
* **Enums σε αυτή τη μέθοδο:** 0 enums (απλό boolean αποτέλεσμα)

### RPC

* **Υπηρεσία:** `mt5_term_api.MarketInfo`
* **Μέθοδος:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Client χαμηλού επιπέδου (generated):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        Κλείνει το Βάθος αγοράς (DOM) για ένα σύμβολο και καταργεί την εγγραφή από τις ενημερώσεις.

        Returns:
            MarketBookReleaseData: Αποτέλεσμα της κατάργησης εγγραφής.
        """
```

**Μήνυμα αιτήματος:**

```protobuf
MarketBookReleaseRequest {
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

Επιστρέφει ένα αντικείμενο `MarketBookReleaseData`.

**Πεδία MarketBookReleaseData:**

| Field                  | Type   | Description                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True αν η κατάργηση εγγραφής ήταν επιτυχής|

---

## 💬 Μόνο τα βασικά

* **Τι είναι.** Καταργεί την εγγραφή από τα δεδομένα αγοράς Επιπέδου 2 (βιβλίο εντολών) για ένα σύμβολο.
* **Γιατί το χρειάζεστε.** Καθαρίστε τους πόρους και σταματήστε να λαμβάνετε ενημερώσεις DOM όταν δεν χρειάζονται πλέον.
* **Βέλτιστη πρακτική.** Καλείτε το πάντα όταν ολοκληρώσετε την παρακολούθηση DOM για να απελευθερώσετε πόρους.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να:

* Καταργήσετε την εγγραφή από τις ενημερώσεις DOM
* Απελευθερώσετε πόρους του συστήματος
* Καθαρίσετε μετά την ανάλυση DOM
* Σταματήσετε την παρακολούθηση του βάθους αγοράς
* Διαχειριστείτε τον κύκλο ζωής της εγγραφής
* Μειώσετε τη χρήση εύρους ζώνης

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**[MarketBookRelease - Πώς λειτουργεί](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_with_reconnect`.
* **Καθαρισμός πόρων:** καλείτε το πάντα όταν ολοκληρώσετε την παρακολούθηση DOM.
* **Κανένα σφάλμα αν δεν υπάρχει εγγραφή:** είναι ασφαλές να κληθεί ακόμη και αν δεν υπάρχει τρέχουσα εγγραφή.
* **Ανά σύμβολο:** κάθε σύμβολο πρέπει να απελευθερώνεται ξεχωριστά.
* **Σε ζεύγος με το add:** κάθε `market_book_add` θα πρέπει να έχει ένα αντίστοιχο `market_book_release`.
* **Καθαρισμός session:** οι εγγραφές παραμένουν μέχρι να απελευθερωθούν ρητά ή να τερματιστεί η session.
* **Έλεγχος επιτυχίας:** επαληθεύετε πάντα ότι `closed_successfully == True`.

---

## 🔗 Παραδείγματα χρήσης

### 1) Βασική κατάργηση εγγραφής

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        symbol = "EURUSD"

        # Εγγραφή στο DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] DOM του {symbol}")

        # Εκτέλεση κάποιας ανάλυσης...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} επίπεδα DOM")

        # Κατάργηση εγγραφής όταν ολοκληρωθεί
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] Το DOM του {symbol} απελευθερώθηκε")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Μοτίβο με context manager

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager για αυτόματο καθαρισμό της εγγραφής DOM"""
    try:
        # Εγγραφή
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Αποτυχία εγγραφής στο DOM του {symbol}")

        print(f"[SUBSCRIBED] DOM του {symbol}")
        yield
    finally:
        # Απελευθέρωση πάντα κατά την έξοδο
        await account.market_book_release(symbol)
        print(f"[RELEASED] DOM του {symbol}")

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
        async with dom_subscription(account, "EURUSD"):
            # Το DOM είναι ενεργό εδώ
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} επίπεδα DOM")
        # Το DOM απελευθερώνεται αυτόματα εδώ

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Απελευθέρωση πολλαπλών συμβόλων

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # Εγγραφή σε πολλαπλά σύμβολα
        print("[SUBSCRIBING] Σε πολλαπλά σύμβολα...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] Έγινε εγγραφή στο {symbol}")

        # Εκτέλεση ανάλυσης...
        await asyncio.sleep(5)

        # Απελευθέρωση όλων των συμβόλων
        print("\n[RELEASING] Όλες οι εγγραφές...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] Το {symbol} απελευθερώθηκε")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Διαχείριση σφαλμάτων και καθαρισμός

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # Εγγραφή
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Αποτυχία εγγραφής στο {symbol}")
            return

        subscribed = True
        print(f"[SUBSCRIBED] DOM του {symbol}")

        # Εκτέλεση ανάλυσης
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} επίπεδα")

    except ApiExceptionMT5 as e:
        print(f"[ΣΦΑΛΜΑ API] {e}")

    except Exception as e:
        print(f"[ERROR] Μη αναμενόμενο σφάλμα: {e}")

    finally:
        # Πάντα καθαρισμός αν υπάρχει εγγραφή
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] Το DOM του {symbol} απελευθερώθηκε επιτυχώς")
                else:
                    print(f"[WARNING] Αποτυχία απελευθέρωσης του DOM του {symbol}")
            except Exception as e:
                print(f"[ΣΦΑΛΜΑ ΚΑΘΑΡΙΣΜΟΥ] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Κλάση διαχειριστή εγγραφών

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Εγγραφή στο DOM με παρακολούθηση"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Σύνολο: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Δεν ήταν δυνατή η εγγραφή στο {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Κατάργηση εγγραφής από το DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] Το {symbol} δεν είναι στις ενεργές εγγραφές")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Απομένουν: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Δεν ήταν δυνατή η κατάργηση εγγραφής από το {symbol}")
            return False

    async def release_all(self):
        """Απελευθέρωση όλων των ενεργών εγγραφών"""
        print(f"[RELEASING] Και οι {len(self.active_subscriptions)} εγγραφές...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] Όλες οι εγγραφές απελευθερώθηκαν")

    def list_active(self):
        """Λίστα όλων των ενεργών εγγραφών"""
        return list(self.active_subscriptions)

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

    manager = DOMSubscriptionManager(account)

    try:
        # Εγγραφή σε πολλαπλά σύμβολα
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Εγγραφές: {manager.list_active()}")

        # Εκτέλεση ανάλυσης...
        await asyncio.sleep(5)

        # Απελευθέρωση συγκεκριμένου συμβόλου
        await manager.unsubscribe("GBPUSD")

        # Απελευθέρωση όλων των υπολοίπων
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Βοηθός προσωρινού στιγμιότυπου DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Βοηθητική συνάρτηση για γρήγορη λήψη στιγμιότυπου DOM με αυτόματο καθαρισμό.
    Εγγραφή -> Λήψη δεδομένων -> Απελευθέρωση
    """
    try:
        # Εγγραφή
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Αποτυχία εγγραφής στο {symbol}")
            return None

        # Λήψη των δεδομένων DOM
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Απελευθέρωση πάντα
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Σφάλμα καθαρισμού: {e}")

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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] Λήψη του DOM του {symbol}...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Επίπεδα: {len(dom_data.mql_book_infos)}")
                print(f"  Όγκος BUY: {buy_volume:.2f} lots")
                print(f"  Όγκος SELL: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Σύντομη παύση μεταξύ των στιγμιότυπων

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Δείτε επίσης

* [MarketBookAdd](./market_book_add.md) - Εγγραφή στις ενημερώσεις DOM
* [MarketBookGet](./market_book_get.md) - Λήψη δεδομένων DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Διαχείριση των συμβόλων του Market Watch
