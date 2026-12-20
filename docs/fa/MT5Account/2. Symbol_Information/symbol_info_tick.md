# دریافت tick فعلی نماد

> **درخواست:** بازیابی داده‌های tick فعلی برای یک نماد (bid، ask، last، volume، time).

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.symbol_info_tick(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.MarketInfo`
* **تعریف Proto:** `SymbolInfoTick` (تعریف‌شده در `mt5-term-api-market-info.proto`)

### RPC

* **سرویس:** `mt5_term_api.MarketInfo`
* **متد:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **کلاینت سطح‌پایین (تولیدشده):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** بازیابی آخرین عکس فوری tick برای یک نماد با قیمت‌های bid/ask، حجم و timestamp ها.
* **چرا به آن نیاز دارید.** دریافت داده‌های قیمت بی‌درنگ برای نرخ‌ها، محاسبه spread، بررسی تازگی پیش از معامله.
* **چه زمانی استفاده کنید.** برای کوئری‌های tick تکی. برای به‌روزرسانی‌های پیوسته، از متد streaming `on_symbol_tick()` استفاده کنید.

---

## 🎯 هدف

از آن برای دریافت داده‌های فعلی بازار استفاده کنید:

* نمایش قیمت‌های زنده bid/ask در رابط کاربری
* محاسبه spread فعلی
* بررسی تازگی نرخ (عمر tick)
* دریافت قیمت و حجم آخرین معامله
* اعتبارسنجی داده‌های بازار پیش از ثبت سفارش
* پایش timestamp های tick برای تأخیر

---

## 📚 آموزش

برای توضیح جزئی خط‌به‌خط همراه با مثال‌ها، ببینید:
**-> [symbol_info_tick - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## امضای متد

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**پیام درخواست:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**پیام پاسخ:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 ورودی

| پارامتر   | نوع                    | توضیحات          |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (الزامی)        | نام نماد          |
| `deadline`    | `datetime` (اختیاری)             | مهلت زمانی برای فراخوانی gRPC (datetime به‌صورت UTC) |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویداد برای لغو عملیات |

---

## ⬆️ خروجی

| فیلد         | نوع     | نوع پایتون | توضیحات                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | زمان tick، timestamp یونیکس در منطقه زمانی سرور کارگزار (ثانیه)           |
| `time_utc`    | `int64`  | `int`       | `time` بیان‌شده به UTC (همان لحظه)    |
| `bid`         | `double` | `float`     | بهترین قیمت bid فعلی                           |
| `ask`         | `double` | `float`     | بهترین قیمت ask فعلی                           |
| `last`        | `double` | `float`     | قیمت آخرین معامله (در صورت امکان)                  |
| `volume`      | `uint64` | `int`       | حجم tick (تعداد tick ها)                    |
| `time_msc`    | `int64`  | `int`       | زمان tick در منطقه زمانی سرور کارگزار (میلی‌ثانیه)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` بیان‌شده به UTC (همان لحظه)|
| `flags`       | `uint32` | `int`       | bitmask پرچم‌های tick (پرچم‌های tick در MT5)              |
| `volume_real` | `double` | `float`     | حجم واقعی (در صورت ارائه توسط کارگزار)              |

**مقدار بازگشتی:** این متد شیء `MrpcMqlTick` را با تمام فیلدهای داده tick برمی‌گرداند.

---

## 🧩 نکات و توصیه‌ها

* **اتصال مجدد خودکار:** محافظت داخلی در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect`.
* **timeout پیش‌فرض:** اگر `deadline` برابر `None` باشد، متد به‌طور نامحدود (یا تا timeout سرور) منتظر می‌ماند.
* **همگام‌سازی نماد:** نماد باید انتخاب و همگام شده باشد تا داده معتبر باشد. اگر bid/ask صفر هستند، ابتدا `symbol_select()` و `symbol_is_synchronized()` را فراخوانی کنید.
* **فیلدهای زمان:** `time` (ثانیه) و `time_msc` (میلی‌ثانیه) timestamp های یونیکس در منطقه زمانی سرور کارگزار هستند. برای همان لحظه‌ها به UTC از `time_utc` / `time_msc_utc` استفاده کنید.
* **محاسبه spread:** Spread = `ask - bid`. قیمت میانه = `(ask + bid) / 2`.
* **فیلدهای حجم:** `volume` تعداد tick است (uint64)، `volume_real` حجم واقعی معامله‌شده است (double).
* **فیلد flags:** bitmask نشان‌دهنده ویژگی‌های tick (تغییر bid، تغییر ask، تغییر last، تغییر volume).
* **بررسی تازگی:** `time` را با timestamp فعلی مقایسه کنید تا داده کهنه را تشخیص دهید.
* **مقادیر صفر:** اگر داده‌های tick صفر هستند، ممکن است نماد همگام یا انتخاب نشده باشد.

---

## 🔗 نمونه‌های استفاده

### 1) دریافت bid/ask فعلی و spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت tick فعلی
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"نماد: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  میانه: {(tick.bid + tick.ask) / 2}")
```

### 2) بررسی تازگی tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# دریافت tick و بررسی عمر
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"عمر tick: {age_seconds} ثانیه")

    if age_seconds > 5:
        print("هشدار: داده‌های tick ممکن است کهنه باشند!")
    else:
        print("داده‌های tick تازه است")
else:
    print("زمان tick در دسترس نیست")
```

### 3) اطمینان از همگام بودن نماد پیش از دریافت tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# بررسی اینکه نماد همگام است
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"نماد {symbol} همگام نشده، در حال انتخاب...")

    # انتخاب نماد
    await account.symbol_select(symbol, True)

    # انتظار برای همگام‌سازی
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"همگام‌شده: {sync_status.is_synchronized}")

# اکنون دریافت tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) نمایش اطلاعات حجم

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت tick همراه با داده حجم
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"اطلاعات حجم:")
print(f"  حجم tick (تعداد): {tick.volume}")
print(f"  حجم واقعی: {tick.volume_real}")
print(f"  قیمت آخرین معامله: {tick.last}")
```

### 5) تبدیل timestamp ها به قالب خوانا

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# دریافت tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# تبدیل timestamp ها
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"زمان tick: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"زمان tick (ms): {time_msc_dt.isoformat()}")
    print(f"دقت میلی‌ثانیه: {tick.time_msc_utc % 1000}ms")
```

### 6) دریافت tick با timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# ایجاد رویداد لغو
cancel_event = asyncio.Event()

# تنظیم مهلت زمانی
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"tick دریافت شد: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"timeout یا خطا: {e}")
```

### 7) اعتبارسنجی داده‌های tick پیش از معامله

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """اعتبارسنجی اینکه داده‌های tick تازه و معتبر برای معامله هستند"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # بررسی غیرصفر بودن bid/ask
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"قیمت‌های نامعتبر: bid={tick.bid}, ask={tick.ask}")
            return False

        # بررسی معقول بودن spread (نه صفر، نه خیلی گسترده)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"spread نامعتبر: {spread}")
            return False

        # بررسی تازگی tick (کمتر از 10 ثانیه)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"tick بسیار قدیمی: {age} ثانیه")
                return False

        print(f"اعتبارسنجی tick موفق بود")
        return True

    except Exception as e:
        print(f"خطای اعتبارسنجی: {e}")
        return False

# استفاده
if await validate_tick(account, "EURUSD"):
    print("آماده ثبت سفارش")
else:
    print("اعتبارسنجی tick ناموفق، نمی‌توان معامله کرد")
```

---

## 📚 همچنین ببینید

* [symbol_is_synchronized](./symbol_is_synchronized.md) - بررسی وضعیت همگام‌سازی نماد
* [symbol_select](./symbol_select.md) - انتخاب/لغو انتخاب نماد در Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - اشتراک در به‌روزرسانی‌های tick بی‌درنگ
* [symbol_info_double](./symbol_info_double.md) - دریافت ویژگی‌های double نماد
