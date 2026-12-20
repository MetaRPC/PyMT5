# بررسی وجود نماد

> **درخواست:** بررسی اینکه آیا نمادی با نام مشخص‌شده روی پلتفرم معاملاتی وجود دارد.

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.symbol_exist(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.MarketInfo`
* **تعریف Proto:** `SymbolExist` (تعریف‌شده در `mt5-term-api-market-info.proto`)

### RPC

* **سرویس:** `mt5_term_api.MarketInfo`
* **متد:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **کلاینت سطح‌پایین (تولیدشده):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** بررسی اینکه آیا نماد وجود دارد و اینکه استاندارد است یا سفارشی.
* **چرا به آن نیاز دارید.** اعتبارسنجی نام نمادها پیش از معامله یا کوئری داده‌ها.
* **چه زمانی استفاده کنید.** از این پیش از معامله یا اشتراک در داده‌های نماد استفاده کنید.

---

## 🎯 هدف

از آن برای اعتبارسنجی نمادها استفاده کنید:

* بررسی وجود نماد روی پلتفرم
* تشخیص نمادهای استاندارد در برابر سفارشی
* اعتبارسنجی ورودی کاربر
* جلوگیری از خطاها هنگام کوئری نمادهای ناموجود
* اعتبارسنجی پیش از معامله

---

## 📚 آموزش

برای توضیح جزئی خط‌به‌خط همراه با مثال‌ها، ببینید:
**-> [symbol_exist - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## امضای متد

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**پیام درخواست:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**پیام پاسخ:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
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

## ⬆️ خروجی - `SymbolExistData`

| فیلد       | نوع   | نوع پایتون | توضیحات                                      |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True اگر نماد وجود داشته باشد                     |
| `is_custom` | `bool` | `bool`      | True اگر نماد سفارشی باشد (غیراستاندارد)          |

---

## 🧩 نکات و توصیه‌ها

* **اتصال مجدد خودکار:** محافظت داخلی در برابر خطاهای گذرای gRPC.
* **حساس به بزرگی و کوچکی حروف:** نام نمادها به بزرگی و کوچکی حروف حساس‌اند.

---

## 🔗 نمونه‌های استفاده

### 1) بررسی وجود نماد

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD وجود دارد ({symbol_type})")
    else:
        print("[ERROR] EURUSD وجود ندارد")
```

### 2) اعتبارسنجی نماد پیش از معامله

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """اعتبارسنجی وجود نماد پیش از معامله"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] نماد {symbol} وجود ندارد")
        return False

    print(f"[OK] نماد {symbol} اعتبارسنجی شد")
    return True

# استفاده:
if await validate_symbol(account, "EURUSD"):
    # ثبت معامله
    pass
```

### 3) بررسی چند نماد

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """بررسی اینکه کدام نمادها وجود دارند"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # چاپ نتایج
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'وجود دارد' if exists else 'یافت نشد'}")

    return results

# استفاده:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) فیلتر کردن نمادهای معتبر

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """حذف نمادهای ناموجود"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} از {len(symbols)} نماد معتبر هستند")
    return valid_symbols

# استفاده:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) تشخیص نمادهای سفارشی

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """دریافت نوع نماد (استاندارد/سفارشی/یافت نشد)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# استفاده:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"نوع EURUSD: {symbol_type}")
```

---

## الگوهای رایج

### بررسی سریع وجود

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """بررسی سریع وجود نماد"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 همچنین ببینید

* [symbols_total](./symbols_total.md) - دریافت تعداد کل نمادها
* [symbol_name](./symbol_name.md) - دریافت نام نماد بر اساس اندیس
* [symbol_select](./symbol_select.md) - افزودن/حذف نماد از Market Watch
