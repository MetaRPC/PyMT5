# بررسی همگام بودن نماد

> **درخواست:** بررسی اینکه آیا داده‌های نماد با سرور همگام هستند.

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.symbol_is_synchronized(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.MarketInfo`
* **تعریف Proto:** `SymbolIsSynchronized` (تعریف‌شده در `mt5-term-api-market-info.proto`)

### RPC

* **سرویس:** `mt5_term_api.MarketInfo`
* **متد:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **کلاینت سطح‌پایین (تولیدشده):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** بررسی اینکه آیا داده‌های بازار یک نماد در حال حاضر با سرور کارگزار همگام هستند.
* **چرا به آن نیاز دارید.** اطمینان از اینکه نماد پیش از کوئری قیمت‌ها یا ثبت سفارش، داده معتبر و به‌روز دارد.
* **چه زمانی استفاده کنید.** پس از انتخاب نماد، پیش از خواندن داده tick، یا هنگام اعتبارسنجی در دسترس بودن نماد.

---

## 🎯 هدف

از آن برای تأیید در دسترس بودن داده نماد استفاده کنید:

* بررسی وضعیت همگام‌سازی نماد پیش از معامله
* اعتبارسنجی داده نماد پس از فراخوانی `symbol_select()`
* اطمینان از به‌روز و معتبر بودن داده tick
* عیب‌یابی داده‌های بازار گم‌شده یا کهنه
* پیاده‌سازی منطق تلاش مجدد برای انتخاب نماد
* تأیید اتصال‌پذیری نماد پیش از عملیات

---

## 📚 آموزش

برای توضیح جزئی خط‌به‌خط همراه با مثال‌ها، ببینید:
**-> [symbol_is_synchronized - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## امضای متد

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**پیام درخواست:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**پیام پاسخ:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 ورودی

| پارامتر     | نوع                    | توضیحات                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (الزامی)        | نام نماد برای بررسی                                    |
| `deadline`    | `datetime` (اختیاری)   | مهلت زمانی برای فراخوانی gRPC (datetime به‌صورت UTC)    |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویداد برای لغو عملیات                    |

---

## ⬆️ خروجی

| فیلد          | نوع   | نوع پایتون | توضیحات                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True اگر داده نماد همگام باشد        |

**مقدار بازگشتی:** این متد شیء `SymbolIsSynchronizedData` را با فیلد boolean به نام `synchronized` برمی‌گرداند.

---

## 🧩 نکات و توصیه‌ها

* **اتصال مجدد خودکار:** محافظت داخلی در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect`.
* **timeout پیش‌فرض:** اگر `deadline` برابر `None` باشد، متد به‌طور نامحدود (یا تا timeout سرور) منتظر می‌ماند.
* **دسترسی به مقدار:** شیء بازگشتی یک فیلد `.synchronized` دارد (نه `.is_synchronized`).
* **انتخاب نماد:** اگر `synchronized` برابر `False` باشد، `symbol_select(symbol, True)` را فراخوانی کنید تا نماد به Market Watch افزوده شود.
* **تأخیر همگام‌سازی:** پس از انتخاب نماد، همگام‌سازی ممکن است 1-2 ثانیه طول بکشد.
* **منطق تلاش مجدد:** هنگام انتظار برای همگام‌سازی، polling همراه با تأخیر را پیاده‌سازی کنید.
* **وابستگی به داده tick:** اگر همگام نباشد، `symbol_info_tick()` ممکن است مقادیر صفر یا کهنه برگرداند.
* **خطا نیست:** بازگرداندن `False` یک حالت عادی است، نه یک شرایط خطا.

---

## 🔗 نمونه‌های استفاده

### 1) بررسی همگام بودن نماد

```python

# بررسی وضعیت همگام‌سازی
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("نماد همگام است")
else:
    print("نماد همگام نیست")
```

### 2) اطمینان از همگام بودن نماد پیش از دریافت tick

```python

async def get_synchronized_tick(account, symbol: str):
    """دریافت داده tick فقط اگر نماد همگام باشد"""

    # بررسی همگام‌سازی
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"نماد {symbol} همگام نشده، در حال انتخاب...")

        # انتخاب نماد
        await account.symbol_select(symbol, True)

        # کمی صبر برای همگام‌سازی
        import asyncio
        await asyncio.sleep(1)

        # بررسی مجدد
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"همگام‌سازی {symbol} ناموفق بود")

    # اکنون دریافت tick ایمن است
    tick = await account.symbol_info_tick(symbol)
    return tick

# استفاده
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) انتظار برای همگام‌سازی با timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """انتظار برای همگام شدن نماد با timeout"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # بررسی وضعیت فعلی
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} همگام شد")
            return True

        # بررسی timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"timeout در انتظار همگام‌سازی {symbol}")
            return False

        # صبر پیش از بررسی بعدی
        await asyncio.sleep(check_interval)

# استفاده
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("آماده معامله")
else:
    print("نماد در دسترس نیست")
```

### 4) بررسی دسته‌ای چند نماد

```python

async def check_symbols_sync(account, symbols: list[str]):
    """بررسی وضعیت همگام‌سازی برای چند نماد"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"خطا در بررسی {symbol}: {e}")
            results[symbol] = False

    # نمایش نتایج
    print(f"{'نماد':<10} {'وضعیت':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "همگام" if is_synced else "همگام‌نشده"
        print(f"{symbol:<10} {status:<15}")

    return results

# استفاده
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) انتخاب و انتظار برای همگام‌سازی

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """انتخاب نماد و انتظار برای همگام‌سازی"""

    # ابتدا بررسی اینکه از قبل همگام است
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} از قبل همگام شده")
        return True

    # انتخاب نماد
    print(f"در حال انتخاب {symbol}...")
    await account.symbol_select(symbol, True)

    # تلاش مجدد با exponential backoff
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} پس از {attempt + 1} تلاش همگام شد")
            return True

        print(f"تلاش {attempt + 1}/{max_retries}: هنوز در انتظار...")

    print(f"همگام‌سازی {symbol} پس از {max_retries} تلاش ناموفق بود")
    return False

# استفاده
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) بررسی همگام‌سازی با پارامتر timeout

```python
from datetime import datetime, timedelta, timezone

# تنظیم مهلت زمانی برای فراخوانی
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("نماد همگام است")
    else:
        print("نماد نیاز به همگام‌سازی دارد")
except Exception as e:
    print(f"timeout یا خطا: {e}")
```

### 7) اعتبارسنجی پیش از عملیات معاملاتی

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    بررسی جامع اینکه نماد برای معامله آماده است.
    فقط اگر نماد وجود داشته باشد، انتخاب شده و همگام باشد True برمی‌گرداند.
    """

    # گام 1: بررسی وجود نماد
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"نماد {symbol} وجود ندارد")
        return False
    print(f"نماد وجود دارد")

    # گام 2: بررسی انتخاب‌شده بودن
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"نماد انتخاب نشده، در حال افزودن به Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # گام 3: بررسی همگام‌سازی
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"در انتظار همگام‌سازی...")

        # انتظار تا 5 ثانیه
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"همگام‌سازی نماد {symbol} ناموفق بود")
            return False

    print(f"نماد {symbol} برای معامله آماده است")
    return True

# استفاده
if await validate_symbol_ready(account, "EURUSD"):
    # ثبت سفارش ایمن است
    print("در حال ادامه با معامله...")
else:
    print("نمی‌توان معامله کرد - نماد آماده نیست")
```

---

## 📚 همچنین ببینید

* [symbol_select](./symbol_select.md) - انتخاب/لغو انتخاب نماد در Market Watch
* [symbol_exist](./symbol_exist.md) - بررسی وجود نماد
* [symbol_info_tick](./symbol_info_tick.md) - دریافت داده tick فعلی (نیازمند نماد همگام)
* [symbol_info_integer](./symbol_info_integer.md) - دریافت ویژگی‌های integer نماد
