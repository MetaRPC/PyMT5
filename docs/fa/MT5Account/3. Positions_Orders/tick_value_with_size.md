# دریافت ارزش tick و اندازهٔ قرارداد برای نمادها

> **درخواست:** اطلاعات ارزش tick و اندازهٔ قرارداد برای چند نماد.

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.tick_value_with_size(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.AccountHelper`
* **تعریف Proto:** `TickValueWithSize` (تعریف‌شده در `mt5-term-api-account-helper.proto`)
* **enumها در این متد:** 0 enum (ساختار دادهٔ ساده)

### RPC

* **سرویس:** `mt5_term_api.AccountHelper`
* **متد:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **کلاینت سطح‌پایین (تولیدشده):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** ارزش‌های tick و اندازه‌های قرارداد را برای چند نماد در یک فراخوانی دریافت می‌کند.
* **چرا لازم است.** محاسبهٔ ارزش موقعیت، نیازمندی‌های مارجین، و سود/زیان برحسب ارز حساب.
* **چه زمانی استفاده شود.** پیش از معامله برای درک ارزش tick و اندازهٔ قرارداد جهت محاسبهٔ ریسک استفاده کنید.

---

## 🎯 هدف

برای دریافت پارامترهای حیاتی معاملاتی از آن استفاده کنید:

* دریافت ارزش tick (ارزش یک حرکت tick)
* دریافت اندازهٔ tick (حداقل تغییر قیمت)
* دریافت اندازهٔ قرارداد (اندازهٔ lot)
* محاسبهٔ سود/زیان به‌ازای هر tick
* درک نیازمندی‌های مارجین
* پرس‌وجوی دسته‌ای کارآمد چند نماد

---

## 📚 آموزش

برای توضیح خط‌به‌خط مفصل همراه با مثال‌ها، ببینید:
**-> [tick_value_with_size - چگونه کار می‌کند](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## امضای متد

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**پیام درخواست:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**پیام پاسخ:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 ورودی

| پارامتر     | نوع                    | توضیح                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (الزامی)  | فهرست نام نمادها برای پرس‌وجو                           |
| `deadline`    | `datetime` (اختیاری)   | مهلت برای فراخوانی gRPC (datetime به‌صورت UTC)              |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویداد برای لغو عملیات                    |

**استفاده:**

```python
from datetime import datetime, timedelta, timezone

# پرس‌وجوی چند نماد
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ خروجی - `TickValueWithSizeData`

| فیلد                    | نوع                      | نوع Python            | توضیح                              |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | فهرست اطلاعات ارزش/اندازهٔ tick برای هر نماد |

**هر TickSizeSymbol شامل این موارد است:**

| فیلد                  | نوع     | نوع Python | توضیح                                          |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | ایندکس در مجموعهٔ نتیجه                              |
| `Name`                 | `string` | `str`       | نام نماد                                          |
| `TradeTickValue`       | `double` | `float`     | ارزش tick (برای هر دو سود و زیان)                |
| `TradeTickValueProfit` | `double` | `float`     | ارزش tick برای محاسبهٔ سود                    |
| `TradeTickValueLoss`   | `double` | `float`     | ارزش tick برای محاسبهٔ زیان                    |
| `TradeTickSize`        | `double` | `float`     | حداقل تغییر قیمت (اندازهٔ tick)                     |
| `TradeContractSize`    | `double` | `float`     | اندازهٔ قرارداد (اندازهٔ lot، مثلاً 100000 برای EURUSD)    |

---

## 🧩 نکات و ترفندها

* **پرس‌وجوی دسته‌ای:** برای کارایی، چند نماد را در یک فراخوانی پرس‌وجو کنید.
* **ارزش tick:** ارزش یک حرکت tick برحسب ارز حساب.
* **اندازهٔ قرارداد:** اندازهٔ یک lot استاندارد (مثلاً 100000 واحد برای EURUSD).
* **محاسبهٔ سود/زیان:** از ارزش tick و اندازهٔ tick برای محاسبهٔ P/L به‌ازای هر pip/tick استفاده کنید.
* **اتصال مجدد خودکار:** محافظت داخلی در برابر خطاهای گذرای gRPC.
* **نیازمند اتصال:** ابتدا `connect_by_host_port()` یا `connect_by_server_name()` را فراخوانی کنید.
* **ایمنی thread:** فراخوانی هم‌زمان از چند task در asyncio امن است.

---

## 🔗 نمونه‌های استفاده

### 1) دریافت ارزش‌های tick برای چند نماد

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  ارزش tick: ${info.TradeTickValue:.2f}")
            print(f"  اندازهٔ tick: {info.TradeTickSize}")
            print(f"  اندازهٔ قرارداد: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) محاسبهٔ سود به‌ازای هر pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """محاسبهٔ سود به‌ازای هر pip برای نماد و حجم داده‌شده"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"نماد {symbol} پیدا نشد")

    info = data.symbol_tick_size_infos[0]

    # محاسبهٔ سود به‌ازای هر pip (با فرض 10 tick در هر pip برای بیشتر جفت‌ها)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  حجم: {lots} lots")
    print(f"  سود به‌ازای هر pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# استفاده:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) محاسبهٔ نیازمندی مارجین

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """محاسبهٔ نیازمندی مارجین برای موقعیت"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"نماد {symbol} پیدا نشد")

    info = data.symbol_tick_size_infos[0]

    # مارجین = (اندازهٔ قرارداد * Lots * قیمت) / اهرم
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"محاسبهٔ مارجین برای {symbol}:")
    print(f"  حجم: {lots} lots")
    print(f"  قیمت: {price}")
    print(f"  اهرم: 1:{leverage}")
    print(f"  اندازهٔ قرارداد: {info.TradeContractSize:.0f}")
    print(f"  مارجین موردنیاز: ${margin:.2f}")

    return margin

# استفاده:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) دریافت اطلاعات tick برای همهٔ جفت‌های اصلی

```python
async def get_major_pairs_info(account: MT5Account):
    """دریافت اطلاعات ارزش tick برای جفت‌ارزهای اصلی"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nاطلاعات tick جفت‌های اصلی:")
    print(f"{'نماد':<10} {'ارزش tick':<12} {'اندازهٔ tick':<12} {'اندازهٔ قرارداد':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# استفاده:
await get_major_pairs_info(account)
```

### 5) محاسبهٔ ارزش موقعیت

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """محاسبهٔ ارزش کل موقعیت"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"نماد {symbol} پیدا نشد")

    info = data.symbol_tick_size_infos[0]

    # ارزش موقعیت = اندازهٔ قرارداد * Lots * قیمت
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nمحاسبهٔ ارزش موقعیت:")
    print(f"  نماد: {symbol}")
    print(f"  حجم: {lots} lots")
    print(f"  قیمت: {price}")
    print(f"  اندازهٔ قرارداد: {info.TradeContractSize:.0f}")
    print(f"  ارزش موقعیت: ${position_value:,.2f}")

    return result

# استفاده:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) مقایسهٔ ارزش‌های tick در نمادهای مختلف

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """مقایسهٔ ارزش‌های tick در چند نماد"""
    data = await account.tick_value_with_size(symbols=symbols)

    # مرتب‌سازی بر اساس ارزش tick
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nنمادهای مرتب‌شده بر اساس ارزش tick:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} به‌ازای هر tick")

    return sorted_infos

# استفاده:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) محاسبهٔ فاصلهٔ stop loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """محاسبهٔ حداکثر فاصلهٔ SL برای حداکثر زیان داده‌شده"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"نماد {symbol} پیدا نشد")

    info = data.symbol_tick_size_infos[0]

    # محاسبهٔ pipهای مجاز
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nمحاسبهٔ Stop Loss برای {symbol}:")
    print(f"  حجم: {lots} lots")
    print(f"  حداکثر زیان: ${max_loss:.2f}")
    print(f"  سود به‌ازای هر pip: ${profit_per_pip:.2f}")
    print(f"  حداکثر فاصلهٔ SL: {max_pips:.1f} pips")

    return max_pips

# استفاده:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) اعتبارسنجی وجود نمادها

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """بررسی اینکه کدام نمادها معتبر و در دسترس‌اند"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nاعتبارسنجی نماد:")
    print(f"  نمادهای معتبر: {valid}")
    if invalid:
        print(f"  نمادهای نامعتبر: {invalid}")

    return result

# استفاده:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## الگوهای رایج

### دریافت ارزش tick برای یک نماد

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """دریافت ارزش tick برای یک نماد"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### محاسبهٔ ریسک به‌ازای هر موقعیت

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """محاسبهٔ مقدار ریسک برای موقعیت با SL"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 همچنین ببینید

* [opened_orders](./opened_orders.md) - دریافت موقعیت‌های باز کنونی
* [positions_total](./positions_total.md) - دریافت تعداد موقعیت‌های باز
