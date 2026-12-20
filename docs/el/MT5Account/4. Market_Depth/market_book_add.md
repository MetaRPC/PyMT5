# Εγγραφή στο Βάθος αγοράς (DOM)

> **Αίτημα:** Εγγραφή στις ενημερώσεις Βάθους αγοράς (βιβλίο εντολών) για ένα σύμβολο.

**Πληροφορίες API:**

* **Python API:** `MT5Account.market_book_add(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.MarketInfo`
* **Ορισμός Proto:** `MarketBookAdd` (ορίζεται στο `mt5-term-api-market-info.proto`)
* **Enums σε αυτή τη μέθοδο:** 0 enums (απλό boolean αποτέλεσμα)

### RPC

* **Υπηρεσία:** `mt5_term_api.MarketInfo`
* **Μέθοδος:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Client χαμηλού επιπέδου (generated):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        Ανοίγει το Βάθος αγοράς (DOM) για ένα σύμβολο και εγγράφεται στις ενημερώσεις.

        Returns:
            MarketBookAddData: Αποτέλεσμα της εγγραφής.
        """
```

**Μήνυμα αιτήματος:**

```protobuf
MarketBookAddRequest {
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

Επιστρέφει ένα αντικείμενο `MarketBookAddData`.

**Πεδία MarketBookAddData:**

| Field                  | Type   | Description                          |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True αν η εγγραφή ήταν επιτυχής       |

---

## 💬 Μόνο τα βασικά

* **Τι είναι.** Εγγράφεται στα δεδομένα αγοράς Επιπέδου 2 (βιβλίο εντολών) για ένα σύμβολο.
* **Γιατί το χρειάζεστε.** Απαιτείται προτού μπορέσετε να καλέσετε το `market_book_get` για την ανάκτηση δεδομένων DOM.
* **Εγγραφή μία φορά.** Καλέστε το μία φορά ανά σύμβολο, στη συνέχεια χρησιμοποιήστε το `market_book_get` για να αντλήσετε δεδομένα.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να:

* Εγγραφείτε στις ενημερώσεις βάθους αγοράς (DOM)
* Ενεργοποιήσετε την πρόσβαση σε δεδομένα Επιπέδου 2 για ένα σύμβολο
* Προετοιμαστείτε για ανάλυση του βιβλίου εντολών
* Παρακολουθήσετε τα επίπεδα ρευστότητας bid/ask
* Αναλύσετε τη μικροδομή της αγοράς

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**[market_book_add - Πώς λειτουργεί](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_with_reconnect`.
* **Απαιτείται εγγραφή:** πρέπει να καλέσετε αυτό πριν από το `market_book_get`.
* **Το σύμβολο πρέπει να είναι επιλεγμένο:** βεβαιωθείτε ότι το σύμβολο βρίσκεται στο Market Watch πριν την εγγραφή.
* **Υποστήριξη broker:** δεν παρέχουν όλοι οι brokers δεδομένα DOM.
* **Καθαρισμός πόρων:** καλέστε `market_book_release` όταν ολοκληρώσετε για να καταργήσετε την εγγραφή.
* **Μία εγγραφή:** χρειάζεται να εγγραφείτε μόνο μία φορά ανά σύμβολο.
* **Έλεγχος επιτυχίας:** επαληθεύετε πάντα ότι `opened_successfully == True`.

---

## 🔗 Παραδείγματα χρήσης

### 1) Εγγραφή στο DOM για EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # Εγγραφή στο DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Έγινε εγγραφή στο DOM του EURUSD")
        else:
            print(f"[FAILED] Δεν ήταν δυνατή η εγγραφή στο DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Εγγραφή και επαλήθευση

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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

        # Πρώτα, βεβαιωθείτε ότι το σύμβολο είναι επιλεγμένο στο Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Το σύμβολο {symbol} επιλέχθηκε στο Market Watch")

        # Τώρα εγγραφείτε στο DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Επιτυχής εγγραφή στο DOM του {symbol}")

            # Επαλήθευση με λήψη δεδομένων DOM
            dom_data = await account.market_book_get(symbol)
            print(f"[3] Το DOM έχει {len(dom_data.mql_book_infos)} επίπεδα")
        else:
            print(f"[2] Αποτυχία εγγραφής στο DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Εγγραφή σε πολλαπλά σύμβολα

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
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
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - Έγινε εγγραφή στο DOM")
            else:
                print(f"[FAIL] {symbol} - Δεν ήταν δυνατή η εγγραφή")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Εγγραφή με διαχείριση σφαλμάτων

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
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
        # Εγγραφή στο DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] Έγινε εγγραφή στο DOM του {symbol}")
            return True
        else:
            print(f"[WARNING] Η εγγραφή επέστρεψε false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[ΣΦΑΛΜΑ API] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Μη αναμενόμενο σφάλμα: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Έλεγχος υποστήριξης DOM από τον broker

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("Έλεγχος υποστήριξης DOM για τα σύμβολα:\n")
        print(f"{'Σύμβολο':<10} {'Υποστήριξη DOM':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Προσπάθεια λήψης δεδομένων DOM
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'ΝΑΙ ('+str(len(dom_data.mql_book_infos))+' επίπεδα)':<15}")
                    else:
                        print(f"{symbol:<10} {'ΧΩΡΙΣ ΔΕΔΟΜΕΝΑ':<15}")

                    # Καθαρισμός
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'ΜΗ ΥΠΟΣΤΗΡΙΖΟΜΕΝΟ':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Εγγραφή και παρακολούθηση του DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Εγγραφή και παρακολούθηση του DOM για την καθορισμένη διάρκεια"""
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
        # Εγγραφή στο DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Δεν ήταν δυνατή η εγγραφή στο DOM του {symbol}")
            return

        print(f"[SUBSCRIBED] Παρακολούθηση του DOM του {symbol} για {duration} δευτερόλεπτα\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Λήψη της τρέχουσας κατάστασης του DOM
            dom_data = await account.market_book_get(symbol)

            # Καθαρισμός οθόνης
            print("\033[2J\033[H")

            print(f"=== Βάθος αγοράς {symbol} ===")
            print(f"Σύνολο επιπέδων: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Τύπος':<10} {'Τιμή':<15} {'Όγκος':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Εμφάνιση των πρώτων 10 επιπέδων
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Ενημέρωση κάθε δευτερόλεπτο

        # Κατάργηση εγγραφής όταν ολοκληρωθεί
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Σταμάτησε η παρακολούθηση του DOM του {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Δείτε επίσης

* [MarketBookGet](./market_book_get.md) - Λήψη των τρεχόντων δεδομένων DOM
* [MarketBookRelease](./market_book_release.md) - Κατάργηση εγγραφής από το DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Προσθήκη συμβόλου στο Market Watch
