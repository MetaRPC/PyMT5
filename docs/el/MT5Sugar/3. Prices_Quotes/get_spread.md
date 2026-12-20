# Λήψη spread (`get_spread`)

> **Μέθοδος Sugar:** Επιστρέφει το τρέχον spread (ASK - BID) σε μονάδες τιμής.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_spread(symbol)`
* **Επιστρέφει:** Spread ως `float` (σε μονάδες τιμής, όχι pips)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Είσοδος / Έξοδος

| Είσοδος | Τύπος | Περιγραφή |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Σύμβολο συναλλαγών (π.χ. "EURUSD"). Χρησιμοποιεί το default_symbol αν είναι None |

| Έξοδος | Τύπος | Περιγραφή |
|--------|------|-------------|
| `spread` | `float` | Τρέχον spread (ASK - BID) σε μονάδες τιμής |

---

## 🏛️ Βασικά στοιχεία

* **Τι είναι:** Spread = ASK - BID, η χρέωση του broker ανά συναλλαγή.
* **Γιατί το χρειάζεστε:** Αξιολόγηση του κόστους συναλλαγών, επιλογή χρονικών στιγμών με χαμηλό spread.
* **Τύπος:** Spread (pips) = (ASK - BID) × 10000 (για το EURUSD)

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.get_spread(symbol)
    ↓ καλεί
MT5Service.get_symbol_tick(symbol)
    ↓ καλεί
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Τερματικό MT5
```

**Υπολογισμός:** Το επίπεδο Sugar υπολογίζει `tick.ask - tick.bid`

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Πότε να το χρησιμοποιείτε

**Ανάλυση κόστους** - Κατανόηση των χρεώσεων συναλλαγών

**Χρονισμός συναλλαγών** - Επιλογή περιόδων με χαμηλό spread

**Σύγκριση broker** - Σύγκριση του κόστους εκτέλεσης

**Scalping** - Κρίσιμο για βραχυπρόθεσμες στρατηγικές

**Υπολογισμός κινδύνου** - Συνυπολογισμός του spread στο P/L

---

## 🔗 Παραδείγματα χρήσης

### 1) Έλεγχος τρέχοντος spread

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Μετατροπή σε pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Έξοδος: Spread (pips): 1.2
```

---

### 2) Αναμονή για χαμηλό spread πριν τη συναλλαγή

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Καλό spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Το spread είναι πολύ υψηλό: {spread_pips:.1f} pips - αναμονή")
```

---

### 3) Υπολογισμός τιμής break-even

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Μετά την αγορά στην ASK, η τιμή πρέπει να ανέβει κατά το spread για να βγείτε στα ίσα
breakeven = ask + spread

print(f"Είσοδος (ASK): {ask:.5f}")
print(f"Spread:        {spread:.5f}")
print(f"Break-even:    {breakeven:.5f}")
print(f"Πρέπει να κινηθεί: {spread * 10000:.1f} pips για κέρδος")
```

---

## Σχετικές μέθοδοι

**Μέθοδοι τιμών:**

* `get_bid()` - Τιμή BID
* `get_ask()` - Τιμή ASK
* `get_price_info()` - Πλήρη δεδομένα τιμής συμπεριλαμβανομένου του spread
* `get_symbol_info()` - Παράμετροι συμβόλου συμπεριλαμβανομένου του τυπικού spread

**Χειροκίνητος υπολογισμός:**

```python
# Η μέθοδος το επιστρέφει αυτόματα:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Ή χρησιμοποιήστε την get_spread() απευθείας:
spread = await sugar.get_spread("EURUSD")
```

---

## Συνήθη λάθη

### 1) Σύγχυση μονάδων τιμής με pips

```python
# ΛΑΘΟΣ - το spread είναι σε μονάδες τιμής, όχι σε pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Λάθος! Δείχνει 0.00012, όχι 1.2

# ΣΩΣΤΟ - μετατρέψτε σε pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) Μη συνυπολογισμός του spread στους υπολογισμούς κέρδους

```python
# ΛΑΘΟΣ - αγνόηση του spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Δεν συνυπολογίζει το spread!

# ΣΩΣΤΟ - το spread έχει ήδη συνυπολογιστεί
# Όταν αγοράζετε στην ASK και πουλάτε στην BID, το spread είναι αυτόματο κόστος
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Περιλαμβάνει το κόστος του spread
```

---

## Συμβουλές

1. **Μεταβάλλεται με τον χρόνο** - Το spread αυξάνεται σε περιόδους χαμηλής ρευστότητας (ειδήσεις, άνοιγμα/κλείσιμο αγοράς)

2. **Χαμηλότερο είναι καλύτερο** - Τυπικό spread EURUSD: 0.5-2 pips

3. **Κρυφό κόστος** - Το spread πληρώνεται σε κάθε συναλλαγή, τόσο στην είσοδο όσο και στην έξοδο

4. **Εχθρός του scalping** - Το υψηλό spread καθιστά τις βραχυπρόθεσμες συναλλαγές ασύμφορες

5. **Χρησιμοποιήστε την get_price_info()** - Λάβετε BID, ASK και spread σε μία κλήση

---

## 📚 Δείτε επίσης

- [get_bid](get_bid.md) - Λήψη τιμής BID
- [get_ask](get_ask.md) - Λήψη τιμής ASK
- [get_price_info](get_price_info.md) - Λήψη BID, ASK και spread μαζί
