# دریافت ویژگی string نماد

> **درخواست:** بازیابی مقدار ویژگی از نوع string برای یک نماد.

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.symbol_info_string(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.MarketInfo`
* **تعریف Proto:** `SymbolInfoString` (تعریف‌شده در `mt5-term-api-market-info.proto`)

### RPC

* **سرویس:** `mt5_term_api.MarketInfo`
* **متد:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **کلاینت سطح‌پایین (تولیدشده):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** بازیابی یک مقدار ویژگی از نوع string برای یک نماد (DESCRIPTION، CURRENCY_BASE، PATH، و غیره).
* **چرا به آن نیاز دارید.** دریافت ویژگی‌های متنی خاص نماد مانند کدهای ارز، توضیحات و فراداده.
* **چه زمانی استفاده کنید.** برای چند ویژگی از `symbol_params_many()` استفاده کنید. این متد را برای کوئری‌های ویژگی تکی به کار ببرید.

---

## 🎯 هدف

از آن برای کوئری ویژگی‌های string خاص نماد استفاده کنید:

* دریافت توضیحات نماد و نام‌های نمایشی
* بازیابی کدهای ارز (پایه، سود، مارجین)
* بررسی مسیر و طبقه‌بندی نماد
* دریافت اطلاعات بورس و ISIN
* کوئری فرمول و فراداده نماد
* بررسی اطلاعات بانک و کشور

---

## 📚 آموزش

برای توضیح جزئی خط‌به‌خط همراه با مثال‌ها، ببینید:
**-> [symbol_info_string - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## امضای متد

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**پیام درخواست:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**پیام پاسخ:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 ورودی

| پارامتر   | نوع                             | توضیحات                                    |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (الزامی)                 | نام نماد                                    |
| `property`  | `SymbolInfoStringProperty` (enum) | ویژگی برای بازیابی (DESCRIPTION، PATH، و غیره) |
| `deadline`    | `datetime` (اختیاری)             | مهلت زمانی برای فراخوانی gRPC (datetime به‌صورت UTC) |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویداد برای لغو عملیات |

---

## ⬆️ خروجی

| فیلد   | نوع     | نوع پایتون | توضیحات                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | مقدار string ویژگی   |

**مقدار بازگشتی:** این متد شیء `SymbolInfoStringData` را با فیلد `value` که ویژگی درخواست‌شده را دربردارد برمی‌گرداند.

---

## 🧱 enum های مرتبط (از proto)

> **نکته:** در کد پایتون، از مسیر کامل enum از ماژول market_info استفاده کنید.

### `SymbolInfoStringProperty`

تعریف‌شده در `mt5-term-api-market-info.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | مبنای نماد |
| `SYMBOL_CATEGORY` | 1 | دسته‌بندی نماد |
| `SYMBOL_COUNTRY` | 2 | کشور نماد |
| `SYMBOL_SECTOR_NAME` | 3 | نام بخش |
| `SYMBOL_INDUSTRY_NAME` | 4 | نام صنعت |
| `SYMBOL_CURRENCY_BASE` | 5 | ارز پایه |
| `SYMBOL_CURRENCY_PROFIT` | 6 | ارز سود |
| `SYMBOL_CURRENCY_MARGIN` | 7 | ارز مارجین |
| `SYMBOL_BANK` | 8 | بانک تأمین‌کننده نرخ |
| `SYMBOL_DESCRIPTION` | 9 | توضیحات نماد |
| `SYMBOL_EXCHANGE` | 10 | نام بورس |
| `SYMBOL_FORMULA` | 11 | فرمول برای نمادهای سفارشی |
| `SYMBOL_ISIN` | 12 | کد ISIN |
| `SYMBOL_PAGE` | 13 | آدرس صفحه وب |
| `SYMBOL_PATH` | 14 | مسیر نماد در درخت نمادها |

**استفاده در پایتون:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت توضیحات نماد
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"توضیحات: {desc.value}")

# دریافت جفت‌ارز
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"جفت: {base.value}/{profit.value}")
```

---

## 🧩 نکات و توصیه‌ها

* **اتصال مجدد خودکار:** محافظت داخلی در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect`.
* **timeout پیش‌فرض:** اگر `deadline` برابر `None` باشد، متد به‌طور نامحدود (یا تا timeout سرور) منتظر می‌ماند.
* **دسترسی به مقدار:** شیء بازگشتی `SymbolInfoStringData` یک فیلد `.value` دارد که string را دربردارد.
* **ویژگی‌های ارز:** CURRENCY_BASE، CURRENCY_PROFIT و CURRENCY_MARGIN برای محاسبات مارجین و سود ضروری‌اند.
* **قالب مسیر:** SYMBOL_PATH از جداکننده backslash استفاده می‌کند (مثلاً "Forex\\Majors\\EURUSD").
* **مقادیر خالی:** برخی ویژگی‌ها ممکن است در صورت تنظیم‌نشدن توسط کارگزار، string خالی برگردانند.
* **کدهای ISIN:** فقط برای اوراق بهاداری مانند سهام و اوراق قرضه در دسترس‌اند.

---

## 🔗 نمونه‌های استفاده

### 1) دریافت توضیحات نماد

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت توضیحات نماد
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"توضیحات: {result.value}")  # خروجی: Description: Euro vs US Dollar
```

### 2) دریافت سه‌گانه ارز (پایه، سود، مارجین)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت هر سه کد ارز
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"ارزهای XAUUSD:")
print(f"  پایه: {base.value}")      # XAU (طلا)
print(f"  سود: {profit.value}")  # USD
print(f"  مارجین: {margin.value}")  # USD
```

### 3) دریافت مسیر نماد و تجزیه سلسله‌مراتب

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# تجزیه سلسله‌مراتب مسیر
path = result.value
folders = path.split("\\")

print(f"مسیر نماد: {path}")
print(f"سلسله‌مراتب: {' > '.join(folders)}")
# خروجی: Hierarchy: Forex > Majors > EURUSD
```

### 4) دریافت کد ISIN برای سهام

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"ISIN نماد AAPL: {result.value}")
else:
    print("ISIN در دسترس نیست")
```

### 5) دریافت نام بورس

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"بورس: {result.value}")
```

### 6) نمایش فراداده نماد

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """نمایش فراداده string جامع برای یک نماد"""

    # دریافت توضیحات
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # دریافت مسیر
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # دریافت ارزها
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"فراداده نماد: {symbol}")
    print(f"  توضیحات: {desc.value}")
    print(f"  مسیر: {path.value}")
    print(f"  ارز پایه: {base_curr.value}")
    print(f"  ارز سود: {profit_curr.value}")

# استفاده
await display_symbol_metadata(account, "EURUSD")
```

### 7) دریافت نماد با timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"توضیحات: {result.value}")
except Exception as e:
    print(f"timeout یا خطا: {e}")
```

---

## 📚 همچنین ببینید

* [symbol_info_double](./symbol_info_double.md) - دریافت ویژگی‌های double
* [symbol_info_integer](./symbol_info_integer.md) - دریافت ویژگی‌های integer
* [symbol_params_many](./symbol_params_many.md) - دریافت تمام پارامترهای نماد به‌یکباره
