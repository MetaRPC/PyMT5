# Υπολογισμός μεγέθους θέσης (`calculate_position_size`)

> **Μέθοδος Sugar:** Υπολογίζει το βέλτιστο μέγεθος θέσης με βάση το ποσοστό κινδύνου του λογαριασμού και το stop loss.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Επιστρέφει:** Μέγεθος θέσης σε lots (float)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτική | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ναι | - | Σύμβολο συναλλαγών (π.χ. "EURUSD") |
| `risk_percent` | `float` | Ναι | - | Κίνδυνος ως ποσοστό του υπολοίπου (π.χ. 2.0 για 2%) |
| `sl_pips` | `float` | Ναι | - | Απόσταση Stop Loss σε pips |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `float` | Βέλτιστο μέγεθος θέσης σε lots, προσαρμοσμένο στους περιορισμούς του συμβόλου |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Υπολογίζει το μέγεθος θέσης με βάση ένα σταθερό ποσοστό κινδύνου
- Χρησιμοποιεί την τυπική φόρμουλα διαχείρισης κινδύνου του forex
- Προσαρμόζεται αυτόματα στους περιορισμούς όγκου του συμβόλου
- Επιστρέφει όγκο έτοιμο για χρήση σε εντολές

**Βασικές συμπεριφορές:**

- Φόρμουλα: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Η τιμή pip υπολογίζεται ως: `point × 10 × contract_size`
- Στρογγυλοποιεί στο volume_step του συμβόλου
- Περιορίζει στο volume_min και volume_max
- Βασίζεται στο τρέχον υπόλοιπο του λογαριασμού

**Φόρμουλα διαχείρισης κινδύνου:**

1. Υπολογισμός του ποσού κινδύνου στο νόμισμα του λογαριασμού
2. Υπολογισμός της τιμής pip για 1 lot
3. Υπολογισμός volume = risk_amount / (sl_pips × pip_value)
4. Στρογγυλοποίηση και περιορισμός στους περιορισμούς του συμβόλου

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί την get_balance() για να λάβει το τρέχον υπόλοιπο
2. Το Sugar καλεί την get_symbol_info() για τις παραμέτρους του συμβόλου
3. Το Sugar υπολογίζει το risk_amount από το υπόλοιπο και το risk_percent
4. Το Sugar υπολογίζει το pip_value χρησιμοποιώντας το point και το contract_size
5. Το Sugar υπολογίζει τον ακατέργαστο όγκο με τη φόρμουλα
6. Το Sugar στρογγυλοποιεί τον όγκο στο volume_step
7. Το Sugar περιορίζει στο volume_min και volume_max
8. Επιστρέφει τον τελικό όγκο

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Χρησιμοποιεί: get_balance (γραμμή 386), get_symbol_info (γραμμή 1615)

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `calculate_position_size()` όταν:**

- Υλοποιείτε διαχείριση κινδύνου με σταθερό ποσοστό
- Δημιουργείτε αυτοματοποιημένα συστήματα συναλλαγών
- Υπολογίζετε ασφαλή μεγέθη θέσεων
- Κάνετε position sizing με βάση τον κίνδυνο
- Ακολουθείτε κανόνες money management

**Μην το χρησιμοποιείτε όταν:**

- Χρησιμοποιείτε σταθερά μεγέθη lot
- Κάνετε χειροκίνητο position sizing
- Δεν χρησιμοποιείτε stop loss
- Χρειάζεστε πιο σύνθετους υπολογισμούς κινδύνου
- Το μέγεθος θέσης είναι προκαθορισμένο

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασικός κίνδυνος 2% ανά συναλλαγή

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Κίνδυνος 2% ανά συναλλαγή
    sl_pips = 50  # Stop loss 50 pips

    # Υπολογισμός του μεγέθους θέσης
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Λήψη πληροφοριών λογαριασμού
    balance = await sugar.get_balance()

    print(f"Υπόλοιπο λογαριασμού: ${balance:.2f}")
    print(f"Κίνδυνος ανά συναλλαγή: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Μέγεθος θέσης: {volume} lots")

    # Τοποθέτηση εντολής με το υπολογισμένο μέγεθος
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Η εντολή τοποθετήθηκε: {ticket}")

# Έξοδος:
# Υπόλοιπο λογαριασμού: $10000.00
# Κίνδυνος ανά συναλλαγή: 2.0% = $200.00
# Stop loss: 50 pips
# Μέγεθος θέσης: 0.4 lots
# Η εντολή τοποθετήθηκε: 123456789
```

### Παράδειγμα 2: Διαφορετικά επίπεδα κινδύνου

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # Δοκιμή διαφορετικών επιπέδων κινδύνου
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Μεγέθη θέσεων για {symbol} με SL {sl_pips} pip:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  Κίνδυνος {risk_pct}%: {volume} lots")

# Έξοδος:
# Μεγέθη θέσεων για EURUSD με SL 30 pip:
#   Κίνδυνος 0.5%: 0.17 lots
#   Κίνδυνος 1.0%: 0.33 lots
#   Κίνδυνος 2.0%: 0.67 lots
#   Κίνδυνος 5.0%: 1.67 lots
```

### Παράδειγμα 3: Στενό έναντι ευρύ Stop Loss

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # Διαφορετικά μεγέθη stop loss
    stop_losses = [20, 50, 100, 200]

    print(f"Μεγέθη θέσεων σε κίνδυνο {risk_percent}%:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  SL {sl_pips} pip: {volume} lots")

# Έξοδος:
# Μεγέθη θέσεων σε κίνδυνο 2.0%:
#   SL 20 pip: 1.0 lots
#   SL 50 pip: 0.4 lots
#   SL 100 pip: 0.2 lots
#   SL 200 pip: 0.1 lots
```

---

## Συνήθη λάθη

**Λάθος 1: Χρήση points αντί για pips**
```python
# ΣΦΑΛΜΑ: Το sl_pips αναμένει pips, όχι points
sl_points = 200  # 200 points = 20 pips για το EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Υπολογίζει για 200 pips αντί για 20 pips, ο όγκος θα είναι 10x πολύ μικρός
```

**Λύση:** Μετατρέψτε τα points σε pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Λάθος 2: Μη έλεγχος του ελάχιστου όγκου**
```python
# Πολύ στενό SL ή χαμηλός κίνδυνος μπορεί να δώσει όγκο < ελάχιστου
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Επιστρέφει το volume_min (0.01) ακόμη κι αν ο υπολογισμός δώσει 0.001
```

**Λύση:** Ελέγξτε τι λαμβάνετε
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Προειδοποίηση: Χρήση ελάχιστου όγκου {volume}")
    print("Εξετάστε την αύξηση του risk% ή τη διεύρυνση του stop loss")
```

**Λάθος 3: Το υπόλοιπο αλλάζει κατά τη συναλλαγή**
```python
# Ο υπολογισμένος όγκος βασίζεται στο αρχικό υπόλοιπο
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Μετά από αρκετές συναλλαγές, το υπόλοιπο άλλαξε
# Αλλά χρησιμοποιείτε τον παλιό υπολογισμό όγκου
await sugar.buy_market("EURUSD", volume=volume)  # Μπορεί να ρισκάρει περισσότερο/λιγότερο από 2%
```

**Λύση:** Επανυπολογίστε πριν από κάθε συναλλαγή
```python
# Πάντα υπολογίζετε εκ νέου πριν από κάθε συναλλαγή
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Χρησιμοποιήστε το αμέσως
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Συμβουλές

**Συμβουλή 1: Ασφαλής υπολογισμός μεγέθους θέσης με επικύρωση**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Υπολογίζει το μέγεθος θέσης με επικύρωση."""
    # Υπολογισμός
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Λήψη των περιορισμών
    info = await sugar.get_symbol_info(symbol)

    # Έλεγχος αν είναι στο ελάχιστο
    if volume == info.volume_min:
        print(f"ΠΡΟΕΙΔΟΠΟΙΗΣΗ: Στον ελάχιστο όγκο {volume}")
        print(f"Ο πραγματικός κίνδυνος μπορεί να είναι υψηλότερος από {risk_pct}%")

    # Έλεγχος αν είναι στο μέγιστο
    if volume == info.volume_max:
        print(f"ΠΡΟΕΙΔΟΠΟΙΗΣΗ: Στον μέγιστο όγκο {volume}")
        print(f"Ο κίνδυνος υπερβαίνει το {risk_pct}% - μειώστε τον κίνδυνο ή διευρύνετε το SL")

    return volume

# Χρήση
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Συμβουλή 2: Υπολογίστε τον πραγματικό κίνδυνο σε δολάρια**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Υπολογίζει και εμφανίζει τον κίνδυνο σε δολάρια."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Λήψη πληροφοριών συμβόλου
    info = await sugar.get_symbol_info(symbol)

    # Υπολογισμός της τιμής pip
    pip_value = info.point * 10 * info.contract_size

    # Υπολογισμός του κινδύνου σε δολάρια
    dollar_risk = sl_pips * pip_value * volume

    print(f"Υπόλοιπο: ${balance:.2f}")
    print(f"Κίνδυνος: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Όγκος: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Πραγματικός κίνδυνος: ${dollar_risk:.2f}")

# Χρήση
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Συμβουλή 3: Κατανομή κινδύνου σε πολλαπλές θέσεις**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Κατανέμει τον συνολικό κίνδυνο σε πολλαπλές θέσεις."""
    # Ισομερής κατανομή του κινδύνου
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# Χρήση
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Κάθε θέση ρισκάρει 2% (6% / 3 θέσεις)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 Δείτε επίσης

- [calculate_required_margin](calculate_required_margin.md) - Υπολογισμός περιθωρίου για θέση
- [can_open_position](can_open_position.md) - Έλεγχος αν μπορεί να ανοίξει μια θέση
- [get_balance](../2.%20Account_Properties/get_balance.md) - Λήψη του υπολοίπου του λογαριασμού
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Λήψη των παραμέτρων του συμβόλου
