# MT5Sugar - ພາບລວມຫຼັກ

> method ລະດັບສູງທີ່ຊ່ວຍໃຫ້ສ້າງລະບົບເທຣດ MetaTrader 5 ອັດຕະໂນມັດດ້ວຍ Python

**MT5Sugar** ນຳ instance ຂອງ `MT5Service` ມາປະກອບໃຊ້ (composition, ບໍ່ແມ່ນ inheritance) ແລະ ເພີ່ມ method ທີ່ໃຊ້ສະດວກສຳລັບ:

- ກຳນົດຂະໜາດ position ຕາມຄວາມສ່ຽງ (ເປີເຊັນຄວາມສ່ຽງ, SL/TP ທີ່ກຳນົດເປັນ pip)
- ປັບ volume ແລະ ລາຄາໃຫ້ຖືກຮູບແບບອັດຕະໂນມັດ
- ດຳເນີນການຫຼາຍລາຍການໃນຄັ້ງດຽວ (ປິດ position ທັງໝົດ, ຈັດການຫຼາຍຄຳສັ່ງເທຣດ)
- ວິເຄາະປະຫວັດ ແລະ ສະຖິຕິ
- ກວດສອບຄຳສັ່ງກ່ອນເທຣດ ແລະ ກວດ margin
- ຕິດຕາມ P/L ແລະ position ແບບ real-time
- ຈັດການການເຊື່ອມຕໍ່ໃຫ້ງ່າຍຂຶ້ນ

---

## ລາຍການແບ່ງຕາມໝວດ

### 🔌 [01] ການເຊື່ອມຕໍ່

**ເຊື່ອມຕໍ່ກັບ MT5 terminal ແລະ ກວດສະຖານະການເຊື່ອມຕໍ່**

| ເມທອດ | ຄຳອະທິບາຍ | ເອກະສານອ້າງອີງ |
|--------|-------------|---------------|
| `quick_connect()` | ເຊື່ອມຕໍ່ໂດຍໃຊ້ຊື່ cluster (ແນະນຳ) | [ເອກະສານ](1.%20Connection/quick_connect.md) |
| `is_connected()` | ກວດວ່າເຊື່ອມຕໍ່ກັບ MT5 ແລ້ວຫຼືບໍ່ | [ເອກະສານ](1.%20Connection/is_connected.md) |
| `ping()` | ກວດວ່າການເຊື່ອມຕໍ່ຍັງໃຊ້ງານໄດ້ຫຼືບໍ່ | [ເອກະສານ](1.%20Connection/ping.md) |

---

### 💰 [02] ຄຸນສົມບັດບັນຊີ

**ເຂົ້າເຖິງຍອດເງິນບັນຊີ ແລະ ຕົວຊີ້ວັດ margin ໄດ້ຢ່າງວ່ອງໄວ**

| ເມທອດ | ຄຳອະທິບາຍ | ເອກະສານອ້າງອີງ |
|--------|-------------|---------------|
| `get_balance()` | ຍອດເງິນບັນຊີ (ລວມສະເພາະກຳໄລທີ່ຮັບຮູ້ແລ້ວ) | [ເອກະສານ](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | equity ປັດຈຸບັນ (balance + P/L ທີ່ຍັງລອຍຕົວ) | [ເອກະສານ](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | margin ທີ່ກຳລັງໃຊ້ຢູ່ | [ເອກະສານ](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | margin ທີ່ຍັງໃຊ້ໄດ້ສຳລັບ position ໃໝ່ | [ເອກະສານ](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | ລະດັບ margin ເປັນເປີເຊັນ (Equity / Margin x 100) | [ເອກະສານ](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | ກຳໄລ/ຂາດທຶນລວມທີ່ຍັງລອຍຕົວຈາກ position ທີ່ເປີດຢູ່ທັງໝົດ | [ເອກະສານ](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | ດຶງພາບລວມຂໍ້ມູນບັນຊີຄົບຖ້ວນໃນການເອີ້ນຄັ້ງດຽວ | [ເອກະສານ](2.%20Account_Properties/get_account_info.md) |

**ຮູບແບບ property:**

- `balance` -- async property ທີ່ໃຫ້ຜົນຄືກັນກັບ `get_balance()` | [ເອກະສານ](2.%20Account_Properties/balance_property.md)

**ໂຄງສ້າງຂໍ້ມູນ:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] ລາຄາ ແລະ ລາຄາສະເໜີ

**ເຮັດວຽກກັບລາຄາຕະຫຼາດປັດຈຸບັນ**

| ເມທອດ | ຄຳອະທິບາຍ | ເອກະສານອ້າງອີງ |
|--------|-------------|---------------|
| `get_bid()` | ລາຄາ BID ປັດຈຸບັນຂອງ symbol | [ເອກະສານ](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | ລາຄາ ASK ປັດຈຸບັນຂອງ symbol | [ເອກະສານ](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | spread ປັດຈຸບັນ (ASK - BID) ເປັນຫົວໜ່ວຍລາຄາ | [ເອກະສານ](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | ພາບລວມລາຄາຄົບຖ້ວນ (bid, ask, spread, time) | [ເອກະສານ](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | ລໍຖ້າລາຄາທີ່ໃຊ້ໄດ້ ໂດຍກຳນົດ timeout | [ເອກະສານ](3.%20Prices_Quotes/wait_for_price.md) |

**ໂຄງສ້າງຂໍ້ມູນ:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] ການເທຣດພື້ນຖານ

**ສົ່ງຄຳສັ່ງ market ແລະ pending ໂດຍບໍ່ກຳນົດ SL/TP**

#### ຄຳສັ່ງ market

| ເມທອດ | ຄຳອະທິບາຍ | ເອກະສານອ້າງອີງ |
|--------|-------------|---------------|
| `buy_market()` | BUY ທີ່ລາຄາ ASK ປັດຈຸບັນ | [ເອກະສານ](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL ທີ່ລາຄາ BID ປັດຈຸບັນ | [ເອກະສານ](4.%20Simple_Trading/sell_market.md) |

#### ຄຳສັ່ງ pending

| ເມທອດ | ຄຳອະທິບາຍ | ເອກະສານອ້າງອີງ |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- ຊື້ຕ່ຳກວ່າລາຄາປັດຈຸບັນ | [ເອກະສານ](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- ຂາຍສູງກວ່າລາຄາປັດຈຸບັນ | [ເອກະສານ](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- ຊື້ສູງກວ່າລາຄາປັດຈຸບັນ (breakout) | [ເອກະສານ](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- ຂາຍຕ່ຳກວ່າລາຄາປັດຈຸບັນ (breakdown) | [ເອກະສານ](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] ການເທຣດພ້ອມ SL/TP

**ສົ່ງຄຳສັ່ງພ້ອມ Stop Loss ແລະ Take Profit ໃນການເອີ້ນຄັ້ງດຽວ**

ຮອງຮັບທັງລາຄາແບບລະບຸຄ່າໂດຍກົງ ແລະ ການລະບຸໄລຍະເປັນ pip ຜ່ານພາຣາມິເຕີ `sl_pips` / `tp_pips`.

#### ຄຳສັ່ງ market with SL/TP

| ເມທອດ | ຄຳອະທິບາຍ | ເອກະສານອ້າງອີງ |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY ພ້ອມ SL/TP (ລະບຸເປັນລາຄາ ຫຼື pip) | [ເອກະສານ](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL ພ້ອມ SL/TP (ລະບຸເປັນລາຄາ ຫຼື pip) | [ເອກະສານ](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### ຄຳສັ່ງ pending with SL/TP

| ເມທອດ | ຄຳອະທິບາຍ | ເອກະສານອ້າງອີງ |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit ພ້ອມ SL/TP | [ເອກະສານ](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit ພ້ອມ SL/TP | [ເອກະສານ](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**ຕົວຢ່າງ:**
```python
# BUY EURUSD: SL 50 pip, TP 100 pip (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] ການຈັດການ position

**ແກ້ໄຂ ແລະ ປິດ position ທີ່ເປີດຢູ່**

| ເມທອດ | ຄຳອະທິບາຍ | ເອກະສານອ້າງອີງ |
|--------|-------------|---------------|
| `close_position()` | ປິດ position ທັງໝົດໂດຍໃຊ້ ticket | [ເອກະສານ](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | ປິດບາງສ່ວນໂດຍລະບຸ volume | [ເອກະສານ](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | ປິດ position ທີ່ເປີດຢູ່ທັງໝົດ (ສາມາດລະບຸ symbol ໄດ້) | [ເອກະສານ](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | ແກ້ໄຂ SL ແລະ/ຫຼື TP (ສົ່ງ None ເພື່ອຄົງຄ່າເກົ່າໄວ້) | [ເອກະສານ](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | ແກ້ໄຂສະເພາະ Stop Loss | [ເອກະສານ](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | ແກ້ໄຂສະເພາະ Take Profit | [ເອກະສານ](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] ຂໍ້ມູນ position

**ສອບຖາມ ແລະ ວິເຄາະ position ທີ່ເປີດຢູ່**

| ເມທອດ | ຄຳອະທິບາຍ | ເອກະສານອ້າງອີງ |
|--------|-------------|---------------|
| `get_open_positions()` | ດຶງ position ທີ່ເປີດຢູ່ທັງໝົດ | [ເອກະສານ](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | ດຶງ position ຕາມ ticket (ຄືນ None ຖ້າບໍ່ພົບ) | [ເອກະສານ](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | ດຶງ position ທັງໝົດຂອງ symbol ທີ່ລະບຸ | [ເອກະສານ](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | ກວດວ່າມີ position ຫຼືບໍ່ (ສາມາດກວດຕາມ symbol ໄດ້) | [ເອກະສານ](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | ຈຳນວນ position ທີ່ເປີດຢູ່ທັງໝົດ | [ເອກະສານ](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | P/L ລວມທີ່ຍັງລອຍຕົວຂອງທຸກ position | [ເອກະສານ](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | P/L ທີ່ຍັງລອຍຕົວຂອງ symbol ທີ່ລະບຸ | [ເອກະສານ](7.%20Position_Information/get_profit_by_symbol.md) |

**ໂຄງສ້າງຂໍ້ມູນ:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] ປະຫວັດ ແລະ ສະຖິຕິ

**ດຶງປະຫວັດການເທຣດ ແລະ ວິເຄາະຜົນງານ**

| ເມທອດ | ຄຳອະທິບາຍ | ເອກະສານອ້າງອີງ |
|--------|-------------|---------------|
| `get_deals()` | position ທີ່ປິດແລ້ວໃນຊ່ວງເວລາທີ່ລະບຸ | [ເອກະສານ](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | P/L ທີ່ຮັບຮູ້ແລ້ວລວມຕາມຊ່ວງເວລາທີ່ລະບຸ | [ເອກະສານ](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | ສະຖິຕິລາຍວັນແບບຄົບຖ້ວນ | [ເອກະສານ](8.%20History_Statistics/get_daily_stats.md) |

**wrapper ທີ່ໃຊ້ງ່າຍສຳລັບ `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (ວັນຈັນຈົນຮອດປັດຈຸບັນ)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**wrapper ທີ່ໃຊ້ງ່າຍສຳລັບ `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**ໂຄງສ້າງຂໍ້ມູນ:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] ຂໍ້ມູນ symbol

**ຄຸນສົມບັດຂອງ symbol ແລະ ເງື່ອນໄຂການເທຣດ**

| ເມທອດ | ຄຳອະທິບາຍ | ເອກະສານອ້າງອີງ |
|--------|-------------|---------------|
| `get_symbol_info()` | ດຶງພາຣາມິເຕີຂອງ symbol ຄົບຖ້ວນໃນການເອີ້ນຄັ້ງດຽວ | [ເອກະສານ](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | ລາຍຊື່ symbol ທັງໝົດທີ່ broker ມີໃຫ້ໃຊ້ | [ເອກະສານ](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | ກວດວ່າມີ symbol ແລະ ພ້ອມໃຊ້ຫຼືບໍ່ | [ເອກະສານ](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | ໄລຍະຫ່າງ SL/TP ຂັ້ນຕ່ຳເປັນ points | [ເອກະສານ](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | ຈຳນວນຕຳແໜ່ງທົດສະນິຍົມຂອງລາຄາ symbol | [ເອກະສານ](9.%20Symbol_Information/get_symbol_digits.md) |

**ໂຄງສ້າງຂໍ້ມູນ:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] ການຈັດການຄວາມສ່ຽງ

**ກຳນົດຂະໜາດ position, ຄຳນວນ margin ແລະ ກວດສອບກ່ອນເທຣດ**

| ເມທອດ | ຄຳອະທິບາຍ | ເອກະສານອ້າງອີງ |
|--------|-------------|---------------|
| `calculate_position_size()` | ຄຳນວນຂະໜາດ lot ອັດຕະໂນມັດຕາມເປີເຊັນຄວາມສ່ຽງ | [ເອກະສານ](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | margin ທີ່ຕ້ອງໃຊ້ສຳລັບ position ທີ່ລະບຸ | [ເອກະສານ](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | ກວດສອບຄຳສັ່ງຄົບຖ້ວນກ່ອນເທຣດຜ່ານ order_check ຂອງ MT5 | [ເອກະສານ](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | volume ສູງສຸດທີ່ສາມາດເທຣດໄດ້ຂອງ symbol | [ເອກະສານ](10.%20Risk_Management/get_max_lot_size.md) |

**ຕົວຢ່າງ:**
```python
# ຄຳນວນຂະໜາດ lot ອັດຕະໂນມັດ ໃຫ້ຄວາມສ່ຽງ 2% ແລະ SL 50 pip
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## ຕົວຢ່າງການນຳໃຊ້ທົ່ວໄປ

### 1. ຄຳສັ່ງ market ແບບງ່າຍ
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"ເປີດ position ແລ້ວ: #{ticket}")
```

### 2. ຄຳສັ່ງ market ພ້ອມ SL/TP ເປັນ pip
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"ເປີດ BUY #{ticket} ແລ້ວ (1:2 R:R)")
```

### 3. ກຳນົດຂະໜາດ position ຕາມຄວາມສ່ຽງ
```python
symbol = "EURUSD"
risk_percent = 2.0      # ຄວາມສ່ຽງ 2% ຂອງຍອດເງິນ
sl_pips = 50            # ໄລຍະ SL 50 pip

# ຄຳນວນຂະໜາດ lot ອັດຕະໂນມັດ
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# ກວດສອບກ່ອນເທຣດ
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"ບໍ່ສາມາດເທຣດໄດ້: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"ເປີດ position #{ticket} ແລ້ວ (ຄວາມສ່ຽງ {risk_percent}%)")
```

### 4. ຂັ້ນຕອນການເທຣດຄົບຖ້ວນ
```python
# ຂັ້ນຕອນ 1: ເຊື່ອມຕໍ່
await sugar.quick_connect("FxPro-MT5 Demo")

# ຂັ້ນຕອນ 2: ກວດ symbol
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("ບໍ່ມີ symbol ນີ້ໃຫ້ໃຊ້")

# ຂັ້ນຕອນ 3: ຄຳນວນຂະໜາດ position (ຄວາມສ່ຽງ 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# ຂັ້ນຕອນ 4: ກວດສອບ
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"ບໍ່ສາມາດເທຣດໄດ້: {reason}")

# ຂັ້ນຕອນ 5: ເທຣດ
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"ເປີດ position #{ticket} ແລ້ວ")
```

### 5. ຕິດຕາມ position ແລະ ປິດເມື່ອຂາດທຶນເຖິງຂີດກຳນົດ
```python
total_profit = await sugar.get_total_profit()
print(f"P/L ທີ່ຍັງລອຍຕົວ: ${total_profit:.2f}")

if total_profit < -500:
    print("ຂາດທຶນ $500 -- ກຳລັງປິດ position ທັງໝົດ")
    closed_count = await sugar.close_all_positions()
    print(f"ປິດ {closed_count} position ແລ້ວ")
```

### 6. ລາຍງານຜົນງານປະຈຳວັນ
```python
info = await sugar.get_account_info()
print(f"ບັນຊີ: #{info.login}, ຍອດເງິນ: ${info.balance:.2f}, ທຶນຄົງເຫຼືອ: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"ມື້ນີ້ -- ຈຳນວນລາຍການ: {stats.deals_count}, ກຳໄລ: ${stats.profit:.2f}")
```

### 7. ວິເຄາະແຍກຕາມ symbol
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} ມີ position ເປີດຢູ່: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} P/L ທີ່ຍັງລອຍຕົວ: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"ປິດ {closed} position ຂອງ {symbol} ແລ້ວ")
```

### 8. ຄຳສັ່ງ pending ພ້ອມການກວດສອບ
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# ດຶງລາຄາປັດຈຸບັນ
price_info = await sugar.get_price_info(symbol)
print(f"BID ປັດຈຸບັນ: {price_info.bid}, ASK: {price_info.ask}")

# ກວດ margin
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("margin ບໍ່ພຽງພໍ")

# ສົ່ງ Buy Limit ຕ່ຳກວ່າລາຄາປັດຈຸບັນ
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"ສົ່ງ Buy Limit ແລ້ວ: #{ticket}")
```

### 9. ຕິດຕາມຜົນງານປະຈຳອາທິດ
```python
deals = await sugar.get_deals_this_week()
print(f"ຈຳນວນເທຣດໃນອາທິດນີ້: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"ອັດຕາຊະນະ: {win_rate:.1f}%")
    print(f"ກຳໄລລວມ:  ${total_profit:.2f}")
```

### 10. ພອດພອດການເທຣດຫຼາຍ symbol
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("ສະຖານະພອດພອດ")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} position, P/L: ${profit:.2f}")

print(f"\nP/L ລວມທີ່ຍັງລອຍຕົວ: ${total_floating:.2f}")
```

---

## ເອກະສານທີ່ກ່ຽວຂ້ອງ

- **MT5Account** -- method gRPC/Proto ລະດັບຕ່ຳ | [MT5Account Overview](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- service layer ລະດັບກາງ | [MT5Service Overview](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (ເອກະສານນີ້) -- method ທີ່ໃຊ້ສະດວກລະດັບສູງ

---

## ສະຖາປັດຕະຍະກຳ

```
MT5Sugar (ລະດັບສູງ)  <-- ທ່ານຢູ່ຈຸດນີ້
    |  ເຮັດໃຫ້ການເທຣດງ່າຍຂຶ້ນ, ຈັດການຄວາມສ່ຽງ, ວິເຄາະຂໍ້ມູນ
    v
MT5Service (ລະດັບກາງ)
    |  ແປງປະເພດຂໍ້ມູນ, ຈັດການ timeout
    v
MT5Account (ລະດັບຕ່ຳ)
    |  ເອີ້ນ gRPC/Protobuf ໂດຍກົງ
    v
MetaTrader 5 Terminal
```

**ປຽບທຽບແຕ່ລະຊັ້ນ:**

| ລັກສະນະ | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| ຄວາມຊັບຊ້ອນ | Proto ລະດັບຕ່ຳ | ມີ type ລະດັບກາງ | ໃຊ້ສະດວກລະດັບສູງ |
| ຄວາມຍາກໃນການຮຽນຮູ້ | ສູງ | ປານກາງ | ຕ່ຳ |
| ຄວາມຍາວຂອງລະຫັດ | ຫຼາຍ | ປານກາງ | ໜ້ອຍ |
| ການຈັດການຄວາມສ່ຽງ | ເຮັດເອງ | ເຮັດເອງ | ມີມາໃຫ້ໃນຕົວ |
| ກຳນົດຂະໜາດ position | ເຮັດເອງ | ເຮັດເອງ | ອັດຕະໂນມັດ |
| SL/TP | ລາຄາເທົ່ານັ້ນ | ລາຄາເທົ່ານັ້ນ | pip ຫຼື ລາຄາ |
| ການນຳໃຊ້ | wrapper ທີ່ປັບແຕ່ງເອງ | ແອັບທົ່ວໄປ | bot ເທຣດ |

---

## ຂໍ້ກຳນົດການໃຊ້

- method ທຸກອັນເປັນ async -- ໃຫ້ໃຊ້ `await` ສະເໝີ
- ລາຄາທີ່ລະບຸແມ່ນລາຄາຈິງ (ເຊັ່ນ 1.08500) ບໍ່ແມ່ນໄລຍະປ່ຽນແປງ
- volume ລະບຸເປັນ lots ສະເໝີ (ເຊັ່ນ 0.1) ບໍ່ແມ່ນຫົວໜ່ວຍເງິນ
- **Points** -- ການປ່ຽນແປງລາຄາຂັ້ນຕ່ຳ (ສຳລັບລາຄາ 5 ຕຳແໜ່ງ: 0.00001)
- **Pips** -- ຫົວໜ່ວຍມາດຕະຖານທີ່ trader ໃຊ້ (ສຳລັບລາຄາ 5 ຕຳແໜ່ງ: 1 pip = 10 points = 0.0001)
- ພາຣາມິເຕີ `sl_pips` / `tp_pips` ຮັບຄ່າເປັນ pips
- `get_min_stop_level()` ຄືນຄ່າເປັນ points (ບໍ່ແມ່ນ pips)
- ມີ timeout ກຳນົດໄວ້ໃນຕົວ (ປົກກະຕິ 5 ວິນາທີ) -- ບໍ່ຈຳເປັນຕ້ອງລະບຸເອງ
- ເວລາທັງໝົດແມ່ນເວລາຂອງ server MT5 (ບໍ່ແມ່ນເວລາທ້ອງຖິ່ນ)
- ຊື່ symbol ແຍກຕົວພິມໃຫຍ່-ນ້ອຍ -- ໃຫ້ໃຊ້ຕົວພິມໃຫຍ່ (ເຊັ່ນ "EURUSD")
- `get_profit()` ຄືນຄ່າກຳໄລລວມ -- ບໍ່ຫັກ commission/swap. ໃຫ້ໃຊ້ `get_daily_stats()` ເພື່ອດຶງກຳໄລສຸດທິ
- `get_deals()` ຄືນໄດ້ສູງສຸດ 10,000 position ຕໍ່ request -- ໃຫ້ແບ່ງຊ່ວງວັນທີໃຫຍ່ອອກເປັນຫຼາຍຊ່ວງ

---

## ແນວທາງປະຕິບັດທີ່ດີ

### ການຈັດການຄວາມສ່ຽງ

```python
# ໃຫ້ໃຊ້ calculate_position_size ສະເໝີ ເມື່ອກຳນົດຂະໜາດ position ຕາມຄວາມສ່ຽງ
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # ຖືກຕ້ອງ

# ຢ່າໃຊ້ lot ຂະໜາດຄົງທີ່ -- ຂະໜາດນັ້ນບໍ່ປັບຕາມຂະໜາດບັນຊີ
# volume = 0.1  # ບໍ່ຄວນເຮັດ
```

### ການກວດສອບກ່ອນເທຣດ

```python
# ໃຫ້ກວດສອບກ່ອນເທຣດສະເໝີ
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"ບໍ່ສາມາດເທຣດໄດ້: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### ການຈັດການ error

```python
# ໃຫ້ກວດສອບ error ສະເໝີ
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"ສຳເລັດ: #{ticket}")
except RuntimeError as e:
    print(f"ເທຣດບໍ່ສຳເລັດ: {e}")
```

### ໃຊ້ method ທີ່ລະບຸໄລຍະເປັນ pip

```python
# ແນະນຳໃຫ້ລະບຸໄລຍະເປັນ pip (ເຂົ້າໃຈງ່າຍກວ່າ)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # ຖືກຕ້ອງ

# ໃຊ້ວິທີນີ້ແທນການຄຳນວນລາຄາເອງ (ອາດຄຳນວນຜິດງ່າຍ)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # ບໍ່ຄວນເຮັດ -- manual calculation
```

### ການຈັດການການເຊື່ອມຕໍ່

```python
# ກວດການເຊື່ອມຕໍ່ກ່ອນເທຣດ
if not sugar.is_connected():  # is_connected() ເປັນ synchronous (ບໍ່ຕ້ອງໃຊ້ await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# ກວດຢືນຢັນດ້ວຍ ping
if not await sugar.ping():
    raise RuntimeError("ຂາດການເຊື່ອມຕໍ່")
```

---

## ເລີ່ມຕົ້ນແບບວ່ອງໄວ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. ສ້າງ instance
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. ເຊື່ອມຕໍ່
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. ຄຳນວນຂະໜາດ position (ຄວາມສ່ຽງ 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. ກວດສອບ
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"ບໍ່ສາມາດເທຣດໄດ້: {reason}")

    # 5. ເທຣດໂດຍກຳນົດໄລຍະເປັນ pip
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"ເປີດ position #{ticket} ແລ້ວ")
    print(f"ຄວາມສ່ຽງ: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

ເລີ່ມຈາກ `buy_market_with_sltp()`, `calculate_position_size()` ແລະ `can_open_position()` -- method ສາມຢ່າງນີ້ຄອບຄຸມວຽກເທຣດປະມານ 80%.
