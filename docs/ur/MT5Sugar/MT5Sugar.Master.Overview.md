# MT5Sugar — ماسٹر جائزہ

> Python میں MetaTrader 5 ٹریڈنگ آٹومیشن کے لیے اعلیٰ سطح کے آسان طریقے

**MT5Sugar** ایک `MT5Service` instance کو wrap کرتا ہے (composition، inheritance نہیں) اور یہ سہولتیں دیتا ہے:

- رسک پر مبنی position sizing (فیصد رسک، pip والے SL/TP)
- خودکار volume اور price normalization
- bulk آپریشنز (تمام پوزیشنز بند کرنا، متعدد ٹریڈز)
- تاریخی تجزیہ اور شماریات
- ٹریڈ سے پہلے validation اور margin چیک
- real-time P/L اور position tracking
- آسان کنکشن مینیجمنٹ

---

## زمرہ جات کے لحاظ سے نیویگیشن

### 🔌 [01] CONNECTION

**MT5 ٹرمینل سے کنکشن اور اسٹیٹس**

| میتھڈ | وضاحت | دستاویز |
|--------|-------------|---------------|
| `quick_connect()` | کلسٹر نام سے کنکشن (تجویز کردہ) | [Docs](1.%20Connection/quick_connect.md) |
| `is_connected()` | کیا MT5 منسلک ہے؟ | [Docs](1.%20Connection/is_connected.md) |
| `ping()` | سرور / کنکشن زندہ ہے؟ | [Docs](1.%20Connection/ping.md) |

---

### 💰 [02] ACCOUNT PROPERTIES

**بیلنس اور مارجن**

| میتھڈ | وضاحت | دستاویز |
|--------|-------------|---------------|
| `get_balance()` | بیلنس (realized منافع) | [Docs](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | ایکویٹی (بیلنس + فلوٹنگ P/L) | [Docs](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | استعمال شدہ مارجن | [Docs](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | نئی پوزیشنز کے لیے آزاد مارجن | [Docs](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | مارجن لیول % | [Docs](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | کھلی پوزیشنز کا کل فلوٹنگ P/L | [Docs](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | پورا اکاؤنٹ ایک کال میں | [Docs](2.%20Account_Properties/get_account_info.md) |

**property:**

- `balance` — `get_balance()` جیسا | [Docs](2.%20Account_Properties/balance_property.md)

**structures:**

- `AccountInfo` — login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, ...

---

### 💹 [03] PRICES AND QUOTES

**موجودہ قیمتیں**

| میتھڈ | وضاحت | دستاویز |
|--------|-------------|---------------|
| `get_bid()` | BID | [Docs](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | ASK | [Docs](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | سپریڈ | [Docs](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | مکمل snapshot | [Docs](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | timeout کے ساتھ انتظار | [Docs](3.%20Prices_Quotes/wait_for_price.md) |

**structures:**

- `PriceInfo` — symbol, bid, ask, spread, time

---

### 📦 [04] SIMPLE TRADING

**بغیر SL/TP — مارکیٹ اور pending**

#### مارکیٹ

| میتھڈ | وضاحت | دستاویز |
|--------|-------------|---------------|
| `buy_market()` | ASK پر BUY | [Docs](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | BID پر SELL | [Docs](4.%20Simple_Trading/sell_market.md) |

#### pending

| میتھڈ | وضاحت | دستاویز |
|--------|-------------|---------------|
| `buy_limit()` | نیچے limit خرید | [Docs](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | اوپر limit فروخت | [Docs](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | اوپر stop (بریک آؤٹ) | [Docs](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | نیچے stop (بریک ڈاؤن) | [Docs](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] TRADING WITH SL/TP

**ایک کال میں SL/TP**

مطلق قیمتیں اور `sl_pips` / `tp_pips` دونوں۔

#### مارکیٹ + SL/TP

| میتھڈ | وضاحت | دستاویز |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY + SL/TP | [Docs](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL + SL/TP | [Docs](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### pending + SL/TP

| میتھڈ | وضاحت | دستاویز |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit + SL/TP | [Docs](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit + SL/TP | [Docs](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**مثال:**
```python
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] POSITION MANAGEMENT

**موجودہ پوزیشنز میں ترمیم اور بند کرنا**

| میتھڈ | وضاحت | دستاویز |
|--------|-------------|---------------|
| `close_position()` | ٹکٹ سے پوری پوزیشن بند کریں | [Docs](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | متعین volume کے ساتھ جزوی بند | [Docs](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | تمام کھلی پوزیشنز بند (اختیاری: سمبل کے لحاظ سے) | [Docs](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | SL اور/یا TP میں ترمیم (برقرار رکھنے کے لیے None دےیں) | [Docs](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | صرف Stop Loss میں ترمیم | [Docs](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | صرف Take Profit میں ترمیم | [Docs](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] POSITION INFORMATION

**کھلی پوزیشنز تلاش کرنا اور تجزیہ**

| میتھڈ | وضاحت | دستاویز |
|--------|-------------|---------------|
| `get_open_positions()` | تمام کھلی پوزیشنز | [Docs](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | ٹکٹ سے مخصوص پوزیشن (نہ ملی تو None) | [Docs](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | کسی سمبل کی تمام پوزیشنز | [Docs](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | کیا کوئی پوزیشن کھلی ہے؟ (اختیاری: سمبل) | [Docs](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | کھلی پوزیشنز کی کل تعداد | [Docs](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | تمام پوزیشنز کا کل فلوٹنگ P/L | [Docs](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | مخصوص سمبل کا فلوٹنگ P/L | [Docs](7.%20Position_Information/get_profit_by_symbol.md) |

**structures:**

- `PositionInfo` — ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] HISTORY AND STATISTICS

**ٹریڈنگ تاریخ اور کارکردگی کا تجزیہ**

| میتھڈ | وضاحت | دستاویز |
|--------|-------------|---------------|
| `get_deals()` | مخصوص مدت کی بند پوزیشنز | [Docs](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | مخصوص مدت کا کل realized P/L | [Docs](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | مکمل روزانہ شماریات | [Docs](8.%20History_Statistics/get_daily_stats.md) |

**`get_deals()` کے سہولت wrappers:**

- `get_deals_today()` — Period.TODAY
- `get_deals_yesterday()` — Period.YESTERDAY
- `get_deals_this_week()` — Period.THIS_WEEK (پیر سے اب تک)
- `get_deals_this_month()` — Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` — Period.CUSTOM

**`get_profit()` کے سہولت wrappers:**

- `get_profit_today()` — Period.TODAY
- `get_profit_this_week()` — Period.THIS_WEEK
- `get_profit_this_month()` — Period.THIS_MONTH

**structures:**

- `DailyStats` — date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] SYMBOL INFORMATION

**سمبل کی خصوصیات اور ٹریڈنگ کی شرائط**

| میتھڈ | وضاحت | دستاویز |
|--------|-------------|---------------|
| `get_symbol_info()` | ایک کال میں مکمل سمبل پیرامیٹرز | [Docs](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | بروکر پر دستیاب تمام سمبلز کی فہرست | [Docs](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | سمبل موجود اور دستیاب ہے؟ | [Docs](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | points میں SL/TP کی کم از کم فاصلہ | [Docs](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | سمبل قیمت کی اعشاریہ درستگی | [Docs](9.%20Symbol_Information/get_symbol_digits.md) |

**structures:**

- `SymbolInfo` — name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] RISK MANAGEMENT

**پوزیشن sizing، margin حساب، ٹریڈ سے پہلے validation**

| میتھڈ | وضاحت | دستاویز |
|--------|-------------|---------------|
| `calculate_position_size()` | رسک فیصد کے حساب سے lot خودکار | [Docs](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | مخصوص پوزیشن کے لیے درکار margin | [Docs](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | MT5 `order_check` سے مکمل pre-trade validation | [Docs](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | سمبل کے لیے زیادہ سے زیادہ قابلِ ٹریڈ volume | [Docs](10.%20Risk_Management/get_max_lot_size.md) |

**مثال:**
```python
# 50 pip SL کے ساتھ 2% رسک — lot خودکار
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## عام استعمال کے منظر نامے

### 1. سادہ مارکیٹ آرڈر
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"پوزیشن کھل گئی: #{ticket}")
```

### 2. pip میں SL/TP والا مارکیٹ آرڈر
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} کھل گئی (1:2 R:R)")
```

### 3. رسک پر مبنی پوزیشن sizing
```python
symbol = "EURUSD"
risk_percent = 2.0      # بیلنس کا 2% رسک
sl_pips = 50            # 50 pip stop loss

# lot خودکار
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# ٹریڈ سے پہلے validation
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"ٹریڈ نہیں ہو سکتی: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"پوزیشن #{ticket} کھل گئی ({risk_percent}% رسک)")
```

### 4. مکمل ٹریڈنگ workflow
```python
# مرحلہ 1: کنکشن
await sugar.quick_connect("FxPro-MT5 Demo")

# مرحلہ 2: سمبل چیک
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("سمبل دستیاب نہیں")

# مرحلہ 3: پوزیشن sizing (2% رسک)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# مرحلہ 4: validation
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"ٹریڈ نہیں ہو سکتی: {reason}")

# مرحلہ 5: ٹریڈ
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"پوزیشن #{ticket} کھل گئی")
```

### 5. پوزیشنز کی نگرانی اور drawdown پر بند کرنا
```python
total_profit = await sugar.get_total_profit()
print(f"فلوٹنگ P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown $500 — تمام پوزیشنز بند کر رہے ہیں")
    closed_count = await sugar.close_all_positions()
    print(f"{closed_count} پوزیشنز بند ہوئیں")
```

### 6. روزانہ کارکردگی رپورٹ
```python
info = await sugar.get_account_info()
print(f"اکاؤنٹ: #{info.login}, بیلنس: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"آج — ڈیلز: {stats.deals_count}, منافع: ${stats.profit:.2f}")
```

### 7. مخصوص سمبل کا تجزیہ
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} پر کھلی پوزیشن: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} فلوٹنگ P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"{symbol} کے لیے {closed} پوزیشنز بند ہوئیں")
```

### 8. validation کے ساتھ pending آرڈر
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# موجودہ قیمت
price_info = await sugar.get_price_info(symbol)
print(f"موجودہ bid: {price_info.bid}, ask: {price_info.ask}")

# margin validation
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("ناکافی margin")

# موجودہ قیمت سے نیچے Buy Limit
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit لگا: #{ticket}")
```

### 9. ہفتہ وار کارکردگی
```python
deals = await sugar.get_deals_this_week()
print(f"اس ہفتے کی ٹریڈز: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"ون ریٹ: {win_rate:.1f}%")
    print(f"کل منافع: ${total_profit:.2f}")
```

### 10. کئی سمبلز کا پورٹ فولیو
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("پورٹ فولیو کی حالت")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} پوزیشنز, P/L: ${profit:.2f}")

print(f"\nکل فلوٹنگ P/L: ${total_floating:.2f}")
```

---

## متعلقہ دستاویز

- **MT5Account** — low-level gRPC/Proto میتھڈز | [MT5Account Overview](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** — درمیانی سروس لیئر | [MT5Service Overview](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (یہ سند) — اعلیٰ سطح کے سہولت میتھڈز

---

## معماری

```
MT5Sugar (اعلیٰ سطح)  <-- آپ یہاں ہیں
    |  آسان ٹریڈنگ، رسک مینجمنٹ، تجزیہ
    v
MT5Service (درمیانی سطح)
    |  ٹائپ تبدیلی، timeout مینجمنٹ
    v
MT5Account (نچلی سطح)
    |  براہِ راست gRPC/Protobuf کالز
    v
MetaTrader 5 ٹرمینل
```

**لیئر کا موازنہ:**

| خصوصیت | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| پیچیدگی | low-level Proto | درمیانی typed | اعلیٰ سطح سہولت |
| سیکھنے کا منحنی | تیز | درمیانہ | آسان |
| verbosity | زیادہ | درمیانہ | کم |
| رسک مینجمنٹ | دستی | دستی | بلٹ اِن |
| پوزیشن sizing | دستی | دستی | خودکار |
| SL/TP | صرف قیمتیں | صرف قیمتیں | pips یا قیمتیں |
| استعمال | کسٹم wrappers | معیاری ایپس | ٹریڈنگ بوٹس |

---

## قرار دادیں

- تمام میتھڈز async ہیں — ہمیشہ `await` استعمال کریں
- قیمتیں ہمیشہ مطلق (مثلاً 1.08500)، نسبتی نہیں
- volume ہمیشہ lots میں (مثلاً 0.1)، کرنسی یونٹ میں نہیں
- **Points** — کم از کم قیمت کا قدم (5-digit: 0.00001)
- **Pips** — ٹریڈر کی معیاری اکائی (5-digit: 1 pip = 10 points = 0.0001)
- `sl_pips` / `tp_pips` pips قبول کرتے ہیں
- `get_min_stop_level()` points واپس کرتا ہے (pips نہیں)
- timeout بلٹ اِن (عام طور پر 5 سیکنڈ) — الگ سے دینے کی ضرورت نہیں
- تمام اوقات MT5 سرور وقت ہیں (مقامی وقت نہیں)
- سمبل نام case-sensitive — بڑے حروف (مثلاً "EURUSD")
- `get_profit()` gross منافع — commission/swap نہیں گھٹاتا۔ net کے لیے `get_daily_stats()`
- `get_deals()` فی درخواست زیادہ سے زیادہ 10,000 پوزیشن — لمبی تاریخی مدتیں تقسیم کریں

---

## بہترین طریقے

### رسک مینجمنٹ

```python
# رسک پر مبنی ٹریڈنگ میں ہمیشہ calculate_position_size
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # ٹھیک

# فکسڈ lot نہ رکھیں — اکاؤنٹ سائز کے ساتھ اسکیل نہیں ہوتا
# volume = 0.1  # غلط
```

### ٹریڈ سے پہلے validation

```python
# ٹریڈ سے پہلے ہمیشہ validation
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"ٹریڈ نہیں ہو سکتی: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### error ہینڈلنگ

```python
# error چیک کریں
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"کامیابی: #{ticket}")
except RuntimeError as e:
    print(f"ٹریڈ ناکام: {e}")
```

### pip والے میتھڈز

```python
# pip نوٹیشن ترجیح دیں (زیادہ بدیہی)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # ٹھیک

# دستی قیمت کی گنتی سے بچیں (error کا خطرہ)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # غلط — دستی حساب
```

### کنکشن مینجمنٹ

```python
# ٹریڈ سے پہلے کنکشن چیک
if not sugar.is_connected():  # is_connected() synchronous (await نہیں)
    await sugar.quick_connect("FxPro-MT5 Demo")

# ping سے تصدیق
if not await sugar.ping():
    raise RuntimeError("کنکشن منقطع")
```

---

## فوری آغاز

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. instances بنائیں
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. کنکشن
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. پوزیشن sizing (2% رسک)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. validation
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"ٹریڈ نہیں ہو سکتی: {reason}")

    # 5. pips کے ساتھ ٹریڈ
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"پوزیشن #{ticket} کھل گئی")
    print(f"رسک: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

`buy_market_with_sltp()`، `calculate_position_size()` اور `can_open_position()` سے شروع کریں — یہ تین میتھڈز تقریباً 80% ٹریڈنگ ضروریات پورا کرتے ہیں۔