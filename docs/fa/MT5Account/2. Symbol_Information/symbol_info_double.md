# دریافت ویژگی double نماد

> **درخواست:** بازیابی مقدار ویژگی از نوع double برای یک نماد.

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.symbol_info_double(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.MarketInfo`
* **تعریف Proto:** `SymbolInfoDouble` (تعریف‌شده در `mt5-term-api-market-info.proto`)

### RPC

* **سرویس:** `mt5_term_api.MarketInfo`
* **متد:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **کلاینت سطح‌پایین (تولیدشده):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** بازیابی یک مقدار ویژگی از نوع double برای یک نماد (BID، ASK، VOLUME، و غیره).
* **چرا به آن نیاز دارید.** دریافت ویژگی‌های عددی خاص نماد بدون واکشی تمام داده‌های نماد.
* **چه زمانی استفاده کنید.** برای چند ویژگی از `symbol_params_many()` استفاده کنید. این متد را برای کوئری‌های ویژگی تکی به کار ببرید.

---

## 🎯 هدف

از آن برای کوئری ویژگی‌های double خاص نماد استفاده کنید:

* دریافت قیمت‌های فعلی BID/ASK
* بررسی حجم‌های معاملاتی
* بازیابی الزامات مارجین
* دریافت نرخ‌های swap
* کوئری مقادیر tick و اندازه‌های قرارداد
* پایش قیمت‌ها و محدودیت‌های نشست

---

## 📚 آموزش

برای توضیح جزئی خط‌به‌خط همراه با مثال‌ها، ببینید:
**-> [symbol_info_double - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## امضای متد

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**پیام درخواست:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**پیام پاسخ:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 ورودی

| پارامتر   | نوع                            | توضیحات                          |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (الزامی)                | نام نماد                          |
| `property`  | `SymbolInfoDoubleProperty` (enum) | ویژگی برای بازیابی (BID، ASK، و غیره) |
| `deadline`    | `datetime` (اختیاری)   | مهلت زمانی برای فراخوانی gRPC (datetime به‌صورت UTC)              |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویداد برای لغو عملیات                    |

---

## ⬆️ خروجی - `SymbolInfoDoubleData`

| فیلد   | نوع     | نوع پایتون | توضیحات                          |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | مقدار ویژگی درخواست‌شده  |

**مقدار بازگشتی:** این متد شیء `SymbolInfoDoubleData` را برمی‌گرداند. به مقدار عددی از طریق attribute `.value` دسترسی پیدا کنید.

## 🧱 enum های مرتبط (از proto)

> **نکته:** در کد پایتون، از مسیر کامل enum از ماژول market_info استفاده کنید.

### `SymbolInfoDoubleProperty`

تعریف‌شده در `mt5-term-api-market-info.proto`.

### ویژگی‌های قیمت

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | قیمت Bid فعلی |
| `SYMBOL_BIDHIGH` | 1 | حداکثر Bid برای روز |
| `SYMBOL_BIDLOW` | 2 | حداقل Bid برای روز |
| `SYMBOL_ASK` | 3 | قیمت Ask فعلی |
| `SYMBOL_ASKHIGH` | 4 | حداکثر Ask برای روز |
| `SYMBOL_ASKLOW` | 5 | حداقل Ask برای روز |
| `SYMBOL_LAST` | 6 | قیمت آخرین معامله |
| `SYMBOL_LASTHIGH` | 7 | حداکثر Last برای روز |
| `SYMBOL_LASTLOW` | 8 | حداقل Last برای روز |

### ویژگی‌های حجم

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | حجم واقعی روز |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | حداکثر حجم واقعی روز |
| `SYMBOL_VOLUMELOW_REAL` | 11 | حداقل حجم واقعی روز |
| `SYMBOL_VOLUME_MIN` | 22 | حداقل حجم برای یک معامله |
| `SYMBOL_VOLUME_MAX` | 23 | حداکثر حجم برای یک معامله |
| `SYMBOL_VOLUME_STEP` | 24 | حداقل گام تغییر حجم |
| `SYMBOL_VOLUME_LIMIT` | 25 | حداکثر حجم تجمعی مجاز |

### ویژگی‌های معاملاتی

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | مقدار point نماد |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | قیمت tick محاسبه‌شده برای موقعیت |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | قیمت tick محاسبه‌شده برای سود |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | قیمت tick محاسبه‌شده برای زیان |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | حداقل تغییر قیمت |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | اندازه قرارداد معامله |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | بهره تعلق‌گرفته |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | ارزش اسمی |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | نرخ نقدشوندگی |

### نرخ‌های Swap

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | مقدار swap خرید |
| `SYMBOL_SWAP_SHORT` | 27 | مقدار swap فروش |
| `SYMBOL_SWAP_SUNDAY` | 28 | مقدار swap برای یکشنبه |
| `SYMBOL_SWAP_MONDAY` | 29 | مقدار swap برای دوشنبه |
| `SYMBOL_SWAP_TUESDAY` | 30 | مقدار swap برای سه‌شنبه |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | مقدار swap برای چهارشنبه |
| `SYMBOL_SWAP_THURSDAY` | 32 | مقدار swap برای پنجشنبه |
| `SYMBOL_SWAP_FRIDAY` | 33 | مقدار swap برای جمعه |
| `SYMBOL_SWAP_SATURDAY` | 34 | مقدار swap برای شنبه |

### الزامات مارجین

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | مارجین اولیه |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | مارجین نگهداری |
| `SYMBOL_MARGIN_HEDGED` | 48 | مارجین hedged |

### ویژگی‌های نشست

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | حجم کل نشست فعلی |
| `SYMBOL_SESSION_TURNOVER` | 38 | گردش مالی کل نشست فعلی |
| `SYMBOL_SESSION_INTEREST` | 39 | کل open interest |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | حجم فعلی سفارش‌های خرید |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | حجم فعلی سفارش‌های فروش |
| `SYMBOL_SESSION_OPEN` | 42 | قیمت باز شدن نشست فعلی |
| `SYMBOL_SESSION_CLOSE` | 43 | قیمت بسته شدن نشست فعلی |
| `SYMBOL_SESSION_AW` | 44 | قیمت میانگین وزنی |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | قیمت تسویه نشست فعلی |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | حداقل قیمت نشست فعلی |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | حداکثر قیمت نشست فعلی |

### تحلیل قیمت و اختیار معامله

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | قیمت اعمال اختیار معامله |
| `SYMBOL_PRICE_CHANGE` | 49 | تغییر قیمت به ٪ |
| `SYMBOL_PRICE_VOLATILITY` | 50 | نوسان قیمت به ٪ |
| `SYMBOL_PRICE_THEORETICAL` | 51 | قیمت نظری اختیار معامله |
| `SYMBOL_PRICE_DELTA` | 52 | دلتای اختیار معامله/وارانت |
| `SYMBOL_PRICE_THETA` | 53 | تتای اختیار معامله/وارانت |
| `SYMBOL_PRICE_GAMMA` | 54 | گامای اختیار معامله/وارانت |
| `SYMBOL_PRICE_VEGA` | 55 | وگای اختیار معامله/وارانت |
| `SYMBOL_PRICE_RHO` | 56 | روی اختیار معامله/وارانت |
| `SYMBOL_PRICE_OMEGA` | 57 | امگای اختیار معامله/وارانت |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | حساسیت اختیار معامله/وارانت |
| `SYMBOL_COUNT` | 59 | تعداد کل ویژگی‌ها |

**استفاده در پایتون:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دسترسی به ثابت‌های قیمت
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# استفاده در فراخوانی متد
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 نکات و توصیه‌ها

* **اتصال مجدد خودکار:** محافظت داخلی در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect`.
* **timeout پیش‌فرض:** اگر `deadline` برابر `None` باشد، متد به‌طور نامحدود (یا تا timeout سرور) منتظر می‌ماند.
* **در دسترس بودن ویژگی:** همه ویژگی‌ها برای همه نمادها در دسترس نیستند. برای ویژگی‌های خاص نماد، مستندات کارگزار را بررسی کنید.
* **مقادیر tick:** برای محاسبات دقیق سود/زیان از ویژگی‌های `SYMBOL_TRADE_TICK_VALUE` استفاده کنید.
* **محدودیت‌های حجم:** همیشه پیش از ثبت سفارش، `SYMBOL_VOLUME_MIN`، `SYMBOL_VOLUME_MAX` و `SYMBOL_VOLUME_STEP` را بررسی کنید.

---

## 🔗 نمونه‌های استفاده

### 1) دریافت قیمت‌های BID و ASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت قیمت BID (قالب کوتاه - توصیه‌شده)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# دریافت قیمت ASK
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# محاسبه spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) دریافت محدودیت‌های حجم برای معامله

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """دریافت محدودیت‌های حجم برای یک نماد"""

    # دریافت حداقل حجم
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # دریافت حداکثر حجم
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # دریافت گام حجم
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"محدودیت‌های حجم برای {symbol}:")
    print(f"  حداقل: {min_vol_data.value:.2f} lots")
    print(f"  حداکثر: {max_vol_data.value:.2f} lots")
    print(f"  گام: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# استفاده:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) دریافت نرخ‌های swap

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """دریافت نرخ‌های swap خرید و فروش"""

    # دریافت swap خرید
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # دریافت swap فروش
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap برای {symbol}:")
    print(f"  لانگ: {long_swap_data.value:.2f}")
    print(f"  شورت: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# استفاده:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) دریافت اندازه tick و اندازه قرارداد

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """دریافت اندازه tick و اندازه قرارداد برای محاسبات دقیق"""

    # دریافت اندازه tick (حداقل تغییر قیمت)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # دریافت اندازه قرارداد
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # دریافت مقدار point
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"مشخصات معاملاتی برای {symbol}:")
    print(f"  اندازه tick: {tick_size_data.value}")
    print(f"  اندازه قرارداد: {contract_size_data.value}")
    print(f"  ارزش point: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# استفاده:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) بررسی اینکه قیمت در محدوده‌های نشست است

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """بررسی اینکه قیمت در محدوده‌های نشست فعلی است"""

    # دریافت محدودیت‌های قیمت نشست
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] قیمت {price} در محدوده [{min_price}, {max_price}] است")
        return True
    else:
        print(f"[ERROR] قیمت {price} خارج از محدوده [{min_price}, {max_price}] است")
        return False

# استفاده:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## الگوهای رایج

### اعتبارسنجی حجم پیش از سفارش

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """اعتبارسنجی اینکه حجم الزامات نماد را برآورده می‌کند"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # بررسی محدوده
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] حجم {volume} خارج از محدوده [{min_vol}, {max_vol}]")
        return False

    # بررسی گام
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] حجم {volume} با گام {step} مطابقت ندارد")
        return False

    return True
```

### دریافت قیمت فعلی بازار

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """دریافت قیمت فعلی بازار برای خرید یا فروش"""

    if side.upper() == "BUY":
        # برای سفارش‌های خرید، از قیمت ASK استفاده کنید
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # برای سفارش‌های فروش، از قیمت BID استفاده کنید
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 همچنین ببینید

* [symbol_info_integer](./symbol_info_integer.md) - دریافت ویژگی‌های integer
* [symbol_info_string](./symbol_info_string.md) - دریافت ویژگی‌های string
* [symbol_params_many](./symbol_params_many.md) - دریافت تمام پارامترهای نماد به‌یکباره
