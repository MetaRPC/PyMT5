# افزودن یا حذف نماد از Market Watch

> **درخواست:** افزودن یا حذف نماد از پنجره Market Watch تا برای معامله و اشتراک داده در دسترس شود.

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.symbol_select(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.MarketInfo`
* **تعریف Proto:** `SymbolSelect` (تعریف‌شده در `mt5-term-api-market-info.proto`)

### RPC

* **سرویس:** `mt5_term_api.MarketInfo`
* **متد:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **کلاینت سطح‌پایین (تولیدشده):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** افزودن یا حذف نماد از پنجره Market Watch (نماد را برای معامله و اشتراک در دسترس/خارج از دسترس می‌کند).
* **چرا به آن نیاز دارید.** پیش از معامله یا اشتراک در داده‌های نماد لازم است - MT5 فقط اجازه عملیات روی نمادهای موجود در Market Watch را می‌دهد.
* **چه زمانی استفاده کنید.** پیش از هر عملیات معاملاتی یا اشتراک داده برای یک نماد؛ هنگام پاک‌سازی نمادهای بلااستفاده.

---

## 🎯 هدف

از آن برای مدیریت Market Watch استفاده کنید:

* افزودن نماد به Market Watch پیش از معامله
* فعال‌سازی نماد برای اشتراک‌های نرخ
* حذف نمادهای بلااستفاده برای کاهش سربار
* آماده‌سازی برنامه‌ای محیط معاملاتی
* پاک‌سازی Market Watch پس از نشست معاملاتی
* تأیید در دسترس بودن نماد برای عملیات

---

## 📚 آموزش

برای توضیح جزئی خط‌به‌خط همراه با مثال‌ها، ببینید:
**-> [symbol_select - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## امضای متد

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**پیام درخواست:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**پیام پاسخ:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 ورودی

| پارامتر     | نوع                    | توضیحات                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (الزامی)        | نام نماد (مثلاً "EURUSD"، "BTCUSD")                  |
| `select`      | `bool` (الزامی)       | `True` = افزودن به Market Watch، `False` = حذف          |
| `deadline`    | `datetime` (اختیاری)   | مهلت زمانی برای فراخوانی gRPC (datetime به‌صورت UTC)    |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویداد برای لغو عملیات                    |

---

## ⬆️ خروجی

| فیلد     | نوع   | نوع پایتون | توضیحات                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True` اگر عملیات موفق شد، `False` اگر ناموفق         |

**مقدار بازگشتی:** این متد شیء `SymbolSelectData` را با وضعیت موفقیت برمی‌گرداند.

---

## 🧱 enum های مرتبط

هیچ enum ی توسط این متد استفاده نمی‌شود.

---

## 🧩 نکات و توصیه‌ها

* **پیش از معامله لازم است:** نماد باید پیش از اینکه بتوانید آن را معامله کنید یا در داده‌هایش مشترک شوید، در Market Watch باشد.
* **عملیات idempotent:** افزودن نماد از قبل انتخاب‌شده یا حذف نماد از قبل حذف‌شده، موفقیت برمی‌گرداند.
* **نمادهای ناموجود:** انتخاب نماد ناموجود `success=False` برمی‌گرداند.
* **مدیریت Market Watch:** از این برای مدیریت برنامه‌ای اینکه کدام نمادها در MT5 قابل مشاهده‌اند استفاده کنید.
* **کارایی:** حذف نمادهای بلااستفاده از Market Watch می‌تواند کارایی را بهبود بخشد و ترافیک شبکه را کاهش دهد.
* **گروه‌های نماد:** برخی کارگزاران نمادها را در گروه‌ها سازمان‌دهی می‌کنند - مطمئن شوید نام نماد دقیق است، شامل پسوندها.
* **حساس به بزرگی و کوچکی حروف:** نام نمادها به بزرگی و کوچکی حروف حساس‌اند (معمولاً حروف بزرگ).
* **شاخص موفقیت:** همیشه `data.success` را بررسی کنید تا از تکمیل موفق عملیات مطمئن شوید.

---

## 🔗 نمونه‌های استفاده

### 1) افزودن نماد به Market Watch (توصیه‌شده)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """افزودن نماد به Market Watch پیش از معامله"""

    # افزودن نماد
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} به Market Watch افزوده شد")
        return True
    else:
        print(f"افزودن {symbol} به Market Watch ناموفق بود")
        return False

# استفاده
success = await add_to_market_watch(account, "EURUSD")
```

### 2) حذف نماد از Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """حذف نماد از Market Watch برای پاک‌سازی"""

    # حذف نماد
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} از Market Watch حذف شد")
        return True
    else:
        print(f"حذف {symbol} ناموفق بود")
        return False

# استفاده
await remove_from_market_watch(account, "GBPJPY")
```

### 3) افزودن چند نماد با مدیریت خطا

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """افزودن چند نماد به Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nافزوده‌شده: {len(results['added'])}، ناموفق: {len(results['failed'])}")
    return results

# استفاده
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) راه‌اندازی محیط معاملاتی

```python
async def setup_trading_symbols(account: MT5Account):
    """راه‌اندازی نمادها پیش از نشست معاملاتی"""

    # تعریف نمادهای موردنیاز
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("در حال راه‌اندازی محیط معاملاتی...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} آماده")
        else:
            print(f"  {symbol} ناموفق - نام نماد را بررسی کنید")
            return False

    print("تمام نمادها برای معامله آماده‌اند!")
    return True

# استفاده
if await setup_trading_symbols(account):
    print("در حال شروع استراتژی معاملاتی...")
```

### 5) پاک‌سازی نمادهای بلااستفاده

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """حذف تمام نمادها به‌جز موارد مشخص‌شده"""

    # دریافت تمام نمادهای موجود در Market Watch

    # دریافت تعداد کل نمادها
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # ابتدا تمام نام‌ها را جمع‌آوری کنید: هنگام حذف نمادها اندیس‌ها جابه‌جا می‌شوند،
    # بنابراین هنگام پیمایش فهرست بر اساس اندیس، حذف نکنید.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # سپس در یک حلقه جداگانه، آن‌هایی را که در فهرست نگه‌داشتن نیستند حذف کنید
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"حذف‌شده: {symbol}")

    print(f"\n{len(removed)} نماد از Market Watch حذف شد")
    return removed

# استفاده
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) تأیید انتخاب نماد با timeout

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """انتخاب نماد با timeout"""

    # محاسبه مهلت زمانی
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "افزوده شد به" if select else "حذف شد از"
        verb = "افزودن" if select else "حذف"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"{verb} {symbol} ناموفق بود")

        return data.success

    except Exception as e:
        print(f"timeout یا خطا در انتخاب {symbol}: {e}")
        return False

# استفاده
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) آماده‌سازی نمادها برای استراتژی

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    آماده‌سازی Market Watch برای استراتژی معاملاتی

    آرگومان‌ها:
        strategy_symbols: دیکشنری {symbol: should_select}
    """

    print("در حال پیکربندی Market Watch برای استراتژی...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "در حال افزودن" if should_select else "در حال حذف"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "به" if should_select else "از"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nنتایج: {success_count} موفق، {fail_count} ناموفق")

    if fail_count > 0:
        print("هشدار: برخی نمادها ناموفق بودند - نام‌های نماد را بررسی کنید")
        return False

    return True

# استفاده
strategy_config = {
    "EURUSD": True,   # افزودن
    "GBPUSD": True,   # افزودن
    "USDJPY": True,   # افزودن
    "XAUUSD": False,  # حذف
    "BTCUSD": False   # حذف
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch با موفقیت پیکربندی شد!")
```

---

## 📚 همچنین ببینید

* [symbol_exist](./symbol_exist.md) - بررسی وجود نماد روی سرور
* [symbol_name](./symbol_name.md) - دریافت نام نماد بر اساس اندیس
* [symbols_total](./symbols_total.md) - دریافت تعداد کل نمادها
* [symbol_info_tick](./symbol_info_tick.md) - دریافت داده tick نماد (نیازمند انتخاب نماد ابتدا)
