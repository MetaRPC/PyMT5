# Λήψη πλήρους σύνοψης λογαριασμού

> **Αίτημα:** πλήρες στιγμιότυπο λογαριασμού με **όλες τις βασικές ιδιότητες** σε μία κλήση (υπόλοιπο, equity, μόχλευση, νόμισμα, ώρα διακομιστή, κ.λπ.).

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.account_summary(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.AccountHelper`
* **Ορισμός Proto:** `AccountSummary` (ορίζεται στο `mt5-term-api-account-helper.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.AccountHelper`
* **Μέθοδος:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Πελάτης χαμηλού επιπέδου (generated):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Μόνο τα απαραίτητα

* **Τι είναι.** Λάβετε πλήρες στιγμιότυπο λογαριασμού με όλες τις βασικές ιδιότητες σε μία κλήση.
* **Γιατί το χρειάζεστε.** Ο πιο αποδοτικός τρόπος για να λάβετε πολλαπλές ιδιότητες λογαριασμού (υπόλοιπο, equity, μόχλευση, κ.λπ.).
* **Πότε να το χρησιμοποιείτε.** Χρησιμοποιήστε το για γενικές πληροφορίες λογαριασμού. Χρησιμοποιήστε τις μεθόδους `account_info_*` μόνο για μεμονωμένες συγκεκριμένες ιδιότητες.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να λάβετε πλήρεις πληροφορίες λογαριασμού:

* **ΣΥΝΙΣΤΩΜΕΝΗ** μέθοδος για λήψη επισκόπησης λογαριασμού
* Λήψη υπολοίπου, equity, πίστωσης σε μία κλήση
* Έλεγχος login, ονόματος, διακομιστή, εταιρείας λογαριασμού
* Λήψη μόχλευσης και λειτουργίας συναλλαγών (demo/real)
* Λήψη νομίσματος λογαριασμού
* Λήψη ώρας διακομιστή με μετατόπιση UTC
* Αποδοτικό - μία διαδρομή μετ' επιστροφής αντί για πολλαπλές κλήσεις

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [account_summary - Πώς λειτουργεί](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Μήνυμα αιτήματος:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**Μήνυμα απάντησης:**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 Είσοδος

| Παράμετρος    | Τύπος                   | Περιγραφή                                               |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | Deadline για την κλήση gRPC (UTC datetime)             |
| `cancellation_event` | `asyncio.Event` (optional) | Συμβάν για την ακύρωση της λειτουργίας            |

**Δεν απαιτείται property_id** - αυτή η μέθοδος επιστρέφει όλες τις διαθέσιμες ιδιότητες.

**Επιλογές deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. Με deadline (συνιστάται)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Με συμβάν ακύρωσης
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Χωρίς deadline (χρησιμοποιεί το προεπιλεγμένο timeout αν έχει ρυθμιστεί)
summary = await account.account_summary()
```

---

## ⬆️ Έξοδος - `AccountSummaryData`

| Πεδίο                                  | Τύπος                       | Τύπος Python | Περιγραφή                                            |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Αριθμός λογαριασμού                                   |
| `account_balance`                      | `double`                    | `float`     | Υπόλοιπο λογαριασμού στο νόμισμα κατάθεσης            |
| `account_equity`                       | `double`                    | `float`     | Equity λογαριασμού (υπόλοιπο + κυμαινόμενο κέρδος/ζημία) |
| `account_user_name`                    | `string`                    | `str`       | Όνομα κατόχου λογαριασμού                             |
| `account_leverage`                     | `int64`                     | `int`       | Μόχλευση λογαριασμού (π.χ. 100 για 1:100)            |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Λειτουργία συναλλαγών: 0=DEMO, 1=CONTEST, 2=REAL     |
| `account_company_name`                 | `string`                    | `str`       | Όνομα broker/εταιρείας                                |
| `account_currency`                     | `string`                    | `str`       | Νόμισμα λογαριασμού (USD, EUR, κ.λπ.)                 |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Τρέχουσα ώρα διακομιστή                               |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Μετατόπιση ζώνης ώρας διακομιστή από UTC (σε λεπτά)   |
| `account_credit`                       | `double`                    | `float`     | Πίστωση λογαριασμού στο νόμισμα κατάθεσης             |
| `account_margin`                       | `double`                    | `float`     | Περιθώριο που χρησιμοποιείται αυτήν τη στιγμή (νόμισμα κατάθεσης) |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Μετατόπιση ζώνης ώρας διακομιστή από UTC (σε δευτερόλεπτα) |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Τρέχουσα ώρα διακομιστή σε UTC                        |
| `account_margin_free`                  | `double`                    | `float`     | Διαθέσιμο ελεύθερο περιθώριο (νόμισμα κατάθεσης)      |
| `account_margin_level`                 | `double`                    | `float`     | Επίπεδο περιθωρίου σε ποσοστό                         |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Λειτουργία υπολογισμού περιθωρίου                     |
| `account_trade_allowed`                | `bool`                      | `bool`      | Αν επιτρέπονται οι συναλλαγές στον λογαριασμό         |
| `account_trade_expert`                 | `bool`                      | `bool`      | Αν επιτρέπονται οι συναλλαγές Expert Advisor          |
| `terminal_connected`                   | `bool`                      | `bool`      | Αν το τερματικό είναι συνδεδεμένο στον διακομιστή     |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Αν επιτρέπονται οι συναλλαγές στο τερματικό           |

**Επιστρεφόμενη τιμή:** Η μέθοδος επιστρέφει αντικείμενο `AccountSummaryData` με όλα τα πεδία προσβάσιμα ως attributes.

---

## 🧱 Σχετικά enums (από proto)

> **Σημείωση:** Οι πίνακες εμφανίζουν απλοποιημένα ονόματα σταθερών για ευκολία ανάγνωσης.
> Στον κώδικα Python, χρησιμοποιήστε την πλήρη διαδρομή enum από το module account_helper.

### `MrpcEnumAccountTradeMode`

Ορίζεται στο `mt5-term-api-account-helper.proto`.

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Λογαριασμός demo |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Λογαριασμός contest |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Λογαριασμός real |

**Χρήση σε Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Πρόσβαση στις σταθερές
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Έλεγχος λειτουργίας λογαριασμού
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Λογαριασμός real - προσοχή!")
```

---

## 🧩 Σημειώσεις & συμβουλές

* **ΣΥΝΙΣΤΩΜΕΝΗ μέθοδος:** Αυτός είναι ο πιο αποδοτικός τρόπος για να λάβετε πληροφορίες λογαριασμού - χρησιμοποιήστε τον αντί για πολλαπλές κλήσεις `account_info_*`.
* **Αυτόματη επανασύνδεση:** Όλες οι μέθοδοι `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω `execute_with_reconnect`.
* **Προεπιλεγμένο timeout:** Αν το `deadline` είναι `None`, η μέθοδος θα περιμένει επ' αόριστον (ή μέχρι το timeout του server).
* **Απαιτείται σύνδεση:** Πρέπει να καλέσετε `connect_by_host_port()` ή `connect_by_server_name()` πριν χρησιμοποιήσετε αυτή τη μέθοδο.
* **Περιλαμβάνονται πληροφορίες περιθωρίου:** Αυτή η μέθοδος επιστρέφει ήδη τα `account_margin`, `account_margin_free` και `account_margin_level` (καθώς και `account_margin_mode`) — δεν χρειάζονται ξεχωριστές κλήσεις `account_info_double()` για αυτά.
* **Ώρα διακομιστή:** Το πεδίο `server_time` είναι protobuf Timestamp - μετατρέψτε το με `.ToDatetime()` ή `.seconds`.

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη πλήρους σύνοψης λογαριασμού

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # Δημιουργία στιγμιότυπου λογαριασμού
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Συνδεθείτε πρώτα
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Ορισμός deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Λήψη σύνοψης
        summary = await account.account_summary(deadline=deadline)

        # Πρόσβαση στα πεδία
        print(f"Σύνοψη λογαριασμού:")
        print(f"  Login: {summary.account_login}")
        print(f"  Όνομα: {summary.account_user_name}")
        print(f"  Υπόλοιπο: ${summary.account_balance:.2f}")
        print(f"  Equity: ${summary.account_equity:.2f}")
        print(f"  Πίστωση: ${summary.account_credit:.2f}")
        print(f"  Νόμισμα: {summary.account_currency}")
        print(f"  Μόχλευση: 1:{summary.account_leverage}")
        print(f"  Broker: {summary.account_company_name}")

        # Λειτουργία συναλλαγών
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Λειτουργία: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Εκτύπωση μορφοποιημένων πληροφοριών λογαριασμού

```python
async def print_account_info(account: MT5Account):
    """Εκτυπώνει όμορφα μορφοποιημένες πληροφορίες λογαριασμού"""
    summary = await account.account_summary()

    # Προσδιορισμός τύπου λογαριασμού
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Υπολογισμός κυμαινόμενου P/L
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"ΠΛΗΡΟΦΟΡΙΕΣ ΛΟΓΑΡΙΑΣΜΟΥ")
    print(f"{'='*60}")
    print(f"Λογαριασμός: #{summary.account_login} ({summary.account_user_name})")
    print(f"Τύπος:       {mode}")
    print(f"Broker:      {summary.account_company_name}")
    print(f"Νόμισμα:     {summary.account_currency}")
    print(f"Μόχλευση:    1:{summary.account_leverage}")
    print(f"")
    print(f"Υπόλοιπο:    ${summary.account_balance:,.2f}")
    print(f"Πίστωση:     ${summary.account_credit:,.2f}")
    print(f"Equity:      ${summary.account_equity:,.2f}")
    print(f"Κυμαινόμενο: ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Χρήση:
await print_account_info(account)
```

### 3) Έλεγχος υγείας λογαριασμού

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Πλήρης έλεγχος υγείας λογαριασμού.

    Returns:
        Λεξικό με μετρικές υγείας και κατάσταση
    """
    summary = await account.account_summary()

    # Υπολογισμός μετρικών
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Προσδιορισμός κατάστασης υγείας
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Αξιολόγηση υγείας
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"Υγεία λογαριασμού: {status}")
    print(f"  Υπόλοιπο: ${balance:,.2f}")
    print(f"  Equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Χρήση:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Ο λογαριασμός χρειάζεται προσοχή!")
```

### 4) Λήψη ώρας διακομιστή

```python
async def get_server_time(account: MT5Account):
    """Λαμβάνει την ώρα διακομιστή και πληροφορίες ζώνης ώρας"""
    summary = await account.account_summary()

    # Τρέχουσα ώρα διακομιστή σε UTC (σαφής, με επίγνωση ζώνης ώρας)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Μετατόπιση ζώνης ώρας διακομιστή από UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Τοπική ώρα ρολογιού διακομιστή = UTC διακομιστή + μετατόπιση
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Ώρα διακομιστή (UTC): {server_utc}")
    print(f"Μετατόπιση UTC: {tz_offset_hours:+.1f} ώρες")
    print(f"Τοπική ώρα διακομιστή: {server_local}")

    return server_utc

# Χρήση:
server_time = await get_server_time(account)
```

### 5) Επικύρωση λογαριασμού πριν τις συναλλαγές

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Επικυρώνει ότι ο λογαριασμός είναι έτοιμος για συναλλαγές.

    Returns:
        True αν ο λογαριασμός περάσει όλους τους ελέγχους
    """
    summary = await account.account_summary()

    # Έλεγχος 1: Ελάχιστο υπόλοιπο
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Υπόλοιπο πολύ χαμηλό: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Έλεγχος 2: Equity > Υπόλοιπο (χωρίς μεγάλες ζημίες)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Μεγάλες ζημίες: ${pnl:.2f}")
        return False

    # Έλεγχος 3: Λογική μόχλευση
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Ασυνήθιστη μόχλευση: 1:{summary.account_leverage}")

    # Έλεγχος 4: Υποστηριζόμενο νόμισμα
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Μη υποστηριζόμενο νόμισμα: {summary.account_currency}")

    print(f"[OK] Η επικύρωση λογαριασμού πέρασε:")
    print(f"   Υπόλοιπο: ${summary.account_balance:.2f}")
    print(f"   Equity: ${summary.account_equity:.2f}")
    print(f"   Μόχλευση: 1:{summary.account_leverage}")

    return True

# Χρήση:
if await validate_for_trading(account):
    # Έναρξη συναλλαγών
    pass
else:
    print("Δεν είναι δυνατή η συναλλαγή σε αυτόν τον λογαριασμό")
```

### 6) Καταγραφή έναρξης συνεδρίας

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Καταγράφει την έναρξη συνεδρίας με πλήρη στοιχεία λογαριασμού"""
    summary = await account.account_summary()

    # Ρύθμιση καταγραφής
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Λήψη ονόματος λειτουργίας
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Καταγραφή πληροφοριών συνεδρίας
    logging.info("=" * 60)
    logging.info("Η ΣΥΝΕΔΡΙΑ ΣΥΝΑΛΛΑΓΩΝ ΞΕΚΙΝΗΣΕ")
    logging.info(f"Λογαριασμός: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Λειτουργία: {mode}")
    logging.info(f"Υπόλοιπο: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Μόχλευση: 1:{summary.account_leverage}")

    # Ώρα διακομιστή
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Ώρα διακομιστή: {server_time}")
    logging.info("=" * 60)

# Χρήση:
await log_session_start(account)
```

### 7) Παρακολούθηση equity λογαριασμού

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Παρακολουθεί τις αλλαγές του equity λογαριασμού.

    Args:
        account: στιγμιότυπο MT5Account
        interval: Διάστημα ενημέρωσης σε δευτερόλεπτα
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Υπολογισμός αλλαγής
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Κυμαινόμενο: ${floating:+,.2f} | "
                      f"Αλλαγή: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Κυμαινόμενο: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Σφάλμα: {e}")

        await asyncio.sleep(interval)

# Χρήση:
# await monitor_equity(account, interval=10.0)  # Ενημέρωση κάθε 10 δευτερόλεπτα
```

### 8) Σύγκριση πολλαπλών λογαριασμών

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    Λαμβάνει σύνοψη για πολλαπλούς λογαριασμούς.

    Args:
        accounts: Λίστα στιγμιότυπων MT5Account

    Returns:
        Λίστα αντικειμένων AccountSummary
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # Εκτύπωση σύγκρισης
    print("\nΣύγκριση λογαριασμών:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Χρήση:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Συνήθη μοτίβα

### Έλεγχος αρχικοποίησης λογαριασμού

```python
async def initialize_account(account: MT5Account):
    """Αρχικοποιεί και επικυρώνει τη σύνδεση λογαριασμού"""
    # Σύνδεση
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Λήψη σύνοψης για επαλήθευση της σύνδεσης
    summary = await account.account_summary()

    print(f"[OK] Συνδέθηκε στον λογαριασμό #{summary.account_login}")
    print(f"   Υπόλοιπο: ${summary.account_balance:.2f} {summary.account_currency}")

    # Επιστροφή σύνοψης για περαιτέρω χρήση
    return summary
```

### Αξιολόγηση κινδύνου

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Αξιολογεί το επίπεδο κινδύνου συναλλαγών"""
    summary = await account.account_summary()

    # Υπολογισμός παραγόντων κινδύνου
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Βαθμολογία κινδύνου
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Έλεγχος τρεχουσών ζημιών
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Αξιολόγηση κινδύνου: {risk}")
    print(f"  Μόχλευση: 1:{leverage}")
    print(f"  Υπόλοιπο: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

---

## 📚 Δείτε επίσης

* [account_info_double](./account_info_double.md) - Λήψη συγκεκριμένων ιδιοτήτων double λογαριασμού (περιθώριο, κ.λπ.)
* [account_info_integer](./account_info_integer.md) - Λήψη συγκεκριμένων ακέραιων ιδιοτήτων λογαριασμού
* [account_info_string](./account_info_string.md) - Λήψη συγκεκριμένων ιδιοτήτων string λογαριασμού
