# Λήψη τιμής BID (`get_bid`)

> **Μέθοδος Sugar:** Επιστρέφει την τρέχουσα τιμή BID για ένα σύμβολο.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_bid(symbol)`
* **Επιστρέφει:** Τιμή BID ως `float`
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Είσοδος / Έξοδος

| Είσοδος | Τύπος | Περιγραφή |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Σύμβολο συναλλαγών (π.χ. "EURUSD"). Χρησιμοποιεί το default_symbol αν είναι None |

| Έξοδος | Τύπος | Περιγραφή |
|--------|------|-------------|
| `bid` | `float` | Τρέχουσα τιμή BID |

---

## 🏛️ Βασικά στοιχεία

* **Τι είναι:** Τιμή BID - η τιμή στην οποία μπορείτε να κάνετε SELL (κλείσιμο long / άνοιγμα short).
* **Γιατί το χρειάζεστε:** Έλεγχος της τρέχουσας τιμής αγοράς, υπολογισμός σημείων εισόδου/εξόδου.
* **Να θυμάστε:** BID < ASK πάντα (spread = ASK - BID)

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.get_bid(symbol)
    ↓ καλεί
MT5Service.get_symbol_tick(symbol)
    ↓ καλεί
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Τερματικό MT5
```

**Τι συμβαίνει:**

1. **Επίπεδο Sugar:** Επικυρώνει το σύμβολο, εξάγει το πεδίο bid από το tick
2. **Επίπεδο Service:** Επιστρέφει το dataclass SymbolTick
3. **Επίπεδο Account:** Κλήση gRPC για τη λήψη του τελευταίου tick
4. **Αποτέλεσμα:** Τρέχουσα τιμή BID

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Πότε να το χρησιμοποιείτε

**Κλείσιμο θέσεων long** - Πώληση στην τιμή BID

**Άνοιγμα θέσεων short** - Τιμή εισόδου για short

**Παρακολούθηση τιμής** - Παρακολούθηση της τρέχουσας τιμής αγοράς

**Υπολογισμός spread** - Σύγκριση BID έναντι ASK

**Επικύρωση εντολής** - Έλεγχος αν η τιμή είναι ευνοϊκή

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη τρέχουσας τιμής BID

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Έξοδος: EURUSD BID: 1.08530
```

---

### 2) Έλεγχος αν η τιμή είναι ευνοϊκή πριν το κλείσιμο long

```python
# Έχετε μια θέση long στο 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Ο στόχος επιτεύχθηκε! Κέρδος: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Αναμονή... Τρέχον κέρδος: {profit_pips:.1f} pips")
```

---

### 3) Υπολογισμός spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Μετατροπή σε pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Σχετικές μέθοδοι

**Μέθοδοι τιμών:**

* `get_ask()` - Τιμή ASK (τιμή αγοράς)
* `get_spread()` - Spread σε points
* `get_price_info()` - Πλήρη δεδομένα τιμής (BID, ASK, spread, time)
* `wait_for_price()` - Αναμονή για ενημέρωση τιμής

**BID έναντι ASK:**

```python
# BID = τιμή στην οποία κάνετε SELL (κλείσιμο long, άνοιγμα short)
bid = await sugar.get_bid("EURUSD")

# ASK = τιμή στην οποία κάνετε BUY (άνοιγμα long, κλείσιμο short)
ask = await sugar.get_ask("EURUSD")

# Spread = προμήθεια του broker
spread = ask - bid
```

---

## Συνήθη λάθη

### 1) Χρήση BID ενώ χρειάζεστε ASK

```python
# ΛΑΘΟΣ - χρήση BID για άνοιγμα θέσης long
bid = await sugar.get_bid("EURUSD")
# Οι θέσεις long ανοίγουν στην ASK, όχι στην BID!

# ΣΩΣΤΟ - χρήση ASK για άνοιγμα long
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Μη καθορισμός συμβόλου

```python
# ΛΑΘΟΣ - δεν έχει οριστεί προεπιλεγμένο σύμβολο
sugar = MT5Sugar(service)  # Χωρίς default_symbol
bid = await sugar.get_bid()  # ValueError!

# ΣΩΣΤΟ - καθορίστε σύμβολο ή ορίστε προεπιλογή
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Λειτουργεί
# Ή
bid = await sugar.get_bid("EURUSD")  # Λειτουργεί πάντα
```

---

## Συμβουλές

1. **BID για κλείσιμο long** - Πουλάτε στην τιμή BID

2. **BID για άνοιγμα short** - Είσοδος short στην BID

3. **Πάντα χαμηλότερη από την ASK** - BID + spread = ASK

4. **Χρησιμοποιήστε την get_price_info()** - Λάβετε BID, ASK, spread με μία φορά

5. **Ενημερώνεται σε πραγματικό χρόνο** - Η τιμή αλλάζει σε κάθε tick

---

## 📚 Δείτε επίσης

- [get_ask](get_ask.md) - Λήψη τιμής ASK
- [get_spread](get_spread.md) - Λήψη του spread bid-ask
- [get_price_info](get_price_info.md) - Λήψη BID, ASK και spread μαζί
