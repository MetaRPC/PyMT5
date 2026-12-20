# Μερικό κλείσιμο θέσης (`close_position_partial`)

> **Μέθοδος Sugar:** Κλείνει μέρος μιας θέσης με καθορισμένο όγκο.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.close_position_partial(ticket, volume)`
* **Επιστρέφει:** `True` αν το μερικό κλείσιμο ήταν επιτυχές, `False` διαφορετικά
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτικό | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ναι | - | Αριθμός ticket της θέσης |
| `volume` | `float` | Ναι | - | Όγκος προς κλείσιμο (πρέπει να είναι μικρότερος από τον όγκο της θέσης) |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `bool` | `True` αν το μερικό κλείσιμο ήταν επιτυχές (return_code == 10009), `False` διαφορετικά |

**Προκαλεί:**

- `ValueError` αν η θέση δεν βρεθεί
- `ValueError` αν ο όγκος >= όγκος θέσης

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Κλείνει τον καθορισμένο όγκο μιας ανοιχτής θέσης
- Ο υπόλοιπος όγκος παραμένει ως η αρχική θέση
- Δημιουργεί αντίθετη εντολή αγοράς για τον καθορισμένο όγκο
- Το ticket της αρχικής θέσης παραμένει με μειωμένο όγκο

**Βασικές συμπεριφορές:**

- Ο όγκος πρέπει να είναι μικρότερος από τον όγκο της θέσης
- Θέσεις BUY: κλείνουν με SELL στην τιμή BID
- Θέσεις SELL: κλείνουν με BUY στην τιμή ASK
- Η υπόλοιπη θέση διατηρεί τον ίδιο αριθμό ticket
- Χρησιμοποιεί προεπιλεγμένο slippage 10 points

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.close_position_partial()
    ↓ λαμβάνει τη θέση
MT5Service.get_opened_orders()
    ↓ επικυρώνει volume < position.volume
    ↓ προσδιορίζει τον αντίθετο τύπο εντολής
    ↓ λαμβάνει την τρέχουσα τιμή
MT5Service.get_symbol_tick()
    ↓ δημιουργεί OrderSendRequest (αντίθετη κατεύθυνση)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ terminal MT5
```

**Αλυσίδα κλήσεων:**

1. Το Sugar λαμβάνει όλες τις θέσεις για να βρει το αντίστοιχο ticket
2. Προκαλεί ValueError αν η θέση δεν βρεθεί
3. Επικυρώνει volume < position.volume (προκαλεί σφάλμα αν >=)
4. Προσδιορίζει τον αντίθετο τύπο εντολής (BUY→SELL, SELL→BUY)
5. Λαμβάνει την τρέχουσα τιμή tick (BID για SELL, ASK για BUY)
6. Δημιουργεί OrderSendRequest με την αντίθετη ενέργεια και τον μερικό όγκο
7. Στέλνει την εντολή μέσω του Service.place_order()
8. Επιστρέφει True αν returned_code == 10009

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `close_position_partial()` όταν:**

- Κατοχυρώνετε μερικά κέρδη σε στόχους
- Εξέρχεστε σταδιακά από θέσεις
- Μειώνετε την έκθεση διατηρώντας τη θέση ανοιχτή
- Υλοποιείτε κλιμακωτές στρατηγικές εξόδου

**Μην το χρησιμοποιείτε όταν:**

- Θέλετε να κλείσετε ολόκληρη τη θέση (χρησιμοποιήστε το `close_position()`)
- Ο όγκος ισούται ή υπερβαίνει τον όγκο της θέσης
- Η θέση έχει ήδη κλείσει

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Κατοχύρωση μισού κέρδους

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Θέση ανοίχτηκε: #{ticket}, 0.10 lots")

    # Αναμονή για κέρδος (απλοποιημένο)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Κλείσιμο του μισού της θέσης
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Έκλεισαν 0.05 lots, απομένουν 0.05 lots")
    else:
        print("Το μερικό κλείσιμο απέτυχε")

```

### Παράδειγμα 2: Κλιμακωτή στρατηγική εξόδου

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Θέση: #{ticket}, 0.30 lots στα {entry_price}")

    # Έξοδος σε 3 στάδια
    targets = [
        (entry_price + 0.0030, 0.10, "Στόχος 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Στόχος 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Στόχος 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Αναμονή μέχρι η τιμή να φτάσει τον στόχο
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - Έκλεισαν {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("Όλοι οι στόχοι επιτεύχθηκαν, η θέση έκλεισε πλήρως")

```

### Παράδειγμα 3: Μείωση κινδύνου σε κέρδος

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Κλείσιμο 75% όταν υπάρχει κέρδος 50 pips, αφήστε το 25% να τρέξει
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Κλείσιμο 0.15 lots (75%), διατήρηση 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Έκλεισε το 75%, αφήνοντας το 25% να τρέξει με trailing stop")

                # Μετακίνηση των υπόλοιπων 0.05 lots στο breakeven
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Συνήθη λάθη

**Λάθος 1: Υπερβολικά μεγάλος όγκος**
```python
# Η θέση έχει 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# ΣΦΑΛΜΑ: Δεν μπορείτε να κλείσετε 0.10 ή περισσότερα
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Λύση:** Κλείνετε πάντα λιγότερο από τον όγκο της θέσης
```python
# Κλείσιμο μέρους, όχι όλου
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Λάθος 2: Μη παρακολούθηση του υπόλοιπου όγκου**
```python
# Άνοιγμα 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# Κλείσιμο 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# ΣΦΑΛΜΑ: Δεν μπορείτε να κλείσετε 0.06 (απομένουν μόνο 0.05)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Λύση:** Παρακολουθείτε ή ελέγχετε τον υπόλοιπο όγκο
```python
# Έλεγχος του όγκου της θέσης πριν το κλείσιμο
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Υπόλοιπος όγκος: {remaining}")

        # Κλείσιμο μόνο όσου απομένει
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Λάθος 3: Πολλαπλά μερικά κλεισίματα χωρίς ενημέρωση του όγκου**
```python
# Άνοιγμα 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# Κλείσιμο σε βήματα
await sugar.close_position_partial(ticket, 0.10)  # απομένουν 0.20
await sugar.close_position_partial(ticket, 0.10)  # απομένουν 0.10
await sugar.close_position_partial(ticket, 0.10)  # απομένουν 0.00

# ΣΦΑΛΜΑ: Η θέση έκλεισε πλήρως, το ticket δεν ισχύει για περαιτέρω μερικά κλεισίματα
await sugar.close_position_partial(ticket, 0.05)
```

**Λύση:** Ελέγξτε αν η θέση εξακολουθεί να υπάρχει
```python
# Μετά από κάθε μερικό κλείσιμο, επαληθεύστε ότι η θέση υπάρχει
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Έλεγχος αν η θέση εξακολουθεί να υπάρχει
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Η θέση έκλεισε πλήρως")
```

---

## Συμβουλές

**Συμβουλή 1: Σταδιακή έξοδος με ποσοστό**
```python
# Λήψη του τρέχοντος όγκου της θέσης
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Κλείσιμο 50% της θέσης
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Έκλεισε 50%: {close_volume} lots")
```

**Συμβουλή 2: Συνδυασμός με προσαρμογή SL**
```python
# Μερικό κλείσιμο και μετακίνηση SL στο breakeven
entry_price = 1.0850

# Κλείσιμο 50%
await sugar.close_position_partial(ticket, volume=0.05)

# Μετακίνηση SL στο breakeven για το υπόλοιπο
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Συμβουλή 3: Στρατηγική εξόδου τύπου πυραμίδας**
```python
# Έξοδος με τρόπο πυραμίδας (πρώτα μεγαλύτερες ποσότητες)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Κλείσιμο μισού
    (0.10, "33%"),  # Κλείσιμο ενός τρίτου του υπολοίπου
    (0.05, "17%")   # Αφήστε μικρή ποσότητα να τρέξει
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Έκλεισε {label}: {volume} lots")

    await asyncio.sleep(60)  # Αναμονή μεταξύ των εξόδων
```

---

## 📚 Δείτε επίσης

- [close_position](close_position.md) - Κλείσιμο ολόκληρης θέσης
- [close_all_positions](close_all_positions.md) - Κλείσιμο όλων των θέσεων
- [modify_position_sltp](modify_position_sltp.md) - Τροποποίηση SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Άνοιγμα θέσης BUY
