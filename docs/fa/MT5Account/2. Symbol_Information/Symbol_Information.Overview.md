# MT5Account - اطلاعات نماد - مرور کلی

> نرخ‌ها، ویژگی‌ها، پارامترها و شرایط معاملاتی نماد. کوئری ویژگی‌های جداگانه یا دریافت داده‌های کامل نماد.

## 📁 اینجا چه چیزی هست

* **[symbols_total](./symbols_total.md)** - **تعداد** نمادهای موجود.
* **[symbol_exist](./symbol_exist.md)** - **بررسی وجود نماد** روی پلتفرم.
* **[symbol_name](./symbol_name.md)** - **دریافت نام نماد** بر اساس موقعیت اندیس.
* **[symbol_select](./symbol_select.md)** - **افزودن/حذف نماد** از Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **بررسی همگام‌سازی داده‌های نماد**.
* **[symbol_info_double](./symbol_info_double.md)** - **یک ویژگی double تکی** (BID، ASK، POINT، و غیره).
* **[symbol_info_integer](./symbol_info_integer.md)** - **یک ویژگی integer تکی** (DIGITS، SPREAD، و غیره).
* **[symbol_info_string](./symbol_info_string.md)** - **یک ویژگی string تکی** (DESCRIPTION، CURRENCY_BASE، و غیره).
* **[symbol_info_tick](./symbol_info_tick.md)** - **داده‌های tick فعلی** (BID، ASK، حجم، زمان).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **نرخ‌های مارجین** برای نماد و نوع سفارش.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **زمان‌های نشست نرخ** برای روز هفته.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **زمان‌های نشست معامله** برای روز هفته.
* **[symbol_params_many](./symbol_params_many.md)** - **تمام پارامترهای نماد به‌یکباره** (توصیه‌شده برای چند ویژگی).

---

## 📚 آموزش‌های گام‌به‌گام

توضیحات جزئی با تجزیه خط‌به‌خط کد می‌خواهید؟ این راهنماها را بررسی کنید:

* **[symbols_total - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 به زبان ساده

* **symbols_total** - چند نماد موجود است (همه یا فقط Market Watch).
* **symbol_exist** - بررسی اینکه نام نماد معتبر است.
* **symbol_name** - دریافت نام نماد بر اساس شماره موقعیت.
* **symbol_select** - نمایش/پنهان کردن نماد در Market Watch.
* **symbol_is_synchronized** - تأیید به‌روز بودن داده‌های نماد.
* **symbol_info_double** - دریافت یک مقدار عددی (قیمت، spread، و غیره).
* **symbol_info_integer** - دریافت یک مقدار integer (digits، spread به points، و غیره).
* **symbol_info_string** - دریافت یک مقدار متنی (توضیحات، ارز، و غیره).
* **symbol_info_tick** - دریافت عکس فوری قیمت فعلی.
* **symbol_info_margin_rate** - دریافت الزامات مارجین.
* **symbol_info_session_quote/trade** - دریافت ساعات معاملاتی.
* **symbol_params_many** - دریافت تمام ویژگی‌ها در یک فراخوانی (کارآمدترین).

> قاعده سرانگشتی: نیاز به **تمام ویژگی‌ها** - `symbol_params_many()` (توصیه‌شده)؛ نیاز به **یک ویژگی** - `symbol_info_*`؛ نیاز به **قیمت فعلی** - `symbol_info_tick()`.

---

## انتخاب سریع

| اگر نیاز دارید                                          | استفاده کنید                           | برمی‌گرداند                    | ورودی‌های کلیدی                          |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| تعداد نمادها                                     | `symbols_total`               | SymbolsTotalData (count)   | selected_only (bool)                |
| بررسی وجود نماد                                  | `symbol_exist`                | SymbolExistData (bool)     | symbol name                         |
| نام نماد بر اساس موقعیت                              | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| افزودن/حذف از Market Watch                         | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| بررسی همگام‌سازی داده                              | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | symbol name                         |
| یک مقدار double تکی                                  | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property enum               |
| یک مقدار integer تکی                                 | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property enum               |
| یک مقدار string تکی                                  | `symbol_info_string`          | SymbolInfoStringData       | symbol, property enum               |
| tick فعلی (BID/ASK/volume)                        | `symbol_info_tick`            | MrpcMqlTick                | symbol name                         |
| نرخ‌های مارجین                                         | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| زمان‌های نشست نرخ                                  | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| زمان‌های نشست معامله                                  | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| تمام پارامترهای نماد (توصیه‌شده)                  | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (optional), pagination  |

---

## ℹ️ ارجاع‌های متقابل و نکات مهم

* **symbol_params_many** - توصیه‌شده برای دریافت چند ویژگی (یک فراخوانی به جای چندین فراخوانی).
* **BID در برابر ASK** - BID قیمت فروش است، ASK قیمت خرید. Spread = ASK - BID.
* **DIGITS** - تعداد ارقام اعشاری برای نماد (مثلاً 5 برای EURUSD = 1.12345).
* **SPREAD** - spread فعلی به points، نه pips (برای 5 رقمی: 1 pip = 10 points).
* **Market Watch** - نمادها باید در Market Watch باشند تا قیمت‌ها دریافت شوند.
* **همگام‌سازی** - پیش از معامله `symbol_is_synchronized()` را بررسی کنید.
* **زمان‌های نشست** - به‌صورت ثانیه از نیمه‌شب برگردانده می‌شوند (به ساعت:دقیقه تبدیل کنید).
* **داده‌های tick** - برای عکس فوری قیمت بی‌درنگ از `symbol_info_tick()` استفاده کنید.

---

## 🟢 قطعه‌کدهای کمینه

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# دریافت پارامترهای کامل نماد (توصیه‌شده)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Digits: {info.digits}")
    print(f"Contract Size: {info.trade_contract_size}")
```

```python
# دریافت tick فعلی
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# دریافت ویژگی‌های خاص
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# بررسی وجود نماد
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD وجود دارد ({'custom' if data.is_custom else 'standard'})")
```

```python
# دریافت تمام نمادهای Market Watch
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"نمادهای Market Watch: {symbols}")
```

```python
# افزودن نماد به Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] نماد به Market Watch افزوده شد")
```

```python
# محاسبه spread به pips
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pips")
```

```python
# دریافت تمام نمادها همراه با پارامترها
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"مجموع نمادها: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# دریافت نرخ‌های مارجین
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Initial margin: {rates.initial_margin_rate}")
print(f"Maintenance margin: {rates.maintenance_margin_rate}")
```

```python
# بررسی ساعات معاملاتی
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"معامله دوشنبه: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 همچنین ببینید

* **اطلاعات حساب:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - دریافت موجودی حساب، Equity، اهرم
* **موقعیت‌ها و سفارش‌ها:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - مدیریت موقعیت‌ها و سفارش‌های باز
* **عملیات معاملاتی:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - ثبت و مدیریت معاملات
