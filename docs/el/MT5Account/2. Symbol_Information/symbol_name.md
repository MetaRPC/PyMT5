# Λήψη ονόματος συμβόλου με βάση τον δείκτη

> **Αίτημα:** ανάκτηση του ονόματος συμβόλου με βάση τη θέση του δείκτη.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.symbol_name(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.MarketInfo`
* **Ορισμός Proto:** `SymbolName` (ορίζεται στο `mt5-term-api-market-info.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.MarketInfo`
* **Μέθοδος:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Πελάτης χαμηλού επιπέδου (generated):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Μόνο τα απαραίτητα

* **Τι είναι.** Ανακτά το όνομα του συμβόλου με βάση την αριθμητική θέση του δείκτη του στη λίστα συμβόλων.
* **Γιατί το χρειάζεστε.** Απαριθμήστε σύμβολα διαδοχικά, διατρέξτε τα διαθέσιμα σύμβολα προγραμματιστικά.
* **Πότε να το χρησιμοποιείτε.** Χρησιμοποιήστε το μαζί με το `symbols_total()` για να διατρέξετε όλα τα σύμβολα ή τα σύμβολα του Market Watch.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να απαριθμήσετε σύμβολα:

* Διάτρεξη όλων των διαθέσιμων συμβόλων
* Λήψη των συμβόλων του Market Watch με βάση τη θέση
* Δημιουργία λιστών συμβόλων προγραμματιστικά
* Υλοποίηση UI επιλογής συμβόλων
* Ανακάλυψη των διαθέσιμων χρηματοοικονομικών μέσων
* Αντιστοίχιση θέσεων δείκτη σε ονόματα συμβόλων

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [symbol_name - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Μήνυμα αιτήματος:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Μήνυμα απάντησης:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 Είσοδος

| Παράμετρος     | Τύπος                    | Περιγραφή                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (required)        | Δείκτης συμβόλου (zero-based, ξεκινά από το 0)                |
| `selected`    | `bool` (required)       | True = μόνο Market Watch, False = όλα τα διαθέσιμα σύμβολα |
| `deadline`    | `datetime` (optional)   | Deadline για την κλήση gRPC (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (optional) | Συμβάν για την ακύρωση της λειτουργίας                    |

---

## ⬆️ Έξοδος

| Πεδίο  | Τύπος     | Τύπος Python | Περιγραφή                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Όνομα συμβόλου στον καθορισμένο δείκτη |

**Τιμή επιστροφής:** Η μέθοδος επιστρέφει αντικείμενο `SymbolNameData` με το πεδίο `name` που περιέχει το όνομα του συμβόλου.

---

## 🧩 Σημειώσεις & συμβουλές

* **Αυτόματη επανασύνδεση:** Ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω `execute_with_reconnect`.
* **Προεπιλεγμένο timeout:** Αν το `deadline` είναι `None`, η μέθοδος θα περιμένει επ' αόριστον (ή μέχρι το timeout του διακομιστή).
* **Πρόσβαση στην τιμή:** Το επιστρεφόμενο αντικείμενο έχει πεδίο `.name` που περιέχει το string του ονόματος του συμβόλου.
* **Εύρος δείκτη:** Οι έγκυροι δείκτες είναι από 0 έως `symbols_total() - 1`. Οι δείκτες εκτός εύρους θα προκαλέσουν σφάλμα.
* **Επιλεγμένα vs όλα:** Χρησιμοποιήστε `selected=True` για τα σύμβολα του Market Watch, `selected=False` για όλα τα σύμβολα του broker.
* **Εξάρτηση σειράς:** Η σειρά των συμβόλων μπορεί να αλλάξει μεταξύ κλήσεων αν τροποποιηθεί το Market Watch.
* **Δεικτοδότηση zero-based:** Το πρώτο σύμβολο βρίσκεται στον δείκτη 0, όχι 1.
* **Συνδυασμός με symbols_total:** Καλείτε πάντα πρώτα το `symbols_total()` για να λάβετε το έγκυρο εύρος δεικτών.

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη όλων των συμβόλων του Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Λήψη λίστας όλων των συμβόλων στο Market Watch"""

    # Λήψη του συνολικού αριθμού συμβόλων του Market Watch
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Βρέθηκαν {total} σύμβολα στο Market Watch")

    # Διάτρεξη και συλλογή όλων των ονομάτων συμβόλων
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Χρήση
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Σύμβολα Market Watch: {mw_symbols}")
```

### 2) Λήψη όλων των διαθέσιμων συμβόλων από τον broker

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Λήψη λίστας ΟΛΩΝ των διαθέσιμων συμβόλων από τον broker"""

    # Λήψη του συνολικού αριθμού όλων των συμβόλων
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Βρέθηκαν {total} συνολικά σύμβολα από τον broker")

    # Διάτρεξη και συλλογή όλων των ονομάτων συμβόλων
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Χρήση
all_symbols = await get_all_broker_symbols(account)
print(f"Σύνολο διαθέσιμων συμβόλων: {len(all_symbols)}")
```

### 3) Εκτύπωση των πρώτων 10 συμβόλων του Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Εμφάνιση των πρώτων N συμβόλων από το Market Watch"""

    print(f"Πρώτα {count} σύμβολα Market Watch:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] Δείκτης {i}: {e}")
            break

# Χρήση
await print_first_symbols(account, count=10)
```

### 4) Εύρεση συμβόλων που ταιριάζουν με μοτίβο

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Εύρεση συμβόλων που ταιριάζουν με ένα μοτίβο κειμένου"""

    # Λήψη του συνολικού αριθμού
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Αναζήτηση για σύμβολα που ταιριάζουν
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Χρήση
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Βρέθηκαν {len(usd_symbols)} σύμβολα που περιέχουν 'USD': {usd_symbols}")
```

### 5) Σύγκριση των συμβόλων Market Watch με όλα τα διαθέσιμα σύμβολα

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Σύγκριση των συμβόλων Market Watch με όλα τα διαθέσιμα σύμβολα"""

    # Λήψη των συμβόλων του Market Watch
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Λήψη όλων των συμβόλων του broker
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Στατιστικά συμβόλων:")
    print(f"  Market Watch: {mw_total} σύμβολα")
    print(f"  Διαθέσιμα από τον broker: {all_total} σύμβολα")
    print(f"  Εκτός Market Watch: {all_total - mw_total} σύμβολα")

# Χρήση
await compare_symbol_lists(account)
```

### 6) Λήψη συμβόλων με διαχείριση σφαλμάτων

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Λήψη συμβόλων με ισχυρή διαχείριση σφαλμάτων"""

    symbols = []

    try:
        # Λήψη του συνολικού αριθμού
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Διάτρεξη με διαχείριση σφαλμάτων
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Σφάλμα κατά τη λήψη του συμβόλου στον δείκτη {i}: {e}")
                # Συνέχεια με το επόμενο σύμβολο
                continue

        print(f"Ανακτήθηκαν με επιτυχία {len(symbols)} από {total} σύμβολα")

    except Exception as e:
        print(f"Σφάλμα κατά τη λήψη του αριθμού συμβόλων: {e}")

    return symbols

# Χρήση
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Λήψη ονόματος συμβόλου με timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Ορισμός deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"Πρώτο σύμβολο: {symbol_data.name}")
except Exception as e:
    print(f"Timeout ή σφάλμα: {e}")
```

### 8) Δημιουργία λεξικού συμβόλων με metadata

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Δημιουργία λεξικού που αντιστοιχίζει δείκτες σε πληροφορίες συμβόλου"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Λήψη πρόσθετων πληροφοριών
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# Χρήση
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 Δείτε επίσης

* [symbols_total](./symbols_total.md) - Λήψη του συνολικού αριθμού συμβόλων (χρησιμοποιήστε το πριν την κλήση του symbol_name)
* [symbol_exist](./symbol_exist.md) - Έλεγχος αν ένα συγκεκριμένο σύμβολο υπάρχει
* [symbol_select](./symbol_select.md) - Προσθήκη/αφαίρεση συμβόλων από το Market Watch
