# MT5Sugar - Γενική επισκόπηση

> Μέθοδοι ευκολίας υψηλού επιπέδου για την αυτοματοποίηση συναλλαγών MetaTrader 5 σε Python

Το **MT5Sugar** περικλείει ένα στιγμιότυπο `MT5Service` (σύνθεση, όχι κληρονομικότητα) και προσθέτει βολικές μεθόδους για:

- Υπολογισμό μεγέθους θέσης βάσει κινδύνου (ποσοστιαίος κίνδυνος, SL/TP βάσει pips)
- Αυτόματη κανονικοποίηση όγκου και τιμής
- Μαζικές λειτουργίες (κλείσιμο όλων των θέσεων, διαχείριση πολλαπλών συναλλαγών)
- Ιστορική ανάλυση και στατιστικά
- Επικύρωση πριν τη συναλλαγή και έλεγχο περιθωρίου
- Παρακολούθηση P/L σε πραγματικό χρόνο και παρακολούθηση θέσεων
- Απλοποιημένη διαχείριση σύνδεσης

---

## Πλοήγηση ανά κατηγορία

### 🔌 [01] ΣΥΝΔΕΣΗ

**Σύνδεση στο τερματικό MT5 και έλεγχος της κατάστασης σύνδεσης**

| Μέθοδος | Περιγραφή | Τεκμηρίωση |
|--------|-------------|---------------|
| `quick_connect()` | Σύνδεση με χρήση ονόματος cluster (ΣΥΝΙΣΤΑΤΑΙ) | [Τεκμηρίωση](1.%20Connection/quick_connect.md) |
| `is_connected()` | Έλεγχος αν υπάρχει σύνδεση με το MT5 | [Τεκμηρίωση](1.%20Connection/is_connected.md) |
| `ping()` | Επαλήθευση ότι η σύνδεση είναι ενεργή | [Τεκμηρίωση](1.%20Connection/ping.md) |

---

### 💰 [02] ΙΔΙΟΤΗΤΕΣ ΛΟΓΑΡΙΑΣΜΟΥ

**Γρήγορη πρόσβαση στο υπόλοιπο λογαριασμού και στις μετρικές περιθωρίου**

| Μέθοδος | Περιγραφή | Τεκμηρίωση |
|--------|-------------|---------------|
| `get_balance()` | Υπόλοιπο λογαριασμού (μόνο πραγματοποιημένο κέρδος) | [Τεκμηρίωση](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Τρέχον equity (υπόλοιπο + κυμαινόμενο P/L) | [Τεκμηρίωση](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Χρησιμοποιημένο περιθώριο τη δεδομένη στιγμή | [Τεκμηρίωση](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Διαθέσιμο περιθώριο για νέες θέσεις | [Τεκμηρίωση](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Ποσοστό επιπέδου περιθωρίου (Equity / Margin x 100) | [Τεκμηρίωση](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Συνολικό κυμαινόμενο κέρδος/ζημία από όλες τις ανοιχτές θέσεις | [Τεκμηρίωση](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Πλήρες στιγμιότυπο λογαριασμού σε μία κλήση | [Τεκμηρίωση](2.%20Account_Properties/get_account_info.md) |

**Σύνταξη ιδιότητας:**

- `balance` -- ασύγχρονη ιδιότητα, ισοδύναμη με την `get_balance()` | [Τεκμηρίωση](2.%20Account_Properties/balance_property.md)

**Δομές δεδομένων:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] ΤΙΜΕΣ ΚΑΙ QUOTES

**Εργασία με τρέχουσες τιμές αγοράς**

| Μέθοδος | Περιγραφή | Τεκμηρίωση |
|--------|-------------|---------------|
| `get_bid()` | Τρέχουσα τιμή BID για το σύμβολο | [Τεκμηρίωση](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Τρέχουσα τιμή ASK για το σύμβολο | [Τεκμηρίωση](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Τρέχον spread (ASK - BID) σε μονάδες τιμής | [Τεκμηρίωση](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Πλήρες στιγμιότυπο τιμής (bid, ask, spread, time) | [Τεκμηρίωση](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Αναμονή για έγκυρη τιμή με χρονικό όριο | [Τεκμηρίωση](3.%20Prices_Quotes/wait_for_price.md) |

**Δομές δεδομένων:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] ΑΠΛΕΣ ΣΥΝΑΛΛΑΓΕΣ

**Τοποθέτηση εντολών market και εκκρεμών εντολών χωρίς SL/TP**

#### Εντολές Market

| Μέθοδος | Περιγραφή | Τεκμηρίωση |
|--------|-------------|---------------|
| `buy_market()` | BUY στην τρέχουσα τιμή ASK | [Τεκμηρίωση](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL στην τρέχουσα τιμή BID | [Τεκμηρίωση](4.%20Simple_Trading/sell_market.md) |

#### Εκκρεμείς εντολές

| Μέθοδος | Περιγραφή | Τεκμηρίωση |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- αγορά κάτω από την τρέχουσα τιμή | [Τεκμηρίωση](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- πώληση πάνω από την τρέχουσα τιμή | [Τεκμηρίωση](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- αγορά πάνω από την τρέχουσα τιμή (breakout) | [Τεκμηρίωση](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- πώληση κάτω από την τρέχουσα τιμή (breakdown) | [Τεκμηρίωση](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] ΣΥΝΑΛΛΑΓΕΣ ΜΕ SL/TP

**Τοποθέτηση εντολών με Stop Loss και Take Profit σε μία κλήση**

Υποστηρίζει τόσο απόλυτες τιμές όσο και σημειογραφία βάσει pips μέσω των παραμέτρων `sl_pips` / `tp_pips`.

#### Εντολές Market με SL/TP

| Μέθοδος | Περιγραφή | Τεκμηρίωση |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY με SL/TP (τιμές ή pips) | [Τεκμηρίωση](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL με SL/TP (τιμές ή pips) | [Τεκμηρίωση](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Εκκρεμείς εντολές με SL/TP

| Μέθοδος | Περιγραφή | Τεκμηρίωση |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit με SL/TP | [Τεκμηρίωση](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit με SL/TP | [Τεκμηρίωση](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Παράδειγμα:**
```python
# BUY EURUSD: SL 50 pips, TP 100 pips (R:R 1:2)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] ΔΙΑΧΕΙΡΙΣΗ ΘΕΣΕΩΝ

**Τροποποίηση και κλείσιμο υπαρχουσών θέσεων**

| Μέθοδος | Περιγραφή | Τεκμηρίωση |
|--------|-------------|---------------|
| `close_position()` | Κλείσιμο ολόκληρης θέσης με βάση το ticket | [Τεκμηρίωση](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Μερικό κλείσιμο με καθορισμένο όγκο | [Τεκμηρίωση](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Κλείσιμο όλων των ανοιχτών θέσεων (προαιρετικά ανά σύμβολο) | [Τεκμηρίωση](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Τροποποίηση SL ή/και TP (περάστε None για διατήρηση) | [Τεκμηρίωση](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Τροποποίηση μόνο του Stop Loss | [Τεκμηρίωση](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Τροποποίηση μόνο του Take Profit | [Τεκμηρίωση](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] ΠΛΗΡΟΦΟΡΙΕΣ ΘΕΣΕΩΝ

**Αναζήτηση και ανάλυση ανοιχτών θέσεων**

| Μέθοδος | Περιγραφή | Τεκμηρίωση |
|--------|-------------|---------------|
| `get_open_positions()` | Λήψη όλων των ανοιχτών θέσεων | [Τεκμηρίωση](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Λήψη συγκεκριμένης θέσης με βάση το ticket (None αν δεν βρεθεί) | [Τεκμηρίωση](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Λήψη όλων των θέσεων για συγκεκριμένο σύμβολο | [Τεκμηρίωση](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Έλεγχος αν υπάρχουν θέσεις (προαιρετικά ανά σύμβολο) | [Τεκμηρίωση](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Συνολικός αριθμός ανοιχτών θέσεων | [Τεκμηρίωση](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Συνολικό κυμαινόμενο P/L σε όλες τις θέσεις | [Τεκμηρίωση](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | Κυμαινόμενο P/L για συγκεκριμένο σύμβολο | [Τεκμηρίωση](7.%20Position_Information/get_profit_by_symbol.md) |

**Δομές δεδομένων:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] ΙΣΤΟΡΙΚΟ ΚΑΙ ΣΤΑΤΙΣΤΙΚΑ

**Ανάκτηση ιστορικού συναλλαγών και αναλυτικών απόδοσης**

| Μέθοδος | Περιγραφή | Τεκμηρίωση |
|--------|-------------|---------------|
| `get_deals()` | Κλεισμένες θέσεις για καθορισμένη περίοδο | [Τεκμηρίωση](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Συνολικό πραγματοποιημένο P/L για καθορισμένη περίοδο | [Τεκμηρίωση](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Αναλυτικά ημερήσια στατιστικά | [Τεκμηρίωση](8.%20History_Statistics/get_daily_stats.md) |

**Wrappers ευκολίας για την `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (Δευτέρα έως τώρα)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Wrappers ευκολίας για την `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Δομές δεδομένων:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] ΠΛΗΡΟΦΟΡΙΕΣ ΣΥΜΒΟΛΟΥ

**Ιδιότητες συμβόλου και συνθήκες συναλλαγών**

| Μέθοδος | Περιγραφή | Τεκμηρίωση |
|--------|-------------|---------------|
| `get_symbol_info()` | Πλήρεις παράμετροι συμβόλου σε μία κλήση | [Τεκμηρίωση](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Λίστα όλων των διαθέσιμων συμβόλων στον broker | [Τεκμηρίωση](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Έλεγχος αν το σύμβολο υπάρχει και είναι διαθέσιμο | [Τεκμηρίωση](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Ελάχιστη απόσταση SL/TP σε points | [Τεκμηρίωση](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Δεκαδική ακρίβεια για την τιμή του συμβόλου | [Τεκμηρίωση](9.%20Symbol_Information/get_symbol_digits.md) |

**Δομές δεδομένων:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] ΔΙΑΧΕΙΡΙΣΗ ΚΙΝΔΥΝΟΥ

**Υπολογισμός μεγέθους θέσης, υπολογισμοί περιθωρίου και επικύρωση πριν τη συναλλαγή**

| Μέθοδος | Περιγραφή | Τεκμηρίωση |
|--------|-------------|---------------|
| `calculate_position_size()` | Αυτόματος υπολογισμός μεγέθους lot βάσει ποσοστού κινδύνου | [Τεκμηρίωση](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Περιθώριο που απαιτείται για συγκεκριμένη θέση | [Τεκμηρίωση](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Πλήρης επικύρωση πριν τη συναλλαγή μέσω του MT5 order_check | [Τεκμηρίωση](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Μέγιστος εμπορεύσιμος όγκος για το σύμβολο | [Τεκμηρίωση](10.%20Risk_Management/get_max_lot_size.md) |

**Παράδειγμα:**
```python
# Αυτόματος υπολογισμός μεγέθους lot για κίνδυνο 2% με SL 50 pips
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Συνήθεις περιπτώσεις χρήσης

### 1. Απλή εντολή Market
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Η θέση άνοιξε: #{ticket}")
```

### 2. Εντολή Market με SL/TP σε pips
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} άνοιξε (R:R 1:2)")
```

### 3. Υπολογισμός μεγέθους θέσης βάσει κινδύνου
```python
symbol = "EURUSD"
risk_percent = 2.0      # Κίνδυνος 2% του υπολοίπου
sl_pips = 50            # stop loss 50 pips

# Αυτόματος υπολογισμός μεγέθους lot
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Επικύρωση πριν τη συναλλαγή
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Δεν είναι δυνατή η συναλλαγή: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Η θέση #{ticket} άνοιξε (κίνδυνος {risk_percent}%)")
```

### 4. Πλήρης ροή εργασίας συναλλαγών
```python
# Βήμα 1: Σύνδεση
await sugar.quick_connect("FxPro-MT5 Demo")

# Βήμα 2: Έλεγχος συμβόλου
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Το σύμβολο δεν είναι διαθέσιμο")

# Βήμα 3: Υπολογισμός μεγέθους θέσης (κίνδυνος 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Βήμα 4: Επικύρωση
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Δεν είναι δυνατή η συναλλαγή: {reason}")

# Βήμα 5: Συναλλαγή
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Η θέση #{ticket} άνοιξε")
```

### 5. Παρακολούθηση θέσεων και κλείσιμο σε drawdown
```python
total_profit = await sugar.get_total_profit()
print(f"Κυμαινόμενο P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown $500 -- κλείσιμο όλων των θέσεων")
    closed_count = await sugar.close_all_positions()
    print(f"Κλείστηκαν {closed_count} θέσεις")
```

### 6. Ημερήσια αναφορά απόδοσης
```python
info = await sugar.get_account_info()
print(f"Λογαριασμός: #{info.login}, Υπόλοιπο: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Σήμερα -- Συναλλαγές: {stats.deals_count}, Κέρδος: ${stats.profit:.2f}")
```

### 7. Ανάλυση ανά σύμβολο
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"Το {symbol} έχει ανοιχτή θέση: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"Κυμαινόμενο P/L {symbol}: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"Κλείστηκαν {closed} θέσεις για {symbol}")
```

### 8. Εκκρεμής εντολή με επικύρωση
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Λήψη τρέχουσας τιμής
price_info = await sugar.get_price_info(symbol)
print(f"Τρέχον bid: {price_info.bid}, ask: {price_info.ask}")

# Επικύρωση περιθωρίου
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Ανεπαρκές περιθώριο")

# Τοποθέτηση Buy Limit κάτω από την τρέχουσα τιμή
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Τοποθετήθηκε Buy Limit: #{ticket}")
```

### 9. Εβδομαδιαία παρακολούθηση απόδοσης
```python
deals = await sugar.get_deals_this_week()
print(f"Συναλλαγές αυτή την εβδομάδα: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Ποσοστό επιτυχίας: {win_rate:.1f}%")
    print(f"Συνολικό κέρδος: ${total_profit:.2f}")
```

### 10. Χαρτοφυλάκιο πολλαπλών συμβόλων
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("ΚΑΤΑΣΤΑΣΗ ΧΑΡΤΟΦΥΛΑΚΙΟΥ")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} θέσεις, P/L: ${profit:.2f}")

print(f"\nΣυνολικό κυμαινόμενο P/L: ${total_floating:.2f}")
```

---

## Σχετική τεκμηρίωση

- **MT5Account** -- Μέθοδοι χαμηλού επιπέδου gRPC/Proto | [Επισκόπηση MT5Account](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- Επίπεδο υπηρεσίας μεσαίου επιπέδου | [Επισκόπηση MT5Service](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (αυτό το έγγραφο) -- Μέθοδοι ευκολίας υψηλού επιπέδου

---

## Αρχιτεκτονική

```
MT5Sugar (Υψηλό επίπεδο)  <-- Βρίσκεστε εδώ
    |  Απλοποιημένες συναλλαγές, διαχείριση κινδύνου, αναλυτικά
    v
MT5Service (Μεσαίο επίπεδο)
    |  Μετατροπή τύπων, διαχείριση timeout
    v
MT5Account (Χαμηλό επίπεδο)
    |  Απευθείας κλήσεις gRPC/Protobuf
    v
Τερματικό MetaTrader 5
```

**Σύγκριση επιπέδων:**

| Χαρακτηριστικό | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Πολυπλοκότητα | Proto χαμηλού επιπέδου | Τυποποιημένο μεσαίου επιπέδου | Ευκολία υψηλού επιπέδου |
| Καμπύλη εκμάθησης | Απότομη | Μέτρια | Ήπια |
| Λεπτομέρεια κώδικα | Υψηλή | Μεσαία | Χαμηλή |
| Διαχείριση κινδύνου | Χειροκίνητη | Χειροκίνητη | Ενσωματωμένη |
| Μέγεθος θέσης | Χειροκίνητο | Χειροκίνητο | Αυτόματο |
| SL/TP | Μόνο τιμές | Μόνο τιμές | Pips ή τιμές |
| Περίπτωση χρήσης | Προσαρμοσμένα wrappers | Τυπικές εφαρμογές | Trading bots |

---

## Συμβάσεις

- Όλες οι μέθοδοι είναι ασύγχρονες -- χρησιμοποιείτε πάντα `await`
- Οι τιμές είναι πάντα απόλυτες (π.χ. 1.08500), όχι σχετικές
- Οι όγκοι εκφράζονται πάντα σε lots (π.χ. 0.1), όχι σε νομισματικές μονάδες
- **Points** -- ελάχιστο βήμα τιμής (για 5 ψηφία: 0.00001)
- **Pips** -- τυπική μονάδα για traders (για 5 ψηφία: 1 pip = 10 points = 0.0001)
- οι παράμετροι `sl_pips` / `tp_pips` δέχονται pips
- η `get_min_stop_level()` επιστρέφει points (όχι pips)
- Τα timeouts είναι ενσωματωμένα (συνήθως 5 δευτερόλεπτα) -- δεν χρειάζεται να τα ορίσετε
- Όλες οι ώρες είναι σε ώρα διακομιστή MT5 (όχι τοπική ώρα)
- Τα ονόματα συμβόλων κάνουν διάκριση πεζών-κεφαλαίων -- χρησιμοποιείτε κεφαλαία (π.χ. "EURUSD")
- η `get_profit()` επιστρέφει μικτό κέρδος -- δεν αφαιρεί commission/swap. Χρησιμοποιήστε την `get_daily_stats()` για το καθαρό
- η `get_deals()` επιστρέφει έως 10.000 θέσεις ανά αίτημα -- χωρίστε μεγάλα εύρη ημερομηνιών

---

## Βέλτιστες πρακτικές

### Διαχείριση κινδύνου

```python
# Χρησιμοποιείτε ΠΑΝΤΑ την calculate_position_size για συναλλαγές βάσει κινδύνου
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Σωστό

# Μη χρησιμοποιείτε σταθερά μεγέθη lot -- δεν κλιμακώνεται με το μέγεθος του λογαριασμού
# volume = 0.1  # Λάθος
```

### Επικύρωση πριν τη συναλλαγή

```python
# Επικυρώνετε ΠΑΝΤΑ πριν τη συναλλαγή
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Δεν είναι δυνατή η συναλλαγή: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Διαχείριση σφαλμάτων

```python
# Ελέγχετε ΠΑΝΤΑ τα σφάλματα
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Επιτυχία: #{ticket}")
except RuntimeError as e:
    print(f"Η συναλλαγή απέτυχε: {e}")
```

### Χρησιμοποιείτε μεθόδους βάσει pips

```python
# Προτιμήστε τη σημειογραφία βάσει pips (πιο διαισθητική)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Σωστό

# Αντί να υπολογίζετε τις τιμές χειροκίνητα (επιρρεπές σε σφάλματα)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Λάθος -- χειροκίνητος υπολογισμός
```

### Διαχείριση σύνδεσης

```python
# Ελέγξτε τη σύνδεση πριν τη συναλλαγή
if not sugar.is_connected():  # η is_connected() είναι σύγχρονη (χωρίς await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Επαλήθευση με ping
if not await sugar.ping():
    raise RuntimeError("Η σύνδεση χάθηκε")
```

---

## Γρήγορη εκκίνηση

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Δημιουργία στιγμιότυπων
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Σύνδεση
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Υπολογισμός μεγέθους θέσης (κίνδυνος 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Επικύρωση
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Δεν είναι δυνατή η συναλλαγή: {reason}")

    # 5. Συναλλαγή με pips
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Η θέση #{ticket} άνοιξε")
    print(f"Κίνδυνος: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

Ξεκινήστε με τις `buy_market_with_sltp()`, `calculate_position_size()` και `can_open_position()` -- αυτές οι τρεις μέθοδοι καλύπτουν το 80% των αναγκών συναλλαγών.
