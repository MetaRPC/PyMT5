# Λήψη πλήρων πληροφοριών τιμής (`get_price_info`)

> **Μέθοδος Sugar:** Επιστρέφει πλήρη δεδομένα τιμής (BID, ASK, spread, timestamp) σε μία κλήση.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Επιστρέφει:** dataclass `PriceInfo` με bid, ask, spread, time, symbol
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτική | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Όχι | `None` | Όνομα συμβόλου (χρησιμοποιεί την προεπιλογή αν δεν καθοριστεί) |

---

## Τιμή επιστροφής

| Πεδίο | Τύπος | Περιγραφή |
|-------|------|-------------|
| `symbol` | `str` | Όνομα συμβόλου |
| `bid` | `float` | Τρέχουσα τιμή BID (τιμή πώλησης) |
| `ask` | `float` | Τρέχουσα τιμή ASK (τιμή αγοράς) |
| `spread` | `float` | Τρέχον spread (ask - bid) |
| `time` | `datetime` | Timestamp τιμής |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Ανακτά πλήρη δεδομένα tick από το τερματικό MT5
- Υπολογίζει αυτόματα το spread
- Επιστρέφει δομημένο dataclass PriceInfo
- Χρησιμοποιεί το προεπιλεγμένο σύμβολο αν δεν καθοριστεί

**Βασικές συμπεριφορές:**

- Λανσάρει `ValueError` αν δεν καθοριστεί σύμβολο και δεν έχει οριστεί προεπιλογή
- Επιστρέφει δεδομένα αγοράς σε πραγματικό χρόνο
- Το spread υπολογίζεται (όχι από το πεδίο spread του τερματικού)

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.get_price_info()
    ↓ καλεί
MT5Service.get_symbol_tick()
    ↓ καλεί
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Τερματικό MT5
```

**Αλυσίδα κλήσεων:**

1. Το Sugar επικυρώνει το σύμβολο (χρησιμοποιεί την προεπιλογή ή λανσάρει σφάλμα)
2. Η υπηρεσία ανακτά το tick μέσω του επιπέδου Account
3. Ο λογαριασμός στέλνει αίτημα gRPC στο τερματικό
4. Το Sugar περικλείει το αποτέλεσμα σε dataclass PriceInfo με υπολογισμένο spread

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `get_price_info()` όταν:**

- Χρειάζεστε πλήρες στιγμιότυπο τιμής με timestamp
- Κατασκευάζετε συστήματα παρακολούθησης τιμών
- Χρειάζεται να καταγράψετε δεδομένα τιμής με ακριβή ώρα
- Θέλετε δομημένα δεδομένα αντί για ξεχωριστές κλήσεις

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε μόνο την BID ή την ASK (χρησιμοποιήστε την `get_bid()` ή την `get_ask()`)
- Χρειάζεστε μόνο το spread (χρησιμοποιήστε την `get_spread()`)
- Χρειάζεστε ενημερώσεις streaming (χρησιμοποιήστε αντ' αυτού το streaming κέρδους θέσεων)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασικές πληροφορίες τιμής

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Λήψη πλήρων πληροφοριών τιμής
    price = await sugar.get_price_info()

    print(f"Σύμβολο: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Ώρα: {price.time}")

    await sugar.disconnect()

# Έξοδος:
# Σύμβολο: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Ώρα: 2026-02-03 14:23:15
```

### Παράδειγμα 2: Τιμή για συγκεκριμένο σύμβολο

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Λήψη τιμών για πολλαπλά σύμβολα
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Παράδειγμα 3: Σύστημα καταγραφής τιμών

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Καταγραφή τιμών κάθε 5 δευτερόλεπτα
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## Συνήθη λάθη

**Λάθος 1: Δεν έχει οριστεί προεπιλεγμένο σύμβολο**
```python
# ΣΦΑΛΜΑ: Δεν καθορίστηκε σύμβολο
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Λανσάρει ValueError
```

**Λύση:** Καθορίζετε πάντα σύμβολο ή ορίστε προεπιλογή
```python
# Επιλογή 1: Ορισμός προεπιλογής
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Επιλογή 2: Περάστε το ρητά
price = await sugar.get_price_info("EURUSD")
```

**Λάθος 2: Χρήση παρωχημένων δεδομένων τιμής**
```python
# Η τιμή είναι στιγμιότυπο, δεν ενημερώνεται ζωντανά
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Δείχνει την παλιά τιμή από 60 δευτερόλεπτα πριν
```

**Λύση:** Ανακτάτε πάντα φρέσκα δεδομένα πριν τη χρήση
```python
# Λάβετε νέο στιγμιότυπο όταν χρειάζεται
price = await sugar.get_price_info()
print(price.bid)  # Τρέχουσα τιμή
```

---

## Συμβουλές

**Συμβουλή 1: Δομημένα δεδομένα για εύκολη πρόσβαση**

```python
price = await sugar.get_price_info()

# Καθαρή πρόσβαση σε όλα τα πεδία
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Συμβουλή 2: Χρήση για επικύρωση τιμής**

```python
price = await sugar.get_price_info()

# Έλεγχος αν το spread είναι πολύ ευρύ
if price.spread > 0.0005:  # 5 pips για το EURUSD
    print(f"Προειδοποίηση: Εντοπίστηκε ευρύ spread ({price.spread})")
```

**Συμβουλή 3: Συνδυασμός με πληροφορίες συμβόλου**

```python
# Λήψη τιμής και υπολογισμός στο νόμισμα του λογαριασμού
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Χρήση της τιμής με τα ψηφία του συμβόλου για σωστή μορφοποίηση
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Δείτε επίσης

- [get_bid](get_bid.md) - Λήψη μόνο της τιμής BID
- [get_ask](get_ask.md) - Λήψη μόνο της τιμής ASK
- [get_spread](get_spread.md) - Λήψη μόνο του spread
- [wait_for_price](wait_for_price.md) - Αναμονή για ενημέρωση τιμής με χρονικό όριο
