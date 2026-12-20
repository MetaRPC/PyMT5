# User Code Sandbox Guide

## Τι είναι αυτό;

Αυτό είναι **το sandbox σας** για να γράψετε προσαρμοσμένο κώδικα trading MT5 σε Python. Η ρύθμιση σύνδεσης είναι ήδη έτοιμη - χρειάζεται μόνο να προσθέσετε τη δική σας λογική trading!

## 🏁 Quick Start

1. **Το case είναι ήδη ενεργό στο main.py**
   - Ανοίξτε το `examples/main.py`
   - Το case "17" για το user code sandbox είναι έτοιμο για χρήση

2. **Ανοίξτε το `examples/5_usercode/17_usercode.py`**
   - Γράψτε τον κώδικά σας ή αποσχολιάστε παραδείγματα

3. **Εκτελέστε:**
   ```bash
   cd examples
   python main.py usercode
   ```

Αυτό είναι όλο! Ο κώδικάς σας θα εκτελεστεί με πλήρη σύνδεση MT5.

## Πώς να το χρησιμοποιήσετε

### Επιλογή 1: Αποσχολιάστε παραδείγματα

Το αρχείο περιέχει 5 έτοιμα προς χρήση παραδείγματα:

```python
# Παράδειγμα 1: Λήψη υπολοίπου λογαριασμού (Sugar - το ευκολότερο)
# balance = await sugar.get_balance()
# print(f"Υπόλοιπο: {balance:.2f}")
```

Απλώς αφαιρέστε το `#` για να το ενεργοποιήσετε!

### Επιλογή 2: Γράψτε τον δικό σας κώδικα

Προσθέστε τη λογική σας ανάμεσα στους markers:

```python
# =================================================================
# Ο ΚΩΔΙΚΑΣ ΣΑΣ ΕΔΩ
# =================================================================

# Η στρατηγική trading σας εδώ...

# TODO: Γράψτε τη λογική trading σας εδώ
```

## Διαθέσιμες εντολές

Εκτελέστε τον κώδικά σας με:

```bash
# Από τον κατάλογο examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Τι είναι ήδη ρυθμισμένο

+ **Σύνδεση** - Το terminal MT5 συνδεδεμένο μέσω gRPC

+ **Διαμόρφωση** - Φορτωμένη από το `examples/0_common/settings.json`

+ **account** - gRPC client χαμηλού επιπέδου (MT5Account)

+ **service** - Wrapper μεσαίου επιπέδου (MT5Service)

+ **sugar** - Sugar API υψηλού επιπέδου (MT5Sugar)

+ **async/await** - Όλες οι μέθοδοι είναι ασύγχρονες

## 🧩 Μπορώ να συνδυάσω επίπεδα API;

**Ναι!** Μπορείτε να χρησιμοποιήσετε και τα τρία επίπεδα στο ίδιο αρχείο:

```python
# Χαμηλό επίπεδο (άμεσο gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Μεσαίο επίπεδο (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# Υψηλό επίπεδο (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Και οι τρεις μεταβλητές είναι διαθέσιμες ταυτόχρονα:

- `account` - για πλήρη έλεγχο (gRPC protobuf)
- `service` - για βολικές μεθόδους (επίπεδο Service)
- `sugar` - για την πιο απλή χρήση (Sugar API)

## Γρήγορη αναφορά

### Λήψη πληροφοριών λογαριασμού

```python
# Sugar API (το ευκολότερο)
balance = await sugar.get_balance()
print(f"Υπόλοιπο: {balance:.2f}")

# Service API (περισσότερες λεπτομέρειες)
account_info = await service.get_account_summary()
print(f"Υπόλοιπο: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API (πλήρης έλεγχος)
summary = await account.account_summary()
print(f"Υπόλοιπο: {summary.account_balance:.2f}")
```

### Λήψη τρέχουσας τιμής

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Άνοιγμα market order

```python
# Sugar API (το ευκολότερο)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Η εντολή άνοιξε: #{ticket}")
except Exception as e:
    print(f"Η εντολή απέτυχε: {e}")

# Με SL/TP σε pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Υπολογισμός μεγέθους θέσης βάσει κινδύνου (2% με 50 pip SL)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Τοποθέτηση pending order

```python
# Buy Limit με απόλυτη τιμή και SL/TP σε pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop με απόλυτη τιμή
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit με απόλυτη τιμή και SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Λήψη ανοιχτών θέσεων

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Ανοιχτές θέσεις: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Κέρδος: {pos.profit:.2f}")

# Service API με φίλτρα
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Κλείσιμο θέσεων

```python
# Κλείσιμο συγκεκριμένης θέσης
await sugar.close_position(ticket)

# Κλείσιμο όλων των θέσεων για το symbol
await sugar.close_all_positions("EURUSD")

# Κλείσιμο όλων των θέσεων (όλα τα symbols)
await sugar.close_all_positions()
```

### Τροποποίηση θέσης

```python
# Τροποποίηση SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Τροποποίηση μόνο του Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Τροποποίηση μόνο του Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Υπολογισμός μεγέθους θέσης

```python
# Υπολογισμός μεγέθους θέσης βάσει κινδύνου
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Όγκος για ρίσκο 2% με 20 pip SL: {volume:.2f} lot")

# Μετά χρησιμοποιήστε τον υπολογισμένο όγκο
ticket = await sugar.buy_market("EURUSD", volume)
```

## Return Codes (RetCodes)

**Πάντα ελέγχετε το returned_code μετά από λειτουργίες trading!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Δημιουργία request
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Market order (η τιμή θα συμπληρωθεί από τον broker)
    # ... άλλα fields
)

result = await service.place_order(request)

# Έλεγχος RetCode
if result.returned_code == 10009:  # Επιτυχία για market orders
    print(f"[OK] Η εντολή άνοιξε: #{result.order}")
elif result.returned_code == 10008:  # Επιτυχία για pending orders
    print(f"[OK] Η pending εντολή τοποθετήθηκε: #{result.order}")
else:
    print(f"[X] Η εντολή απέτυχε: {result.comment} (κωδικός {result.returned_code})")
```

**Συνηθισμένα RetCodes:**

- `10009` - Market order εκτελέστηκε με επιτυχία
- `10008` - Pending order τοποθετήθηκε με επιτυχία
- `10019` - Ανεπαρκή χρήματα (ανεπαρκές περιθώριο)
- `10016` - Μη έγκυρα stops (SL/TP πολύ κοντά στην τιμή)
- `10018` - Η αγορά είναι κλειστή

Πλήρης λίστα: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Χειρισμός σφαλμάτων

Το PyMT5 χρησιμοποιεί Python exceptions για τον χειρισμό σφαλμάτων:

### 1. Σφάλματα σύνδεσης/δικτύου

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Σφάλμα σύνδεσης ή δικτύου: {e}")
    return
```

### 2. Σφάλματα λειτουργίας trading (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Η συναλλαγή απορρίφθηκε: {result.comment}")
```

**Πάντα ελέγχετε ΚΑΙ ΤΑ ΔΥΟ!**

### Προτεινόμενο μοτίβο:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Επιτυχία: Εντολή #{result.order}")
    else:
        print(f"[X] Απέτυχε: {result.comment} (κωδικός: {result.returned_code})")

except Exception as e:
    print(f"[X] Σφάλμα: {e}")
```

## 📝 Τεκμηρίωση

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) - Πλήρης αναφορά API (43 μέθοδοι)
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) - Wrapper μεσαίου επιπέδου (37 μέθοδοι)
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) - Sugar API υψηλού επιπέδου (62 μέθοδοι + 7 ιδιότητες)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) - Όλα τα ENUMs σε ένα μέρος

## 🔑 Διαμόρφωση

Η διαμόρφωση διαβάζεται από το `examples/0_common/settings.json` μέσω της `load_settings()` — αυτή είναι η μόνη config που χρησιμοποιούν τα παραδείγματα (δεν υπάρχει επίπεδο `.env`).

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

Απαιτούμενα: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. Το `api_key` είναι προαιρετικό — καταφεύγει στη μεταβλητή περιβάλλοντος `MRPC_API_KEY`, και μετά στο `"TRIAL"`.

Δείτε το [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) για τον loader.

## Συμβουλές

1. **Ξεκινήστε απλά** - Αποσχολιάστε ένα παράδειγμα κάθε φορά

2. **Χρησιμοποιήστε το Sugar API** - Μέθοδοι όπως `buy_market_with_pips()` και 
`calculate_position_size()` είναι ευκολότερες από το χαμηλό επίπεδο

3. **Ελέγχετε το returned_code** - Πάντα επικυρώνετε τις λειτουργίες trading (10009 = επιτυχία)

4. **Δοκιμάστε σε demo** - Βεβαιωθείτε ότι χρησιμοποιείτε demo λογαριασμό πρώτα!

5. **Διαβάστε την τεκμηρίωση** - Το [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) εξηγεί όλους τους error codes

6. **Χρησιμοποιήστε async/await** - Όλες οι μέθοδοι είναι ασύγχρονες

7. **Type hints** - Χρησιμοποιήστε το autocomplete του IDE για καλύτερη εμπειρία ανάπτυξης

8. **Ελέγξτε τα παραδείγματα** - Δείτε τον φάκελο `examples/` για 15+ λειτουργικά παραδείγματα

## Συνηθισμένα λάθη

[X] **Ξεχάσατε να χρησιμοποιήσετε await**
```python
balance = sugar.get_balance()  # ΜΗΝ ξεχνάτε το await!
```

[+] **Πάντα χρησιμοποιείτε await**
```python
balance = await sugar.get_balance()
```

[X] **Δεν ελέγχετε exceptions**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Χωρίς try/except!
```

[+] **Πάντα χειρίζεστε exceptions**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Η εντολή άνοιξε: #{ticket}")
except Exception as e:
    print(f"Σφάλμα: {e}")
```

[X] **Δεν ελέγχετε το returned_code**
```python
result = await service.place_order(request)
# Υποθέτοντας ότι είναι επιτυχία!
```

[+] **Ελέγχετε το returned_code για λειτουργίες trading**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Η συναλλαγή απέτυχε: {result.comment}")
    return
```

## Λήψη βοήθειας

- **Protobuf types**: Ελέγξτε τον φάκελο `package/MetaRpcMT5/` για όλους τους ορισμούς protobuf
- **Error codes**: Δείτε το [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Παραδείγματα**: Ελέγξτε τον φάκελο `examples/` για λειτουργικό κώδικα
- **Τεκμηρίωση API**: Δείτε τον φάκελο docs για πλήρη αναφορά

## Παράδειγμα: Πλήρης στρατηγική trading

Ακολουθεί ένα πλήρες παράδειγμα που δείχνει τον σωστό χειρισμό σφαλμάτων:

```python
async def run_user_code():
    """Η sandbox συνάρτησή σας - γράψτε τον κώδικά σας εδώ!"""

    try:
        # Φόρτωση διαμόρφωσης
        config = load_settings()
    except Exception as e:
        print(f"Σφάλμα διαμόρφωσης: {e}")
        return

    try:
        # Σύνδεση στο MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Σφάλμα σύνδεσης: {e}")
        return

    # Δημιουργία wrappers service και sugar
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Λήψη πληροφοριών λογαριασμού
    try:
        balance = await sugar.get_balance()
        print(f"Υπόλοιπο: {balance:.2f}")
    except Exception as e:
        print(f"Σφάλμα υπολοίπου: {e}")
        return

    # Υπολογισμός μεγέθους θέσης βάσει κινδύνου (1% με 50 pip SL)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Σφάλμα μεγέθους θέσης: {e}")
        return

    # Άνοιγμα θέσης με υπολογισμένο όγκο
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Η θέση άνοιξε: #{ticket} με {volume:.2f} lot")
    except Exception as e:
        print(f"Σφάλμα εντολής: {e}")
        return

    print("Η εκτέλεση της στρατηγικής ολοκληρώθηκε!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Καλό trading!**
