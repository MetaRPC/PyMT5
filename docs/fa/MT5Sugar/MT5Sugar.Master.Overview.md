# MT5Sugar - مرور کلی اصلی

> متدهای راحتی سطح بالا برای خودکارسازی معاملات MetaTrader 5 در Python

**MT5Sugar** یک نمونه از `MT5Service` را دربر می‌گیرد (ترکیب، نه وراثت) و متدهای راحتی برای موارد زیر اضافه می‌کند:

- اندازه‌گیری موقعیت بر اساس ریسک (درصد ریسک، SL/TP بر پایه pips)
- نرمال‌سازی خودکار حجم و قیمت
- عملیات انبوه (بستن همه موقعیت‌ها، مدیریت چند معامله)
- تحلیل و آمار تاریخی
- اعتبارسنجی پیش از معامله و بررسی مارجین
- پایش بی‌درنگ P/L و ردیابی موقعیت
- مدیریت ساده‌شده اتصال

---

## ناوبری بر اساس دسته‌بندی

### 🔌 [01] CONNECTION

**اتصال به ترمینال MT5 و بررسی وضعیت اتصال**

| متد | توضیح | مستندات |
|--------|-------------|---------------|
| `quick_connect()` | اتصال با استفاده از نام کلاستر (توصیه‌شده) | [Docs](1.%20Connection/quick_connect.md) |
| `is_connected()` | بررسی اتصال به MT5 | [Docs](1.%20Connection/is_connected.md) |
| `ping()` | تأیید زنده بودن اتصال | [Docs](1.%20Connection/ping.md) |

---

### 💰 [02] ACCOUNT PROPERTIES

**دسترسی سریع به موجودی حساب و معیارهای مارجین**

| متد | توضیح | مستندات |
|--------|-------------|---------------|
| `get_balance()` | موجودی حساب (فقط سود محقق‌شده) | [Docs](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Equity کنونی (موجودی + P/L شناور) | [Docs](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | مارجین استفاده‌شده کنونی | [Docs](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | مارجین آزاد در دسترس برای موقعیت‌های جدید | [Docs](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | درصد سطح مارجین (Equity / Margin x 100) | [Docs](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | مجموع سود/زیان شناور از همه موقعیت‌های باز | [Docs](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | عکس فوری کامل حساب در یک فراخوانی | [Docs](2.%20Account_Properties/get_account_info.md) |

**نحو property:**

- `balance` -- property ناهمگام، معادل `get_balance()` | [Docs](2.%20Account_Properties/balance_property.md)

**ساختارهای داده:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] PRICES AND QUOTES

**کار با قیمت‌های کنونی بازار**

| متد | توضیح | مستندات |
|--------|-------------|---------------|
| `get_bid()` | قیمت BID کنونی برای نماد | [Docs](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | قیمت ASK کنونی برای نماد | [Docs](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Spread کنونی (ASK - BID) در واحد قیمت | [Docs](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | عکس فوری کامل قیمت (bid, ask, spread, time) | [Docs](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | انتظار برای نرخ معتبر با تایم‌اوت | [Docs](3.%20Prices_Quotes/wait_for_price.md) |

**ساختارهای داده:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] SIMPLE TRADING

**ثبت سفارش‌های Market و معلق بدون SL/TP**

#### سفارش‌های Market

| متد | توضیح | مستندات |
|--------|-------------|---------------|
| `buy_market()` | BUY با قیمت ASK کنونی | [Docs](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL با قیمت BID کنونی | [Docs](4.%20Simple_Trading/sell_market.md) |

#### سفارش‌های معلق

| متد | توضیح | مستندات |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- خرید پایین‌تر از قیمت کنونی | [Docs](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- فروش بالاتر از قیمت کنونی | [Docs](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- خرید بالاتر از قیمت کنونی (شکست) | [Docs](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- فروش پایین‌تر از قیمت کنونی (شکست نزولی) | [Docs](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] TRADING WITH SL/TP

**ثبت سفارش‌ها با Stop Loss و Take Profit در یک فراخوانی**

هم مقادیر قیمت مطلق و هم نماد بر پایه pips را از طریق پارامترهای `sl_pips` / `tp_pips` پشتیبانی می‌کند.

#### سفارش‌های Market با SL/TP

| متد | توضیح | مستندات |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY با SL/TP (قیمت‌ها یا pips) | [Docs](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL با SL/TP (قیمت‌ها یا pips) | [Docs](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### سفارش‌های معلق با SL/TP

| متد | توضیح | مستندات |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit با SL/TP | [Docs](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit با SL/TP | [Docs](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**مثال:**
```python
# BUY EURUSD: SL 50 pip، TP 100 pip (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] POSITION MANAGEMENT

**اصلاح و بستن موقعیت‌های موجود**

| متد | توضیح | مستندات |
|--------|-------------|---------------|
| `close_position()` | بستن کل موقعیت با ticket | [Docs](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | بستن جزئی با حجم مشخص‌شده | [Docs](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | بستن همه موقعیت‌های باز (به‌اختیار بر اساس نماد) | [Docs](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | اصلاح SL و/یا TP (برای حفظ None بدهید) | [Docs](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | اصلاح فقط Stop Loss | [Docs](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | اصلاح فقط Take Profit | [Docs](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] POSITION INFORMATION

**پرس‌وجو و تحلیل موقعیت‌های باز**

| متد | توضیح | مستندات |
|--------|-------------|---------------|
| `get_open_positions()` | دریافت همه موقعیت‌های باز | [Docs](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | دریافت موقعیت خاص با ticket (در صورت یافت نشدن None) | [Docs](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | دریافت همه موقعیت‌ها برای نماد خاص | [Docs](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | بررسی وجود موقعیت‌ها (به‌اختیار بر اساس نماد) | [Docs](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | تعداد کل موقعیت‌های باز | [Docs](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | مجموع P/L شناور در همه موقعیت‌ها | [Docs](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | P/L شناور برای نماد خاص | [Docs](7.%20Position_Information/get_profit_by_symbol.md) |

**ساختارهای داده:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] HISTORY AND STATISTICS

**بازیابی تاریخچه معاملات و تحلیل عملکرد**

| متد | توضیح | مستندات |
|--------|-------------|---------------|
| `get_deals()` | موقعیت‌های بسته‌شده برای دوره مشخص‌شده | [Docs](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | مجموع P/L محقق‌شده برای دوره مشخص‌شده | [Docs](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | آمار روزانه جامع | [Docs](8.%20History_Statistics/get_daily_stats.md) |

**رپرهای راحتی برای `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (دوشنبه تا اکنون)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**رپرهای راحتی برای `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**ساختارهای داده:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] SYMBOL INFORMATION

**ویژگی‌های نماد و شرایط معاملاتی**

| متد | توضیح | مستندات |
|--------|-------------|---------------|
| `get_symbol_info()` | پارامترهای کامل نماد در یک فراخوانی | [Docs](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | فهرست همه نمادهای در دسترس نزد کارگزار | [Docs](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | بررسی وجود و در دسترس بودن نماد | [Docs](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | حداقل فاصله SL/TP بر حسب points | [Docs](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | دقت اعشاری برای قیمت نماد | [Docs](9.%20Symbol_Information/get_symbol_digits.md) |

**ساختارهای داده:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] RISK MANAGEMENT

**اندازه‌گیری موقعیت، محاسبات مارجین و اعتبارسنجی پیش از معامله**

| متد | توضیح | مستندات |
|--------|-------------|---------------|
| `calculate_position_size()` | محاسبه خودکار اندازه lot بر اساس درصد ریسک | [Docs](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | مارجین موردنیاز برای یک موقعیت خاص | [Docs](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | اعتبارسنجی کامل پیش از معامله از طریق order_check در MT5 | [Docs](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | بیشینه حجم قابل‌معامله برای نماد | [Docs](10.%20Risk_Management/get_max_lot_size.md) |

**مثال:**
```python
# محاسبه خودکار اندازه lot برای ریسک 2% با SL 50 pip
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## موارد استفاده رایج

### 1. سفارش Market ساده
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"موقعیت باز شد: #{ticket}")
```

### 2. سفارش Market با SL/TP بر حسب pips
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} باز شد (1:2 R:R)")
```

### 3. اندازه‌گیری موقعیت بر اساس ریسک
```python
symbol = "EURUSD"
risk_percent = 2.0      # ریسک 2% از موجودی
sl_pips = 50            # Stop Loss با 50 pip

# محاسبه خودکار اندازه lot
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# اعتبارسنجی پیش از معامله
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"معامله ممکن نیست: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"موقعیت #{ticket} باز شد (ریسک {risk_percent}%)")
```

### 4. جریان کامل کار معاملاتی
```python
# گام 1: اتصال
await sugar.quick_connect("FxPro-MT5 Demo")

# گام 2: بررسی نماد
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("نماد در دسترس نیست")

# گام 3: محاسبه اندازه موقعیت (ریسک 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# گام 4: اعتبارسنجی
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"معامله ممکن نیست: {reason}")

# گام 5: معامله
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"موقعیت #{ticket} باز شد")
```

### 5. پایش موقعیت‌ها و بستن هنگام افت سرمایه
```python
total_profit = await sugar.get_total_profit()
print(f"P/L شناور: ${total_profit:.2f}")

if total_profit < -500:
    print("افت سرمایه $500 -- بستن همه موقعیت‌ها")
    closed_count = await sugar.close_all_positions()
    print(f"{closed_count} موقعیت بسته شد")
```

### 6. گزارش عملکرد روزانه
```python
info = await sugar.get_account_info()
print(f"حساب: #{info.login}, موجودی: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"امروز -- معاملات: {stats.deals_count}, سود: ${stats.profit:.2f}")
```

### 7. تحلیل مختص نماد
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} موقعیت باز دارد: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} P/L شناور: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"{closed} موقعیت برای {symbol} بسته شد")
```

### 8. سفارش معلق با اعتبارسنجی
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# دریافت قیمت کنونی
price_info = await sugar.get_price_info(symbol)
print(f"bid جاری: {price_info.bid}, ask: {price_info.ask}")

# اعتبارسنجی مارجین
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("مارجین ناکافی")

# ثبت Buy Limit پایین‌تر از قیمت کنونی
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit ثبت شد: #{ticket}")
```

### 9. ردیابی عملکرد هفتگی
```python
deals = await sugar.get_deals_this_week()
print(f"معاملات این هفته: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"نرخ برد: {win_rate:.1f}%")
    print(f"سود کل: ${total_profit:.2f}")
```

### 10. پرتفوی چندنمادی
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("وضعیت پرتفوی")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} موقعیت, P/L: ${profit:.2f}")

print(f"\nP/L شناور کل: ${total_floating:.2f}")
```

---

## مستندات مرتبط

- **MT5Account** -- متدهای سطح پایین gRPC/Proto | [MT5Account Overview](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- لایه سرویس سطح میانی | [MT5Service Overview](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (این سند) -- متدهای راحتی سطح بالا

---

## معماری

```
MT5Sugar (سطح بالا)  <-- شما اینجا هستید
    |  معاملات ساده‌شده، مدیریت ریسک، تحلیل‌ها
    v
MT5Service (سطح میانی)
    |  تبدیل نوع، مدیریت تایم‌اوت
    v
MT5Account (سطح پایین)
    |  فراخوانی‌های مستقیم gRPC/Protobuf
    v
ترمینال MetaTrader 5
```

**مقایسه لایه‌ها:**

| ویژگی | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| پیچیدگی | Proto سطح پایین | نوع‌دار سطح میانی | راحتی سطح بالا |
| منحنی یادگیری | تند | متوسط | ملایم |
| پرگویی | زیاد | متوسط | کم |
| مدیریت ریسک | دستی | دستی | داخلی |
| اندازه‌گیری موقعیت | دستی | دستی | خودکار |
| SL/TP | فقط قیمت‌ها | فقط قیمت‌ها | pips یا قیمت‌ها |
| مورد استفاده | رپرهای سفارشی | اپلیکیشن‌های استاندارد | ربات‌های معاملاتی |

---

## قراردادها

- همه متدها ناهمگام هستند -- همیشه از `await` استفاده کنید
- قیمت‌ها همیشه مطلق هستند (مثلاً 1.08500)، نه نسبی
- حجم‌ها همیشه بر حسب lots هستند (مثلاً 0.1)، نه واحد ارز
- **Points** -- حداقل افزایش قیمت (برای 5 رقمی: 0.00001)
- **Pips** -- واحد استاندارد معامله‌گر (برای 5 رقمی: 1 pip = 10 points = 0.0001)
- پارامترهای `sl_pips` / `tp_pips` مقدار pips می‌پذیرند
- `get_min_stop_level()` مقدار points بازمی‌گرداند (نه pips)
- تایم‌اوت‌ها داخلی هستند (معمولاً 5 ثانیه) -- نیازی به تعیین نیست
- همه زمان‌ها زمان سرور MT5 هستند (نه زمان محلی)
- نام نمادها به بزرگی و کوچکی حروف حساس است -- از حروف بزرگ استفاده کنید (مثلاً "EURUSD")
- `get_profit()` سود ناخالص بازمی‌گرداند -- کمیسیون/swap را کم نمی‌کند. برای مقدار خالص از `get_daily_stats()` استفاده کنید
- `get_deals()` تا 10,000 موقعیت در هر درخواست بازمی‌گرداند -- بازه‌های تاریخی بزرگ را تقسیم کنید

---

## بهترین شیوه‌ها

### مدیریت ریسک

```python
# همیشه برای معاملات مبتنی بر ریسک از calculate_position_size استفاده کنید
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # خوب

# از اندازه‌های ثابت lot استفاده نکنید -- با اندازه حساب مقیاس نمی‌شود
# volume = 0.1  # بد
```

### اعتبارسنجی پیش از معامله

```python
# همیشه پیش از معامله اعتبارسنجی کنید
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"معامله ممکن نیست: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### مدیریت error

```python
# همیشه errorها را بررسی کنید
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"موفقیت: #{ticket}")
except RuntimeError as e:
    print(f"معامله ناموفق بود: {e}")
```

### استفاده از متدهای بر پایه pips

```python
# نماد بر پایه pip را ترجیح دهید (شهودی‌تر)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # خوب

# به‌جای محاسبه دستی قیمت‌ها (مستعد error)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # بد -- محاسبه دستی
```

### مدیریت اتصال

```python
# بررسی اتصال پیش از معامله
if not sugar.is_connected():  # is_connected() همگام است (بدون await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# تأیید با ping
if not await sugar.ping():
    raise RuntimeError("اتصال قطع شد")
```

---

## شروع سریع

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. ساخت نمونه‌ها
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. اتصال
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. محاسبه اندازه موقعیت (ریسک 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. اعتبارسنجی
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"معامله ممکن نیست: {reason}")

    # 5. معامله با pips
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"موقعیت #{ticket} باز شد")
    print(f"ریسک: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

با `buy_market_with_sltp()`، `calculate_position_size()` و `can_open_position()` شروع کنید -- این سه متد 80% نیازهای معاملاتی را پوشش می‌دهند.