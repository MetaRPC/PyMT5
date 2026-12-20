# Άνοιγμα θέσης SELL στην αγορά (`sell_market`)

> **Μέθοδος Sugar:** Ανοίγει θέση SELL στην τρέχουσα τιμή αγοράς σε μία κλήση.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Επιστρέφει:** Αριθμός ticket θέσης (`int`)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτική | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Όχι | `None` | Σύμβολο συναλλαγών (χρησιμοποιεί την προεπιλογή αν δεν καθοριστεί) |
| `volume` | `float` | Όχι | `0.01` | Όγκος θέσης σε lots |
| `comment` | `str` | Όχι | `""` | Σχόλιο εντολής (ορατό στο τερματικό) |
| `magic` | `int` | Όχι | `0` | Magic number για την αναγνώριση της εντολής |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `int` | Αριθμός ticket θέσης (μοναδικό αναγνωριστικό) |

**Λανσάρει:**

- `ValueError` αν δεν καθοριστεί σύμβολο και δεν έχει οριστεί προεπιλογή
- `RuntimeError` αν αποτύχει η εκτέλεση της εντολής (returned_code != 10009)

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Ανακτά την τρέχουσα τιμή BID από το τερματικό
- Δημιουργεί αίτημα εντολής SELL market
- Εκτελεί την εντολή με ανοχή slippage 10 points
- Επιστρέφει τον αριθμό ticket σε επιτυχία

**Βασικές συμπεριφορές:**

- SELL = κέρδος όταν η τιμή ΠΕΦΤΕΙ
- Χρησιμοποιεί την τιμή BID (χαμηλότερη τιμή)
- Προεπιλεγμένο slippage: 10 points
- Λανσάρει εξαίρεση αν αποτύχει η εντολή
- Η θέση ανοίγει αμέσως στην αγορά

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.sell_market()
    ↓ ανακτά την τιμή
MT5Service.get_symbol_tick()
    ↓ κατασκευάζει το OrderSendRequest
MT5Service.place_order()
    ↓ καλεί
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Τερματικό MT5
```

**Αλυσίδα κλήσεων:**

1. Το Sugar ανακτά το τρέχον tick μέσω του επιπέδου Service
2. Το Sugar κατασκευάζει OrderSendRequest με TMT5_ORDER_TYPE_SELL
3. Το Sugar καλεί την Service.place_order() με το αίτημα
4. Η υπηρεσία προωθεί στην Account.order_send()
5. Ο λογαριασμός στέλνει αίτημα gRPC στο τερματικό
6. Το Sugar επικυρώνει ότι returned_code == 10009 (TRADE_RETCODE_DONE)
7. Επιστρέφει τον αριθμό ticket από το result.order

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `sell_market()` όταν:**

- Αναμένετε ότι η τιμή θα πέσει
- Χρειάζεστε άμεση εκτέλεση θέσης
- Δεν χρειάζεστε Stop Loss ή Take Profit (απλή είσοδος)
- Κατασκευάζετε βασικές στρατηγικές συναλλαγών

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε SL/TP κατά την είσοδο (χρησιμοποιήστε την `sell_market_with_sltp()`)
- Θέλετε να μπείτε σε συγκεκριμένη τιμή (χρησιμοποιήστε την `sell_limit()` ή την `sell_stop()`)
- Η αγορά είναι κλειστή ή χωρίς ρευστότητα
- Η τιμή κινείται πολύ γρήγορα (εξετάστε τις εκκρεμείς εντολές)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασική θέση SELL

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης SELL με προεπιλεγμένο όγκο (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Η θέση άνοιξε: #{ticket}")

# Έξοδος:
# Η θέση άνοιξε: #123456790
```

### Παράδειγμα 2: SELL με προσαρμοσμένες παραμέτρους

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης SELL 0.1 lot στο GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Είσοδος καθοδικής τάσης",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### Παράδειγμα 3: Στρατηγική hedging (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Άνοιγμα αντίθετων θέσεων για hedging
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Το hedge άνοιξε: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Παρακολούθηση και κλείσιμο της κερδοφόρας πλευράς αργότερα
        balance = await sugar.get_balance()
        print(f"Υπόλοιπο: ${balance}")

    except RuntimeError as e:
        print(f"Το hedging απέτυχε: {e}")
```

---

## Συνήθη λάθη

**Λάθος 1: Σύγχυση BUY και SELL**
```python
# ΛΑΘΟΣ: Να νομίζετε ότι το SELL σημαίνει "πώληση για κλείσιμο" μιας θέσης
# Το SELL ανοίγει ΝΕΑ θέση που κερδίζει από την πτώση της τιμής
ticket = await sugar.sell_market()  # Ανοίγει νέα θέση SELL

# Για να κλείσετε θέση, χρησιμοποιήστε αντ' αυτού την close_position()
await sugar.close_position(ticket)
```

**Λύση:** Να θυμάστε: SELL = άνοιγμα θέσης short
```python
# Άνοιγμα θέσης short (SELL)
sell_ticket = await sugar.sell_market()  # Κέρδος αν πέσει η τιμή

# Κλείσιμο αυτής της θέσης
await sugar.close_position(sell_ticket)
```

**Λάθος 2: Νοερή χρήση της ASK αντί της BID**
```python
# Το SELL χρησιμοποιεί την τιμή BID (χαμηλότερη)
# Αν οι τρέχουσες τιμές: BID=1.08430, ASK=1.08445
# Το SELL ανοίγει στο 1.08430 (BID)
# Κέρδος αν η τιμή πέσει κάτω από το 1.08430
```

**Λύση:** Να θυμάστε: το SELL χρησιμοποιεί την BID, το BUY την ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# Το SELL ανοίγει στην BID
sell_ticket = await sugar.sell_market()  # Ανοίγει στο 1.08430
```

**Λάθος 3: Λανθασμένες προσδοκίες για την κατεύθυνση του κέρδους**
```python
# ΛΑΘΟΣ: Προσδοκία κέρδους όταν ανεβαίνει η τιμή
ticket = await sugar.sell_market()
# Η τιμή πάει από 1.0843 → 1.0850
# Αποτέλεσμα: ΖΗΜΙΑ (όχι κέρδος)

# ΣΩΣΤΟ: Κέρδος όταν πέφτει η τιμή
ticket = await sugar.sell_market()
# Η τιμή πάει από 1.0843 → 1.0835
# Αποτέλεσμα: ΚΕΡΔΟΣ
```

---

## Συμβουλές

**Συμβουλή 1: Ελέγξτε την τάση πριν το SELL**
```python
# Απλή διασταύρωση κινητού μέσου όρου για την τάση
current_price = await sugar.get_bid()

# SELL όταν η τιμή είναι κάτω από τον κινητό μέσο όρο (καθοδική τάση)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Συμβουλή 2: Συνδυασμός με παρακολούθηση θέσεων**
```python
import asyncio

# Άνοιγμα SELL και παρακολούθηση του κέρδους
ticket = await sugar.sell_market(volume=0.1)

# Ελέγξτε το κέρδος της θέσης μέχρι να επιτευχθεί ο στόχος
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # η θέση δεν είναι πλέον ανοιχτή
    print(f"Τρέχον κέρδος: ${pos.profit:.2f}")

    # Κλείσιμο αν επιτευχθεί ο στόχος κέρδους
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Συμβουλή 3: Χρήση ελέγχου spread πριν το SELL**
```python
# Διασφάλιση στενού spread πριν την πώληση
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips για το EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Το spread είναι πολύ ευρύ για SELL: {spread}")
```

---

## 📚 Δείτε επίσης

- [buy_market](buy_market.md) - Άνοιγμα θέσης BUY στην αγορά
- [sell_limit](sell_limit.md) - Τοποθέτηση εκκρεμούς εντολής SELL LIMIT
- [sell_stop](sell_stop.md) - Τοποθέτηση εκκρεμούς εντολής SELL STOP
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - Άνοιγμα SELL με SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Κλείσιμο θέσης με βάση το ticket
