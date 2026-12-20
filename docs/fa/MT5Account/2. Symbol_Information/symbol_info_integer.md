# دریافت ویژگی integer نماد

> **درخواست:** بازیابی مقدار ویژگی از نوع integer برای یک نماد.

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.symbol_info_integer(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.MarketInfo`
* **تعریف Proto:** `SymbolInfoInteger` (تعریف‌شده در `mt5-term-api-market-info.proto`)

### RPC

* **سرویس:** `mt5_term_api.MarketInfo`
* **متد:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **کلاینت سطح‌پایین (تولیدشده):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** بازیابی یک مقدار ویژگی از نوع integer برای یک نماد (DIGITS، SPREAD، TRADE_MODE، و غیره).
* **چرا به آن نیاز دارید.** دریافت ویژگی‌های integer خاص نماد بدون واکشی تمام داده‌های نماد.
* **چه زمانی استفاده کنید.** برای چند ویژگی از `symbol_params_many()` استفاده کنید. این متد را برای کوئری‌های ویژگی تکی به کار ببرید.

---

## 🎯 هدف

از آن برای کوئری ویژگی‌های integer خاص نماد استفاده کنید:

* دریافت digits نماد (ارقام اعشاری)
* بررسی spread فعلی به points
* کوئری حالت‌های معاملاتی و حالت‌های اجرا
* دریافت timestamp ها (زمان شروع، انقضا)
* بررسی پارامترهای حجم
* بازیابی trade stops و سطوح freeze
* کوئری تنظیمات rollover مربوط به swap
* پایش حالت‌های سفارش و filling

---

## 📚 آموزش

برای توضیح جزئی خط‌به‌خط همراه با مثال‌ها، ببینید:
**-> [symbol_info_integer - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## امضای متد

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**پیام درخواست:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**پیام پاسخ:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 ورودی

| پارامتر   | نوع                              | توضیحات                               |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (الزامی)                  | نام نماد                               |
| `property`  | `SymbolInfoIntegerProperty` (enum) | ویژگی برای بازیابی (DIGITS، SPREAD، و غیره) |
| `deadline`    | `datetime` (اختیاری)             | مهلت زمانی برای فراخوانی gRPC (datetime به‌صورت UTC) |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویداد برای لغو عملیات |

---

## ⬆️ خروجی

| فیلد   | نوع    | نوع پایتون | توضیحات                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | مقدار integer ویژگی  |

**مقدار بازگشتی:** این متد شیء `SymbolInfoIntegerData` را با فیلد `value` که ویژگی درخواست‌شده را دربردارد برمی‌گرداند.

---

## 🧱 enum های مرتبط (از proto)

> **نکته:** در کد پایتون، از مسیر کامل enum از ماژول market_info استفاده کنید.

### `SymbolInfoIntegerProperty`

تعریف‌شده در `mt5-term-api-market-info.proto`.

### وضعیت و نمایش نماد

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | پرچم وجود نماد |
| `SYMBOL_SELECT` | 7 | نماد در MarketWatch انتخاب شده |
| `SYMBOL_VISIBLE` | 8 | نماد در MarketWatch قابل مشاهده |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | تأخیر اشتراک |
| `SYMBOL_CUSTOM` | 3 | پرچم نماد سفارشی |
| `SYMBOL_BACKGROUND_COLOR` | 4 | رنگ پس‌زمینه |
| `SYMBOL_CHART_MODE` | 5 | حالت نمودار |

### طبقه‌بندی

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | بخش |
| `SYMBOL_INDUSTRY` | 2 | صنعت |

### زمان و دقت

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | زمان آخرین نرخ |
| `SYMBOL_TIME_MSC` | 16 | زمان آخرین نرخ به میلی‌ثانیه |
| `SYMBOL_DIGITS` | 17 | ارقام بعد از نقطه اعشار |
| `SYMBOL_START_TIME` | 23 | زمان شروع نماد |
| `SYMBOL_EXPIRATION_TIME` | 24 | زمان انقضای نماد |

### Spread و حجم

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | مقدار spread به points |
| `SYMBOL_SPREAD_FLOAT` | 18 | پرچم spread شناور |
| `SYMBOL_VOLUME` | 12 | حجم آخرین معامله |
| `SYMBOL_VOLUMEHIGH` | 13 | حداکثر حجم برای روز |
| `SYMBOL_VOLUMELOW` | 14 | حداقل حجم برای روز |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | حداکثر تعداد درخواست‌های نمایش‌داده‌شده در DOM |

### داده‌های نشست

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | تعداد معاملات در نشست فعلی |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | تعداد سفارش‌های خرید |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | تعداد سفارش‌های فروش |

### ویژگی‌های معاملاتی

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | حالت محاسبه قیمت قرارداد |
| `SYMBOL_TRADE_MODE` | 22 | حالت معاملاتی مجاز برای نماد |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | حداقل فاصله stops |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | فاصله برای freeze کردن عملیات معاملاتی |
| `SYMBOL_TRADE_EXEMODE` | 27 | حالت اجرای معامله |

### حالت‌های سفارش و انقضا

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | پرچم‌های حالت‌های انقضای مجاز |
| `SYMBOL_FILLING_MODE` | 32 | پرچم‌های حالت‌های filling مجاز |
| `SYMBOL_ORDER_MODE` | 33 | پرچم‌های انواع سفارش مجاز |
| `SYMBOL_ORDER_GTC_MODE` | 34 | انقضای سفارش‌های معلق در حالت GTC |

### Swap و مارجین

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | مدل محاسبه swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | روز هفته برای دریافت swap سه‌روزه |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | محاسبه مارجین hedged با استفاده از leg بزرگ‌تر |

### اختیار معامله

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | نوع اختیار معامله |
| `SYMBOL_OPTION_RIGHT` | 36 | حق اختیار معامله (Call/Put) |

**استفاده در پایتون:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت digits نماد
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"ارقام: {digits_data.value}")

# بررسی spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 نکات و توصیه‌ها

* **اتصال مجدد خودکار:** محافظت داخلی در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect`.
* **timeout پیش‌فرض:** اگر `deadline` برابر `None` باشد، متد به‌طور نامحدود (یا تا timeout سرور) منتظر می‌ماند.
* **دسترسی به مقدار:** شیء بازگشتی `SymbolInfoIntegerData` یک فیلد `.value` دارد که integer را دربردارد.
* **حالت‌های معاملاتی:** ویژگی‌های حالت پرچم‌های integer را برمی‌گردانند - برای معنای پرچم‌ها به مستندات MT5 مراجعه کنید.
* **Timestamp ها:** ویژگی‌های TIME و TIME_MSC، timestamp های یونیکس (ثانیه یا میلی‌ثانیه) را برمی‌گردانند.
* **واحدهای spread:** SYMBOL_SPREAD، spread را به points برمی‌گرداند، نه pips.
* **پرچم‌های boolean:** ویژگی‌هایی مانند SYMBOL_EXIST، SYMBOL_SELECT، SYMBOL_VISIBLE مقدار 0 یا 1 را برمی‌گردانند.

---

## 🔗 نمونه‌های استفاده

### 1) دریافت digits و spread نماد

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت digits (ارقام اعشاری)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"ارقام: {result.value}")  # خروجی: Digits: 5

# دریافت spread به points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # خروجی: Spread: 10 points
```

### 2) بررسی اینکه نماد در MarketWatch انتخاب شده است

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("نماد در MarketWatch است")
else:
    print("نماد در MarketWatch نیست")
```

### 3) دریافت حالت معامله

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# نگاشت به نام‌های حالت معامله
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"حالت معامله: {mode_name} (مقدار: {result.value})")
```

### 4) دریافت timestamp آخرین نرخ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# دریافت timestamp به ثانیه
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# تبدیل به datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"زمان آخرین نرخ: {quote_time}")

# یا دریافت timestamp به میلی‌ثانیه
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"زمان آخرین نرخ (دقت ms): {quote_time_msc}")
```

### 5) بررسی سطح stops پیش از ثبت سفارش

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"حداقل سطح stops: {stops_level} points")
print(f"SL/TP باید حداقل {stops_level} points از قیمت فعلی فاصله داشته باشد")
```

### 6) دریافت سطح freeze

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"سطح freeze: {freeze_level} points")
    print(f"وقتی قیمت در محدوده {freeze_level} points باشد، سفارش‌ها قابل تغییر نیستند")
else:
    print("سطح freeze تنظیم نشده")
```

### 7) بررسی انواع سفارش مجاز

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE یک bitfield است
order_flags = result.value

# بررسی انواع سفارش خاص (مقادیر پرچم نمونه)
if order_flags & 1:
    print("سفارش‌های Market مجاز هستند")
if order_flags & 2:
    print("سفارش‌های Limit مجاز هستند")
if order_flags & 4:
    print("سفارش‌های Stop مجاز هستند")
if order_flags & 8:
    print("سفارش‌های Stop Limit مجاز هستند")
```

---

## 📚 همچنین ببینید

* [symbol_info_double](./symbol_info_double.md) - دریافت ویژگی‌های double
* [symbol_info_string](./symbol_info_string.md) - دریافت ویژگی‌های string
* [symbol_params_many](./symbol_params_many.md) - دریافت تمام پارامترهای نماد به‌یکباره
