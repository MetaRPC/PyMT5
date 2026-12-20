# دریافت تعداد کل نمادها

> **درخواست:** تعداد کل نمادهای موجود روی پلتفرم معاملاتی.

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.symbols_total(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.MarketInfo`
* **تعریف Proto:** `SymbolsTotal` (تعریف‌شده در `mt5-term-api-market-info.proto`)

### RPC

* **سرویس:** `mt5_term_api.MarketInfo`
* **متد:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **کلاینت سطح‌پایین (تولیدشده):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** دریافت تعداد کل نمادهای موجود روی پلتفرم.
* **چرا به آن نیاز دارید.** بررسی اینکه چند نماد موجود است، چه تمام نمادها و چه فقط نمادهای Market Watch.
* **چه زمانی استفاده کنید.** برای شمارش سریع نماد. برای پیمایش نماد، `symbol_params_many()` (یک فراخوانی) را به چند فراخوانی `symbol_name()` ترجیح دهید.

---

## 🎯 هدف

از آن برای دریافت تعداد نمادها استفاده کنید:

* بررسی تعداد کل نمادها روی پلتفرم
* شمارش نمادها در Market Watch
* اعتبارسنجی در دسترس بودن نماد
* بررسی سریع پیش از پیمایش نمادها
* پایش تغییرات فهرست نماد

---

## 📚 آموزش

برای توضیح جزئی خط‌به‌خط همراه با مثال‌ها، ببینید:
**-> [symbols_total - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## امضای متد

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**پیام درخواست:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**پیام پاسخ:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**نگاشت پارامتر:**
- پارامتر پایتون `selected_only` به فیلد پروتوباف `mode` نگاشت می‌شود

---

## 🔽 ورودی

| پارامتر     | نوع                    | توضیحات                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (الزامی)     | True = شمارش فقط نمادهای Market Watch، False = شمارش همه |
| `deadline`    | `datetime` (اختیاری)   | مهلت زمانی برای فراخوانی gRPC (datetime به‌صورت UTC)    |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویداد برای لغو عملیات                    |

**استفاده:**

```python
from datetime import datetime, timedelta

# شمارش تمام نمادها
data = await account.symbols_total(selected_only=False)

# شمارش فقط نمادهای Market Watch
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ خروجی - `SymbolsTotalData`

| فیلد   | نوع    | نوع پایتون | توضیحات                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | تعداد کل نمادها                          |

**مقدار بازگشتی:** این متد شیء `SymbolsTotalData` را با فیلد `total` برمی‌گرداند.

---

## 🧱 enum های مرتبط (از proto)

هیچ enum ی توسط این متد استفاده نمی‌شود.

---

## 🧩 نکات و توصیه‌ها

* **اتصال مجدد خودکار:** محافظت داخلی در برابر خطاهای گذرای gRPC.
* **Market Watch در برابر همه:** `selected_only=True` فقط نمادهای قابل مشاهده در Market Watch را می‌شمارد؛ `False` تمام نمادهای موجود را می‌شمارد.
* **نیاز به اتصال:** ابتدا `connect_by_host_port()` یا `connect_by_server_name()` را فراخوانی کنید.
* **ایمنی در برابر thread:** فراخوانی هم‌زمان از چند task در asyncio ایمن است.
* **کارایی:** این یک فراخوانی سبک است - برای اعتبارسنجی پیش از عملیات آزادانه از آن استفاده کنید.
* **نوع بازگشتی:** این متد شیء پروتوباف `SymbolsTotalData` را برمی‌گرداند (نوع پایتون با نوع فیلدها مطابقت دارد).

---

## 🔗 نمونه‌های استفاده

### 1) دریافت تعداد کل نمادها

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # شمارش تمام نمادها
        data_all = await account.symbols_total(selected_only=False)
        print(f"مجموع نمادهای موجود: {data_all.total}")

        # شمارش نمادهای Market Watch
        data_mw = await account.symbols_total(selected_only=True)
        print(f"نمادهای Market Watch: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) مقایسه Market Watch در برابر تمام نمادها

```python
async def compare_symbol_counts(account: MT5Account):
    """مقایسه Market Watch در برابر تمام نمادهای موجود"""
    # دریافت تعدادها
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nآمار نمادها:")
    print(f"  همه موجود: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  خارج از Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# استفاده:
stats = await compare_symbol_counts(account)
```

### 3) بررسی در دسترس بودن نمادها

```python
async def has_symbols(account: MT5Account) -> bool:
    """بررسی اینکه آیا نمادی موجود است"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} نماد موجود است")
        return True
    else:
        print("[WARNING] هیچ نمادی موجود نیست")
        return False

# استفاده:
if await has_symbols(account):
    print("آماده معامله")
```

### 4) پایش تغییرات تعداد نماد

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """پایش تغییرات در تعداد نماد"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] نماد به Market Watch افزوده شد: مجموع {count}")
                else:
                    print(f"[-] نماد از Market Watch حذف شد: مجموع {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} نماد")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# استفاده:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) اعتبارسنجی پیش از پیمایش

```python
async def iterate_symbols_safe(account: MT5Account):
    """پیمایش ایمن نمادها همراه با اعتبارسنجی"""
    # ابتدا تعداد را بررسی کنید
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] هیچ نمادی در Market Watch نیست")
        return []

    print(f"[OK] {data.total} نماد یافت شد")

    # اکنون پیمایش ایمن است
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# استفاده:
symbols = await iterate_symbols_safe(account)
print(f"نمادها: {symbols}")
```

### 6) محاسبه میزان استفاده از Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """محاسبه آمار استفاده از Market Watch"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nاستفاده از Market Watch:")
    print(f"  استفاده از {used} از {total} نماد ({usage_pct:.1f}%)")

    return result

# استفاده:
usage = await calculate_mw_usage(account)
```

### 7) انتظار برای بارگذاری نمادها

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """انتظار تا حداقل تعداد نماد موجود شود"""
    import time
    start_time = time.time()

    print(f"در انتظار حداقل {min_symbols} نماد...")

    while True:
        # بررسی timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"timeout: نمادها پس از {timeout_seconds}s بارگذاری نشدند")

        # بررسی تعداد نماد
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} نماد بارگذاری شد")
            return count

        print(f"[INFO] در انتظار... ({count} نماد)")
        await asyncio.sleep(check_interval)

# استفاده:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) ثبت لاگ آمار نمادها

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """ثبت لاگ آمار جامع نمادها"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("آمار نمادها")
    logging.info("=" * 60)
    logging.info(f"مجموع نمادهای موجود: {all_data.total}")
    logging.info(f"نمادهای Market Watch: {mw_data.total}")
    logging.info(f"نمادهای پنهان: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# استفاده:
await log_symbol_statistics(account)
```

---

## الگوهای رایج

### بررسی سریع تعداد

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """دریافت تعداد نمادهای Market Watch"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### اعتبارسنجی بارگذاری نمادها

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """بررسی اینکه آیا نمادها بارگذاری شده‌اند"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 همچنین ببینید

* [symbol_params_many](./symbol_params_many.md) - دریافت پارامترهای جامع برای تمام نمادها (توصیه‌شده برای پیمایش)
* [symbol_name](./symbol_name.md) - دریافت نام نماد بر اساس اندیس
* [symbol_exist](./symbol_exist.md) - بررسی وجود نماد خاص
* [symbol_select](./symbol_select.md) - افزودن/حذف نماد از Market Watch
