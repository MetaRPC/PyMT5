# Έλεγχος αν υπάρχει σύμβολο

> **Αίτημα:** έλεγχος αν ένα σύμβολο με το καθορισμένο όνομα υπάρχει στην πλατφόρμα συναλλαγών.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.symbol_exist(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.MarketInfo`
* **Ορισμός Proto:** `SymbolExist` (ορίζεται στο `mt5-term-api-market-info.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.MarketInfo`
* **Μέθοδος:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Πελάτης χαμηλού επιπέδου (generated):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Μόνο τα απαραίτητα

* **Τι είναι.** Ελέγχει αν ένα σύμβολο υπάρχει και αν είναι τυπικό ή προσαρμοσμένο.
* **Γιατί το χρειάζεστε.** Επικυρώστε ονόματα συμβόλων πριν τις συναλλαγές ή την υποβολή ερωτημάτων για δεδομένα.
* **Πότε να το χρησιμοποιείτε.** Χρησιμοποιήστε το πριν τις συναλλαγές ή τη συνδρομή σε δεδομένα συμβόλου.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να επικυρώσετε σύμβολα:

* Έλεγχος αν ένα σύμβολο υπάρχει στην πλατφόρμα
* Αναγνώριση τυπικών έναντι προσαρμοσμένων συμβόλων
* Επικύρωση εισόδου χρήστη
* Αποφυγή σφαλμάτων κατά την υποβολή ερωτημάτων για ανύπαρκτα σύμβολα
* Επικύρωση πριν τη συναλλαγή

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [symbol_exist - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Μήνυμα αιτήματος:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Μήνυμα απάντησης:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 Είσοδος

| Παράμετρος    | Τύπος                   | Περιγραφή                                               |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | Όνομα συμβόλου προς έλεγχο                               |
| `deadline`    | `datetime` (optional)   | Deadline για την κλήση gRPC (UTC datetime)             |
| `cancellation_event` | `asyncio.Event` (optional) | Συμβάν για την ακύρωση της λειτουργίας            |

---

## ⬆️ Έξοδος - `SymbolExistData`

| Πεδίο       | Τύπος  | Τύπος Python | Περιγραφή                                        |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True αν το σύμβολο υπάρχει                        |
| `is_custom` | `bool` | `bool`      | True αν το σύμβολο είναι προσαρμοσμένο (όχι τυπικό) |

---

## 🧩 Σημειώσεις & συμβουλές

* **Αυτόματη επανασύνδεση:** Ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC.
* **Διάκριση πεζών-κεφαλαίων:** Τα ονόματα συμβόλων κάνουν διάκριση πεζών-κεφαλαίων.

---

## 🔗 Παραδείγματα χρήσης

### 1) Έλεγχος αν υπάρχει σύμβολο

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] Το EURUSD υπάρχει ({symbol_type})")
    else:
        print("[ERROR] Το EURUSD δεν υπάρχει")
```

### 2) Επικύρωση συμβόλου πριν τη συναλλαγή

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Επικυρώνει ότι το σύμβολο υπάρχει πριν τη συναλλαγή"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Το σύμβολο {symbol} δεν υπάρχει")
        return False

    print(f"[OK] Το σύμβολο {symbol} επικυρώθηκε")
    return True

# Χρήση:
if await validate_symbol(account, "EURUSD"):
    # Τοποθέτηση συναλλαγής
    pass
```

### 3) Έλεγχος πολλαπλών συμβόλων

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Ελέγχει ποια σύμβολα υπάρχουν"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Εκτύπωση αποτελεσμάτων
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'υπάρχει' if exists else 'δεν βρέθηκε'}")

    return results

# Χρήση:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Φιλτράρισμα έγκυρων συμβόλων

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Φιλτράρει τα ανύπαρκτα σύμβολα"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} από {len(symbols)} σύμβολα είναι έγκυρα")
    return valid_symbols

# Χρήση:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Αναγνώριση προσαρμοσμένων συμβόλων

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Λαμβάνει τον τύπο συμβόλου (standard/custom/not found)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Χρήση:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"Τύπος EURUSD: {symbol_type}")
```

---

## Συνήθη μοτίβα

### Γρήγορος έλεγχος ύπαρξης

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Γρήγορος έλεγχος αν υπάρχει σύμβολο"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Δείτε επίσης

* [symbols_total](./symbols_total.md) - Λήψη συνολικού πλήθους συμβόλων
* [symbol_name](./symbol_name.md) - Λήψη ονόματος συμβόλου με βάση το index
* [symbol_select](./symbol_select.md) - Προσθήκη/αφαίρεση συμβόλου από το Market Watch
