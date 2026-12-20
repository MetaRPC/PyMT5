# دریافت نام نماد بر اساس اندیس

> **درخواست:** بازیابی نام نماد بر اساس موقعیت اندیس.

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.symbol_name(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.MarketInfo`
* **تعریف Proto:** `SymbolName` (تعریف‌شده در `mt5-term-api-market-info.proto`)

### RPC

* **سرویس:** `mt5_term_api.MarketInfo`
* **متد:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **کلاینت سطح‌پایین (تولیدشده):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** بازیابی نام نماد بر اساس موقعیت اندیس عددی آن در فهرست نمادها.
* **چرا به آن نیاز دارید.** شمارش ترتیبی نمادها، پیمایش برنامه‌ای نمادهای موجود.
* **چه زمانی استفاده کنید.** همراه با `symbols_total()` برای پیمایش تمام نمادها یا نمادهای Market Watch.

---

## 🎯 هدف

از آن برای شمارش نمادها استفاده کنید:

* پیمایش تمام نمادهای موجود
* دریافت نمادهای Market Watch بر اساس موقعیت
* ساخت برنامه‌ای فهرست‌های نماد
* پیاده‌سازی رابط کاربری انتخاب نماد
* کشف ابزارهای معاملاتی موجود
* نگاشت موقعیت‌های اندیس به نام‌های نماد

---

## 📚 آموزش

برای توضیح جزئی خط‌به‌خط همراه با مثال‌ها، ببینید:
**-> [symbol_name - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## امضای متد

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**پیام درخواست:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**پیام پاسخ:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 ورودی

| پارامتر     | نوع                    | توضیحات                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (الزامی)        | اندیس نماد (شروع از صفر، آغاز از 0)                |
| `selected`    | `bool` (الزامی)       | True = فقط Market Watch، False = تمام نمادهای موجود |
| `deadline`    | `datetime` (اختیاری)   | مهلت زمانی برای فراخوانی gRPC (datetime به‌صورت UTC)    |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویداد برای لغو عملیات                    |

---

## ⬆️ خروجی

| فیلد  | نوع     | نوع پایتون | توضیحات                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | نام نماد در اندیس مشخص‌شده |

**مقدار بازگشتی:** این متد شیء `SymbolNameData` را با فیلد `name` که نام نماد را دربردارد برمی‌گرداند.

---

## 🧩 نکات و توصیه‌ها

* **اتصال مجدد خودکار:** محافظت داخلی در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect`.
* **timeout پیش‌فرض:** اگر `deadline` برابر `None` باشد، متد به‌طور نامحدود (یا تا timeout سرور) منتظر می‌ماند.
* **دسترسی به مقدار:** شیء بازگشتی یک فیلد `.name` دارد که string نام نماد را دربردارد.
* **محدوده اندیس:** اندیس‌های معتبر از 0 تا `symbols_total() - 1` هستند. اندیس‌های خارج از محدوده خطا ایجاد می‌کنند.
* **انتخاب‌شده در برابر همه:** برای نمادهای Market Watch از `selected=True` و برای تمام نمادهای کارگزار از `selected=False` استفاده کنید.
* **وابستگی به ترتیب:** ترتیب نمادها ممکن است بین فراخوانی‌ها تغییر کند اگر Market Watch تغییر یابد.
* **اندیس‌گذاری از صفر:** اولین نماد در اندیس 0 است، نه 1.
* **ترکیب با symbols_total:** همیشه ابتدا `symbols_total()` را فراخوانی کنید تا محدوده اندیس معتبر را به دست آورید.

---

## 🔗 نمونه‌های استفاده

### 1) دریافت تمام نمادهای Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """دریافت فهرست تمام نمادهای موجود در Market Watch"""

    # دریافت تعداد کل نمادهای Market Watch
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"تعداد {total} نماد در Market Watch یافت شد")

    # پیمایش و جمع‌آوری تمام نام‌های نماد
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# استفاده
mw_symbols = await get_all_market_watch_symbols(account)
print(f"نمادهای Market Watch: {mw_symbols}")
```

### 2) دریافت تمام نمادهای موجود از کارگزار

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """دریافت فهرست تمام نمادهای موجود از کارگزار"""

    # دریافت تعداد کل تمام نمادها
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"تعداد {total} نماد کل از کارگزار یافت شد")

    # پیمایش و جمع‌آوری تمام نام‌های نماد
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# استفاده
all_symbols = await get_all_broker_symbols(account)
print(f"مجموع نمادهای موجود: {len(all_symbols)}")
```

### 3) چاپ 10 نماد اول Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """نمایش N نماد اول از Market Watch"""

    print(f"{count} نماد اول Market Watch:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] اندیس {i}: {e}")
            break

# استفاده
await print_first_symbols(account, count=10)
```

### 4) یافتن نمادهای منطبق با الگو

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """یافتن نمادهای منطبق با یک الگوی متنی"""

    # دریافت تعداد کل
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # جستجوی نمادهای منطبق
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# استفاده
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"تعداد {len(usd_symbols)} نماد شامل 'USD' یافت شد: {usd_symbols}")
```

### 5) مقایسه Market Watch در برابر تمام نمادهای موجود

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """مقایسه نمادهای Market Watch با تمام نمادهای موجود"""

    # دریافت نمادهای Market Watch
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # دریافت تمام نمادهای کارگزار
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"آمار نمادها:")
    print(f"  Market Watch: {mw_total} نماد")
    print(f"  موجود از کارگزار: {all_total} نماد")
    print(f"  خارج از Market Watch: {all_total - mw_total} نماد")

# استفاده
await compare_symbol_lists(account)
```

### 6) دریافت نمادها با مدیریت خطا

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """دریافت نمادها با مدیریت خطای مقاوم"""

    symbols = []

    try:
        # دریافت تعداد کل
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # پیمایش با مدیریت خطا
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"خطا در دریافت نماد در اندیس {i}: {e}")
                # ادامه با نماد بعدی
                continue

        print(f"{len(symbols)} از {total} نماد با موفقیت دریافت شد")

    except Exception as e:
        print(f"خطا در دریافت تعداد نمادها: {e}")

    return symbols

# استفاده
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) دریافت نام نماد با timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# تنظیم مهلت زمانی
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"اولین نماد: {symbol_data.name}")
except Exception as e:
    print(f"timeout یا خطا: {e}")
```

### 8) ساخت دیکشنری نماد همراه با فراداده

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """ساخت دیکشنری نگاشت اندیس‌ها به اطلاعات نماد"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # دریافت اطلاعات اضافی
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# استفاده
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 همچنین ببینید

* [symbols_total](./symbols_total.md) - دریافت تعداد کل نمادها (پیش از فراخوانی symbol_name استفاده کنید)
* [symbol_exist](./symbol_exist.md) - بررسی وجود نماد خاص
* [symbol_select](./symbol_select.md) - افزودن/حذف نمادها از Market Watch
