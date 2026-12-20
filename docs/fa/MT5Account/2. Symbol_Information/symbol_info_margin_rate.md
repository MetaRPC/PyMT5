# دریافت نرخ‌های مارجین نماد

> **درخواست:** بازیابی نرخ‌های مارجین برای نماد و نوع سفارش.

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.symbol_info_margin_rate(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.MarketInfo`
* **تعریف Proto:** `SymbolInfoMarginRate` (تعریف‌شده در `mt5-term-api-market-info.proto`)

### RPC

* **سرویس:** `mt5_term_api.MarketInfo`
* **متد:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **کلاینت سطح‌پایین (تولیدشده):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** بازیابی نرخ‌های مارجین اولیه و نگهداری برای یک نماد و نوع سفارش خاص.
* **چرا به آن نیاز دارید.** محاسبه الزامات مارجین پیش از ثبت سفارش، درک شرایط اهرم.
* **چه زمانی استفاده کنید.** پیش از معامله برای برآورد نیازهای مارجین، به‌ویژه برای انواع مختلف سفارش (BUY/SELL).

---

## 🎯 هدف

از آن برای کوئری الزامات مارجین استفاده کنید:

* محاسبه مارجین موردنیاز پیش از باز کردن موقعیت‌ها
* درک تفاوت‌های مارجین بین سفارش‌های BUY و SELL
* برآورد تأثیر اهرم بر مارجین
* اعتبارسنجی مارجین موجود پیش از معامله
* مقایسه الزامات مارجین میان نمادها
* برنامه‌ریزی اندازه موقعیت بر اساس در دسترس بودن مارجین

---

## 📚 آموزش

برای توضیح جزئی خط‌به‌خط همراه با مثال‌ها، ببینید:
**-> [symbol_info_margin_rate - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## امضای متد

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**پیام درخواست:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**پیام پاسخ:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 ورودی

| پارامتر    | نوع                     | توضیحات                           |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (الزامی)         | نام نماد                           |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | نوع سفارش (BUY، SELL، و غیره)          |
| `deadline`    | `datetime` (اختیاری)   | مهلت زمانی برای فراخوانی gRPC (datetime به‌صورت UTC) |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویداد برای لغو عملیات |

---

## ⬆️ خروجی

| فیلد                     | نوع     | نوع پایتون | توضیحات                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | نرخ مارجین اولیه             |
| `maintenance_margin_rate` | `double` | `float`     | نرخ مارجین نگهداری         |

**مقدار بازگشتی:** این متد شیء `SymbolInfoMarginRateData` را با فیلدهای نرخ مارجین برمی‌گرداند.

---

## 🧱 enum های مرتبط (از proto)

> **نکته:** در کد پایتون، از مسیر کامل enum از ماژول market_info استفاده کنید.

### `ENUM_ORDER_TYPE`

تعریف‌شده در `mt5-term-api-market-info.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | سفارش Buy بازار |
| `ORDER_TYPE_SELL` | 1 | سفارش Sell بازار |
| `ORDER_TYPE_BUY_LIMIT` | 2 | سفارش معلق Buy Limit |
| `ORDER_TYPE_SELL_LIMIT` | 3 | سفارش معلق Sell Limit |
| `ORDER_TYPE_BUY_STOP` | 4 | سفارش معلق Buy Stop |
| `ORDER_TYPE_SELL_STOP` | 5 | سفارش معلق Sell Stop |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | سفارش معلق Buy Stop Limit |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | سفارش معلق Sell Stop Limit |
| `ORDER_TYPE_CLOSE_BY` | 8 | بستن با سفارش مخالف |

**استفاده در پایتون:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت نرخ‌های مارجین برای سفارش‌های BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Initial margin rate: {rates.initial_margin_rate}")
print(f"Maintenance margin rate: {rates.maintenance_margin_rate}")
```

---

## 🧩 نکات و توصیه‌ها

* **اتصال مجدد خودکار:** محافظت داخلی در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect`.
* **timeout پیش‌فرض:** اگر `deadline` برابر `None` باشد، متد به‌طور نامحدود (یا تا timeout سرور) منتظر می‌ماند.
* **معنای نرخ‌های مارجین:**
  - **نرخ مارجین اولیه:** نرخی که هنگام باز کردن موقعیت استفاده می‌شود (در ارزش قرارداد ضرب می‌شود)
  - **نرخ مارجین نگهداری:** نرخی که برای نگهداری یک موقعیت باز استفاده می‌شود
* **تفاوت‌های نرخ:** سفارش‌های BUY و SELL ممکن است برای یک نماد نرخ‌های مارجین متفاوتی داشته باشند.
* **حساب‌های hedge:** در حساب‌های hedge، نرخ‌های مارجین معمولاً برای BUY و SELL یکسان است.
* **حساب‌های netting:** در حساب‌های netting، محاسبات مارجین ممکن است بر اساس جهت موقعیت متفاوت باشد.
* **محاسبه:** مارجین موردنیاز = (اندازه قرارداد × حجم × قیمت) × نرخ مارجین
* **مدیریت UUID:** در صورت عدم ارائه، UUID نمونه ترمینال به‌طور خودکار توسط سرور تولید می‌شود.
  برای کنترل صریح (مثلاً در سناریوهای streaming)، `id_=uuid4()` را به سازنده (constructor) پاس دهید.
  
---

## 🔗 نمونه‌های استفاده

### 1) دریافت نرخ‌های مارجین برای سفارش BUY

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت نرخ‌های مارجین برای سفارش BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"نرخ‌های مارجین سفارش BUY:")
print(f"  اولیه: {rates.initial_margin_rate}")
print(f"  نگهداری: {rates.maintenance_margin_rate}")
```

### 2) مقایسه نرخ‌های مارجین BUY در برابر SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت نرخ‌های مارجین BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# دریافت نرخ‌های مارجین SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"نرخ‌های مارجین XAUUSD:")
print(f"  BUY  - اولیه: {buy_rates.initial_margin_rate}، نگهداری: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - اولیه: {sell_rates.initial_margin_rate}، نگهداری: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  نرخ‌های مارجین یکسان برای هر دو جهت (حساب hedge)")
else:
    print("  نرخ‌های مارجین متفاوت (نوع حساب را بررسی کنید)")
```

### 3) محاسبه مارجین موردنیاز پیش از معامله

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """محاسبه مارجین موردنیاز برای باز کردن یک موقعیت"""

    # دریافت نرخ‌های مارجین
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # دریافت اندازه قرارداد
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # دریافت قیمت فعلی (ASK برای BUY، BID برای SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # محاسبه مارجین
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# استفاده
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"مارجین موردنیاز برای 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) بررسی کافی بودن مارجین موجود

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """بررسی اینکه حساب مارجین کافی برای باز کردن موقعیت دارد"""

    # محاسبه مارجین موردنیاز (از مثال قبل)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # دریافت مارجین آزاد
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # بررسی کافی بودن
    if free_margin >= required_margin:
        print(f"[OK] مارجین کافی:")
        print(f"  موردنیاز: ${required_margin:.2f}")
        print(f"  موجود: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] مارجین ناکافی:")
        print(f"  موردنیاز: ${required_margin:.2f}")
        print(f"  موجود: ${free_margin:.2f}")
        print(f"  کسری: ${required_margin - free_margin:.2f}")
        return False

# استفاده
if await can_open_position(account, "EURUSD", 2.0):
    print("حساب مارجین آزاد کافی برای باز کردن موقعیت 2.0 lot دارد (طبق این برآورد)")
```

### 5) دریافت نرخ‌های مارجین با timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# تنظیم مهلت زمانی
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"نرخ‌های مارجین دریافت شد: {rates.initial_margin_rate}")
except Exception as e:
    print(f"timeout یا خطا: {e}")
```

### 6) مقایسه الزامات مارجین میان نمادها

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """مقایسه الزامات مارجین برای چند نماد"""

    print(f"{'نماد':<10} {'نرخ اولیه':<15} {'نرخ نگهداری':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} خطا: {e}")

# استفاده
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 همچنین ببینید

* [symbol_info_double](./symbol_info_double.md) - دریافت ویژگی‌های double نماد (اندازه قرارداد، قیمت‌ها)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - محاسبه مارجین برای پارامترهای خاص سفارش
* [account_info_double](../1. Account_Information/account_info_double.md) - دریافت اطلاعات مارجین حساب
