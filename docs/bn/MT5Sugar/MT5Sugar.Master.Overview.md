# MT5Sugar - প্রধান পরিচিতি

> Python-এ Metatrade করুনr 5 স্বয়ংক্রিয় trading-এর জন্য উচ্চ-স্তরের সহজ method-গুলো

**MT5Sugar** একটি `MT5Service` instance-কে composition-এর মাধ্যমে wrap করে (inheritance নয়) এবং নিচের সুবিধাজনক method-গুলো যোগ করে:

- risk-ভিত্তিক position size নির্ধারণ (শতকরা risk, pip-ভিত্তিক SL/TP)
- volume ও price স্বয়ংক্রিয়ভাবে normalize করা
- একসঙ্গে একাধিক কাজ (সব position বন্ধ করা, একাধিক trade পরিচালনা)
- historical data বিশ্লেষণ ও পরিসংখ্যান
- trade-এর আগে validation ও margin পরীক্ষা
- real-time P/L পর্যবেক্ষণ ও position tracking
- সহজ connection পরিচালনা

---

## বিভাগ অনুযায়ী সূচি

### 🔌 [01] সংযোগ

**MT5 terminal-এ সংযোগ করুন এবং connection status পরীক্ষা করুন**

| Method | বিবরণ | ডকুমেন্টেশন |
|--------|-------------|---------------|
| `quick_connect()` | cluster name ব্যবহার করে সংযোগ করুন (প্রস্তাবিত) | [Docs](1.%20Connection/quick_connect.md) |
| `is_connected()` | MT5-এ সংযোগ আছে কি না পরীক্ষা করুন | [Docs](1.%20Connection/is_connected.md) |
| `ping()` | connection সচল কি না যাচাই করুন | [Docs](1.%20Connection/ping.md) |

---

### 💰 [02] অ্যাকাউন্টের বৈশিষ্ট্য

**account balance ও margin-এর তথ্য দ্রুত দেখুন**

| Method | বিবরণ | ডকুমেন্টেশন |
|--------|-------------|---------------|
| `get_balance()` | account balance (শুধু realized profit যোগ হয়) | [Docs](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | বর্তমান equity (balance + floating P/L) | [Docs](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | বর্তমানে ব্যবহৃত margin | [Docs](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | নতুন position-এর জন্য উপলভ্য margin | [Docs](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | শতকরা margin level (Equity / Margin × 100) | [Docs](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | সব খোলা position-এর মোট floating profit/loss | [Docs](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | একটি call-এ account-এর সম্পূর্ণ snapshot | [Docs](2.%20Account_Properties/get_account_info.md) |

**Property লেখার নিয়ম:**

- `balance` — async property, যা সমতুল্য `get_balance()` | [Docs](2.%20Account_Properties/balance_property.md)

**Data structure:**

- `AccountInfo` — login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] দাম ও quote

**বর্তমান market price নিয়ে কাজ**

| Method | বিবরণ | ডকুমেন্টেশন |
|--------|-------------|---------------|
| `get_bid()` | symbol-এর বর্তমান BID price | [Docs](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | symbol-এর বর্তমান ASK price | [Docs](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | price unit-এ বর্তমান spread (ASK - BID) | [Docs](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | price-এর সম্পূর্ণ snapshot (bid, ask, spread, time) | [Docs](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | timeout-সহ বৈধ price-এর জন্য অপেক্ষা | [Docs](3.%20Prices_Quotes/wait_for_price.md) |

**Data structure:**

- `PriceInfo` — symbol, bid, ask, spread, time

---

### 📦 [04] সাধারণ trading

**SL/TP ছাড়া market ও pending order দিন**

#### Market order

| Method | বিবরণ | ডকুমেন্টেশন |
|--------|-------------|---------------|
| `buy_market()` | বর্তমান ASK price-এ BUY | [Docs](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | বর্তমান BID price-এ SELL | [Docs](4.%20Simple_Trading/sell_market.md) |

#### Pending order

| Method | বিবরণ | ডকুমেন্টেশন |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit — বর্তমান দামের নিচে কিনুন | [Docs](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit — বর্তমান দামের ওপরে বিক্রি করুন | [Docs](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop — বর্তমান দামের ওপরে কিনুন (দাম ঊর্ধ্বমুখীভাবে বাধা ভাঙলে) | [Docs](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop — বর্তমান দামের নিচে বিক্রি করুন (দাম নিম্নমুখীভাবে বাধা ভাঙলে) | [Docs](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] SL/TP-সহ trading

**একটি call-এ Stop Loss ও Take Profit-সহ order দিন**

`sl_pips` / `tp_pips` parameter দিয়ে নির্দিষ্ট price ও pip-ভিত্তিক মান—দুটিই সমর্থন করে।

#### Market order with SL/TP

| Method | বিবরণ | ডকুমেন্টেশন |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | SL/TP-সহ BUY (নির্দিষ্ট price অথবা pips) | [Docs](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SL/TP-সহ SELL (নির্দিষ্ট price অথবা pips) | [Docs](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Pending order with SL/TP

| Method | বিবরণ | ডকুমেন্টেশন |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | SL/TP-সহ Buy Limit | [Docs](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | SL/TP-সহ Sell Limit | [Docs](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**উদাহরণ:**
```python
# EURUSD-এ BUY: 50 pip SL, 100 pip TP (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] position পরিচালনা

**বিদ্যমান position পরিবর্তন ও বন্ধ করুন**

| Method | বিবরণ | ডকুমেন্টেশন |
|--------|-------------|---------------|
| `close_position()` | ticket অনুযায়ী পুরো position বন্ধ করুন | [Docs](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | নির্দিষ্ট volume-এর অংশ বন্ধ করুন | [Docs](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | সব খোলা position বন্ধ করুন (চাইলে symbol অনুযায়ী) | [Docs](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | SL এবং/অথবা TP পরিবর্তন করুন (যেটি অপরিবর্তিত রাখতে চান, সেখানে None দিন) | [Docs](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | শুধু Stop Loss পরিবর্তন করুন | [Docs](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | শুধু Take Profit পরিবর্তন করুন | [Docs](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] position-এর তথ্য

**খোলা position দেখুন ও বিশ্লেষণ করুন**

| Method | বিবরণ | ডকুমেন্টেশন |
|--------|-------------|---------------|
| `get_open_positions()` | সব খোলা position সংগ্রহ করুন | [Docs](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | ticket দিয়ে নির্দিষ্ট position নিন (না পেলে None ফেরত আসে) | [Docs](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | নির্দিষ্ট symbol-এর সব position নিন | [Docs](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | position আছে কি না পরীক্ষা করুন (চাইলে symbol অনুযায়ী) | [Docs](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | খোলা position-এর মোট সংখ্যা | [Docs](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | সব position-এর মোট floating P/L | [Docs](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | নির্দিষ্ট symbol-এর floating P/L | [Docs](7.%20Position_Information/get_profit_by_symbol.md) |

**Data structure:**

- `PositionInfo` — ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] history ও পরিসংখ্যান

**trading history ও performance বিশ্লেষণ দেখুন**

| Method | বিবরণ | ডকুমেন্টেশন |
|--------|-------------|---------------|
| `get_deals()` | নির্দিষ্ট সময়ের বন্ধ position | [Docs](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | নির্দিষ্ট সময়ের মোট realized P/L | [Docs](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | পূর্ণাঙ্গ দৈনিক পরিসংখ্যান | [Docs](8.%20History_Statistics/get_daily_stats.md) |

**`get_deals()` ব্যবহারের সহজ wrapper:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (সোমবার থেকে এখন পর্যন্ত)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**`get_profit()` ব্যবহারের সহজ wrapper:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Data structure:**

- `DailyStats` — date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] symbol-এর তথ্য

**symbol-এর বৈশিষ্ট্য ও trading-এর শর্ত**

| Method | বিবরণ | ডকুমেন্টেশন |
|--------|-------------|---------------|
| `get_symbol_info()` | একটি call-এ symbol-এর সম্পূর্ণ parameter | [Docs](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | broker-এ উপলভ্য সব symbol-এর তালিকা | [Docs](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | symbol আছে ও ব্যবহারযোগ্য কি না পরীক্ষা করুন | [Docs](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | points-এ ন্যূনতম SL/TP দূরত্ব | [Docs](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | symbol price-এর দশমিক precision | [Docs](9.%20Symbol_Information/get_symbol_digits.md) |

**Data structure:**

- `SymbolInfo` — name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] risk management

**position size নির্ধারণ, margin হিসাব ও trade-এর আগের validation**

| Method | বিবরণ | ডকুমেন্টেশন |
|--------|-------------|---------------|
| `calculate_position_size()` | risk percentage অনুযায়ী lot size স্বয়ংক্রিয়ভাবে হিসাব করুন | [Docs](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | নির্দিষ্ট position-এর জন্য প্রয়োজনীয় margin | [Docs](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | MT5 order_check দিয়ে trade-এর আগে পূর্ণ validation | [Docs](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | symbol-এর সর্বোচ্চ trade-যোগ্য volume | [Docs](10.%20Risk_Management/get_max_lot_size.md) |

**উদাহরণ:**
```python
# 50 pip SL-সহ 2% risk-এর lot size স্বয়ংক্রিয়ভাবে হিসাব করুন
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## সাধারণ ব্যবহার

### 1. সাধারণ market order
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"position খোলা হয়েছে: #{ticket}")
```

### 2. pips-এ SL/TP-সহ market order
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} খোলা হয়েছে (1:2 R:R)")
```

### 3. risk-ভিত্তিক position size নির্ধারণ
```python
symbol = "EURUSD"
risk_percent = 2.0      # balance-এর 2% risk
sl_pips = 50            # 50 pip stop loss

# lot size স্বয়ংক্রিয়ভাবে হিসাব করুন
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# trade করার আগে যাচাই করুন
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"trade করা যাচ্ছে না: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"{risk_percent}% risk-এ position #{ticket} খোলা হয়েছে")
```

### 4. সম্পূর্ণ trading প্রক্রিয়া
```python
# Step 1: সংযোগ করুন
await sugar.quick_connect("FxPro-MT5 Demo")

# Step 2: symbol পরীক্ষা করুন
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("symbol উপলভ্য নয়")

# Step 3: position size হিসাব করুন (2% risk)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Step 4: যাচাই করুন
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"trade করা যাচ্ছে না: {reason}")

# Step 5: trade করুন
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"position #{ticket} খোলা হয়েছে")
```

### 5. position পর্যবেক্ষণ করুন, drawdown হলে বন্ধ করুন
```python
total_profit = await sugar.get_total_profit()
print(f"floating P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown $500 — সব position বন্ধ করা হচ্ছে")
    closed_count = await sugar.close_all_positions()
    print(f"{closed_count}টি position বন্ধ হয়েছে")
```

### 6. দৈনিক performance report
```python
info = await sugar.get_account_info()
print(f"account: #{info.login}, balance: ${info.balance:.2f}, equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"আজ — deal: {stats.deals_count}, profit: ${stats.profit:.2f}")
```

### 7. নির্দিষ্ট symbol বিশ্লেষণ
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol}-এ খোলা position আছে: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol}-এর floating P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"{symbol}-এর {closed}টি position বন্ধ হয়েছে")
```

### 8. যাচাই-সহ pending order
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# বর্তমান price নিন
price_info = await sugar.get_price_info(symbol)
print(f"বর্তমান bid: {price_info.bid}, ask: {price_info.ask}")

# যাচাই করুন margin
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("পর্যাপ্ত margin নেই")

# বর্তমান দামের নিচে Buy Limit দিন
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit order দেওয়া হয়েছে: #{ticket}")
```

### 9. সাপ্তাহিক performance পর্যবেক্ষণ
```python
deals = await sugar.get_deals_this_week()
print(f"এই সপ্তাহের trade-এর সংখ্যা: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"জয়ের হার: {win_rate:.1f}%")
    print(f"মোট profit: ${total_profit:.2f}")
```

### 10. একাধিক symbol-এর portfolio
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("portfolio-এর অবস্থা")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count}টি position, P/L: ${profit:.2f}")

print(f"\nমোট floating P/L: ${total_floating:.2f}")
```

---

## Related ডকুমেন্টেশন

- **MT5Account** -- নিম্ন-স্তরের gRPC/Proto method | [MT5Account Overview](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- মধ্য-স্তরের service layer | [MT5Service Overview](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (this document) -- উচ্চ-স্তরের সহজ method

---

## গঠন

```
MT5Sugar (High-level)  <-- আপনি এখানে
    |  সহজ trading, risk management, analytics
    v
MT5Service (Mid-level)
    |  type রূপান্তর, timeout পরিচালনা
    v
MT5Account (Low-level)
    |  সরাসরি gRPC/Protobuf call
    v
Metatrade করুনr 5 Terminal
```

**layer-এর তুলনা:**

| বৈশিষ্ট্য | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| জটিলতা | নিম্ন-স্তরের Proto | মধ্য-স্তরের typed | উচ্চ-স্তরের সহজ |
| শেখার ধাপ | Steep | Moderate | Gentle |
| বর্ণনার পরিমাণ | High | Medium | Low |
| risk management | ম্যানুয়াল | ম্যানুয়াল | অন্তর্নির্মিত |
| position size নির্ধারণ | ম্যানুয়াল | ম্যানুয়াল | স্বয়ংক্রিয় |
| SL/TP | শুধু price | শুধু price | pips অথবা price |
| ব্যবহারের ক্ষেত্র | নিজস্ব wrapper | সাধারণ app | trading bot |

---

## নিয়মাবলি

- সব method async — সব সময় `await` ব্যবহার করুন
- price সব সময় নির্দিষ্ট মানে দিন (যেমন 1.08500), আপেক্ষিকভাবে নয়
- volume সব সময় lot-এ দিন (যেমন 0.1), মুদ্রার এককে নয়
- **Points** -- দামের ন্যূনতম পরিবর্তনের ধাপ (5-digit quote-এর ক্ষেত্রে: 0.00001)
- **Pips** -- trader-দের প্রচলিত একক (5-digit quote-এর ক্ষেত্রে: 1 pip = 10 points = 0.0001)
- `sl_pips` / `tp_pips` parameter-এ pips দিতে হয়
- `get_min_stop_level()` points ফেরত দেয় (pips নয়)
- timeout আগে থেকেই নির্ধারিত (সাধারণত 5 সেকেন্ড), আলাদা করে দেওয়ার দরকার নেই
- সব সময় MT5 server-এর সময় (local time নয়)
- symbol-এর name case-sensitive — বড় হাতের অক্ষর ব্যবহার করুন (যেমন "EURUSD")
- `get_profit()` gross profit ফেরত দেয়; commission/swap বিয়োগ করে না। net profit জানতে `get_daily_stats()` ব্যবহার করুন
- `get_deals()` প্রতি request-এ সর্বোচ্চ ১০,০০০টি position ফেরত দেয় — বড় date range ভাগ করে নিন

---

## সেরা অনুশীলন

### Risk Management (ঝুঁকি ব্যবস্থাপনা)

```python
# risk-ভিত্তিক trading-এ সব সময় calculate_position_size ব্যবহার করুন
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # ভালো

# নির্দিষ্ট lot size ব্যবহার করবেন না — account-এর আকার অনুযায়ী এটি বদলায় না
# volume = 0.1  # খারাপ
```

### Pre-trade করুন Validation

```python
# trade করার আগে সব সময় validation করুন
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"trade করা যাচ্ছে না: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### error-handling

```python
# সব সময় error পরীক্ষা করুন
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"সফল: #{ticket}")
except RuntimeError as e:
    print(f"trade ব্যর্থ হয়েছে: {e}")
```

### pip-ভিত্তিক method ব্যবহার করুন

```python
# pip-ভিত্তিক notation পছন্দ করুন (বোঝা সহজ)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # ভালো

# নিজে price হিসাব করার বদলে (ভুল হওয়ার ঝুঁকি থাকে)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # খারাপ -- নিজে করা হিসাব
```

### সংযোগ করুনion Management

```python
# trade-এর আগে connection পরীক্ষা করুন
if not sugar.is_connected():  # is_connected() synchronous (await লাগে না)
    await sugar.quick_connect("FxPro-MT5 Demo")

# ping দিয়ে যাচাই করুন
if not await sugar.ping():
    raise RuntimeError("সংযোগ করুনion lost")
```

---

## দ্রুত শুরু

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. instance তৈরি করুন
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. সংযোগ করুন
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. position size হিসাব করুন (2% risk)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. যাচাই করুন
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"trade করা যাচ্ছে না: {reason}")

    # 5. trade করুন with pips
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"position #{ticket} খোলা হয়েছে")
    print(f"risk: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

দিয়ে শুরু করুন `buy_market_with_sltp()`, `calculate_position_size()`, and `can_open_position()` -- এই তিনটি method-ই trading-এর 80% প্রয়োজন মেটায়.
