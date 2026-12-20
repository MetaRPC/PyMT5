# Λήψη τιμής ASK (`get_ask`)

> **Μέθοδος Sugar:** Επιστρέφει την τρέχουσα τιμή ASK για ένα σύμβολο.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_ask(symbol)`
* **Επιστρέφει:** Τιμή ASK ως `float`
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Είσοδος / Έξοδος

| Είσοδος | Τύπος | Περιγραφή |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Σύμβολο συναλλαγών (π.χ. "EURUSD"). Χρησιμοποιεί το default_symbol αν είναι None |

| Έξοδος | Τύπος | Περιγραφή |
|--------|------|-------------|
| `ask` | `float` | Τρέχουσα τιμή ASK |

---

## 🏛️ Βασικά στοιχεία

* **Τι είναι:** Τιμή ASK - η τιμή στην οποία μπορείτε να κάνετε BUY (άνοιγμα long / κλείσιμο short).
* **Γιατί το χρειάζεστε:** Άνοιγμα θέσεων long, κλείσιμο θέσεων short, έλεγχος τιμής εκτέλεσης.
* **Να θυμάστε:** ASK > BID πάντα (πληρώνετε το spread)

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.get_ask(symbol)
    ↓ καλεί
MT5Service.get_symbol_tick(symbol)
    ↓ καλεί
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Τερματικό MT5
```

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Πότε να το χρησιμοποιείτε

**Άνοιγμα θέσεων long** - Αγορά στην τιμή ASK

**Κλείσιμο θέσεων short** - Τιμή εξόδου για short

**Υπολογισμός κόστους εισόδου** - ASK + spread

**Παρακολούθηση spread** - ASK - BID

**Επικύρωση εντολής** - Επαλήθευση ευνοϊκής τιμής

---

## 🔗 Παραδείγματα χρήσης

### 1) Άνοιγμα θέσης long στην τρέχουσα ASK

```python
ask = await sugar.get_ask("EURUSD")
print(f"Άνοιγμα long στην ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Η θέση ανοίγει στην τιμή ASK
```

---

### 2) Υπολογισμός συνολικού κόστους εισόδου με το spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Κόστος: ASK + spread = {ask:.5f}")
```

---

### 3) Αναμονή για ευνοϊκή τιμή ASK

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Καλή τιμή! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Σχετικές μέθοδοι

**Μέθοδοι τιμών:**

* `get_bid()` - Τιμή BID (τιμή πώλησης)
* `get_spread()` - Spread σε points
* `get_price_info()` - Πλήρη δεδομένα τιμής
* `wait_for_price()` - Αναμονή για ενημέρωση τιμής

**Σχέσεις τιμών:**
```python
# ASK = τιμή στην οποία κάνετε BUY
ask = await sugar.get_ask("EURUSD")

# BID = τιμή στην οποία κάνετε SELL
bid = await sugar.get_bid("EURUSD")

# Πάντα ισχύει:
assert ask > bid
```

---

## Συνήθη λάθη

### 1) Χρήση ASK ενώ χρειάζεστε BID

```python
# ΛΑΘΟΣ - χρήση ASK για κλείσιμο long
ask = await sugar.get_ask("EURUSD")
# Οι θέσεις long κλείνουν στην BID, όχι στην ASK!

# ΣΩΣΤΟ - κλείσιμο long στην BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Παράλειψη του κόστους spread

```python
# ΛΑΘΟΣ - μη συνυπολογισμός του spread
ask = await sugar.get_ask("EURUSD")
# Για να βγείτε στα ίσα, η τιμή πρέπει να κινηθεί κατά το ποσό του spread!

# ΣΩΣΤΟ - συνυπολογίστε το spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Χρειάζονται {spread_pips:.1f} pips μόνο για να βγείτε στα ίσα")
```

---

## Συμβουλές

1. **ASK για άνοιγμα long** - Αγοράζετε στην τιμή ASK

2. **ASK για κλείσιμο short** - Έξοδος short στην ASK

3. **Πάντα υψηλότερη από την BID** - ASK = BID + spread

4. **Το spread είναι το κόστος σας** - Πρέπει να υπερκαλύψετε το spread για να κερδίσετε

5. **Χρησιμοποιήστε την get_price_info()** - Λάβετε BID και ASK μαζί

---

## 📚 Δείτε επίσης

- [get_bid](get_bid.md) - Λήψη τιμής BID
- [get_spread](get_spread.md) - Λήψη του spread bid-ask
- [get_price_info](get_price_info.md) - Λήψη BID, ASK και spread μαζί
